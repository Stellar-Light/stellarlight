/**
 * Store every Stellar hackathon submission DoraHacks lists, and link each one
 * to the directory project that lists its exact repo.
 *
 *   pnpm exec tsx scripts/sync-hackathon-builds.ts            # dry run, writes nothing
 *   pnpm exec tsx scripts/sync-hackathon-builds.ts --execute  # upsert
 *
 * Until now the builds index was read live from DoraHacks on every cold
 * request, so a submission DoraHacks drops, or an API change like 2026-08's,
 * took the prior-art layer with it. This lane keeps our own copy in the
 * hackathon-builds collection, which /api/hackathons/builds serves first.
 *
 * Per run:
 *   1. every ended Stellar event on DoraHacks, then each one's full roster,
 *      one row per submission and event (a submission entered in two events
 *      is two rows, each with its own placement)
 *   2. each submission's own page (the team's full write-up and self-reported
 *      tags) when it has not been read in the last 30 days
 *   3. the project link: the one directory project that lists the exact repo
 *      (src/lib/hackathon-build-links.ts; a shared GitHub owner never counts),
 *      or the repo it was renamed or transferred to; runs after step 6. A
 *      winner still unlinked and named for exactly one project links when
 *      the project's SCF page links its DoraHacks page, or its page lists
 *      the project's website or X account (both pages read here)
 *   4. embeddings for search by meaning, only for rows whose text changed
 *      (voyage-3 via src/lib/embed.ts), and the vector index they need
 *   5. the stack: the Stellar packages each submission's repo declares in its
 *      package.json and Cargo.toml files, read once a month per repo, winners
 *      and the newest events first, at most STACK_MAX_REPOS repos a run
 *   6. repo activity: the last commit on each repo's default branch, whether
 *      it is archived, and the owner/name GitHub answers it under (a renamed
 *      or transferred repo answers under its new one), every run, before the
 *      links (GraphQL, 50 repos a call)
 *   0. the events themselves: every Stellar DoraHacks event's own page
 *      (dates, prize, tracks, the page, the submission form's requirements,
 *      the requirements and judging sections when the organizer wrote them),
 *      into hackathon-events
 *   7. categories: the directory project types of each submission's nearest
 *      directory projects (src/lib/hackathon-build-categories.ts), written
 *      only when the method's leave-one-out precision on the directory's own
 *      hand-set types clears the floor
 *   8. contributors: the human accounts with commits on each repo's default
 *      branch (GitHub's contributors API; a fork, the authors of the commits
 *      its parent does not hold), once a month per repo, at most
 *      CONTRIBUTORS_MAX_REPOS repos a run; /api/builders joins a builder's
 *      login to them
 *   9. commits by the event's end: which stored contributors had a commit on
 *      the repo's default branch by the day the event ended, each asked
 *      once, one REST call per contributor, COMMITS_MAX_CALLS calls a run;
 *      /api/builders lists a build as a contributor's entry only with one
 *
 * Stored curated rows with a repo (scripts/import-curated-builds.ts writes
 * their own fields) run steps 3 to 9 too, with no DoraHacks page or page
 * rule and with the link rules reading the repo's own name, and get only
 * the fields those steps derive (src/lib/curated-import.ts
 * SYNC_DERIVED_FIELDS): one field, one writer.
 *
 * The rules the stablecoin and RWA lanes earned:
 *   - a row is never deleted;
 *   - a failed read never blanks a stored value;
 *   - no events, or empty rosters for most of them, is an instrument failure:
 *     exit 2 and write nothing; pages unreadable for most rows also exits 2;
 *   - every write is read back (payload.update drops unknown keys silently).
 */
import "./load-env";
import { createRequire } from "node:module";
import { getPayload } from "payload";
import { CURATED_BUILD_LINKS } from "../src/data/curated-build-links";
import {
	curatedLinkInput,
	curatedSyncRow,
	derivedOnly,
} from "../src/lib/curated-import";
import { embedBatch } from "../src/lib/embed";
import {
	assign as assignTypes,
	bestCalibration,
	type Labeled,
	MIN_PRECISION,
	MIN_SUPPORT,
	neighbours,
	typeScores,
	unit,
} from "../src/lib/hackathon-build-categories";
import {
	commitsProofOf,
	eventEndDay,
} from "../src/lib/hackathon-build-contributors";
import {
	buildEmbeddingText,
	embeddingTextHash,
} from "../src/lib/hackathon-build-embedding";
import {
	basisPageUnread,
	currentRepoFor,
	indexProjectNames,
	indexProjectOwners,
	indexProjectRepos,
	indexProjectSites,
	indexProjectSlugs,
	type LinkedProject,
	linkBuild,
	linkChangeLine,
	linkDropReason,
	type NamedProject,
	namedCandidate,
	PAGE_LINK_BASES,
	type ProjectRepoRow,
	pageRuleLink,
	repoFullNameOf,
	scfSiteUrlsBuidls,
	siteKeyOf,
	withCuratedLink,
} from "../src/lib/hackathon-build-links";
import {
	JUDGING_HEADING,
	markdownSection,
	REQUIREMENTS_HEADING,
} from "../src/lib/hackathon-events";
import {
	type DoraHacksHackathon,
	doraEventRef,
	endedDoraHacksEvents,
	fetchAllDoraHacksHackathons,
	fetchBuidlDetail,
	fetchHackathonDetail,
	readEventRosters,
} from "../src/lib/integrations/dorahacks";
import { formatMismatches, verifyWrites } from "../src/lib/utils/read-back";
import configPromise from "../src/payload.config";
import type { HackathonBuild, HackathonEvent } from "../src/payload-types";
import { rebuildFlight } from "./eval/scf-official";
import { exitAfterFlush } from "./lib/exit-after-flush";
import {
	createGh,
	fetchCommitsBy,
	fetchRepoActivity,
	fetchRepoContributors,
	fetchRepoStack,
	RateLimitError,
	type RepoActivity,
} from "./scan/fetch-repo-code";

const EXECUTE = process.argv.includes("--execute");
const DETAIL_MAX_AGE_MS = 30 * 86_400_000;
const STACK_MAX_AGE_MS = 30 * 86_400_000;
/** One REST call per repo, so the first backfill (about a thousand repos)
 * spreads over a few days and never drains the Actions token. A dry run reads
 * a sample to check the pipeline. */
const STACK_MAX_REPOS = EXECUTE ? 400 : 25;
const CONTRIBUTORS_MAX_AGE_MS = 30 * 86_400_000;
/** One REST call per repo (a few for a long list or a fork). The Actions
 * token answers 1,000 REST calls an hour for the whole repository, and the
 * stack step may spend 400 of them, so the first backfill (about 1,300 repos)
 * spreads over five runs. A dry run reads a sample. */
const CONTRIBUTORS_MAX_REPOS = EXECUTE ? 300 : 25;
/** One REST call per stored contributor, this many a run at most. Runs last
 * of the GitHub steps, on what the hour's 1,000 calls have left: a rate
 * limit stops it cleanly and the rest wait for the next run. A dry run
 * reads a sample. */
const COMMITS_MAX_CALLS = EXECUTE ? 400 : 25;
const req = createRequire(import.meta.url);
// biome-ignore lint/suspicious/noExplicitAny: dynamic require, no types
const { MongoClient } = req("mongodb") as any;

/** The index search by meaning reads: cosine over the 1024-dim embedding,
 * with the fields a query filters on. */
const VECTOR_INDEX = {
	name: "hackathon_build_vector_index",
	type: "vectorSearch" as const,
	definition: {
		fields: [
			{
				type: "vector",
				path: "embedding",
				numDimensions: 1024,
				similarity: "cosine",
			},
			{ type: "filter", path: "isWinner" },
			{ type: "filter", path: "hiddenUpstream" },
			{ type: "filter", path: "hackathonSlug" },
		],
	},
};

/** List the collection's search indexes; on --execute, create ours if it is
 * missing. Returns false when the check itself failed. */
async function ensureVectorIndex(): Promise<boolean> {
	const uri = process.env.DATABASE_URI || process.env.MONGODB_URI;
	if (!uri) {
		console.error("\n✗ no DATABASE_URI: vector index not checked");
		return false;
	}
	const client = new MongoClient(uri);
	try {
		await client.connect();
		const coll = client.db().collection("hackathon-builds");
		const existing = (await coll.listSearchIndexes().toArray()) as Array<{
			name: string;
			status?: string;
		}>;
		const found = existing.find((i) => i.name === VECTOR_INDEX.name);
		if (found) {
			console.log(
				`\nvector index: ${VECTOR_INDEX.name} exists (${found.status ?? "status unknown"})`,
			);
			return true;
		}
		if (!EXECUTE) {
			console.log(
				`\nvector index: ${VECTOR_INDEX.name} is missing; --execute creates it`,
			);
			return true;
		}
		await coll.createSearchIndex(VECTOR_INDEX);
		console.log(
			`\nvector index: created ${VECTOR_INDEX.name}; Atlas builds it in the background`,
		);
		return true;
	} catch (e) {
		console.error(
			`\n✗ vector index check failed: ${(e as Error).message}\nAtlas UI fallback, collection hackathon-builds, index ${VECTOR_INDEX.name}:\n${JSON.stringify(VECTOR_INDEX.definition)}`,
		);
		return false;
	} finally {
		await client.close();
	}
}

/** sls-092: one submission can enter several events (26 of 1,400 did), so a
 * build is one row per submission and event, keyed by entryKey, and buildId
 * is no longer unique. The old unique index refused a submission's second
 * event: Blend's first place was dropped because PaltaLabs had claimed the
 * submission. On --execute it becomes a plain index of the same name. The
 * collection config declares no buildId index, so app boots never fight it.
 * Returns false when the check itself failed. */
async function ensureBuildIdIndex(): Promise<boolean> {
	const uri = process.env.DATABASE_URI || process.env.MONGODB_URI;
	if (!uri) {
		console.error("\n✗ no DATABASE_URI: buildId index not checked");
		return false;
	}
	const client = new MongoClient(uri);
	try {
		await client.connect();
		const coll = client.db().collection("hackathon-builds");
		const idx = (
			(await coll.indexes()) as Array<{ name: string; unique?: boolean }>
		).find((i) => i.name === "buildId_1");
		if (idx && !idx.unique) {
			console.log("\nbuildId index: plain (one row per submission and event)");
			return true;
		}
		if (!EXECUTE) {
			console.log(
				`\nbuildId index: ${idx ? "unique" : "missing"}; --execute makes it a plain index so a submission can hold one row per event`,
			);
			return true;
		}
		if (idx) await coll.dropIndex("buildId_1");
		await coll.createIndex({ buildId: 1 }, { name: "buildId_1" });
		console.log(
			`\nbuildId index: ${idx ? "unique index replaced by a plain one" : "plain index created"}`,
		);
		return true;
	} catch (e) {
		console.error(`\n✗ buildId index check failed: ${(e as Error).message}`);
		return false;
	} finally {
		await client.close();
	}
}

const entryKeyOf = (buildId: string, hackathonSlug: string) =>
	`${buildId}@${hackathonSlug}`;

type Row = Partial<Omit<HackathonBuild, "id" | "updatedAt" | "createdAt">> & {
	buildId: string;
	entryKey: string;
};

/** Fields whose change is worth reporting (bookkeeping dates are not). */
const FIELDS = [
	"entryKey",
	"name",
	"vision",
	"description",
	"selfTags",
	"hackathonSlug",
	"hackathonTitle",
	"endedAt",
	"track",
	"placement",
	"award",
	"isWinner",
	"url",
	"githubUrl",
	"demoUrl",
	"videoUrl",
	"repoFullName",
	"repoCurrentFullName",
	"projectSlug",
	"projectName",
	"projectLinkBasis",
	"hiddenUpstream",
	"stack",
	"categories",
	"repoArchived",
	"contributors",
	"commitsByEventEnd",
] as const;

async function pool<T>(items: T[], n: number, fn: (t: T) => Promise<void>) {
	let i = 0;
	await Promise.all(
		Array.from({ length: Math.min(n, items.length) }, async () => {
			while (i < items.length) await fn(items[i++]);
		}),
	);
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const same = (a: unknown, b: unknown) =>
	JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const isoDay = (unix?: number | null) =>
	unix ? new Date(unix * 1000).toISOString().slice(0, 10) : null;

/** Step 0: every Stellar DoraHacks event's own page into hackathon-events.
 * The listing fields are refreshed every run; the page fields only when the
 * page was read, so a failed read keeps what is stored. Returns how many
 * pages failed, for the instrument check. */
async function syncEvents(
	payload: Awaited<ReturnType<typeof getPayload>>,
	all: DoraHacksHackathon[],
	now: string,
): Promise<{ read: number; failed: number; written: number }> {
	const dora = all.filter((h) => h.source !== "curated" && h.uname);
	const prev = await payload.find({
		collection: "hackathon-events",
		pagination: false,
		depth: 0,
	});
	const stored = new Map(
		(prev.docs as HackathonEvent[]).map((d) => [d.slug, d]),
	);
	const rows: Array<Record<string, unknown> & { slug: string }> = [];
	let read = 0;
	let failed = 0;
	for (const h of dora) {
		const row: Record<string, unknown> & { slug: string } = {
			slug: h.uname,
			title: h.title,
			startDate: isoDay(h.start_time),
			endDate: isoDay(h.end_time),
			prizePoolUsd: h.bonus_price || null,
			hackersCount: h.hackers_count || null,
			lastSeenAt: now,
		};
		try {
			const d = await fetchHackathonDetail(h.uname);
			if (d) {
				Object.assign(row, {
					summary: d.summary,
					// DoraHacks' own submission count, served beside ours.
					...(d.buidlsCount !== null
						? { upstreamSubmissions: d.buidlsCount }
						: {}),
					description: d.description,
					tracks: d.tracks,
					repoRequired: d.repoRequired,
					videoRequired: d.videoRequired,
					submissionQuestions: d.submissionQuestions,
					requirementsSection: markdownSection(
						d.description,
						REQUIREMENTS_HEADING,
					),
					judgingSection: markdownSection(d.description, JUDGING_HEADING),
					detailReadAt: now,
				});
				read++;
			}
		} catch {
			failed++;
		}
		rows.push(row);
		await sleep(250);
	}
	const judged = rows.filter((r) => r.judgingSection).map((r) => r.slug);
	console.log(
		`
events: ${dora.length} Stellar events on DoraHacks, ${read} pages read, ${failed} could not be read (stored values kept); ${rows.filter((r) => r.requirementsSection).length} publish requirements, ${judged.length} publish judging criteria${judged.length ? ` (${judged.join(", ")})` : ""}`,
	);
	if (!EXECUTE) return { read, failed, written: 0 };
	const sent = new Map<string, Record<string, unknown>>();
	for (const row of rows) {
		const old = stored.get(row.slug);
		try {
			if (old)
				await payload.update({
					collection: "hackathon-events",
					id: old.id,
					data: row,
					context: { internal: true },
				});
			else
				await payload.create({
					collection: "hackathon-events",
					data: { ...row, firstSeenAt: now } as Omit<
						HackathonEvent,
						"id" | "updatedAt" | "createdAt"
					>,
					context: { internal: true },
				});
			sent.set(row.slug, row);
		} catch (e) {
			failed++;
			console.error(
				`  ✗ event ${row.slug}: write failed: ${(e as Error).message}`,
			);
		}
	}
	const docs = (r: { docs: unknown[] }) => r.docs as Record<string, unknown>[];
	const mismatches = await verifyWrites(
		sent,
		async (keys) =>
			new Map(
				docs(
					await payload.find({
						collection: "hackathon-events",
						where: { slug: { in: keys } },
						limit: keys.length,
						depth: 0,
					}),
				).map((d) => [String(d.slug), d]),
			),
		[...new Set([...sent.values()].flatMap(Object.keys))],
		200,
		async (key) =>
			docs(
				await payload.find({
					collection: "hackathon-events",
					where: { slug: { equals: key } },
					limit: 1,
					depth: 0,
				}),
			)[0] ?? null,
	);
	if (mismatches.length) {
		console.error(
			`  ✗ ${mismatches.length} event field(s) did NOT persist as sent:\n${formatMismatches(mismatches)}`,
		);
		process.exitCode = 1;
	} else
		console.log(`  ✓ all ${sent.size} event row(s) hold the values written`);
	return { read, failed, written: sent.size };
}

/** Step 3's page rules (src/lib/hackathon-build-links.ts pageRuleLink) for
 * the winners named for one project that no other rule linked: read the
 * project's SCF page and the submission's own page (reusing step 2's read),
 * then link every row of the submission alike. A page that could not be
 * read decides nothing; pageRuleLink keeps a page link stored for the same
 * project. Reads run one at a time, 1 s apart. */
async function linkByPages(
	named: Map<string, { p: NamedProject; rows: Row[] }>,
	pageLinks: Map<string, string[] | undefined>,
	stored: Map<string, HackathonBuild>,
) {
	const scfPages = new Map<string, Set<string> | undefined>();
	const tally = { linked: 0, unread: 0 };
	for (const [buildId, { p, rows: entries }] of named) {
		if (p.scfPage && !scfPages.has(p.scfPage)) {
			await sleep(1000);
			try {
				const res = await fetch(p.scfPage, {
					headers: { "User-Agent": "stellarlight-sync-hackathon-builds" },
					signal: AbortSignal.timeout(20_000),
				});
				// Only the page's own siteUrls record counts; a page without it is
				// not the page we know how to read (a format change): could not
				// check, never "links none".
				const txt = res.ok ? rebuildFlight(await res.text()) : "";
				scfPages.set(p.scfPage, scfSiteUrlsBuidls(txt));
			} catch {
				scfPages.set(p.scfPage, undefined);
			}
		}
		const scfBuidls = p.scfPage ? scfPages.get(p.scfPage) : null;
		const n = buildId.replace(/^dorahacks-buidl-/, "");
		// The submission's own page (step 2's read, a 404 included), unless
		// the SCF page already decided. A 404 or an empty links list is a page
		// that could not be read: it decides nothing.
		let listed = pageLinks.get(buildId);
		if (!pageLinks.has(buildId) && !scfBuidls?.has(n)) {
			await sleep(1000);
			try {
				const d = await fetchBuidlDetail(Number(n));
				listed = d?.links ?? undefined;
			} catch {
				listed = undefined;
			}
		}
		const ev = { scfBuidls, pageLinks: listed };
		// The same rule pageRuleLink keeps a stored link by.
		const unread =
			!scfBuidls?.has(n) &&
			basisPageUnread(stored.get(entries[0].entryKey)?.projectLinkBasis, p, ev);
		if (unread) tally.unread++;
		for (const r of entries) {
			const link = pageRuleLink(buildId, p, ev, stored.get(r.entryKey));
			if (!link) continue;
			r.projectSlug = link.slug;
			r.projectName = link.name;
			r.projectLinkBasis = link.basis;
		}
		const basis =
			entries[0].projectSlug === p.slug ? entries[0].projectLinkBasis : null;
		if (basis) tally.linked++;
		console.log(
			`  page rules: ${(entries[0].name ?? "").slice(0, 40).padEnd(40)} named for ${p.slug}: ${basis ? `${basis}${basis === "scf-page-and-name" ? ` (${p.scfPage})` : ""}` : "no page says so"}${unread ? " (a page could not be read)" : ""}`,
		);
	}
	console.log(
		`\npage rules: ${named.size} winners named for exactly one project and linked by no other rule; ${tally.linked} linked; ${tally.unread} with a page that could not be read (a stored page link to the same project kept)`,
	);
}

async function main() {
	const payload = await getPayload({ config: await configPromise });
	const now = new Date().toISOString();
	console.log(
		`sync-hackathon-builds: ${EXECUTE ? "EXECUTING" : "dry run, writes nothing"}\n`,
	);

	const stored = new Map<string, HackathonBuild>();
	const prev = await payload.find({
		collection: "hackathon-builds",
		pagination: false,
		depth: 0,
		// The real githubUrl, held repo or not: the diff and the read-back
		// compare it (HackathonBuilds afterRead withholds it otherwise).
		context: { includeSecurityHeld: true },
	});
	for (const d of prev.docs as HackathonBuild[])
		stored.set(d.entryKey ?? entryKeyOf(d.buildId, d.hackathonSlug), d);
	console.log(`${stored.size} builds already stored`);

	// ── 1. events and their rosters ──────────────────────────────────────
	const allEvents = await fetchAllDoraHacksHackathons();
	const events = endedDoraHacksEvents(allEvents);
	if (!events.length) {
		console.error(
			"✗ DoraHacks listed no ended Stellar events. Instrument failure: nothing written.",
		);
		process.exitCode = 2;
		return;
	}
	// ── 0. the events' own pages ─────────────────────────────────────────
	let eventSync = { read: 0, failed: 0, written: 0 };
	try {
		eventSync = await syncEvents(payload, allEvents, now);
	} catch (e) {
		eventSync.failed = Number.POSITIVE_INFINITY;
		console.error(
			`\n✗ events: could not run (${(e as Error).message}); stored events kept`,
		);
	}
	const rows = new Map<string, Row>();
	console.log(`\n${events.length} ended Stellar events on DoraHacks:`);
	// An event whose roster or winner assignments could not be read is
	// skipped: no rows are read for it, so its stored rows, winners included,
	// are not written this run (a 429 on the winners once unplaced them all).
	const rosters = await readEventRosters(events);
	for (const f of rosters.failed)
		console.error(
			`  ✗ ${f.uname}: not read (${f.error}); skipped, its stored rows are kept as they are`,
		);
	let emptyRosters = rosters.failed.length;
	for (const { event: h, subs } of rosters.read) {
		if (!subs.length) emptyRosters++;
		const ev = doraEventRef(h);
		for (const s of subs) {
			const entryKey = entryKeyOf(s.id, ev.slug);
			if (rows.has(entryKey)) continue;
			rows.set(entryKey, {
				buildId: s.id,
				entryKey,
				name: s.name,
				vision: s.description,
				hackathonSlug: ev.slug,
				hackathonTitle: ev.title,
				endedAt: ev.endedAt,
				track: s.track,
				placement: s.hackathonPlacement,
				award: s.award,
				isWinner: s.isWinner,
				url: s.url,
				githubUrl: s.githubUrl,
				demoUrl: s.demoUrl,
				videoUrl: s.videoUrl,
				repoFullName: repoFullNameOf(s.githubUrl),
				lastSeenAt: now,
			});
		}
		console.log(
			`  ${ev.slug.padEnd(46)} ${String(subs.length).padStart(4)} submissions ${String(subs.filter((s) => s.isWinner).length).padStart(3)} winners`,
		);
	}
	if (emptyRosters > events.length / 2) {
		console.error(
			`✗ ${emptyRosters} of ${events.length} rosters came back empty. Instrument failure: nothing written.`,
		);
		process.exitCode = 2;
		return;
	}
	// Curated rows with a repo, for the derived steps only.
	const curated = new Set<string>();
	for (const d of stored.values()) {
		const r = curatedSyncRow(d);
		if (!r || rows.has(r.entryKey)) continue;
		rows.set(r.entryKey, r);
		curated.add(r.entryKey);
	}
	console.log(
		`  ${curated.size} stored curated rows with a repo: stack, activity, links, embeddings and categories only`,
	);

	// ── 2. submission pages ──────────────────────────────────────────────
	// One page per submission, shared by every event row it holds.
	const due = new Map<string, Row[]>();
	for (const r of rows.values()) {
		// A curated row has no DoraHacks page.
		if (curated.has(r.entryKey)) continue;
		const at = stored.get(r.entryKey)?.detailReadAt;
		if (!at || Date.now() - Date.parse(at) > DETAIL_MAX_AGE_MS)
			due.set(r.buildId, [...(due.get(r.buildId) ?? []), r]);
	}
	const detail = { read: 0, notFound: 0, failed: 0 };
	// The links each page read this run lists, by buildId, for step 3's page
	// rules; undefined for a 404 or a record without its links list (could
	// not check). A read that threw is left out, so step 3 tries again.
	const pageLinks = new Map<string, string[] | undefined>();
	await pool([...due.values()], 3, async (group) => {
		const id = Number(group[0].buildId.replace(/^dorahacks-buidl-/, ""));
		try {
			const d = Number.isFinite(id) ? await fetchBuidlDetail(id) : null;
			pageLinks.set(group[0].buildId, d?.links ?? undefined);
			if (!d) {
				detail.notFound++;
				return;
			}
			// Only what the page holds: an empty field never blanks a stored one.
			for (const r of group) {
				if (d.description) r.description = d.description;
				if (d.selfTags.length) r.selfTags = d.selfTags;
				r.hiddenUpstream = d.hidden;
				r.detailReadAt = now;
			}
			detail.read++;
		} catch {
			detail.failed++;
		} finally {
			await sleep(200);
		}
	});
	console.log(
		`\nsubmission pages: ${due.size} due, ${detail.read} read, ${detail.notFound} not found, ${detail.failed} could not be read (stored values kept)`,
	);

	// ── 6. repo activity ─────────────────────────────────────────────────
	// Cheap enough to refresh every run. Read before the links: GitHub answers
	// a renamed or transferred repo under its new owner/name, and the links
	// read that too. A repo GitHub reports missing is left to the stack step,
	// the one writer of repoMissingAt.
	const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
	const activityRepos = [
		...new Set(
			[...rows.values()]
				.map((r) => r.repoFullName)
				.filter((x): x is string => !!x),
		),
	];
	let activityRead = 0;
	const activity = ghToken
		? await fetchRepoActivity(ghToken, activityRepos)
		: new Map<string, RepoActivity>();
	if (!ghToken) {
		console.log(
			`\nrepo activity: ${activityRepos.length} repos, not read (GITHUB_TOKEN is not set)`,
		);
	} else {
		for (const r of rows.values()) {
			const a = r.repoFullName ? activity.get(r.repoFullName) : undefined;
			if (a?.state !== "read") continue;
			r.repoLastCommitAt = a.lastCommitAt;
			r.repoArchived = a.archived;
			r.activityCheckedAt = now;
		}
		activityRead = [...activity.values()].filter(
			(a) => a.state === "read",
		).length;
		const missing = activity.size - activityRead;
		const moved = [...activity].filter(
			([repo, a]) => a.state === "read" && a.fullName && a.fullName !== repo,
		).length;
		console.log(
			`\nrepo activity: ${activityRepos.length} repos, ${activityRead} read (${moved} renamed or transferred), ${missing} not found, ${activityRepos.length - activity.size} could not be read (stored values kept)`,
		);
	}
	// Where each repo is now, for the links: this run's read, else the last
	// one stored for the same repo. Never a guess: a repo not read here and
	// never read before has none.
	for (const r of rows.values()) {
		const a = r.repoFullName ? activity.get(r.repoFullName) : undefined;
		r.repoCurrentFullName = currentRepoFor(
			r.repoFullName,
			a?.state === "read" ? a.fullName : undefined,
			stored.get(r.entryKey),
		);
	}

	// ── 3. project links ─────────────────────────────────────────────────
	let links: Map<string, LinkedProject | null> | null = null;
	let sites: Map<string, LinkedProject | null> | null = null;
	let owners: Map<string, LinkedProject[]> | null = null;
	let names: Map<string, NamedProject | null> | null = null;
	let slugs: Map<string, LinkedProject> | null = null;
	try {
		const projects = await payload.find({
			collection: "projects",
			pagination: false,
			depth: 0,
			select: {
				slug: true,
				name: true,
				status: true,
				canonicalSlug: true,
				links: true,
				github: true,
				aliases: true,
				scf: true,
			},
		});
		links = indexProjectRepos(projects.docs as unknown as ProjectRepoRow[]);
		sites = indexProjectSites(projects.docs as unknown as ProjectRepoRow[]);
		owners = indexProjectOwners(projects.docs as unknown as ProjectRepoRow[]);
		names = indexProjectNames(projects.docs as unknown as ProjectRepoRow[]);
		slugs = indexProjectSlugs(projects.docs as unknown as ProjectRepoRow[]);
		console.log(
			`\n${projects.docs.length} directory projects read; ${links.size} repos listed by a project`,
		);
	} catch (e) {
		console.error(
			`\n✗ projects read failed, links left as stored: ${(e as Error).message}`,
		);
	}
	let ambiguous = 0;
	// Every stored link this run leaves unlinked, by entryKey, and why.
	const dropWhy = new Map<string, string>();
	if (links && sites && owners && names && slugs) {
		const idx = { repos: links, sites, owners };
		// A submission that won any of its entries, so all its rows link alike.
		const won = new Set(
			[...rows.values()].filter((r) => r.isWinner).map((r) => r.buildId),
		);
		const named = new Map<string, { p: NamedProject; rows: Row[] }>();
		// A curated row's rules read its repo's name (curatedLinkInput).
		const linkInput = (r: Row) =>
			curated.has(r.entryKey) ? curatedLinkInput(r) : r;
		for (const r of rows.values()) {
			const { project, ambiguous: listedTwice } = linkBuild(linkInput(r), idx);
			if (listedTwice) ambiguous++;
			r.projectSlug = project?.slug ?? null;
			r.projectName = project?.name ?? null;
			r.projectLinkBasis = project?.basis ?? null;
			r.linkCheckedAt = now;
			// The page rules read DoraHacks pages, which a curated row has none of.
			const p = curated.has(r.entryKey)
				? null
				: namedCandidate({ ...r, isWinner: won.has(r.buildId) }, idx, names);
			if (p)
				named.set(r.buildId, {
					p,
					rows: [...(named.get(r.buildId)?.rows ?? []), r],
				});
		}
		await linkByPages(named, pageLinks, stored);
		// Links a person verified (src/data/curated-build-links.ts), last.
		const curatedLinks = new Map(
			CURATED_BUILD_LINKS.map((l) => [l.buildId, l.projectSlug]),
		);
		for (const r of rows.values()) {
			const want = curatedLinks.get(r.buildId);
			if (!want) continue;
			const found = r.projectSlug
				? ({
						slug: r.projectSlug,
						name: r.projectName ?? "",
						basis: r.projectLinkBasis,
					} as LinkedProject)
				: null;
			const c = slugs.get(want);
			const link = withCuratedLink(found, c);
			const what = !c
				? "no listed project holds that slug, not applied"
				: link === found
					? `a rule finds it (${found?.basis ?? "repo"})`
					: found
						? `overrules the ${found.basis ?? "repo"} link to ${found.slug}`
						: "no rule finds it, linked as curated";
			console.log(`  curated link: ${r.entryKey} names ${want}: ${what}`);
			r.projectSlug = link?.slug ?? null;
			r.projectName = link?.name ?? null;
			r.projectLinkBasis = link?.basis ?? null;
		}
		for (const r of rows.values()) {
			const old = stored.get(r.entryKey);
			if (old?.projectSlug && !r.projectSlug)
				dropWhy.set(
					r.entryKey,
					linkDropReason(
						{ ...linkInput(r), isWinner: won.has(r.buildId) },
						old,
						idx,
						names,
					),
				);
		}
	}

	// ── 4. embeddings ────────────────────────────────────────────────────
	// Re-embed only rows whose text changed or that have none, so a run with
	// no new submissions or edits costs nothing. A failed batch keeps what is
	// stored.
	const toEmbed: Array<{ r: Row; text: string; hash: string }> = [];
	for (const r of rows.values()) {
		const old = stored.get(r.entryKey);
		const text = buildEmbeddingText({
			name: r.name ?? "",
			vision: r.vision,
			track: r.track,
			description: r.description ?? old?.description,
		});
		const hash = embeddingTextHash(text);
		if (old?.embeddingTextHash === hash && Array.isArray(old?.embedding))
			continue;
		toEmbed.push({ r, text, hash });
	}
	const emb = { done: 0, failed: 0 };
	if (!toEmbed.length) {
		console.log("\nembeddings: none due");
	} else if (!process.env.VOYAGE_API_KEY) {
		console.log(
			`\nembeddings: ${toEmbed.length} due, not run (VOYAGE_API_KEY is not set)`,
		);
	} else if (!EXECUTE) {
		try {
			const [probe] = await embedBatch([toEmbed[0].text]);
			console.log(
				`\nembeddings: ${toEmbed.length} due; pipeline check returned ${probe.length} dimensions`,
			);
		} catch (e) {
			console.error(
				`\n✗ embeddings: ${toEmbed.length} due; pipeline check failed: ${(e as Error).message}`,
			);
		}
	} else {
		for (let i = 0; i < toEmbed.length; i += 100) {
			const batch = toEmbed.slice(i, i + 100);
			try {
				const vecs = await embedBatch(batch.map((x) => x.text));
				batch.forEach((x, j) => {
					x.r.embedding = vecs[j];
					x.r.embeddingTextHash = x.hash;
				});
				emb.done += batch.length;
			} catch (e) {
				emb.failed += batch.length;
				console.error(
					`  ✗ embedding batch ${i / 100 + 1} failed: ${(e as Error).message}`,
				);
			}
		}
		console.log(
			`\nembeddings: ${toEmbed.length} due, ${emb.done} embedded, ${emb.failed} failed (stored vectors kept)`,
		);
	}

	// ── 5. what each repo builds on ──────────────────────────────────────
	// Read once per repo and shared by every build that links it. A repo that
	// answered not found waits a month too; a failed read keeps what is
	// stored and is retried next run.
	const fresh = (at?: string | null) =>
		!!at && Date.now() - Date.parse(at) < STACK_MAX_AGE_MS;
	const stackDue = new Map<string, Row[]>();
	const byPriority = [...rows.values()].sort(
		(a, b) =>
			Number(!!b.isWinner) - Number(!!a.isWinner) ||
			(b.endedAt ?? "").localeCompare(a.endedAt ?? ""),
	);
	for (const r of byPriority) {
		const old = stored.get(r.entryKey);
		if (!r.repoFullName || fresh(old?.stackReadAt) || fresh(old?.repoMissingAt))
			continue;
		stackDue.set(r.repoFullName, [...(stackDue.get(r.repoFullName) ?? []), r]);
	}
	const stackRun = { read: 0, missing: 0, failed: 0, rateLimited: false };
	const stackBatch = [...stackDue.keys()].slice(0, STACK_MAX_REPOS);
	if (!stackDue.size) {
		console.log("\nrepo stacks: none due");
	} else if (!ghToken) {
		console.log(
			`\nrepo stacks: ${stackDue.size} repos due, not read (GITHUB_TOKEN is not set)`,
		);
	} else {
		const gh = createGh(ghToken);
		await pool(stackBatch, 4, async (repo) => {
			if (stackRun.rateLimited) return;
			try {
				const s = await fetchRepoStack(gh, repo);
				for (const r of stackDue.get(repo) ?? []) {
					if (s.state === "read") {
						r.stack = s.stack;
						r.stackReadAt = now;
						r.repoMissingAt = null;
					} else if (s.state === "missing") r.repoMissingAt = now;
				}
				if (s.state === "error") {
					stackRun.failed++;
					console.error(`  ✗ ${repo}: ${s.note}`);
				} else stackRun[s.state]++;
			} catch (e) {
				if (e instanceof RateLimitError) stackRun.rateLimited = true;
				else {
					stackRun.failed++;
					console.error(`  ✗ ${repo}: ${(e as Error).message}`);
				}
			}
		});
		console.log(
			`\nrepo stacks: ${stackDue.size} repos due, ${stackBatch.length} this run: ${stackRun.read} read, ${stackRun.missing} not found (deleted, renamed or private), ${stackRun.failed} could not be read (stored values kept)${stackRun.rateLimited ? "; GitHub rate limit reached, the rest wait for the next run" : ""}`,
		);
		const tally = new Map<string, number>();
		for (const repo of stackBatch)
			for (const p of stackDue.get(repo)?.[0]?.stack ?? [])
				tally.set(p, (tally.get(p) ?? 0) + 1);
		console.log(
			`  repos per package this run: ${
				[...tally]
					.sort((a, b) => b[1] - a[1])
					.slice(0, 12)
					.map(([p, n]) => `${p} ${n}`)
					.join(", ") || "none"
			}`,
		);
	}

	// ── 8. contributors ──────────────────────────────────────────────────
	// Read only for repos whose activity read answered this run, so a fork is
	// known as one (its contributors list carries its parent's authors). A
	// repo that answers not found, or cannot be read, keeps what is stored and
	// is never written []: a missing repo is not "no contributors".
	const contribDue = new Map<string, Row[]>();
	for (const r of byPriority) {
		const a = r.repoFullName ? activity.get(r.repoFullName) : undefined;
		const at = stored.get(r.entryKey)?.contributorsReadAt;
		if (
			!r.repoFullName ||
			a?.state !== "read" ||
			(at && Date.now() - Date.parse(at) < CONTRIBUTORS_MAX_AGE_MS)
		)
			continue;
		contribDue.set(r.repoFullName, [
			...(contribDue.get(r.repoFullName) ?? []),
			r,
		]);
	}
	const contribRun = {
		read: 0,
		missing: 0,
		failed: 0,
		forks: 0,
		rateLimited: false,
	};
	const contribBatch = [...contribDue.keys()].slice(0, CONTRIBUTORS_MAX_REPOS);
	const contribLogins = new Set<string>();
	if (!contribDue.size) {
		console.log("\nrepo contributors: none due");
	} else if (!ghToken) {
		console.log(
			`\nrepo contributors: ${contribDue.size} repos due, not read (GITHUB_TOKEN is not set)`,
		);
	} else {
		const gh = createGh(ghToken);
		await pool(contribBatch, 4, async (repo) => {
			if (contribRun.rateLimited) return;
			const a = activity.get(repo);
			const fork = a?.state === "read" ? a.fork : undefined;
			try {
				const c = await fetchRepoContributors(gh, repo, fork);
				if (c.state === "read") {
					for (const r of contribDue.get(repo) ?? []) {
						r.contributors = c.logins;
						r.contributorsReadAt = now;
					}
					for (const l of c.logins) contribLogins.add(l);
					if (fork) contribRun.forks++;
				}
				if (c.state === "error") {
					contribRun.failed++;
					console.error(`  ✗ ${repo}: ${c.note}`);
				} else contribRun[c.state]++;
			} catch (e) {
				if (e instanceof RateLimitError) contribRun.rateLimited = true;
				else {
					contribRun.failed++;
					console.error(`  ✗ ${repo}: ${(e as Error).message}`);
				}
			}
		});
		console.log(
			`\nrepo contributors: ${contribDue.size} repos due, ${contribBatch.length} this run: ${contribRun.read} read (${contribRun.forks} forks, read as the commits their parent does not hold), ${contribRun.missing} not found, ${contribRun.failed} could not be read (stored lists kept); ${contribLogins.size} distinct human accounts${contribRun.rateLimited ? "; GitHub rate limit reached, the rest wait for the next run" : ""}`,
		);
	}

	// ── 9. commits by the event's end ────────────────────────────────────
	// A contributor who joined a repo after its event closed did not enter
	// it, so /api/builders needs a commit by the event's end day before it
	// lists the build as theirs. Each stored contributor is asked once (a
	// commit dated in the past does not move), and again only when the row's
	// repo link or end date changes. What is stored names everyone asked,
	// null for no commit in time, so a login not asked yet is never read as
	// one who came later. A repo that cannot be read keeps what is stored.
	type CommitsDue = {
		repo: string;
		until: string;
		ask: Set<string>;
		rows: Row[];
	};
	const storedProof = (r: Row) =>
		commitsProofOf({
			...r,
			commitsByEventEnd: stored.get(r.entryKey)?.commitsByEventEnd,
		});
	const commitsDue = new Map<string, CommitsDue>();
	for (const r of byPriority) {
		const logins = r.contributors ?? stored.get(r.entryKey)?.contributors;
		const until = eventEndDay(r.endedAt);
		// An event still running is left: a commit can yet land by its end.
		if (!r.repoFullName || !until || until >= now.slice(0, 10) || !logins)
			continue;
		const proof = storedProof(r);
		// The repo's owner is listed by ownership (BUILDER_BUILD_BASES) and
		// is not asked: 914 of the 4,675 stored contributors on 2026-12-11.
		const owner = r.repoFullName.split("/")[0];
		const ask = logins.filter(
			(l) => l !== owner && (!proof || !(l in proof.commits)),
		);
		if (!ask.length) continue;
		const key = `${r.repoFullName}|${until}`;
		const g = commitsDue.get(key) ?? {
			repo: r.repoFullName,
			until,
			ask: new Set<string>(),
			rows: [],
		};
		for (const l of ask) g.ask.add(l);
		g.rows.push(r);
		commitsDue.set(key, g);
	}
	const commitsRun = {
		read: 0,
		missing: 0,
		failed: 0,
		asked: 0,
		inTime: 0,
		rateLimited: false,
	};
	// A repo with more contributors than the run has calls left is asked in
	// parts over several runs.
	const commitsBatch: Array<{ g: CommitsDue; ask: string[] }> = [];
	for (const g of commitsDue.values()) {
		const ask = [...g.ask].slice(0, COMMITS_MAX_CALLS - commitsRun.asked);
		if (!ask.length) break;
		commitsBatch.push({ g, ask });
		commitsRun.asked += ask.length;
	}
	if (!commitsDue.size) {
		console.log("\ncommits by event end: none due");
	} else if (!ghToken) {
		console.log(
			`\ncommits by event end: ${commitsDue.size} repos due, not read (GITHUB_TOKEN is not set)`,
		);
	} else {
		const gh = createGh(ghToken);
		await pool(commitsBatch, 4, async ({ g, ask }) => {
			if (commitsRun.rateLimited) return;
			try {
				const c = await fetchCommitsBy(gh, g.repo, ask, `${g.until}T23:59:59Z`);
				if (c.state === "read") {
					for (const r of g.rows)
						r.commitsByEventEnd = {
							repo: g.repo,
							until: g.until,
							readAt: now,
							commits: { ...storedProof(r)?.commits, ...c.commits },
						};
					commitsRun.inTime += Object.values(c.commits).filter(Boolean).length;
				}
				if (c.state === "error") {
					commitsRun.failed++;
					console.error(`  ✗ ${g.repo}: ${c.note}`);
				} else commitsRun[c.state]++;
			} catch (e) {
				if (e instanceof RateLimitError) commitsRun.rateLimited = true;
				else {
					commitsRun.failed++;
					console.error(`  ✗ ${g.repo}: ${(e as Error).message}`);
				}
			}
		});
		console.log(
			`\ncommits by event end: ${commitsDue.size} repos due, ${commitsBatch.length} this run (${commitsRun.asked} contributors to ask): ${commitsRun.read} read, ${commitsRun.missing} not found, ${commitsRun.failed} could not be read (stored values kept); ${commitsRun.inTime} contributors had a commit by the day their event ended${commitsRun.rateLimited ? "; GitHub rate limit reached, the rest wait for the next run" : ""}`,
		);
	}

	// ── 7. categories ────────────────────────────────────────────────────
	// Measured before it is trusted: every typed directory project is sorted
	// from its neighbours without itself, over the k/cut grid, and categories
	// are written only with a setting that clears MIN_PRECISION.
	let categoriesOk = false;
	try {
		const projects = await payload.find({
			collection: "projects",
			pagination: false,
			depth: 0,
			select: { slug: true, status: true, types: true, embedding: true },
		});
		const labeled: Labeled[] = [];
		const typesBySlug = new Map<string, string[]>();
		for (const p of projects.docs as Array<{
			slug: string;
			status?: string;
			types?: string[] | null;
			embedding?: unknown;
		}>) {
			typesBySlug.set(p.slug, p.types ?? []);
			const vec = unit(p.embedding);
			if (p.status === "Draft" || !p.types?.length || !vec) continue;
			labeled.push({ id: p.slug, vec, types: p.types });
		}
		// Calibrated on the directory's own hand-set types: every type gets the
		// cut with the best F1 among those where it is right MIN_PRECISION of
		// the time, and the k with the best overall F1 that clears the floor is
		// used.
		const { best, all } = bestCalibration(labeled);
		console.log(
			`\ncategories: ${labeled.length} hand-typed directory projects to learn from; each type gets its own cut (precision ${MIN_PRECISION}+, ${MIN_SUPPORT}+ examples), leave-one-out:`,
		);
		for (const c of all)
			console.log(
				`  k=${String(c.k).padStart(2)}  precision ${c.precision.toFixed(3)}  recall ${c.recall.toFixed(3)}  f1 ${c.f1.toFixed(3)}  covered ${c.covered.toFixed(3)}  types assignable ${c.cuts.size}${c === best ? "  <- used" : ""}`,
			);
		if (best) {
			console.log(
				"  per type at the used k (support, cut, precision, recall):",
			);
			for (const t of best.types)
				console.log(
					`    ${t.type.padEnd(16)} ${String(t.support).padStart(4)}  ${t.cut == null ? "  -" : t.cut.toFixed(1)}  ${t.cut == null ? "never assigned" : `${t.precision.toFixed(2)}  ${t.recall.toFixed(2)}`}`,
				);
		}
		if (!best) {
			console.error(
				`  ✗ no k reaches precision ${MIN_PRECISION}: categories not written`,
			);
		} else {
			const method = `nearest directory projects, k=${best.k}, a cut per type set at precision ${MIN_PRECISION}+ (${best.cuts.size} types assignable); leave-one-out on ${labeled.length} hand-typed directory projects: precision ${best.precision}, recall ${best.recall}`;
			const measured = new Map(best.types.map((t) => [t.type, t]));
			let sorted = 0;
			let agree = 0;
			let linkedChecked = 0;
			const sample: string[] = [];
			for (const r of byPriority) {
				const old = stored.get(r.entryKey);
				const vec = unit(r.embedding ?? old?.embedding);
				if (!vec) continue;
				const cats = assignTypes(
					typeScores(neighbours(vec, labeled, best.k), best.k),
					best.cuts,
				).map((c) => {
					const m = measured.get(c.type);
					return m ? { ...c, precision: m.precision, recall: m.recall } : c;
				});
				r.categories = cats;
				r.categoriesAt = now;
				r.categoriesMethod = method;
				sorted++;
				// The few builds linked to a directory project are a check on the
				// submission side: does the top type match the project's own?
				const own = r.projectSlug ? typesBySlug.get(r.projectSlug) : undefined;
				if (own?.length && cats.length) {
					linkedChecked++;
					if (own.includes(cats[0].type)) agree++;
				}
				if (r.isWinner && sample.length < 30)
					sample.push(
						`  ${(r.name ?? "").slice(0, 34).padEnd(34)} ${cats.map((c) => `${c.type} ${c.score}`).join(", ") || "(none above the cut)"}`,
					);
			}
			const tally = new Map<string, number>();
			for (const r of rows.values())
				for (const c of (r.categories as Array<{ type: string }> | undefined) ??
					[])
					tally.set(c.type, (tally.get(c.type) ?? 0) + 1);
			const none = [...rows.values()].filter(
				(r) => Array.isArray(r.categories) && !r.categories.length,
			).length;
			console.log(
				`  sorted ${sorted} submissions (${none} with no type above the cut); linked builds whose top type is their project's own: ${agree} of ${linkedChecked}`,
			);
			console.log(
				`  submissions per type: ${[...tally]
					.sort((a, b) => b[1] - a[1])
					.map(([t, n]) => `${t} ${n}`)
					.join(", ")}`,
			);
			console.log("  winners, first 30:");
			for (const line of sample) console.log(line);
			categoriesOk = sorted > 0;
		}
	} catch (e) {
		console.error(
			`\n✗ categories: could not run (${(e as Error).message}); stored categories kept`,
		);
	}

	// ── diff ─────────────────────────────────────────────────────────────
	const creates: Row[] = [];
	const updates: {
		id: string;
		key: string;
		data: Record<string, unknown>;
		changed: string[];
	}[] = [];
	const fieldChanges = new Map<string, number>();
	for (const r of rows.values()) {
		const old = stored.get(r.entryKey);
		if (!old) {
			creates.push({ ...r, firstSeenAt: now });
			continue;
		}
		const changed = FIELDS.filter((f) => f in r && !same(r[f], old[f]));
		for (const f of changed)
			fieldChanges.set(f, (fieldChanges.get(f) ?? 0) + 1);
		// A curated row's own fields are the import's: only derived ones go.
		updates.push({
			id: old.id,
			key: r.entryKey,
			data: curated.has(r.entryKey) ? derivedOnly(r) : r,
			changed,
		});
	}
	const notListed = [...stored.keys()].filter((k) => !rows.has(k)).length;
	console.log(
		`\n${rows.size} builds read (${curated.size} curated rows, derived fields only): ${creates.length} new, ${updates.filter((u) => u.changed.length).length} changed, ${updates.filter((u) => !u.changed.length).length} unchanged; ${notListed} stored builds not listed this run (kept)`,
	);
	if (fieldChanges.size)
		console.log(
			`changed fields: ${[...fieldChanges].map(([f, n]) => `${f} ${n}`).join(", ")}`,
		);
	const linked = [...rows.values()]
		.filter((r) => r.projectSlug)
		.sort((a, b) => Number(!!b.isWinner) - Number(!!a.isWinner));
	console.log(
		`\n${linked.length} builds link to a directory project (${linked.filter((r) => r.isWinner).length} winners; ${linked.filter((r) => r.projectLinkBasis === "website").length} by website, ${linked.filter((r) => r.projectLinkBasis === "owner-and-name").length} by owner and name, ${linked.filter((r) => r.projectLinkBasis?.startsWith("moved-")).length} through a renamed or transferred repo, ${linked.filter((r) => r.projectLinkBasis === "scf-page-and-name").length} by name and SCF page, ${linked.filter((r) => r.projectLinkBasis === "submission-links-and-name").length} by name and the submission's own links, ${linked.filter((r) => r.projectLinkBasis === "curated").length} by a curated record, the rest by repo); ${ambiguous} builds' repos are listed by more than one project and stay unlinked`,
	);
	// Every link change from the diff above, old to new, for every rule; a
	// stored link left unlinked is named as dropped, with why. A drop never
	// fails the run: a page edit is a normal reading, read it here.
	const linkLines = updates
		.filter(
			(u) =>
				u.changed.includes("projectSlug") ||
				u.changed.includes("projectLinkBasis"),
		)
		.map((u) =>
			linkChangeLine(
				u.key,
				stored.get(u.key) ?? {},
				u.data as Row,
				dropWhy.get(u.key),
			),
		)
		.filter((l): l is string => !!l);
	console.log(
		`link changes: ${linkLines.length} rows; ${linkLines.filter((l) => l.startsWith("  dropped ")).length} stored links dropped`,
	);
	for (const l of linkLines) console.log(l);
	// Curated records first, then the newest rules: page rules, a moved
	// repo, then owner and name.
	const isPage = (b?: string | null) =>
		(PAGE_LINK_BASES as readonly unknown[]).includes(b);
	const rank = (b?: string | null) =>
		b === "curated"
			? 4
			: isPage(b)
				? 3
				: b?.startsWith("moved-")
					? 2
					: b === "owner-and-name"
						? 1
						: 0;
	linked.sort((a, b) => rank(b.projectLinkBasis) - rank(a.projectLinkBasis));
	for (const r of linked.slice(0, 80))
		console.log(
			`  ${r.isWinner ? "winner" : "      "} ${(r.name ?? "").slice(0, 40).padEnd(40)} ${isPage(r.projectLinkBasis) ? `${r.projectLinkBasis}` : r.projectLinkBasis === "website" ? `site ${siteKeyOf(r.demoUrl)}` : r.projectLinkBasis === "owner-and-name" ? `owner+name ${r.githubUrl}` : r.projectLinkBasis?.startsWith("moved-") ? `${r.projectLinkBasis} ${r.repoFullName} now ${r.repoCurrentFullName}` : r.repoFullName} -> ${r.projectSlug}`,
		);

	if (!EXECUTE) {
		await ensureBuildIdIndex();
		await ensureVectorIndex();
		console.log("\ndry run: nothing written. Re-run with --execute to upsert.");
		return;
	}

	// Before any write: a submission's second event row needs buildId plain.
	// If that cannot be confirmed, write nothing: the creates would only fail
	// as duplicates, and a half-written run is worse than a skipped one.
	if (!(await ensureBuildIdIndex())) {
		console.error("✗ buildId index not confirmed plain: nothing written.");
		process.exitCode = 2;
		return;
	}

	// ── write, then read back ────────────────────────────────────────────
	let failed = 0;
	const sent = new Map<string, Record<string, unknown>>();
	const writes = [
		...creates.map((data) => ({
			id: null as string | null,
			key: data.entryKey,
			data: data as Record<string, unknown>,
		})),
		...updates.map((u) => ({
			id: u.id as string | null,
			key: u.key,
			data: u.data,
		})),
	];
	await pool(writes, 4, async ({ id, key, data }) => {
		try {
			if (id)
				await payload.update({
					collection: "hackathon-builds",
					id,
					data,
					context: { internal: true },
				});
			else
				await payload.create({
					collection: "hackathon-builds",
					data: data as Omit<HackathonBuild, "id" | "updatedAt" | "createdAt">,
					context: { internal: true },
				});
			sent.set(key, data);
		} catch (e) {
			failed++;
			console.error(
				`  ✗ ${key}: write failed: ${String((e as Error).message).slice(0, 120)}`,
			);
		}
	});
	console.log(
		`\nwrote ${sent.size} row(s) (${creates.length} new); ${failed} write(s) threw`,
	);

	console.log("\n── Read-back ──");
	const docs = (r: { docs: unknown[] }) => r.docs as Record<string, unknown>[];
	const fields = [...new Set([...sent.values()].flatMap(Object.keys))];
	const mismatches = await verifyWrites(
		sent,
		async (keys) =>
			new Map(
				docs(
					await payload.find({
						collection: "hackathon-builds",
						where: { entryKey: { in: keys } },
						limit: keys.length,
						depth: 0,
						context: { includeSecurityHeld: true },
					}),
				).map((d) => [String(d.entryKey), d]),
			),
		fields,
		200,
		async (key) =>
			docs(
				await payload.find({
					collection: "hackathon-builds",
					where: { entryKey: { equals: key } },
					limit: 1,
					depth: 0,
					context: { includeSecurityHeld: true },
				}),
			)[0] ?? null,
	);
	if (mismatches.length) {
		console.error(
			`  ✗ ${mismatches.length} field(s) did NOT persist as sent:\n${formatMismatches(mismatches)}`,
		);
		process.exitCode = 1;
	} else {
		console.log(
			`  ✓ all ${sent.size} row(s) hold the values written (${fields.length} fields)`,
		);
	}
	if (failed) process.exitCode = 1;
	const indexOk = await ensureVectorIndex();
	if ((!indexOk || emb.failed > toEmbed.length / 2) && !process.exitCode) {
		console.error(
			"✗ embeddings or the vector index did not complete. Rows were written; search by meaning needs a re-run.",
		);
		process.exitCode = 2;
	}
	if (eventSync.failed > eventSync.read && !process.exitCode) {
		console.error(
			"✗ most event pages could not be read. Submissions were written; the events need a re-run.",
		);
		process.exitCode = 2;
	}
	if (!categoriesOk && !process.exitCode) {
		console.error(
			"✗ categories were not written this run (see the categories section). Rows were written; the analyze category facet keeps the stored values.",
		);
		process.exitCode = 2;
	}
	if (
		activityRepos.length >= 20 &&
		activityRead === 0 &&
		ghToken &&
		!process.exitCode
	) {
		console.error(
			"✗ no repo activity could be read. Rows were written; activity needs a re-run.",
		);
		process.exitCode = 2;
	}
	if (
		stackBatch.length >= 20 &&
		stackRun.failed > stackBatch.length / 2 &&
		!process.exitCode
	) {
		console.error(
			`✗ ${stackRun.failed} of ${stackBatch.length} repos could not be read. Rows were written; the stacks need a re-run.`,
		);
		process.exitCode = 2;
	}
	if (
		contribBatch.length >= 20 &&
		contribRun.failed > contribBatch.length / 2 &&
		!process.exitCode
	) {
		console.error(
			`✗ ${contribRun.failed} of ${contribBatch.length} repos' contributors could not be read. Rows were written; the contributors need a re-run.`,
		);
		process.exitCode = 2;
	}
	if (
		commitsBatch.length >= 20 &&
		commitsRun.failed > commitsBatch.length / 2 &&
		!process.exitCode
	) {
		console.error(
			`✗ ${commitsRun.failed} of ${commitsBatch.length} repos' commits by event end could not be read. Rows were written; the commits need a re-run.`,
		);
		process.exitCode = 2;
	}
	if (due.size >= 20 && detail.failed > due.size / 2 && !process.exitCode) {
		console.error(
			`✗ ${detail.failed} of ${due.size} submission pages could not be read. Rosters were written; the pages need a re-run.`,
		);
		process.exitCode = 2;
	}
}

// exitCode, not exit(0): a failed write, a read-back mismatch or an
// instrument failure sets it above, and exit(0) would stomp it.
main()
	.then(() => exitAfterFlush(process.exitCode ?? 0))
	.catch((e) => {
		console.error("Fatal:", e);
		process.exit(1);
	});
