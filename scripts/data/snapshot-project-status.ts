/**
 * Daily snapshot of every published project as the directory serves it, and
 * the lifecycle report computed from every snapshot so far.
 *
 * The directory keeps current state only. This is the dated history that
 * makes "alive N days after launch" measurable, from the first snapshot on.
 *
 *   pnpm exec tsx scripts/data/snapshot-project-status.ts              dry run: counts and the headline
 *   ... --rows <file>   also write each row's launched state and active evidence
 *   pnpm exec tsx scripts/data/snapshot-project-status.ts --execute    write today's snapshot and the report
 *   add --with-listed-dates to read each project's first-listed date from the
 *   database (the lane does); without it the date is carried from the latest
 *   snapshot that has it.
 *
 * Writes data/snapshots/projects/<YYYY-MM-DD>.json.gz and
 * data/snapshots/projects/lifecycle-report.json. A page that cannot be read
 * aborts the run: a snapshot missing projects would read as deaths.
 */
import "../load-env";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { ACTIVE_GOLDEN, GOLDEN_RULES } from "../../src/data/active-golden";
import { APP_RELEASES } from "../../src/data/app-releases";
import { OPERATING_PAGES } from "../../src/data/operating-pages";
import { OWN_ACCOUNTS } from "../../src/data/own-accounts";
import { REPO_NOT_STELLAR } from "../../src/data/repo-not-stellar";
import {
	instanceKey,
	readLedgerEntries,
} from "../../src/lib/contract-ownership";
import {
	activeEvidence,
	isLaunched,
	isPreLaunch,
	issuanceDates,
	lifecycleMetrics,
	type Snapshot,
	type SnapshotRow,
	TOKEN_KINDS,
} from "../../src/lib/lifecycle-metrics";
import { onchainReadingOf } from "../../src/lib/onchain-use";
import { NON_PROJECT_CATEGORIES } from "../../src/lib/project-types";
import { exitAfterFlush } from "../lib/exit-after-flush";

const API = "https://stellarlight.xyz/api/projects/search";
const DIR = "data/snapshots/projects";
const EXECUTE = process.argv.includes("--execute");
const WITH_LISTED = process.argv.includes("--with-listed-dates");
const FIELDS =
	"slug,status,statusBasis,statusAsOf,lifecycle,lastActivityAt,scfAwarded,scfAwardedRounds,deployment,category,repos,onchain,tvlUSD,tvlAsOf";

// biome-ignore lint/suspicious/noExplicitAny: the API's JSON
async function getJson(url: string): Promise<any> {
	let last: unknown;
	for (let attempt = 1; attempt <= 4; attempt++) {
		try {
			const r = await fetch(url, {
				headers: { "User-Agent": "stellarlight-snapshot" },
				signal: AbortSignal.timeout(30_000),
			});
			// A 400 is how the route lists its valid statuses.
			if (r.ok || r.status === 400) return await r.json();
			last = new Error(`${r.status} ${url}`);
		} catch (e) {
			last = e;
		}
		await new Promise((s) => setTimeout(s, 2000 * attempt));
	}
	throw last;
}

const day = (s: unknown) =>
	typeof s === "string" && s.length >= 10 ? s.slice(0, 10) : null;

export async function servedProjects(): Promise<{
	rows: SnapshotRow[];
	byStatus: Record<string, number>;
	/** Accounts the on-chain map proves are the project's own (strong tier,
	 * own-account evidence, not shared, not ended), by slug. */
	ownAccounts: Map<string, string[]>;
}> {
	const probe = await getJson(`${API}?status=__list__&limit=1`);
	const statuses: string[] = probe.validStatuses ?? [];
	if (!statuses.length) throw new Error("could not read the valid statuses");
	const rows: SnapshotRow[] = [];
	const byStatus: Record<string, number> = {};
	const ownAccounts = new Map<string, string[]>();
	for (const status of statuses) {
		// biome-ignore lint/suspicious/noExplicitAny: the API's JSON
		const got: any[] = [];
		let offset = 0;
		let total = Number.POSITIVE_INFINITY;
		let partial = false;
		while (offset < total) {
			const d = await getJson(
				`${API}?status=${encodeURIComponent(status)}&limit=100&offset=${offset}&fields=${FIELDS}`,
			);
			const page = d.projects ?? d.results ?? [];
			total = d.meta?.counts?.total ?? 0;
			if (d.meta?.partial === true) partial = true;
			got.push(...page);
			if (!page.length) break;
			offset += page.length;
		}
		// A partial page with its count intact lost a decoration read (repos,
		// activity): its rows are not what the directory serves, so not stored.
		if (partial || got.length !== total)
			throw new Error(
				partial
					? `${status}: read ${got.length} rows, but a page was partial (a backend read failed), so its rows are uncounted or incomplete`
					: `${status}: read ${got.length} of ${total}`,
			);
		byStatus[status] = got.length;
		for (const p of got) {
			rows.push({
				slug: p.slug,
				status: p.status ?? status,
				basis: p.statusBasis ?? null,
				asOf: day(p.statusAsOf),
				wasLive:
					typeof p.lifecycle?.wasLive === "boolean"
						? p.lifecycle.wasLive
						: null,
				lastActivity: day(p.lastActivityAt),
				scf: p.scfAwarded === true,
				scfRounds: (p.scfAwardedRounds ?? [])
					.filter((n: unknown): n is number => typeof n === "number" && n > 0)
					.sort((a: number, b: number) => a - b),
				network: p.deployment?.network ?? null,
				networkBasis: p.deployment?.basis ?? null,
				category: p.category ?? null,
				repos: Array.isArray(p.repos) ? p.repos.length : 0,
				listed: null,
				onchain: onchainReadingOf(p.onchain),
				tvl: typeof p.tvlUSD === "number" ? p.tvlUSD : null,
				tvlAsOf: day(p.tvlAsOf),
			});
			const own = (Array.isArray(p.onchain?.accounts) ? p.onchain.accounts : [])
				.filter(
					// biome-ignore lint/suspicious/noExplicitAny: the API's JSON
					(a: any) =>
						a?.tier === "strong" &&
						Array.isArray(a.evidence) &&
						a.evidence.includes("own-account") &&
						!a.sharedWithinFamily &&
						!a.endedAt &&
						typeof a.address === "string",
				)
				// biome-ignore lint/suspicious/noExplicitAny: the API's JSON
				.map((a: any) => a.address as string);
			if (own.length) ownAccounts.set(p.slug, own);
		}
	}
	return { rows, byStatus, ownAccounts };
}

/** slug → first-listed date (provenance.firstSeenAt, else the row's creation). */
/**
 * Newest release per listed project, from Apple's lookup API (one call per
 * storefront) and the npm registry. A store that does not answer leaves its
 * projects without a release for the day and says so: it never aborts the
 * snapshot, because a missing release only undercounts.
 */
/** The day each listed company's own page last showed its Stellar product:
 * today when it answers and still carries the text, or its announcement day. */
export async function operatingPageDates(
	today: string,
): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	// Eight reads at a time: one slow page waits out its own timeout only.
	const queue = [...OPERATING_PAGES];
	const read = async (p: (typeof OPERATING_PAGES)[number]) => {
		try {
			const r = await fetch(p.url, {
				headers: { "User-Agent": "stellarlight-snapshot" },
				signal: AbortSignal.timeout(30_000),
			});
			if (!r.ok) throw new Error(`${r.status}`);
			if (!(await r.text()).includes(p.match)) {
				console.log(`  operating: ${p.url} no longer carries "${p.match}"`);
				return;
			}
			const d = p.at ?? today;
			if (!out.has(p.slug) || d > (out.get(p.slug) as string))
				out.set(p.slug, d);
		} catch (e) {
			console.log(
				`  operating: ${p.url} could not be read: ${(e as Error).message}`,
			);
		}
	};
	await Promise.all(
		Array.from({ length: 8 }, async () => {
			for (let p = queue.shift(); p; p = queue.shift()) await read(p);
		}),
	);
	return out;
}

export async function releaseDates(): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	const keep = (slug: string, at: unknown) => {
		const d = day(at);
		if (d && (!out.has(slug) || d > (out.get(slug) as string)))
			out.set(slug, d);
	};
	const byCountry = new Map<string, Array<{ slug: string; id: number }>>();
	for (const a of APP_RELEASES)
		if (a.store === "appstore")
			byCountry.set(a.country, [...(byCountry.get(a.country) ?? []), a]);
	for (const [country, apps] of byCountry) {
		try {
			const d = await getJson(
				`https://itunes.apple.com/lookup?country=${country}&id=${apps.map((a) => a.id).join(",")}`,
			);
			for (const r of d.results ?? []) {
				const app = apps.find((a) => a.id === r.trackId);
				if (app) keep(app.slug, r.currentVersionReleaseDate);
			}
			const missing = apps.filter(
				(a) => !d.results?.some((r: { trackId: number }) => r.trackId === a.id),
			);
			if (missing.length)
				console.log(
					`  releases: App Store (${country}) did not list ${missing.map((a) => a.slug).join(", ")}`,
				);
		} catch (e) {
			console.log(
				`  releases: App Store (${country}) could not be read: ${(e as Error).message}`,
			);
		}
	}
	for (const a of APP_RELEASES) {
		if (a.store !== "changelog") continue;
		try {
			const r = await fetch(a.source, {
				headers: { "User-Agent": "stellarlight-snapshot" },
				signal: AbortSignal.timeout(30_000),
			});
			if (!r.ok) throw new Error(`${r.status}`);
			// The newest entry is the first dated version heading.
			const m = (await r.text()).match(
				/^## v[\d.]+:\s*(\d{1,2} [A-Z][a-z]+ \d{4})\s*$/m,
			);
			if (m) keep(a.slug, new Date(`${m[1]} UTC`).toISOString());
			else console.log(`  releases: ${a.source} has no dated version heading`);
		} catch (e) {
			console.log(
				`  releases: ${a.source} could not be read: ${(e as Error).message}`,
			);
		}
	}
	for (const a of APP_RELEASES) {
		if (a.store !== "github") continue;
		try {
			const d = await getJson(
				`https://api.github.com/repos/${a.repo}/releases?per_page=1`,
			);
			keep(a.slug, d[0]?.published_at);
		} catch (e) {
			console.log(
				`  releases: GitHub ${a.repo} could not be read: ${(e as Error).message}`,
			);
		}
	}
	for (const a of APP_RELEASES) {
		if (a.store !== "npm") continue;
		try {
			const d = await getJson(
				`https://registry.npmjs.org/${a.name.replace("/", "%2F")}`,
			);
			keep(a.slug, d.time?.[d["dist-tags"]?.latest]);
		} catch (e) {
			console.log(
				`  releases: npm ${a.name} could not be read: ${(e as Error).message}`,
			);
		}
	}
	return out;
}

/**
 * Newest commit per project across every linked repo in the index (archive
 * tier left out, as the search page leaves it out). The search page's own
 * lastActivityAt comes from one capped repo read per page of projects, so a
 * project with many repos can crowd another's out of it. A failed read keeps
 * the served value and says so.
 */
export async function repoCommitDates(
	today: string,
): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	const since = new Date(Date.parse(today) - 400 * 86_400_000).toISOString();
	try {
		for (let page = 1; page < 100; page++) {
			const d = await getJson(
				`https://stellarlight.xyz/api/repos?where[projectSlug][exists]=true&where[tier][not_equals]=archive&where[lastCommitAt][greater_than]=${since}&select[projectSlug]=true&select[lastCommitAt]=true&depth=0&limit=500&page=${page}`,
			);
			for (const r of d.docs ?? []) {
				const at = day(r.lastCommitAt);
				if (r.projectSlug && at && at > (out.get(r.projectSlug) ?? ""))
					out.set(r.projectSlug, at);
			}
			if (!d.hasNextPage) break;
		}
	} catch (e) {
		console.log(
			`  repos: the repo index could not be read, served dates kept: ${(e as Error).message}`,
		);
		return new Map();
	}
	return out;
}

/**
 * Newest operation each project's own accounts sent themselves (a payment,
 * an offer, a contract call), from Horizon. Incoming payments do not count:
 * anyone can send dust to an account. An account Horizon will not answer for
 * within the time budget is left unread and logged, never read as idle.
 */
export async function accountActivityDates(
	own: Map<string, string[]>,
	budgetMs = 6 * 60_000,
): Promise<{ dates: Map<string, string>; read: number; unread: number }> {
	const dates = new Map<string, string>();
	const jobs = [...own].flatMap(([slug, accts]) =>
		accts.map((a) => ({ slug, a })),
	);
	const stop = Date.now() + budgetMs;
	let read = 0;
	let unread = 0;
	const worker = async () => {
		for (let j = jobs.shift(); j; j = jobs.shift()) {
			if (Date.now() > stop) {
				unread++;
				continue;
			}
			try {
				const d = await getJson(
					`https://horizon.stellar.org/accounts/${j.a}/operations?order=desc&limit=200`,
				);
				const mine = (d._embedded?.records ?? []).find(
					(o: { source_account?: string }) => o.source_account === j.a,
				);
				const at = day(mine?.created_at);
				if (at && at > (dates.get(j.slug) ?? "")) dates.set(j.slug, at);
				read++;
			} catch {
				unread++;
			}
		}
	};
	// Two at a time: four drew Horizon's rate limit on 12 of 101 accounts.
	await Promise.all([1, 2].map(worker));
	return { dates, read, unread };
}

/** Per slug, the day its newest contract instance write closed. One
 * getLedgerEntries pass over every contract the rows hold, then one Horizon
 * ledger read per distinct newest ledger. Empty when the RPC could not be read:
 * nothing is claimed. */
export async function contractWriteDates(
	rows: SnapshotRow[],
): Promise<Map<string, string>> {
	const ids = rows.flatMap((r) =>
		(r.onchain?.contracts ?? [])
			.filter((c) => c.token !== "sac")
			.map((c) => ({ slug: r.slug, id: c.id })),
	);
	const entries = await readLedgerEntries(ids.map((x) => instanceKey(x.id)));
	if (!entries) {
		console.log("contract writes: the RPC could not be read, none claimed");
		return new Map();
	}
	const newest = new Map<string, number>();
	for (const { slug, id } of ids) {
		const seq = entries.get(instanceKey(id))?.lastModifiedLedgerSeq;
		if (seq && seq > (newest.get(slug) ?? 0)) newest.set(slug, seq);
	}
	const closed = new Map<number, string | null>();
	const out = new Map<string, string>();
	for (const [slug, seq] of newest) {
		if (!closed.has(seq)) {
			try {
				const l = await getJson(`https://horizon.stellar.org/ledgers/${seq}`);
				closed.set(seq, day(l.closed_at));
			} catch {
				closed.set(seq, null);
			}
		}
		const at = closed.get(seq);
		if (at) out.set(slug, at);
	}
	return out;
}

async function listedDates(): Promise<Map<string, string>> {
	const { getPayload } = await import("payload");
	const configPromise = (await import("../../src/payload.config")).default;
	const payload = await getPayload({ config: await configPromise });
	const res = await payload.find({
		collection: "projects",
		limit: 0,
		pagination: false,
		depth: 0,
		select: { slug: true, provenance: true, createdAt: true },
	});
	const m = new Map<string, string>();
	for (const d of res.docs as Array<{
		slug?: string;
		provenance?: { firstSeenAt?: string | null } | null;
		createdAt?: string;
	}>) {
		const listed = day(d.provenance?.firstSeenAt) ?? day(d.createdAt);
		if (d.slug && listed) m.set(d.slug, listed);
	}
	return m;
}

function loadHistory(): Snapshot[] {
	let files: string[] = [];
	try {
		files = readdirSync(DIR).filter((f) =>
			/^\d{4}-\d{2}-\d{2}\.json\.gz$/.test(f),
		);
	} catch {
		return [];
	}
	return files.map((f) => {
		const doc = JSON.parse(gunzipSync(readFileSync(`${DIR}/${f}`)).toString());
		return { date: doc.meta.date, projects: doc.projects } as Snapshot;
	});
}

async function main() {
	const today = new Date().toISOString().slice(0, 10);
	const { rows, byStatus, ownAccounts } = await servedProjects();
	const unique = new Set(rows.map((r) => r.slug)).size;
	if (unique !== rows.length)
		throw new Error(
			`${rows.length - unique} duplicate slug(s) across statuses`,
		);

	const history = loadHistory().filter((s) => s.date !== today);
	let listedFrom = "none";
	if (WITH_LISTED) {
		const m = await listedDates();
		for (const r of rows) r.listed = m.get(r.slug) ?? null;
		listedFrom = "database";
	} else {
		const prior = [...history]
			.sort((a, b) => b.date.localeCompare(a.date))
			.find((s) => s.projects.some((p) => p.listed));
		if (prior) {
			const m = new Map(prior.projects.map((p) => [p.slug, p.listed]));
			for (const r of rows) r.listed = m.get(r.slug) ?? null;
			listedFrom = `carried from ${prior.date}`;
		}
	}
	const commits = await repoCommitDates(today);
	for (const r of rows) {
		const c = commits.get(r.slug);
		if (c && c > (r.lastActivity ?? "")) r.lastActivity = c;
	}
	// A company's repos that are not its Stellar product date nothing here.
	for (const r of rows) if (REPO_NOT_STELLAR[r.slug]) r.lastActivity = null;
	console.log(
		`repo commits read: ${commits.size} projects from the repo index`,
	);
	// The asset's issuer is the project's own account: an operation it sends
	// (a mint, a clawback, a payment) is the project acting.
	for (const r of rows) {
		const iss = r.onchain?.asset?.issuer;
		if (!iss) continue;
		const own = ownAccounts.get(r.slug) ?? [];
		if (!own.includes(iss)) ownAccounts.set(r.slug, [...own, iss]);
	}
	// Accounts a project names as its own that the on-chain map does not hold.
	for (const a of OWN_ACCOUNTS) {
		const own = ownAccounts.get(a.slug) ?? [];
		if (!own.includes(a.address)) ownAccounts.set(a.slug, [...own, a.address]);
	}
	const launched = new Map(
		[...ownAccounts].filter(([slug]) => {
			const r = rows.find((x) => x.slug === slug);
			return r && isLaunched(r);
		}),
	);
	const acct = await accountActivityDates(launched);
	for (const r of rows) r.lastAccountActivity = acct.dates.get(r.slug) ?? null;
	console.log(
		`own accounts read: ${acct.read}, unread: ${acct.unread}, for ${launched.size} launched projects`,
	);
	const releases = await releaseDates();
	for (const r of rows) r.lastRelease = releases.get(r.slug) ?? null;
	console.log(
		`releases read: ${releases.size} of ${new Set(APP_RELEASES.map((a) => a.slug)).size} listed projects`,
	);
	const operating = await operatingPageDates(today);
	for (const r of rows) r.lastOperatingPage = operating.get(r.slug) ?? null;
	console.log(
		`operating pages read: ${operating.size} of ${new Set(OPERATING_PAGES.map((p) => p.slug)).size} listed projects`,
	);
	// A token contract's events are holders moving it: mark them so the active
	// rule never reads a transfer as the project acting.
	for (const r of rows)
		for (const c of r.onchain?.contracts ?? []) {
			const t = TOKEN_KINDS.get(c.id);
			if (t) c.token = t;
		}
	const writes = await contractWriteDates(rows.filter(isLaunched));
	for (const r of rows) r.lastContractWrite = writes.get(r.slug) ?? null;
	console.log(`contract writes read: ${writes.size} projects`);
	const issued = issuanceDates([...history, { date: today, projects: rows }]);
	for (const r of rows) r.lastIssuance = issued.get(r.slug) ?? null;
	rows.sort((a, b) => a.slug.localeCompare(b.slug));

	const snapshot: Snapshot = { date: today, projects: rows };
	const report = lifecycleMetrics([...history, snapshot]);
	const g = report.groups;
	const pct = (n: number, d: number) =>
		d ? `${Math.round((100 * n) / d)}%` : "n/a";
	console.log(
		`snapshot ${today}: ${rows.length} published projects (${Object.entries(
			byStatus,
		)
			.map(([k, v]) => `${k} ${v}`)
			.join(", ")}) · listed dates: ${listedFrom}`,
	);
	for (const [name, c] of [
		["all", g.all],
		["scf", g.scf],
		["non-scf", g.nonScf],
	] as const) {
		console.log(
			`  ${name.padEnd(8)} listed ${c.listed} · launched ${c.launched} · marked live ${c.markedLive} (${pct(c.markedLive, c.launched)}) · live on strong evidence ${c.liveOnStrongEvidence} (${pct(c.liveOnStrongEvidence, c.launched)}) · observed active ${c.observedActive} (${pct(c.observedActive, c.launched)}) · no activity data ${c.noActivityData}`,
		);
	}
	console.log(
		`  history: ${report.snapshots} snapshot(s) since ${report.historyStart}; ${report.survival.windowDays}-day survival available from ${report.survival.availableFrom}`,
	);
	if (report.active)
		console.log(
			`  active by evidence (overlapping): ${Object.entries(
				report.active.byEvidence,
			)
				.map(([k, v]) => `${k} ${v}`)
				.join(", ")}`,
		);
	if (report.building)
		console.log(
			`  building (not launched, dated activity): ${report.building.projects.length}`,
		);
	const bySlug = new Map(rows.map((r) => [r.slug, r]));
	// Launched and active, as the report reads them: retention uses both.
	const verdict = (c: (typeof ACTIVE_GOLDEN)[number]) => {
		const r = bySlug.get(c.slug);
		if (c.notAProject)
			return r && !NON_PROJECT_CATEGORIES.includes(r.category ?? "")
				? "published as a project"
				: null;
		if (!r) return "no row";
		const launched = isLaunched(r);
		if (c.launched !== undefined && launched !== c.launched)
			return `launched ${launched}`;
		const e = activeEvidence(r, today);
		// Not launched: the question is whether it is still being built.
		if (!launched && c.building !== undefined)
			return (e !== null && isPreLaunch(r)) === c.building
				? null
				: `building ${e !== null && isPreLaunch(r)}`;
		return ((launched ? e : null) !== null) === c.active
			? null
			: JSON.stringify(launched ? e : null);
	};
	const misses = ACTIVE_GOLDEN.filter((c) => verdict(c) !== null);
	console.log(
		`  active golden: ${ACTIVE_GOLDEN.length - misses.length} of ${ACTIVE_GOLDEN.length} agree`,
	);
	for (const rule of Object.keys(GOLDEN_RULES)) {
		const cases = ACTIVE_GOLDEN.filter((c) => c.rule === rule);
		const bad = cases.filter((c) => misses.includes(c)).map((c) => c.slug);
		console.log(
			`    rule ${rule}: ${cases.length - bad.length} of ${cases.length}${bad.length ? ` (misses ${bad.join(", ")})` : ""}`,
		);
	}
	for (const c of misses)
		console.log(
			`    MISS ${c.slug}: expected ${c.launched === false ? "not launched, " : ""}${c.building !== undefined && c.launched === false ? (c.building ? "building" : "not building") : c.active ? "active" : "not active"}, rule says ${verdict(c)} (${c.why})`,
		);
	const use = report.onchainUse;
	if (use)
		console.log(
			`  on-chain: ${rows.filter((r) => r.onchain).length} projects with a reading · ${use.readings.length} weekly reading(s) so far · ${Object.entries(
				use.counts,
			)
				.map(([k, v]) => `${k} ${v}`)
				.join(" · ")}`,
		);
	// --rows <file>: each row's launched state and active evidence, for a
	// person or a checking round to read (the dry run writes nothing else).
	const rowsAt = process.argv.indexOf("--rows");
	if (rowsAt > 0 && process.argv[rowsAt + 1]) {
		writeFileSync(
			process.argv[rowsAt + 1],
			JSON.stringify(
				rows.map((r) => ({
					...r,
					launched: isLaunched(r),
					active: isLaunched(r) ? activeEvidence(r, today) : null,
					building: isPreLaunch(r) ? activeEvidence(r, today) : null,
				})),
			),
		);
		console.log(`  rows written to ${process.argv[rowsAt + 1]}`);
	}
	if (!EXECUTE) {
		console.log("\nDRY RUN: nothing written. Re-run with --execute.");
		return;
	}
	mkdirSync(DIR, { recursive: true });
	const takenAt = new Date().toISOString();
	writeFileSync(
		`${DIR}/${today}.json.gz`,
		gzipSync(
			JSON.stringify({
				meta: {
					date: today,
					takenAt,
					source: API,
					byStatus,
					total: rows.length,
					listedFrom,
				},
				projects: rows,
			}),
		),
	);
	writeFileSync(
		`${DIR}/lifecycle-report.json`,
		`${JSON.stringify({ generatedAt: takenAt, source: `${DIR}/*.json.gz`, ...report }, null, "\t")}\n`,
	);
	console.log(
		`\nwrote ${DIR}/${today}.json.gz and ${DIR}/lifecycle-report.json`,
	);
}

// Run only as the lane's entry point: a test imports servedProjects.
if (process.argv[1]?.includes("snapshot-project-status"))
	main()
		.then(() => exitAfterFlush(0))
		.catch((e) => {
			console.error("FATAL:", e);
			process.exit(1);
		});
