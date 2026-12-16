/**
 * Build the SDF cohort bundle (data/cohort/cohort.json.gz.enc) from the
 * checked cohort snapshot files.
 *
 *   COHORT_DATA_KEY=<base64 32 bytes> pnpm exec tsx scripts/build-sdf-cohort.ts \
 *     --cohort <dir with the cohort CSVs, cohort_v2.json and facts-register.md> \
 *     --scf <dir with live_rows.json, scf_membership.json, scf_rounds.json and
 *            paid_split_differences.json> \
 *     --extras <dir with ids.json, status_history.json, hackathon_events.json, hackathon_entries.json, awards.json,
 *               months.json, day180_chain.json and team_and_id_search.json>
 *
 * Read only: nothing is fetched and no database is touched. Statuses come
 * from one read of the live directory (live_rows.json) and paid shares from
 * SCF's own pages. The build stops when its delivery-by-round totals differ
 * from the public /api/projects/scf-rounds totals by anything but the rows
 * listed in paid_split_differences.json. The bundle is
 * encrypted because this repository is public and the cohort is served to
 * named partners only (src/lib/sdf-cohort.ts). Store data about people
 * (contributor counts, app developer names) is left out, and so is every
 * proposed status move: the bundle carries what was measured, not reviews.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
	AWARD_TYPES,
	BANNED_IN_BUNDLE,
	COHORT_FILE,
	type CohortAward,
	type CohortBundle,
	type CohortHackathonEntry,
	type CohortHackathonEvent,
	type CohortId,
	type CohortProject,
	checkpointProblems,
	cohortRetention,
	type Day180Chain,
	decryptBundle,
	encryptBundle,
	type HackathonEntry,
	ID_SEARCH_METHODS,
	ID_SEARCH_STATES,
	JOURNEY_STAGES,
	type JourneyTuple,
	kindsReadable,
	launchPeriodOf,
	liveNowProblems,
	MONTH_FIELDS,
	type MonthTuple,
	outsideCallerOf,
	parseRegister,
	planTypeOf,
	SCF_PAGES_READ_SINCE,
	type ScfPage,
	type StatusChange,
	servedText,
	TEAM_ADDRESS_REASONS,
} from "../src/lib/sdf-cohort";

const arg = (name: string) => {
	const i = process.argv.indexOf(name);
	return i > 0 ? process.argv[i + 1] : undefined;
};
const COHORT = arg("--cohort");
const SCF = arg("--scf");
const EXTRAS = arg("--extras");
const KEY = process.env.COHORT_DATA_KEY?.trim();
if (!COHORT || !SCF || !EXTRAS || !KEY) {
	console.error(
		"usage: COHORT_DATA_KEY=... tsx scripts/build-sdf-cohort.ts --cohort <dir> --scf <dir> --extras <dir>",
	);
	process.exit(2);
}

/** RFC 4180: quoted fields may hold commas, quotes and newlines. */
function parseCsv(text: string): Record<string, string>[] {
	const rows: string[][] = [];
	let row: string[] = [];
	let f = "";
	let q = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (q) {
			if (c !== '"') f += c;
			else if (text[i + 1] === '"') {
				f += '"';
				i++;
			} else q = false;
		} else if (c === '"') q = true;
		else if (c === ",") {
			row.push(f);
			f = "";
		} else if (c === "\n") {
			row.push(f);
			rows.push(row);
			row = [];
			f = "";
		} else if (c !== "\r") f += c;
	}
	if (f || row.length) rows.push([...row, f]);
	const [head, ...body] = rows;
	return body.map((r) =>
		Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])),
	);
}

const csv = (file: string) =>
	new Map(
		parseCsv(readFileSync(join(COHORT, file), "utf8")).map((r) => [r.slug, r]),
	);
// The lifecycle report's own answer per project (/api/lifecycle), so the
// cohort and the lifecycle report never disagree on who is active.
const lifecycle = JSON.parse(
	readFileSync("data/snapshots/projects/lifecycle-report.json", "utf8"),
) as {
	latestSnapshot: string;
	active?: {
		projects: { slug: string; by: string[]; lastActiveAt: string | null }[];
	};
	building?: {
		projects: { slug: string; by: string[]; lastActiveAt: string | null }[];
	};
};
const lifecycleState = new Map<string, CohortProject["lifecycleActive"]>();
for (const [state, list] of [
	["building", lifecycle.building?.projects ?? []],
	["active", lifecycle.active?.projects ?? []],
] as const)
	for (const p of list)
		lifecycleState.set(p.slug, {
			state,
			by: p.by,
			lastActiveAt: p.lastActiveAt,
		});

const json = <T>(file: string) =>
	JSON.parse(readFileSync(join(SCF, file), "utf8")) as T;

const extra = <T>(file: string) =>
	JSON.parse(readFileSync(join(EXTRAS, file), "utf8")) as T;

const str = (v: string | undefined) => (v ? v : null);
const int = (v: string | undefined) => (v ? Number.parseInt(v, 10) : null);
const num = (v: string | undefined) => (v ? Number(v) : null);
/** The launch is more than 30 days older than the first SCF award: true
 * from a dated launch or a window's upper bound, false when the launch or
 * the window's lower bound is later than that, null when no award or the
 * launch is not known well enough to say. */
const beforeAward = (
	x: Pick<
		CohortProject,
		"firstScfAward" | "launchKnownBasis" | "launchKnownDate" | "launchWindow"
	>,
) => {
	if (!x.firstScfAward) return null;
	// a launch known only from SCF's payment, or not known, cannot say
	if (x.launchKnownBasis !== "dated" && x.launchKnownBasis !== "bounded")
		return null;
	const t = new Date(`${x.firstScfAward}T00:00:00Z`);
	t.setUTCDate(t.getUTCDate() - 30);
	const cut = t.toISOString().slice(0, 10);
	const w = x.launchWindow;
	if (x.launchKnownBasis === "dated" && x.launchKnownDate)
		return x.launchKnownDate < cut;
	if (w?.notAfter && w.notAfter < cut) return true;
	if (w?.notBefore && w.notBefore >= cut) return false;
	return null;
};
/** How exact a last date is: day or month, from the sources' own column. */
const precision = (
	c: Record<string, string>,
	f: Record<string, string>,
	col: string,
) => {
	const v = str(c[`${col}_precision`]) ?? str(f[`${col}_precision`]);
	if (v !== null && v !== "day" && v !== "month")
		throw new Error(`${f.slug}: ${col}_precision '${v}'`);
	return v as "day" | "month" | null;
};
const bool = (v: string | undefined) => {
	if (!v) return null;
	if (/^true$/i.test(v)) return true;
	if (/^false$/i.test(v)) return false;
	throw new Error(`a yes or no cell holds '${v}'`);
};
// A count cell holds a whole number: an empty one is not 0.
const whole = (v: string | undefined, what: string) => {
	if (!v || !/^\d+$/.test(v))
		throw new Error(`${what}: '${v ?? ""}' is not a count`);
	return Number(v);
};
const list = (v: string | undefined) => (v ? v.split("; ") : null);
const usd = (v: number | null | undefined) =>
	typeof v === "number" ? Math.round(v * 100) / 100 : null;

// ------------------------------------------------------------ register

const register = parseRegister(
	readFileSync(join(COHORT, "facts-register.md"), "utf8"),
);
const asOfOf = (fact: string) => {
	const r = register.find((x) => x.fact.startsWith(fact));
	if (!r) throw new Error(`facts register has no row '${fact}'`);
	return r.asOf;
};
const ASOF = asOfOf("Projects in the cohort");
const RETENTION_ASOF = asOfOf("Retention after an SCF-confirmed launch");

// ------------------------------------------------- live rows, SCF pages

type LiveBuild = {
	round: number;
	budgetUSD: number;
	schedule: string | null;
	paidShare: number | null;
};
type Membership = {
	scfSlug: string | null;
	paid: { split: string | null; builds: LiveBuild[] } | null;
};
const live = json<{ rows: Record<string, { status: string | null }> }>(
	"live_rows.json",
).rows;
const { rows: membership, readAt: scfPagesReadAt } = json<{
	rows: Record<string, Membership>;
	readAt: string;
}>("scf_membership.json");
const scfRounds = json<{
	meta: { scfReadAt: string };
	totals: { buildSharesRead: number; buildFinalTranchePaid: number };
}>("scf_rounds.json");

// Every directory row except drafts, as /api/projects/scf-rounds counts them.
const scfPages: ScfPage[] = Object.entries(membership)
	.filter(([slug, m]) => m.paid && live[slug]?.status !== "Draft")
	.map(([slug, m]) => ({
		scfSlug: m.scfSlug ?? slug,
		slug,
		split: m.paid?.split ?? null,
		buildAwards: (m.paid?.builds ?? []).map((x) => ({
			round: x.round,
			budgetUsd: x.budgetUSD,
			schedule: x.schedule,
			paidShare: x.paidShare,
			mainnetTranchePaid: x.paidShare === null ? null : x.paidShare === 1,
		})),
	}))
	.sort((a, z) => a.slug.localeCompare(z.slug));

// -------------------------------------------------------------- projects

const fingerprint = csv("project_fingerprint.csv");
const cohort = csv("scf_cohort.csv");
const operating = csv("operating_after_award.csv");
type V2 = Pick<
	CohortProject,
	| "status"
	| "statusBasis"
	| "statusVerdictDate"
	| "scfAwarded"
	| "scfAwardKinds"
	| "scfAwardCount"
	| "firstScfAward"
	| "firstScfAwardDateBasis"
	| "firstScfRound"
	| "scfPage"
	| "scfTotalAwardedUsd"
	| "scfTotalPaidUsd"
	| "scfPaidSplit"
	| "buildAwards"
	| "mainnetTranchePaid"
	| "mainnetPaidBy"
	| "mainnetNotYetPaidOn"
	| "launchKnownDate"
	| "launchKnownBasis"
	| "launchWindow"
	| "statusDisputed"
	| "lastOnchainEvent"
	| "lastCommit"
	| "day180TwoSignals"
	| "day180SignalKinds"
	| "checkpoints"
	| "liveNow"
	| "confidence"
	| "confidenceScore"
	| "confidenceBasis"
	| "onchainIds"
	| "usage"
	| "evidenceNotes"
>;
const v2 = JSON.parse(readFileSync(join(COHORT, "cohort_v2.json"), "utf8")) as {
	asOfDates: Record<string, string>;
	rows: Record<string, V2 & { name?: string; category?: string }>;
};
const AWARD_TYPE: Record<string, CohortProject["firstAwardType"]> = {
	Build: "build",
	"Legacy (v1 to v5)": "legacy",
	"Public Goods": "public-goods",
	Liquidity: "liquidity",
	unknown: "unknown",
};

const idRows = extra<Omit<CohortId, "project">[]>("ids.json");
const statusHistory = extra<
	Record<
		string,
		{
			changes: StatusChange[];
			/** An Inactive project's stop record (extras/status_history.py). */
			stop: Record<
				| "inactiveRecordedOn"
				| "announcedFrom"
				| "announcedTo"
				| "stoppedFrom"
				| "stoppedTo"
				| "what"
				| "url"
				| "reportedByOthers"
				| "lastSign"
				| "lastSignWhat"
				| "lastSignUrl"
				| "note",
				string | null
			> | null;
		}
	>
>("status_history.json");
// every change starts from the state the one before it left
for (const [slug, h] of Object.entries(statusHistory))
	h.changes.forEach((c, i) => {
		const prev = h.changes[i - 1];
		if (prev && c.from !== null && c.from !== prev.to)
			throw new Error(
				`${slug}: the status change of ${c.date} starts from '${c.from}', the one before ended at '${prev.to}'`,
			);
	});
const hackathonEvents = extra<CohortHackathonEvent[]>("hackathon_events.json");
const hackathonEntries = extra<CohortHackathonEntry[]>(
	"hackathon_entries.json",
);
// A project's own list is the entries table read by project: one writer.
const hackathons: Record<string, HackathonEntry[]> = {};
for (const e of hackathonEntries) {
	if (!hackathonEvents.some((x) => x.id === e.eventId))
		throw new Error(`entry '${e.name}' names no listed event (${e.eventId})`);
	if ((e.slug === null) !== (e.basis === null))
		throw new Error(`entry '${e.name}': slug and basis must go together`);
	if (!e.slug || !e.basis) continue;
	hackathons[e.slug] ??= [];
	hackathons[e.slug].push({
		event: e.event,
		endedAt: e.endedAt,
		name: e.name,
		basis: e.basis,
		placement: e.placement,
		winner: e.winner,
		prizeUsd: e.prizeUsd,
		url: e.url,
	});
}
for (const list of Object.values(hackathons))
	list.sort(
		(a, z) =>
			(a.endedAt ?? "").localeCompare(z.endedAt ?? "") ||
			a.name.localeCompare(z.name),
	);
// names are as SCF's pages hold them: a stray space breaks a sort or a join
const awards: CohortAward[] = extra<Omit<CohortAward, "id">[]>(
	"awards.json",
).map((a) => {
	const project = a.project.trim();
	const submission = a.submission?.trim() ?? null;
	const id = createHash("sha256")
		.update(
			[a.scfPage, a.submissionUrl ?? submission, a.roundName, a.awardType].join(
				"|",
			),
		)
		.digest("hex")
		.slice(0, 12);
	return { id, ...a, project, submission };
});
{
	const seen = new Set<string>();
	for (const a of awards) {
		if (seen.has(a.id))
			throw new Error(
				`two awards share the key of ${a.project} ${a.roundName}`,
			);
		seen.add(a.id);
	}
}
const months = extra<MonthTuple[]>("months.json");
const chain =
	extra<Record<string, Day180Chain & { launchDate: string }>>(
		"day180_chain.json",
	);
// The window was read for one launch day: a row whose day moved since has no
// reading for its new window, and the build stops rather than serve the old one.
const chainOf = (slug: string, launch: string | null): Day180Chain | null => {
	const c = chain[slug];
	if (!c) return null;
	const { launchDate, ...rest } = c;
	if (launchDate !== launch)
		throw new Error(
			`${slug}: its on-chain window was read for a launch on ${launchDate}, the row says ${launch}`,
		);
	return rest;
};
// A window whose contracts had emitted no event by its end, and none since:
// its zero cannot tell use from quiet.
const SILENT = "had emitted an event by then, and none has since";
const silentWindow = (slug: string) =>
	!!chain[slug]?.note?.includes(SILENT) &&
	/^could not check \(no source of its contract events/.test(
		fingerprint.get(slug)?.day180_reading ?? "",
	);
// The note says why a silent window is not a quiet one, and where this count
// could not be read while day180Onchain reads not active, it says so too.
const chainNoted = (
	slug: string,
	launch: string | null,
	onchain: string | null,
): Day180Chain | null => {
	const c = chainOf(slug, launch);
	if (!c?.note) return c;
	let note = c.note.replace(
		"does carry events",
		"does carry events (left out because a widely held token's events count every holder's transfers and trades, not only the project's use)",
	);
	if (/had emitted an event by then/.test(note))
		note +=
			"; a contract can be called without emitting an event, so a window with none is not a quiet one";
	if (c.eventsBar === "could not check" && onchain === "not active")
		note +=
			"; day180Onchain still reads not active, by the reads day180SignalsChecked names: this count was not read whole, so it neither confirms nor contradicts that";
	return { ...c, note };
};
// What a project holds on chain is read off the ids list, so the row and
// GET /api/cohort/contracts cannot differ. An asset's built-in token contract
// (kind asset-contract) is in neither count.
const ownIds = (slug: string, kind: CohortId["kind"]) =>
	idRows
		.filter(
			(x) =>
				x.slug === slug &&
				x.kind === kind &&
				(x.tier === "proved" || x.tier === "labelled"),
		)
		.map((x) => x.id)
		.sort();
// The awards list is the one record of SCF awards; a row's first award is
// read off it wherever its first round holds a single award.
const awardsOf = new Map<string, CohortAward[]>();
for (const a of awards)
	if (a.slug) awardsOf.set(a.slug, [...(awardsOf.get(a.slug) ?? []), a]);
// A Build award on an SCF page that no row of ours holds is still SCF's award:
// its page is counted by round too, with no slug.
for (const a of awards)
	if (!a.slug && a.kind === "build" && a.round !== null && a.scfPage)
		scfPages.push({
			scfSlug: a.scfPage.slice(a.scfPage.lastIndexOf("/") + 1),
			slug: null,
			split: a.paidShare === null ? null : "exact",
			buildAwards: [
				{
					round: a.round,
					budgetUsd: a.amountUsd ?? 0,
					schedule: a.schedule,
					paidShare: a.paidShare,
					mainnetTranchePaid: a.mainnetTranchePaid,
				},
			],
		});
const sizeOf = (usd: number | null) =>
	usd === null
		? "undisclosed"
		: usd < 50_000
			? "under $50K"
			: usd < 100_000
				? "$50K to $100K"
				: usd < 150_000
					? "$100K to $150K"
					: "$150K and over";
const mentioned = new Map<string, number>();
const weaker = new Map<string, number>();
for (const x of idRows)
	if (x.slug && (x.tier === "mentioned" || x.tier === "weaker")) {
		const m = x.tier === "mentioned" ? mentioned : weaker;
		m.set(x.slug, (m.get(x.slug) ?? 0) + 1);
	}
// Every address the readings leave out as the team's, and whether we looked
// for ids at all (found / checked, none found / not yet checked).
const teamAndSearch = extra<{
	teamAddresses: Record<string, CohortProject["teamAddressesToExclude"]>;
	idSearch: Record<
		string,
		{
			state: CohortProject["idSearch"];
			methods: CohortProject["idSearchMethods"];
			note: string | null;
		}
	>;
}>("team_and_id_search.json");

// The page a launch date can be checked on: its own journey event's.
const launchUrls = new Map<string, string>();
const launchViews = new Map<string, string>();
const journeyRows = parseCsv(
	readFileSync(join(COHORT, "project_journey_v2.csv"), "utf8"),
);
// the day's first event, which is the one that dated the launch
for (const e of journeyRows)
	if (
		e.stage === "launched" &&
		e.evidence_url &&
		!launchUrls.has(`${e.slug} ${e.date}`)
	) {
		launchUrls.set(`${e.slug} ${e.date}`, e.evidence_url);
		// the same event, as a page a person can read: its contract or asset on
		// stellar.expert's explorer (the evidence link is a ledger file or JSON)
		const id = /^(C[A-Z2-7]{55}|[A-Za-z0-9]{1,12}-G[A-Z2-7]{55})\b/.exec(
			e.detail,
		)?.[1];
		if (id)
			launchViews.set(
				`${e.slug} ${e.date}`,
				`https://stellar.expert/explorer/public/${id.startsWith("C") ? "contract" : "asset"}/${id}`,
			);
	}

const projects: CohortProject[] = [...fingerprint.values()]
	.map((f): CohortProject => {
		const c = cohort.get(f.slug) ?? {};
		const o = operating.get(f.slug) ?? {};
		const x = v2.rows[f.slug];
		if (!x) throw new Error(`cohort_v2.json has no row '${f.slug}'`);
		const stop = statusHistory[f.slug]?.stop;
		const filed = o.first_award_type ? AWARD_TYPE[o.first_award_type] : null;
		if (filed === undefined)
			throw new Error(`unknown award type '${o.first_award_type}'`);
		const mine = awardsOf.get(f.slug) ?? [];
		const firstRows = mine.filter((a) => a.round === x.firstScfRound);
		const [first] = firstRows.length === 1 ? firstRows : [];
		const firstAwardType = x.scfAwarded ? (first?.kind ?? filed) : null;
		// Paid when any Build award is paid in full; unknown when none is and
		// one could not be read; false only when every one was read.
		const builds = mine.filter((a) => a.kind === "build");
		const mainnetTranchePaid = !builds.length
			? null
			: builds.some((a) => a.mainnetTranchePaid === true)
				? true
				: builds.some((a) => a.mainnetTranchePaid === null)
					? null
					: false;
		// Paid in full, to the cent, by the totals here and by SCF's own page
		// totals (every page the awards sit on); null when the two disagree.
		const cents = (v: number) => Math.round(v * 100);
		const own =
			x.scfTotalPaidUsd === null || !x.scfTotalAwardedUsd
				? null
				: cents(x.scfTotalPaidUsd) >= cents(x.scfTotalAwardedUsd) - 100; // to within $1: SCF's pages round
		const pageFlags = [
			...new Map(
				mine.map((a) => [a.scfPage, a.pagePaidAtLeastAwarded]),
			).values(),
		];
		const pages =
			!pageFlags.length || pageFlags.includes(null)
				? null
				: pageFlags.every(Boolean);
		const paidInFull =
			own === null ? pages : pages === null || pages === own ? own : null;
		const held = {
			contracts: ownIds(f.slug, "contract"),
			deployersToExclude: ownIds(f.slug, "deployer-to-exclude"),
			accounts: ownIds(f.slug, "account"),
			assets: ownIds(f.slug, "asset"),
		};
		const search = teamAndSearch.idSearch[f.slug];
		if (!search)
			throw new Error(`${f.slug}: no id search (rerun team_and_id_search.py)`);
		// the earliest entry that became this project. Another entry by the same
		// team (basis team) is not this project's first hackathon.
		const firstHackathon =
			(hackathons[f.slug] ?? [])
				.filter((h) => h.basis === "product" && h.endedAt)
				.map((h) => h.endedAt as string)
				.sort()[0] ?? null;
		// a row outside the cohort has no cohort line: its name comes from the
		// directory read, carried on its cohort_v2 row. Category is the newest
		// directory read's (cohort_v2 carries it), so a row that moved to
		// Community or Content says so; the older reads are the fallback.
		const category = x.category ?? str(f.category) ?? str(c.category) ?? null;
		const name = str(c.name) ?? x.name ?? null;
		if (!name) throw new Error(`${f.slug}: a served row with no name`);
		return {
			slug: f.slug,
			name,
			inCohort: cohort.has(f.slug),
			category,
			status: x.status,
			statusBasis: x.statusBasis,
			statusVerdictDate: x.statusVerdictDate,
			scfAwarded: x.scfAwarded,
			// the kinds the awards list gives it, in the vocabulary's order
			scfAwardKinds: mine.length
				? AWARD_TYPES.filter((k) => mine.some((a) => a.kind === k))
				: x.scfAwardKinds,
			scfAwardCount: x.scfAwardCount,
			firstScfRound: x.firstScfRound,
			firstScfSubmission: str(f.first_scf_submission),
			firstScfAward: x.firstScfAward,
			firstScfAwardDateBasis: x.firstScfAwardDateBasis,
			firstAwardType,
			firstAwardUsd: first ? first.amountUsd : num(o.first_award_usd),
			firstAwardSize: first ? sizeOf(first.amountUsd) : str(o.first_award_size),
			// A few directory rows without an award hold another project's page.
			scfPage: x.scfAwarded ? x.scfPage : null,
			scfTotalAwardedUsd: usd(x.scfTotalAwardedUsd),
			scfAwardedKnownUsd: x.scfAwarded
				? usd(mine.reduce((n, a) => n + (a.amountUsd ?? 0), 0))
				: null,
			scfAwardsWithoutAmount: x.scfAwarded
				? mine.filter((a) => a.amountUsd === null).length
				: null,
			scfTotalPaidUsd: usd(x.scfTotalPaidUsd),
			scfPaidAtLeastAwarded: paidInFull,
			scfPaidSplit: x.scfPaidSplit,
			// [] is a page read with no Build award on it; null is no page
			buildAwards: x.scfAwarded && x.scfPage ? (x.buildAwards ?? []) : null,
			mainnetTranchePaid,
			mainnetPaidBy: x.mainnetPaidBy,
			mainnetNotYetPaidOn: x.mainnetNotYetPaidOn,
			scfBuildStageNow: str(f.scf_build_stage_now),
			scfTestnetTrancheBy: str(f.scf_testnet_tranche_by),
			scfMainnetTrancheWindow: str(f.scf_mainnet_tranche_window),
			events: whole(f.events, `${f.slug} events`),
			sourcesSeeingIt: whole(
				f.sources_seeing_it,
				`${f.slug} sources_seeing_it`,
			),
			firstSignal: str(f.first_signal),
			firstSignalEvent: str(f.first_signal_event),
			domainRegistered: str(f.domain_registered),
			siteFirstSeen: str(c.site_first_seen),
			firstRepo: str(f.first_repo),
			startedBuildingOnStellar: str(f.started_building_on_stellar),
			firstHackathon,
			mainnetContractCreated: str(f.mainnet_contract_created),
			firstContractEventInclSetup: str(f.first_contract_event_incl_setup),
			appReleased: str(f.app_released),
			firstPackage: str(f.first_package),
			firstRelease: str(f.first_release),
			launchDate: str(f.launch_date),
			launchBasis: str(f.launch_basis),
			launchEvidence: str(c.launch_evidence) as CohortProject["launchEvidence"],
			launchBeforeFirstAward: beforeAward(x),
			daysAwardToLaunch: int(f.days_award_to_launch),
			plannedMainnetBy: str(c.planned_mainnet_by),
			planReading: str(c.plan_reading),
			launchEvidenceUrl: launchUrls.get(`${f.slug} ${f.launch_date}`) ?? null,
			launchExplorerUrl: launchViews.get(`${f.slug} ${f.launch_date}`) ?? null,
			launchKnownDate: x.launchKnownDate,
			launchKnownBasis: x.launchKnownBasis,
			launchWindow: x.launchWindow,
			launchPeriod: cohort.has(f.slug) ? launchPeriodOf(x) : null,
			day180Date: str(c.day180_date),
			day180Reading: silentWindow(f.slug)
				? "could not check (none of its contracts had emitted an event by the window's end, and a contract can be called without emitting one, so the window cannot be called quiet)"
				: str(f.day180_reading),
			// looked and saw none is [], not null (null is could not see)
			day180Signals:
				list(c.day180_signals) ??
				(/^no activity seen/.test(str(f.day180_reading) ?? "") ? [] : null),
			day180SignalsChecked: list(c.day180_signals_checked),
			// The same reads day180Code and day180Onchain report: a kind was
			// readable when it reads active or not active, never 'not covered'.
			day180KindsReadable:
				str(c.day180_code) || str(c.day180_onchain)
					? kindsReadable(str(c.day180_code), str(c.day180_onchain))
					: null,
			day180Chain:
				!str(c.day180_date) || /^too early/i.test(str(f.day180_reading) ?? "")
					? null
					: chainNoted(f.slug, str(f.launch_date), str(c.day180_onchain)),
			day180OutsideCaller: null, // from the months, below
			day180Code: str(c.day180_code),
			day180Onchain: str(c.day180_onchain),
			day180TwoSignals: x.day180TwoSignals,
			day180SignalKinds: x.day180SignalKinds,
			checkpoints: x.checkpoints ?? null,
			liveNow: x.liveNow ?? null,
			confidence: x.confidence,
			confidenceScore: x.confidenceScore,
			// A sign of life after a stop lowers confidence; it is a status
			// dispute only where statusDisputed says so.
			confidenceBasis: x.statusDisputed
				? x.confidenceBasis
				: (x.confidenceBasis?.replace(
						"a status dispute: ",
						"contradicted by our own data (see evidenceNotes): ",
					) ?? null),
			planType: planTypeOf(category),
			operatingNow: str(f.operating_now),
			lifecycleActive: lifecycleState.get(f.slug) ?? {
				state: "quiet",
				by: [],
				lastActiveAt: null,
			},
			operatingEvidenceDate: str(o.evidence_date),
			observable: bool(o.strong_channel),
			productProbe: str(o.product_probe),
			productProbeDetail: str(o.product_probe_detail),
			contracts: held.contracts.length,
			deployersToExclude: held.deployersToExclude.length,
			accounts: held.accounts.length,
			assets: held.assets.length,
			usedByProjects: int(c.used_by_projects),
			contractUpgrades: whole(
				f.contract_upgrades,
				`${f.slug} contract_upgrades`,
			),
			lastUpgrade: str(f.last_upgrade),
			tvlPeak: str(f.tvl_peak),
			audits: whole(f.audits, `${f.slug} audits`),
			tools: list(f.tools),
			// rows outside the cohort table carry these on the row itself
			lastOnchainEvent: str(c.last_onchain_event) ?? x.lastOnchainEvent ?? null,
			lastCommit: str(c.last_commit) ?? x.lastCommit ?? null,
			firstOutsideCallerMonth: null as string | null, // from the months, below
			sameTeamAs: str(c.same_team_as),
			appLastUpdated: str(c.app_last_updated),
			mainnetReading: str(c.mainnet_reading),
			reposScanned: int(c.repos_scanned),
			idsInReposOnMainnet: int(c.ids_in_repos_on_mainnet),
			idsInReposNotOnMainnet: int(c.ids_in_repos_not_on_mainnet),
			idsInReposLiveOnTestnet: int(c.ids_in_repos_live_on_testnet),
			codeActivityNow: str(c.code_activity_now),
			ghRepos: int(c.gh_repos),
			ghCommitsLast3Months: int(c.gh_commits_last_3_months),
			ghCommitsLast12Months: int(c.gh_commits_last_12_months),
			ghActiveMonthsOfLast12: int(c.gh_active_months_of_last_12),
			ghReleasesAndPackageVersionsLast12Months: int(
				c.gh_releases_and_package_versions_last_12_months,
			),
			tomlOwnAccountCreated: str(c.toml_own_account_created),
			tomlDeclaredAccountCreated: str(c.toml_declared_account_created),
			lastActivity: str(f.last_activity),
			lastActivityEvent: str(f.last_activity_event),
			lastActivityPrecision: precision(c, f, "last_activity"),
			lastCommitPrecision: precision(c, f, "last_commit"),
			lastOnchainEventPrecision: precision(c, f, "last_onchain_event"),
			lastPaymentBy: str(f.last_payment_by),
			statusDisputed: x.statusDisputed,
			inactiveRecordedOn: stop?.inactiveRecordedOn ?? str(f.stopped_on),
			shutdownAnnouncedFrom: stop?.announcedFrom ?? null,
			shutdownAnnouncedTo: stop?.announcedTo ?? null,
			shutdownFrom: stop?.stoppedFrom ?? null,
			shutdownTo: stop?.stoppedTo ?? null,
			shutdownWhat: stop?.what ?? null,
			shutdownUrl: stop?.url ?? null,
			stopReportedByOthers: stop?.reportedByOthers ?? null,
			lastSignOfLife: stop?.lastSign ?? null,
			lastSignOfLifeWhat: stop?.lastSignWhat ?? null,
			lastSignOfLifeUrl: stop?.lastSignUrl ?? null,
			inactiveNote: stop?.note ?? null,
			statusHistory: statusHistory[f.slug]?.changes ?? [],
			hackathons: hackathons[f.slug] ?? [],
			builderSupport: [
				...(x.scfAwarded ? (["SCF award"] as const) : []),
				...(hackathons[f.slug]?.some(
					(h) => h.basis === "product" && (h.prizeUsd || h.winner),
				)
					? (["hackathon prize"] as const)
					: []),
			],
			contractsMentioned: mentioned.get(f.slug) ?? 0,
			onchainIds: held,
			contractsWeaker: weaker.get(f.slug) ?? 0,
			teamAddressesToExclude: teamAndSearch.teamAddresses[f.slug] ?? [],
			idSearch: search.state,
			idSearchMethods: search.methods,
			idSearchNote: search.note,
			usage: x.usage,
			evidenceNotes: x.evidenceNotes,
			gaps: list(f.gaps) ?? [],
		};
	})
	.sort((a, b) => a.slug.localeCompare(b.slug));

// The team list and the id search agree with the ids served: a stale
// team_and_id_search.json (built before ids.json changed) stops the build.
for (const p of projects) {
	const own =
		p.onchainIds.contracts.length +
		p.onchainIds.accounts.length +
		p.onchainIds.assets.length;
	if (!ID_SEARCH_STATES.includes(p.idSearch))
		throw new Error(`${p.slug}: unknown id search state ${p.idSearch}`);
	// found: own ids served, or a note naming ids found since ids.json was built
	if (p.idSearch === "found" ? !own && !p.idSearchNote : own > 0)
		throw new Error(
			`${p.slug}: idSearch ${p.idSearch} with ${own} own ids served (rerun team_and_id_search.py after ids.py)`,
		);
	if (
		(p.idSearch === "not yet checked" && p.idSearchMethods.length > 0) ||
		(p.idSearch === "checked, none found" && !p.idSearchMethods.length) ||
		p.idSearchMethods.some(
			(m) =>
				!ID_SEARCH_METHODS.includes(m.how) || !/^\d{4}-\d{2}-\d{2}$/.test(m.on),
		)
	)
		throw new Error(`${p.slug}: idSearchMethods do not fit ${p.idSearch}`);
	const team = new Map(p.teamAddressesToExclude.map((t) => [t.address, t]));
	for (const t of p.teamAddressesToExclude)
		if (
			!/^[GC][A-Z2-7]{55}$/.test(t.address) ||
			!t.reasons.length ||
			t.reasons.some((r) => !TEAM_ADDRESS_REASONS.includes(r)) ||
			!t.evidence ||
			p.onchainIds.contracts.includes(t.address)
		)
			throw new Error(`${p.slug}: team address ${t.address} malformed`);
	if (team.size !== p.teamAddressesToExclude.length)
		throw new Error(`${p.slug}: a team address listed twice`);
	// deployersToExclude and the own accounts are part of the full list
	for (const a of p.onchainIds.deployersToExclude)
		if (!team.get(a)?.reasons.includes("deployer"))
			throw new Error(
				`${p.slug}: deployer ${a} missing from teamAddressesToExclude`,
			);
	for (const a of p.onchainIds.accounts)
		if (!team.has(a))
			throw new Error(
				`${p.slug}: own account ${a} missing from teamAddressesToExclude`,
			);
}
for (const s of [
	...Object.keys(teamAndSearch.teamAddresses),
	...Object.keys(teamAndSearch.idSearch),
])
	if (!projects.some((p) => p.slug === s))
		throw new Error(`team_and_id_search.json names ${s}, not a project`);

// the known amounts add up to the submissions' total wherever none is blank
for (const p of projects)
	if (
		p.scfAwardsWithoutAmount === 0 &&
		p.scfTotalAwardedUsd !== null &&
		Math.abs((p.scfAwardedKnownUsd ?? 0) - p.scfTotalAwardedUsd) > 1
	)
		throw new Error(
			`${p.slug}: its award rows add up to ${p.scfAwardedKnownUsd}, its submissions to ${p.scfTotalAwardedUsd}`,
		);

// --------------------------------------------------------------- journey

// Where an event was read, in words a reader knows, one spelling per source.
const SOURCE_WORDS: Record<string, string> = {
	"scf project page totalPaid": "SCF project page (paid total)",
	rdap: "domain registry (RDAP)",
	"github manifest history": "GitHub (manifest history)",
	"stellarindex code-history; archive rpc ledger metadata":
		"Stellar Index contract code history, checked in SDF's ledger archive",
	"horizon; archive rpc ledger metadata":
		"Horizon, checked in SDF's ledger archive",
	"repo-attested": "named in the project's own repository",
	"own-repo-interface; creation proved in the ledger":
		"runs the project's own repository code; creation proved in the ledger",
	"stellarindex protocol registry + soroban rpc":
		"Stellar Index protocol registry, checked on Soroban RPC",
	"stellarlight snapshots": "Stellar Light directory snapshots",
	"own-deployer-confirmed; creation proved in the ledger":
		"deployed by the project's own deployer; creation proved in the ledger",
	"scf award record (directory)": "SCF award record",
	"directory; creation proved in the ledger":
		"Stellar Light directory; creation proved in the ledger",
	"public-directory-label; creation proved in the ledger":
		"labelled in the public Stellar address directory; creation proved in the ledger",
	"stellarlight audits": "published security audits",
	"stellarindex contract activity": "Stellar Index contract activity",
	"own-wasm-meta; creation proved in the ledger":
		"the contract's own build metadata names the project; creation proved in the ledger",
	"own-pages-confirmed; creation proved in the ledger":
		"named on the project's own pages and confirmed; creation proved in the ledger",
	"scope-attested": "named in a published audit's scope",
	"protocol-registry; creation proved in the ledger":
		"Stellar Index protocol registry; creation proved in the ledger",
	defillama: "DefiLlama",
	"named-on-own-pages; creation proved in the ledger":
		"named on the project's own pages; creation proved in the ledger",
	"stellarindex protocol registry": "Stellar Index protocol registry",
	"stellarindex token event history + soroban rpc (holder sweep)":
		"Stellar Index token event history, checked on Soroban RPC",
	"own-interface-match; creation proved in the ledger":
		"matches the project's own contract interface; creation proved in the ledger",
	pypi: "PyPI",
	"app store": "App Store",
	"google play": "Google Play",
	"firefox add-ons": "Firefox Add-ons",
	"web archive": "Web Archive",
};
const plainSource = (s: string) => SOURCE_WORDS[s] ?? s;
const plainBasis = (s: string) =>
	plainSource(s)
		.replace(
			"creation ledger = sequence >> 32, account CREATED entry found in that ledger's metadata",
			"the account's creation found in that ledger's metadata",
		)
		.replace(
			/\(stellarindex activity\.first_seen\)/g,
			"(Stellar Index's first event day)",
		)
		.replace(
			/Stellar Index event index first_seen/g,
			"Stellar Index's first event day",
		)
		.replace(/registry first_ledger/g, "the registry's first ledger");

const journey: Record<string, JourneyTuple[]> = {};
let events = 0;
for (const e of journeyRows) {
	events++;
	// A store listing's developer can be a person: their name is left out.
	const detail = e.detail.replace(/, developer [^;]*/, "") || null;
	journey[e.slug] ??= [];
	journey[e.slug].push([
		e.date,
		e.date_precision,
		str(e.date_upper),
		e.stage,
		e.event,
		detail,
		str(e.evidence_url),
		// which version of our files a row came from, and where to look in
		// them, mean nothing to a reader who does not have them
		plainSource(
			e.source.replace(/^v1: /, "").replace("; see scf_cohort.csv", ""),
		),
		e.strength,
		plainBasis(e.basis.replace("; see scf_cohort.csv", "")),
	]);
}

// sourcesSeeingIt counts the distinct sources among the journey events served.
for (const p of projects)
	p.sourcesSeeingIt = new Set((journey[p.slug] ?? []).map((e) => e[7])).size;

// lastSignOfLife is the newest sign we hold for an Inactive row: the stop
// record's own, or the row's last activity unless that act is the stop
// announcement itself.
const STOP_ACT = /stop|shut|clos/i;
// a row never live on Stellar has no Stellar sign of life to give
const NEVER_LIVE = /^(never seen live on Stellar|operates on other chains):/;
const signOf = (p: CohortProject) =>
	p.status === "Inactive" &&
	!NEVER_LIVE.test(statusHistory[p.slug]?.stop?.note ?? "") &&
	p.lastActivity &&
	p.lastActivityEvent &&
	!STOP_ACT.test(p.lastActivityEvent)
		? p.lastActivity.slice(0, 10)
		: null;
for (const p of projects) {
	const day = signOf(p);
	if (!day || day <= (p.lastSignOfLife ?? "")) continue;
	const e = (journey[p.slug] ?? []).find(
		(j) => j[0].slice(0, 10) === day && j[4] === p.lastActivityEvent,
	);
	p.lastSignOfLife = day;
	const what = e?.[5] ? `${p.lastActivityEvent}, ${e[5]}` : p.lastActivityEvent;
	p.lastSignOfLifeWhat =
		p.lastActivityPrecision === "month"
			? `${what} in ${day.slice(0, 7)}: the month is known, not the day (the monthly table)`
			: `${what} (${e?.[7] ?? "the monthly table"})`;
	p.lastSignOfLifeUrl = e?.[6] ?? null;
}

const nameOf = new Map(projects.map((p) => [p.slug, p.name]));
const rowOf = new Map(projects.map((p) => [p.slug, p]));
const ids: CohortId[] = idRows.map(({ slug, ...x }) => ({
	slug,
	project: (slug && nameOf.get(slug)) || null,
	...x,
}));

const bundle: CohortBundle = {
	asOf: ASOF,
	retentionAsOf: RETENTION_ASOF,
	asOfDates: {
		...v2.asOfDates,
		// one writer: the day launch ages are counted to is the register's
		launchAgesCountedTo: RETENTION_ASOF,
		scfAwards: scfRounds.meta.scfReadAt.slice(0, 10),
		scfPaid: scfPagesReadAt.slice(0, 10),
		lifecycleActive: lifecycle.latestSnapshot,
	},
	builtAt: new Date().toISOString(),
	sources: [
		`SCF's own award records as the live directory serves them, and its paid totals (totalAwarded and totalPaid on every SCF project page) read from those pages on ${scfPagesReadAt.slice(0, 10)}; tranche shares by the SCF Handbook's schedule for rounds 41 on, inferred from paid shares for rounds 30 to 40.`,
		"The Stellar Light directory (every page of every status, statuses read live) and its daily status snapshots since 2026-10-02.",
		"Ledger facts: contract creation and upgrades proved in ledger metadata, close times from SDF's history archive; what each contract runs (its own code, or the built-in token contract of an asset) from a public Soroban RPC; contract events from SDF's public ledger files (AWS public blockchain data) for the day-180 windows read whole, otherwise, with the protocol registry and asset trustline history, from Stellar Index (stellarindex.io); issued assets and accounts from Horizon. Which contracts are a project's is read from its public code and these ledger records, not from Stellar Index.",
		"Address labels from stellar-expert/public-directory (MIT).",
		"Repositories, releases, manifests and commit counts from GitHub; packages from npm, crates.io and PyPI; app dates from the App Store and Google Play; domains from RDAP; captures from the Internet Archive; TVL from DefiLlama.",
		"Product checks: the directory's own product probe (no AI) and each operating project's own stellar.toml network.",
		"Contract callers: Stellar Index events and Horizon transactions.",
		"Launch announcements: the team's own pages, SDF's and SCF's, each with its link.",
		"Contract ids named in public repositories: our own scan, and the MIT index of github.com/devodii/stellar-expert-xray.",
		"Hackathon entries and results: DoraHacks event pages and organisers' own records.",
		"One incident record checked on the ledger (Comet's BLND:USDC pool, 2026-08-25): Horizon, archive ledger metadata and Soroban RPC.",
	],
	register,
	projects,
	journey,
	scfPages,
	ids: [...ids].sort((a, z) =>
		[a.slug ?? "~", a.kind, a.id]
			.join(" ")
			.localeCompare([z.slug ?? "~", z.kind, z.id].join(" ")),
	),
	hackathonEvents: [...hackathonEvents].sort(
		(a, z) =>
			(z.end ?? "").localeCompare(a.end ?? "") || a.name.localeCompare(z.name),
	),
	hackathonEntries: hackathonEntries
		// what the entries file says of the project is dropped: the row says it
		.map(
			({
				slug,
				project: _p,
				status: _s,
				scfAwarded: _a,
				firstScfAward: _f,
				scfAwardAfterEntry: _after,
				...e
			}) => {
				// what the project became rides on the entry, so no join is needed
				const p = slug ? rowOf.get(slug) : undefined;
				return {
					slug,
					project: p?.name ?? null,
					status: p?.status ?? null,
					scfAwarded: p?.scfAwarded ?? null,
					firstScfAward: p?.firstScfAward ?? null,
					scfAwardAfterEntry:
						p && e.endedAt
							? !!p.firstScfAward && p.firstScfAward > e.endedAt
							: null,
					...e,
				};
			},
		)
		.sort(
			(a, z) =>
				(z.endedAt ?? "").localeCompare(a.endedAt ?? "") ||
				a.event.localeCompare(z.event) ||
				a.name.localeCompare(z.name) ||
				(a.slug ?? "").localeCompare(z.slug ?? ""),
		),
	awards: [...awards].sort(
		(a, z) =>
			(z.round ?? -1) - (a.round ?? -1) ||
			a.project.localeCompare(z.project) ||
			a.roundName.localeCompare(z.roundName),
	),
	months: [...months].sort(
		(a, z) =>
			String(a[0]).localeCompare(String(z[0])) ||
			String(a[1]).localeCompare(String(z[1])),
	),
};

// Every extra row names a served project, and no id is both proved and not.
const served = new Set(projects.map((p) => p.slug));
for (const slug of [
	...ids.map((x) => x.slug),
	...Object.keys(statusHistory),
	...Object.keys(hackathons),
	...awards.map((x) => x.slug),
	...Object.keys(chain),
	...months.map((x) => x[0] as string),
])
	if (slug && !served.has(slug)) throw new Error(`extras name '${slug}'`);
if (months.some((x) => x.length !== MONTH_FIELDS.length))
	throw new Error("months.json does not follow MONTH_FIELDS");
const own = new Set(
	ids
		.filter((x) => x.tier === "proved" || x.tier === "labelled")
		.map((x) => x.id),
);
for (const x of ids)
	if ((x.tier === "mentioned" || x.tier === "unattached") && own.has(x.id))
		throw new Error(`${x.id} is ${x.tier} and somebody's own`);

// The totals and the rows must tell one story.
// A launch with a day of its own, and only that, has a day-180 reading: the
// totals count the first and the rows show the second.
for (const p of projects) {
	const read = !!p.day180TwoSignals && p.day180TwoSignals !== "no launch date";
	if ((p.launchKnownBasis === "dated") !== read)
		throw new Error(
			`${p.slug}: launch basis ${p.launchKnownBasis} with day 180 '${p.day180TwoSignals}'`,
		);
}
// A dated launch, and only that, has its four checkpoints; each follows its
// own contract (dates, window, a reading that follows from its two lists);
// and day 180 there is the day-180 reading with SCF left out.
const readingsTo = v2.asOfDates.operatingAndDay180ReadingsTo;
if (!/^\d{4}-\d{2}-\d{2}$/.test(readingsTo ?? ""))
	throw new Error(`no readings date to check the checkpoints against`);
for (const p of projects) {
	if (!p.inCohort) continue;
	if ((p.launchKnownBasis === "dated") !== (p.checkpoints?.length === 4))
		throw new Error(
			`${p.slug}: launch basis ${p.launchKnownBasis} with ${p.checkpoints?.length ?? "no"} checkpoints`,
		);
	const bad = checkpointProblems(p, readingsTo);
	if (bad.length) throw new Error(`checkpoints: ${bad.join("; ")}`);
	const c180 = p.checkpoints?.find((c) => c.day === 180);
	const noScf = (p.day180SignalKinds ?? [])
		.filter((k) => k !== "SCF")
		.sort()
		.join();
	const seen = c180?.kinds
		?.filter((k) => k !== "used by others")
		.sort()
		.join();
	if (c180 && c180.reading !== "too early" && seen !== noScf)
		throw new Error(
			`${p.slug}: checkpoint 180 kinds ${c180.kinds} differ from day 180 without SCF (${noScf})`,
		);
}
// Live now: every project in the cohort, and only those, reads the same closed window.
const nowWindows = new Set<string>();
for (const p of projects) {
	if (!p.inCohort !== !p.liveNow)
		throw new Error(
			`${p.slug}: inCohort ${p.inCohort} with live now ${!!p.liveNow}`,
		);
	const bad = liveNowProblems(p, readingsTo);
	if (bad.length) throw new Error(`live now: ${bad.join("; ")}`);
	if (p.liveNow)
		nowWindows.add(`${p.liveNow.windowFrom} to ${p.liveNow.windowTo}`);
}
if (nowWindows.size !== 1)
	throw new Error(
		`live now reads ${nowWindows.size} windows: ${[...nowWindows]}`,
	);
// The project row and the awards list tell one story about SCF: who is
// funded, how many awards, each Build award's paid share, the mainnet tranche.
for (const p of projects) {
	const mine = awardsOf.get(p.slug) ?? [];
	const shares = (xs: { round: number | null; paidShare: number | null }[]) =>
		xs
			.map((a) => `${a.round}:${a.paidShare}`)
			.sort()
			.join(" ");
	const row = shares(p.buildAwards ?? []);
	const list = shares(mine.filter((a) => a.kind === "build"));
	if (p.scfAwarded !== mine.length > 0 || p.scfAwardCount !== mine.length)
		throw new Error(
			`${p.slug}: the row says ${p.scfAwardCount} SCF awards (funded ${p.scfAwarded}), the awards list has ${mine.length}`,
		);
	if (row !== list)
		throw new Error(
			`${p.slug}: Build awards on the row '${row}', in the awards list '${list}'`,
		);
	if (
		(v2.rows[p.slug]?.mainnetTranchePaid === true) !==
		mine.some((a) => a.mainnetTranchePaid === true)
	)
		throw new Error(
			`${p.slug}: the sources file says mainnet tranche paid ${v2.rows[p.slug]?.mainnetTranchePaid} and the awards list says otherwise`,
		);
}
// Last activity is a dated act: never an SCF payment, which has no day of its
// own, and never older than the last on-chain event we hold.
for (const p of projects) {
	if (/tranche paid/i.test(p.lastActivityEvent ?? ""))
		throw new Error(
			`${p.slug}: last activity is '${p.lastActivityEvent}', a payment`,
		);
	const chainDay = p.lastOnchainEvent?.slice(0, 10);
	if (chainDay && (p.lastActivity ?? "").slice(0, 10) < chainDay)
		throw new Error(
			`${p.slug}: last activity ${p.lastActivity} is before its last on-chain event ${chainDay}`,
		);
}
// What a row says about day 180 and its last dates follows from what is served
// beside it: the monthly table, the chain block and its own hackathon entries.
const MF = Object.fromEntries(MONTH_FIELDS.map((f, i) => [f, i])) as Record<
	(typeof MONTH_FIELDS)[number],
	number
>;
const monthNum = (m: MonthTuple, f: (typeof MONTH_FIELDS)[number]) =>
	typeof m[MF[f]] === "number" ? (m[MF[f]] as number) : 0;
const monthsOf = new Map<string, MonthTuple[]>();
for (const m of months) {
	const slug = m[MF.slug] as string;
	monthsOf.set(slug, [...(monthsOf.get(slug) ?? []), m]);
}
// a month the window covers in part, whose every event fell on a day outside
// the window, holds no caller inside it (the monthly table keeps its own flag)
const edgeOutside = extra<Record<string, string[]>>("edge_outside.json");
for (const p of projects)
	p.day180OutsideCaller = outsideCallerOf(
		p.launchDate,
		p.day180Chain,
		(monthsOf.get(p.slug) ?? []).map((m) => {
			if (!edgeOutside[p.slug]?.includes(m[MF.month] as string)) return m;
			const quiet = [...m] as MonthTuple;
			quiet[MF.outsideCaller] = false;
			return quiet;
		}),
	);
const plusDays = (iso: string, days: number) =>
	new Date(Date.parse(iso.slice(0, 10)) + days * 86_400_000)
		.toISOString()
		.slice(0, 10);
const lastDayOf = (month: string) =>
	new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0))
		.toISOString()
		.slice(0, 10);
// The first month an outside account called the project: SDF's plan dates an
// infrastructure launch by the mainnet traffic it serves.
for (const p of projects)
	p.firstOutsideCallerMonth =
		(monthsOf.get(p.slug) ?? [])
			.filter((m) => m[MF.outsideCaller] === true)
			.map((m) => m[MF.month] as string)
			.sort()[0] ?? null;
for (const p of projects) {
	const mine = monthsOf.get(p.slug) ?? [];
	const newest = (seen: (m: MonthTuple) => boolean) =>
		mine
			.filter(seen)
			.map((m) => m[MF.month] as string)
			.sort()
			.at(-1);
	const chainMonth = newest(
		(m) => monthNum(m, "contractEvents") > 0 || monthNum(m, "accountOps") > 0,
	);
	if (chainMonth && (p.lastOnchainEvent ?? "").slice(0, 7) < chainMonth)
		throw new Error(
			`${p.slug}: last on-chain event ${p.lastOnchainEvent}, its months show events in ${chainMonth}`,
		);
	const codeMonth = newest((m) => monthNum(m, "commits") > 0);
	if (codeMonth && (p.lastCommit ?? "").slice(0, 7) < codeMonth)
		throw new Error(
			`${p.slug}: last commit ${p.lastCommit}, its months show commits in ${codeMonth}`,
		);
	// and the other way: a last commit in a month the table read as none is a date no repository we read shows
	const commitMonth = (p.lastCommit ?? "").slice(0, 7);
	const atCommit = mine.find((m) => m[MF.month] === commitMonth);
	if (atCommit && atCommit[MF.commits] === 0)
		// read and none: null (not read) does not count
		throw new Error(
			`${p.slug}: last commit ${p.lastCommit}, its month reads 0 commits in the repositories we read`,
		);
	// the same for the last on-chain event: a month whose contract events and account operations were both read as none
	const atChain = mine.find(
		(m) => m[MF.month] === (p.lastOnchainEvent ?? "").slice(0, 7),
	);
	if (
		atChain &&
		atChain[MF.contractEvents] === 0 &&
		!atChain[MF.contractEventsIsFloor] &&
		atChain[MF.accountOps] === 0
	)
		throw new Error(
			`${p.slug}: last on-chain event ${p.lastOnchainEvent}, its month reads no contract event and no account operation`,
		);
	if (
		p.lastCommit &&
		(p.lastActivity ?? "").slice(0, 10) < p.lastCommit.slice(0, 10)
	)
		throw new Error(
			`${p.slug}: last activity ${p.lastActivity} is before its last commit ${p.lastCommit}`,
		);
	// the two day-180 readings agree where nothing was seen or could be checked
	for (const v of ["no activity seen", "could not check"])
		if ((p.day180Reading ?? "").startsWith(v) && p.day180TwoSignals !== v)
			throw new Error(
				`${p.slug}: day 180 reads '${p.day180Reading}' and by two signals '${p.day180TwoSignals}'`,
			);
	if (
		p.launchKnownBasis !== "dated" ||
		!p.launchDate ||
		!p.day180TwoSignals ||
		["too early", "no launch date"].includes(p.day180TwoSignals)
	)
		continue;
	const from = plusDays(p.launchDate, 150);
	const to = plusDays(p.launchDate, 210);
	const inside = mine.filter((m) => {
		const month = m[MF.month] as string;
		return `${month}-01` >= from && lastDayOf(month) <= to;
	});
	const kinds = new Set<string>(p.day180SignalKinds ?? []);
	const lacks = (kind: string, shown: string) => {
		if (!kinds.has(kind))
			throw new Error(
				`${p.slug}: day 180 (${from} to ${to}) lacks the ${kind} kind, and ${shown}`,
			);
	};
	if (
		inside.some(
			(m) =>
				monthNum(m, "commits") > 0 ||
				monthNum(m, "releases") > 0 ||
				monthNum(m, "packageVersions") > 0,
		)
	)
		if (
			!(p.day180Signals ?? []).some((x) =>
				/^not counted: .*hold no Stellar code/.test(x),
			)
		)
			// the months count every public repository; the code kind counts only
			// repositories and packages that hold Stellar code, and says what it left out
			lacks("code", "its months show commits or releases inside the window");
	// on chain, any sender counts unless every sender was looked up and is the team's
	if (
		inside.some(
			(m) =>
				(monthNum(m, "contractEvents") > 0 && m[MF.outsideCaller] !== false) ||
				monthNum(m, "accountOps") > 0,
		)
	)
		lacks("on-chain", "its months show events inside the window");
	// the chain block of a row with no contract of its own counts only its
	// asset's movements, which may be order-book trades: the months decide there
	const c = p.day180Chain;
	// unless the row names those events as all the team's own, by months the
	// table shows looked up and team-only
	const teamOnly = (p.day180Signals ?? [])
		.map((x) =>
			/^not counted: (\d+) events in the window, in ([\d, -]+), months whose transactions were every one looked up and all the team's own/.exec(
				x,
			),
		)
		.find(Boolean);
	const teamOnlyHolds =
		!!teamOnly &&
		Number(teamOnly[1]) === c?.events &&
		teamOnly[2]
			.split(",")
			.map((x) => x.trim())
			.every((month) =>
				mine.some(
					(m) =>
						m[MF.month] === month &&
						monthNum(m, "contractEvents") > 0 &&
						m[MF.outsideCaller] === false,
				),
			);
	if (
		c &&
		ownIds(p.slug, "contract").length > 0 &&
		(c.events ?? 0) > 0 &&
		!(c.eventsOutsideTeam === 0 && !c.outsideIsFloor) &&
		!teamOnlyHolds
	)
		lacks("on-chain", `the chain block counts ${c.events} events`);
	// an entry of this product itself (basis product, never the team's other
	// entries) at an event that ended inside the window, whenever it started
	const entered = hackathonEntries.filter(
		(e) =>
			e.slug === p.slug &&
			e.basis === "product" &&
			!!e.endedAt &&
			e.endedAt >= from &&
			e.endedAt <= to,
	);
	if (entered.length)
		lacks("hackathon", "an entry of the product ended inside the window");
	if (kinds.has("hackathon") && !entered.length)
		throw new Error(
			`${p.slug}: day 180 counts the hackathon kind, but no entry of the product ended inside the window`,
		);
}
// A kind read as a day-180 signal was readable: the headline's both-readable
// group is counted from day180KindsReadable.
for (const p of projects)
	for (const k of p.day180SignalKinds ?? [])
		if (
			(k === "on-chain" || k === "code") &&
			!p.day180KindsReadable?.includes(k)
		)
			throw new Error(
				`${p.slug}: ${k} is a day-180 signal kind and not in day180KindsReadable`,
			);
// sameTeamAs names another cohort row, or SDF itself.
{
	const inCohort = new Set(
		projects.filter((p) => p.inCohort).map((p) => p.slug),
	);
	for (const p of projects)
		if (
			p.sameTeamAs &&
			p.sameTeamAs !== "sdf" &&
			(!inCohort.has(p.sameTeamAs) || p.sameTeamAs === p.slug)
		)
			throw new Error(
				`${p.slug}: sameTeamAs '${p.sameTeamAs}' is not another cohort row`,
			);
}
// A rejected SCF submission is not a day-180 signal; it may stand only under
// "not counted:".
for (const p of projects) {
	const counted = (p.day180Signals ?? []).filter(
		(x) => !/^not counted:/i.test(x),
	);
	if (counted.some((x) => /^SCF: a submission not awarded/i.test(x)))
		throw new Error(`${p.slug}: a submission not awarded is a day-180 signal`);
	if (
		p.day180SignalKinds?.includes("SCF") &&
		!counted.some((x) => /^SCF:/i.test(x))
	)
		throw new Error(`${p.slug}: SCF is a day-180 kind with no SCF signal`);
}
// Team-only contract events are not the on-chain kind: refused where every
// month of the window holding events is all the team's own, and nothing else
// on chain (account operations, outside events in the chain block,
// trustlines) stands beside them.
for (const p of projects) {
	if (!p.day180SignalKinds?.includes("on-chain") || !p.launchDate) continue;
	const from = plusDays(p.launchDate, 150);
	const to = plusDays(p.launchDate, 210);
	const over = (monthsOf.get(p.slug) ?? []).filter((m) => {
		const month = m[MF.month] as string;
		return `${month}-01` <= to && lastDayOf(month) >= from;
	});
	const withEvents = over.filter((m) => monthNum(m, "contractEvents") > 0);
	if (
		withEvents.length > 0 &&
		withEvents.every((m) => m[MF.outsideCaller] === false) &&
		!over.some((m) => monthNum(m, "accountOps") > 0) &&
		!((p.day180Chain?.eventsOutsideTeam ?? 0) > 0) &&
		!(p.day180Signals ?? []).some(
			(x) => !/^not counted:/i.test(x) && /trustline/i.test(x),
		)
	)
		throw new Error(
			`${p.slug}: on-chain is a day-180 kind while every window month with events is all the team's own`,
		);
}
// Confidence is low where our own data contradicts the record, as the
// definition says.
for (const p of projects)
	if (
		p.confidence &&
		p.confidence !== "low" &&
		(p.statusDisputed ||
			(p.evidenceNotes ?? []).some((n) =>
				/after we recorded it Inactive/i.test(n),
			))
	)
		throw new Error(
			`${p.slug}: confidence ${p.confidence} while evidenceNotes contradict the record`,
		);
// A pre-release does not launch a developer tool, and a Horizon ledger or
// transaction link from before its public history (2025-10-24) answers 410.
const HORIZON_FROM = "2025-10-24";
for (const [slug, rows] of Object.entries(journey))
	for (const e of rows) {
		const [date, , , stage, event, detail, url] = e as (string | null)[];
		if (
			stage === "launched" &&
			/release|package/i.test(event ?? "") &&
			/(^|[\s/])v?\d+(\.\d+)*-(alpha|beta|rc|pre|preview|dev)/i.test(
				`${detail ?? ""} ${url ?? ""}`,
			)
		)
			throw new Error(`${slug}: launched by a pre-release (${detail})`);
		if (
			date &&
			date < HORIZON_FROM &&
			/^https:\/\/horizon\.stellar\.org\/(ledgers|transactions)\//.test(
				url ?? "",
			)
		)
			throw new Error(
				`${slug}: ${date} links ${url}, before Horizon's public history`,
			);
	}
// A last date says how exact it is once the sources carry the column: a date
// with no precision, or a precision with no date, is refused.
if (projects.some((p) => p.lastActivityPrecision))
	for (const p of projects)
		for (const [d, q] of [
			[p.lastActivity, p.lastActivityPrecision],
			[p.lastCommit, p.lastCommitPrecision],
			[p.lastOnchainEvent, p.lastOnchainEventPrecision],
		] as const)
			if (!d !== !q || (q === "month" && !d?.endsWith("-01")))
				throw new Error(`${p.slug}: last date ${d} with precision ${q}`);
// The first change to Inactive in the history is the day inactiveRecordedOn
// gives: the same write, one day.
for (const p of projects) {
	const first = p.statusHistory.find((c) => c.to === "Inactive");
	if (p.inactiveRecordedOn && first && first.date !== p.inactiveRecordedOn)
		throw new Error(
			`${p.slug}: inactiveRecordedOn ${p.inactiveRecordedOn} and the history's first change to Inactive ${first.date}`,
		);
}
// Paid in full never contradicts SCF's own page.
for (const p of projects) {
	const pageSays = awards
		.filter((a) => a.slug === p.slug)
		.map((a) => a.pagePaidAtLeastAwarded);
	if (
		(p.scfPaidAtLeastAwarded === true && pageSays.includes(false)) ||
		(p.scfPaidAtLeastAwarded === false &&
			pageSays.length &&
			pageSays.every((v) => v === true) &&
			new Set(awards.filter((a) => a.slug === p.slug).map((a) => a.scfPage))
				.size === 1)
	)
		throw new Error(
			`${p.slug}: scfPaidAtLeastAwarded ${p.scfPaidAtLeastAwarded} against SCF's page`,
		);
}
// A dated launch is one day with its page: a range belongs in the window.
for (const p of projects)
	if (
		p.launchKnownBasis === "dated" &&
		(!p.launchEvidenceUrl || /^between /i.test(p.launchBasis ?? ""))
	)
		throw new Error(
			`${p.slug}: a dated launch by '${p.launchBasis}' with page ${p.launchEvidenceUrl}`,
		);
// What our own read contradicts is said on the row.
for (const p of projects)
	if (
		p.launchWindow?.conclusion === "not-launched" &&
		p.launchKnownBasis &&
		!p.evidenceNotes?.length
	)
		throw new Error(
			`${p.slug}: launch known by ${p.launchKnownBasis}, its window says not launched, and no evidence note says so`,
		);
// A first release or package dates a launch for developer tools only.
for (const p of projects)
	if (
		/first GitHub release|first package published/i.test(p.launchBasis ?? "") &&
		p.category !== "Tooling"
	)
		throw new Error(
			`${p.slug}: launch dated by '${p.launchBasis}' and the category is ${p.category}`,
		);
// A launch dated by the project's own contract or asset needs one the id list
// ties to it: the contract map moved, and a date must not outlive its tie.
for (const p of projects) {
	const b = p.launchBasis ?? "";
	if (/contract/i.test(b) && !ownIds(p.slug, "contract").length)
		throw new Error(
			`${p.slug}: launch dated by '${b}' and the id list ties no contract to it`,
		);
	if (
		/own asset/i.test(b) &&
		!ownIds(p.slug, "asset").length &&
		!ownIds(p.slug, "account").length
	)
		throw new Error(
			`${p.slug}: launch dated by '${b}' and the id list ties no asset or account to it`,
		);
}
// An Inactive project whose contracts outside accounts still call is marked
// disputed. Movement of an asset alone does not count: the order book trades
// a token long after its issuer stopped.
for (const p of projects)
	if (
		p.status === "Inactive" &&
		!p.statusDisputed &&
		ownIds(p.slug, "contract").length > 0 &&
		p.usage?.some(
			(u) => (u.distinctCallers90d ?? 0) > 0 && (u.events90d ?? 0) > 0,
		)
	)
		throw new Error(
			`${p.slug}: Inactive with outside callers in its contracts in 90 days and not marked disputed`,
		);
// A store release dates the launch of an app that was a Stellar app at that
// release: the day is the app's first release, or a note says why not.
for (const p of projects)
	if (
		/released in a store/i.test(p.launchBasis ?? "") &&
		p.launchDate !== p.appReleased &&
		!p.evidenceNotes?.length
	)
		throw new Error(
			`${p.slug}: launch ${p.launchDate} by '${p.launchBasis}', its app was first released ${p.appReleased}, and no evidence note says why`,
		);
// A TVL day needs something on Stellar to hold the value.
for (const p of projects) {
	if (!/TVL/.test(p.launchBasis ?? "") || !p.launchDate) continue;
	const born = idRows
		.filter(
			(x) =>
				x.slug === p.slug &&
				x.created &&
				(x.tier === "proved" || x.tier === "labelled"),
		)
		.map((x) => (x.created as string).slice(0, 10));
	if (born.length && born.every((d) => d > (p.launchDate as string)))
		throw new Error(
			`${p.slug}: launch ${p.launchDate} by '${p.launchBasis}' is before every contract and asset it holds was created (earliest ${born.sort()[0]})`,
		);
}
// Last activity is not before the launch, and a usage read of zero events
// agrees with the months.
const monthBefore = (n: number) =>
	new Date(
		Date.UTC(Number(ASOF.slice(0, 4)), Number(ASOF.slice(5, 7)) - 1 - n, 1),
	)
		.toISOString()
		.slice(0, 7);
// A launch the source gives only to the quarter is held on the quarter's last
// day; a last act inside that quarter is not before it.
const launchFloor = (p: CohortProject) =>
	p.launchDate && /quarter precision/i.test(p.launchBasis ?? "")
		? `${p.launchDate.slice(0, 5)}${String(Math.floor((Number(p.launchDate.slice(5, 7)) - 1) / 3) * 3 + 1).padStart(2, "0")}-01`
		: p.launchDate;
for (const p of projects) {
	const floor = launchFloor(p);
	if (
		floor &&
		p.launchDate &&
		p.launchDate <= ASOF &&
		p.lastActivity &&
		// a last act known to the month only is compared by month
		(p.lastActivityPrecision === "month"
			? p.lastActivity.slice(0, 7) < floor.slice(0, 7)
			: p.lastActivity.slice(0, 10) < floor)
	)
		throw new Error(
			`${p.slug}: last activity ${p.lastActivity} is before its launch ${p.launchDate}`,
		);
	const recent = (monthsOf.get(p.slug) ?? []).filter(
		(m) => m[MF.month] === monthBefore(1) || m[MF.month] === monthBefore(2),
	);
	if (
		p.usage?.length &&
		p.usage.every((u) => u.events90d === 0) &&
		recent.some((m) => monthNum(m, "contractEvents") > 0)
	)
		throw new Error(
			`${p.slug}: usage reads 0 events in 90 days and its months show contract events in ${monthBefore(2)} or ${monthBefore(1)}`,
		);
}
// Every stage on a journey is one the journey call explains.
for (const [slug, list] of Object.entries(journey))
	for (const e of list)
		if (!(e[3] in JOURNEY_STAGES))
			throw new Error(`${slug}: journey stage '${e[3]}' has no definition`);
// Every hackathon entry tied to a project is on that project's journey.
for (const [slug, list] of Object.entries(hackathons)) {
	const onJourney = (journey[slug] ?? []).filter(
		(e) => e[4] === "hackathon entry",
	).length;
	if (onJourney < list.length)
		throw new Error(
			`${slug}: ${list.length} hackathon entries tied, ${onJourney} on its journey`,
		);
}
// No paid share is seen before the day the awards definition says we began.
for (const x of awards)
	for (const d of [x.paidShareSeenBy, x.paidShareNotSeenAt])
		if (d && d < SCF_PAGES_READ_SINCE)
			throw new Error(
				`${x.scfPage}: a read on ${d}, before ${SCF_PAGES_READ_SINCE}`,
			);
// No month after the snapshot, and the snapshot's own month says it is not over.
for (const m of months) {
	const month = m[1] as string;
	if (month > ASOF.slice(0, 7))
		throw new Error(`${m[0]}: a month after the snapshot, ${month}`);
	if (month === ASOF.slice(0, 7) && m[2] !== true)
		throw new Error(`${m[0]}: ${month} is not over and not marked partial`);
}

// The audit fixes hold on every row: sourcesSeeingIt recounts from the
// journey, a sign of life is never older than the row's own, a dispute is
// named only where statusDisputed says so, and a chain note agrees with
// day180Onchain.
const SIGN_NOTE =
	/^A sign of life .*(?:, on (\d{4}-\d{2}-\d{2}) \(\S+\)| in (\d{4}-\d{2}))\.$/;
for (const p of projects) {
	const seen = new Set((journey[p.slug] ?? []).map((e) => e[7])).size;
	if (p.sourcesSeeingIt !== seen)
		throw new Error(
			`${p.slug}: sourcesSeeingIt ${p.sourcesSeeingIt}, its journey has ${seen} sources`,
		);
	if (p.status === "Inactive") {
		const notes = (p.evidenceNotes ?? [])
			.filter((n) => n.startsWith("A sign of life"))
			.map((n) => {
				const m = SIGN_NOTE.exec(n);
				if (!m) throw new Error(`${p.slug}: a sign-of-life note with no date`);
				return m[1] ?? `${m[2]}-01`;
			});
		for (const day of [signOf(p), ...notes])
			if (day && day > (p.lastSignOfLife ?? ""))
				throw new Error(
					`${p.slug}: lastSignOfLife ${p.lastSignOfLife} is older than its own sign of ${day}`,
				);
	}
	if (!p.statusDisputed && /status dispute/.test(p.confidenceBasis ?? ""))
		throw new Error(`${p.slug}: confidenceBasis names a status dispute`);
	const c = p.day180Chain;
	if (
		c?.eventsBar === "could not check" &&
		p.day180Onchain === "not active" &&
		!c.note?.includes("day180Onchain")
	)
		throw new Error(`${p.slug}: its chain note does not answer day180Onchain`);
	if (
		/^could not check/.test(p.day180Reading ?? "") &&
		c?.note?.includes(SILENT) &&
		!/emitted/.test(p.day180Reading ?? "")
	)
		throw new Error(`${p.slug}: a silent window read as uncovered`);
	if ((p.day180OutsideCaller === null) !== (c === null))
		throw new Error(`${p.slug}: day180OutsideCaller without a chain block`);
}

// Nothing private may ride along: no local paths and no internal ids
// (ledger rows, lanes, the routing gate) in served text.
const text = servedText(bundle);
for (const bad of BANNED_IN_BUNDLE)
	if (bad.test(text)) throw new Error(`bundle matches ${bad}`);

// The SCF figures must be the public API's. Until the live directory re-reads
// SCF's pages with the corrected split, the rows listed in
// paid_split_differences.json are behind; nothing else may differ.
type SplitRead = { shares: string | null } | null;
const behind = json<{
	rows: { status: string; served: SplitRead; today: SplitRead }[];
}>("paid_split_differences.json").rows.filter((x) => x.status !== "Draft");
const late = (is: (share: string) => boolean) => {
	const n = (r: SplitRead) =>
		[...(r?.shares ?? "").matchAll(/:(\S+)/g)].filter((m) => is(m[1])).length;
	return behind.reduce((sum, x) => sum + n(x.today) - n(x.served), 0);
};
const check = cohortRetention(bundle).deliveryByRound;
const expected = {
	read: scfRounds.totals.buildSharesRead + late((s) => s !== "unread"),
	paid: scfRounds.totals.buildFinalTranchePaid + late((s) => Number(s) === 1),
};
if (
	check.awardsRead !== expected.read ||
	check.mainnetTranchePaid !== expected.paid
)
	throw new Error(
		`delivery by round ${check.mainnetTranchePaid} of ${check.awardsRead} differs from scf-rounds plus the listed differences, ${expected.paid} of ${expected.read}`,
	);
// The awards list counts the same shares, over every row it names.
const listed = awards.filter((x) => x.paidShare !== null);
if (
	listed.length !== check.awardsRead ||
	listed.filter((x) => x.mainnetTranchePaid).length !== check.mainnetTranchePaid
)
	throw new Error(
		`the awards list reads ${listed.filter((x) => x.mainnetTranchePaid).length} of ${listed.length}, delivery by round ${check.mainnetTranchePaid} of ${check.awardsRead}`,
	);

// one spelling of our own host, and https where the archive serves it
const out = encryptBundle(
	JSON.parse(
		JSON.stringify(bundle)
			.replaceAll("://www.stellarlight.xyz", "://stellarlight.xyz")
			.replaceAll("http://web.archive.org", "https://web.archive.org"),
	),
	KEY,
);
writeFileSync(COHORT_FILE, out);
const back = decryptBundle(readFileSync(COHORT_FILE), KEY);
const r = cohortRetention(back);
console.log(
	`wrote ${COHORT_FILE}: ${out.length} bytes; ${back.projects.length} projects (${r.cohort.projects} in the cohort), ${events} journey events, ${back.scfPages.length} SCF pages, ${back.register.length} register rows; as of ${ASOF}, launch ages to ${RETENTION_ASOF}`,
);
