/**
 * Build the SDF cohort bundle (data/cohort/cohort.json.gz.enc) from the
 * checked cohort snapshot files.
 *
 *   COHORT_DATA_KEY=<base64 32 bytes> pnpm exec tsx scripts/build-sdf-cohort.ts \
 *     --cohort <dir with the cohort CSVs, cohort_v2.json and facts-register.md> \
 *     --scf <dir with live_rows.json, scf_membership.json, scf_rounds.json and
 *            paid_split_differences.json> \
 *     --extras <dir with ids.json, status_history.json, hackathon_events.json, hackathon_entries.json, awards.json,
 *               months.json and day180_chain.json>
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
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
	BANNED_IN_BUNDLE,
	COHORT_FILE,
	type CohortAward,
	type CohortBundle,
	type CohortHackathonEntry,
	type CohortHackathonEvent,
	type CohortId,
	type CohortProject,
	cohortRetention,
	type Day180Chain,
	decryptBundle,
	encryptBundle,
	type HackathonEntry,
	type JourneyTuple,
	kindsReadable,
	launchPeriodOf,
	MONTH_FIELDS,
	type MonthTuple,
	parseRegister,
	planTypeOf,
	SCF_PAGES_READ_SINCE,
	type ScfPage,
	type StatusChange,
	servedText,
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
const json = <T>(file: string) =>
	JSON.parse(readFileSync(join(SCF, file), "utf8")) as T;

const extra = <T>(file: string) =>
	JSON.parse(readFileSync(join(EXTRAS, file), "utf8")) as T;

const str = (v: string | undefined) => (v ? v : null);
const int = (v: string | undefined) => (v ? Number.parseInt(v, 10) : null);
const num = (v: string | undefined) => (v ? Number(v) : null);
const bool = (v: string | undefined) => (v ? v === "True" : null);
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
	| "day180TwoSignals"
	| "day180SignalKinds"
	| "confidence"
	| "confidenceScore"
	| "confidenceBasis"
	| "onchainIds"
	| "usage"
	| "evidenceNotes"
>;
const v2 = JSON.parse(readFileSync(join(COHORT, "cohort_v2.json"), "utf8")) as {
	asOfDates: Record<string, string>;
	rows: Record<string, V2>;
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
const awards = extra<CohortAward[]>("awards.json");
const months = extra<MonthTuple[]>("months.json");
const chain = extra<Record<string, Day180Chain>>("day180_chain.json");
const mentioned = new Map<string, number>();
for (const x of idRows)
	if (x.slug && x.tier === "mentioned")
		mentioned.set(x.slug, (mentioned.get(x.slug) ?? 0) + 1);

// The page a launch date can be checked on: its own journey event's.
const launchUrls = new Map<string, string>();
const journeyRows = parseCsv(
	readFileSync(join(COHORT, "project_journey_v2.csv"), "utf8"),
);
for (const e of journeyRows)
	if (e.stage === "launched" && e.evidence_url)
		launchUrls.set(`${e.slug} ${e.date}`, e.evidence_url);

const projects: CohortProject[] = [...fingerprint.values()]
	.map((f): CohortProject => {
		const c = cohort.get(f.slug) ?? {};
		const o = operating.get(f.slug) ?? {};
		const x = v2.rows[f.slug];
		if (!x) throw new Error(`cohort_v2.json has no row '${f.slug}'`);
		const stop = statusHistory[f.slug]?.stop;
		const firstAwardType = o.first_award_type
			? AWARD_TYPE[o.first_award_type]
			: null;
		if (firstAwardType === undefined)
			throw new Error(`unknown award type '${o.first_award_type}'`);
		const category = str(f.category) ?? str(c.category);
		return {
			slug: f.slug,
			name: str(c.name),
			inCohort: cohort.has(f.slug),
			category,
			status: x.status,
			statusBasis: x.statusBasis,
			statusVerdictDate: x.statusVerdictDate,
			scfAwarded: x.scfAwarded,
			scfAwardKinds: x.scfAwardKinds,
			scfAwardCount: x.scfAwardCount,
			firstScfRound: x.firstScfRound,
			firstScfSubmission: str(f.first_scf_submission),
			firstScfAward: x.firstScfAward,
			firstScfAwardDateBasis: x.firstScfAwardDateBasis,
			firstAwardType,
			firstAwardUsd: num(o.first_award_usd),
			firstAwardSize: str(o.first_award_size),
			// A few directory rows without an award hold another project's page.
			scfPage: x.scfAwarded ? x.scfPage : null,
			scfTotalAwardedUsd: usd(x.scfTotalAwardedUsd),
			scfTotalPaidUsd: usd(x.scfTotalPaidUsd),
			scfPaidAtLeastAwarded:
				x.scfTotalPaidUsd === null || !x.scfTotalAwardedUsd
					? null
					: x.scfTotalPaidUsd >= x.scfTotalAwardedUsd,
			scfPaidSplit: x.scfPaidSplit,
			buildAwards: x.buildAwards,
			mainnetTranchePaid: x.mainnetTranchePaid,
			mainnetPaidBy: x.mainnetPaidBy,
			mainnetNotYetPaidOn: x.mainnetNotYetPaidOn,
			scfBuildStageNow: str(f.scf_build_stage_now),
			scfTestnetTrancheBy: str(f.scf_testnet_tranche_by),
			scfMainnetTrancheWindow: str(f.scf_mainnet_tranche_window),
			events: Number(f.events),
			sourcesSeeingIt: Number(f.sources_seeing_it),
			firstSignal: str(f.first_signal),
			firstSignalEvent: str(f.first_signal_event),
			domainRegistered: str(f.domain_registered),
			siteFirstSeen: str(c.site_first_seen),
			firstRepo: str(f.first_repo),
			startedBuildingOnStellar: str(f.started_building_on_stellar),
			firstHackathon: str(f.first_hackathon),
			mainnetContractCreated: str(f.mainnet_contract_created),
			firstContractEventInclSetup: str(f.first_contract_event_incl_setup),
			appReleased: str(f.app_released),
			firstPackage: str(f.first_package),
			firstRelease: str(f.first_release),
			launchDate: str(f.launch_date),
			launchBasis: str(f.launch_basis),
			launchEvidence: str(c.launch_evidence) as CohortProject["launchEvidence"],
			launchBeforeFirstAward: bool(c.launch_before_first_award),
			daysAwardToLaunch: int(f.days_award_to_launch),
			plannedMainnetBy: str(c.planned_mainnet_by),
			planReading: str(c.plan_reading),
			launchEvidenceUrl: launchUrls.get(`${f.slug} ${f.launch_date}`) ?? null,
			launchKnownDate: x.launchKnownDate,
			launchKnownBasis: x.launchKnownBasis,
			launchWindow: x.launchWindow,
			launchPeriod: cohort.has(f.slug) ? launchPeriodOf(x) : null,
			day180Date: str(c.day180_date),
			day180Reading: str(f.day180_reading),
			day180Signals: list(c.day180_signals),
			day180SignalsChecked: list(c.day180_signals_checked),
			day180KindsReadable: c.day180_signals_checked
				? kindsReadable(list(c.day180_signals_checked))
				: null,
			day180Chain: chain[f.slug] ?? null,
			day180Code: str(c.day180_code),
			day180Onchain: str(c.day180_onchain),
			day180TwoSignals: x.day180TwoSignals,
			day180SignalKinds: x.day180SignalKinds,
			confidence: x.confidence,
			confidenceScore: x.confidenceScore,
			confidenceBasis: x.confidenceBasis,
			planType: planTypeOf(category),
			operatingNow: str(f.operating_now),
			operatingEvidenceDate: str(o.evidence_date),
			observable: bool(o.strong_channel),
			productProbe: str(o.product_probe),
			productProbeDetail: str(o.product_probe_detail),
			contracts: int(c.contracts),
			deployersToExclude: int(c.deployers_to_exclude),
			accounts: int(c.accounts),
			assets: int(c.assets),
			usedByProjects: int(c.used_by_projects),
			contractUpgrades: Number(f.contract_upgrades),
			lastUpgrade: str(f.last_upgrade),
			tvlPeak: str(f.tvl_peak),
			audits: Number(f.audits),
			tools: list(f.tools),
			lastOnchainEvent: str(c.last_onchain_event),
			lastCommit: str(c.last_commit),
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
			onchainIds: x.onchainIds,
			usage: x.usage,
			evidenceNotes: x.evidenceNotes,
			gaps: list(f.gaps) ?? [],
		};
	})
	.sort((a, b) => a.slug.localeCompare(b.slug));

// --------------------------------------------------------------- journey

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
		e.source
			.replace(/^v1: /, "")
			.replace("; see scf_cohort.csv", ""),
		e.strength,
		e.basis.replace("; see scf_cohort.csv", ""),
	]);
}

const nameOf = new Map(projects.map((p) => [p.slug, p.name]));
const rowOf = new Map(projects.map((p) => [p.slug, p]));
const ids: CohortId[] = idRows.map((x) => ({
	slug: x.slug,
	project: (x.slug && nameOf.get(x.slug)) || null,
	...x,
}));

const bundle: CohortBundle = {
	asOf: ASOF,
	retentionAsOf: RETENTION_ASOF,
	asOfDates: {
		...v2.asOfDates,
		scfAwards: scfRounds.meta.scfReadAt.slice(0, 10),
		scfPaid: scfPagesReadAt.slice(0, 10),
	},
	builtAt: new Date().toISOString(),
	sources: [
		`SCF's own award records as the live directory serves them, and its paid totals (totalAwarded and totalPaid on every SCF project page) read from those pages on ${scfPagesReadAt.slice(0, 10)}; tranche shares by the SCF Handbook's schedule for rounds 41 on, inferred from paid shares for rounds 30 to 40.`,
		"The Stellar Light directory (every page of every status, statuses read live) and its daily status snapshots since 2026-10-02.",
		"Ledger facts: contract creation and upgrades proved in ledger metadata, close times from SDF's history archive; contract events, protocol registry and asset trustline history from Stellar Index (stellarindex.io); issued assets and accounts from Horizon.",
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
		.map(({ slug, project: _, ...e }) => {
			// what the project became rides on the entry, so no join is needed
			const p = slug ? rowOf.get(slug) : undefined;
			return {
				slug,
				project: p?.name ?? null,
				status: p?.status ?? null,
				scfAwarded: p?.scfAwarded ?? null,
				firstScfAward: p?.firstScfAward ?? null,
				...e,
			};
		})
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
for (const p of projects) {
	const held = ids.filter((x) => x.slug === p.slug && own.has(x.id));
	for (const id of p.onchainIds.contracts)
		if (!held.some((x) => x.id === id))
			throw new Error(`${p.slug}: ${id} is in onchainIds and not in ids.json`);
}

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
	paid: scfRounds.totals.buildFinalTranchePaid + late((s) => s === "1"),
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

const out = encryptBundle(bundle, KEY);
writeFileSync(COHORT_FILE, out);
const back = decryptBundle(readFileSync(COHORT_FILE), KEY);
const r = cohortRetention(back);
console.log(
	`wrote ${COHORT_FILE}: ${out.length} bytes; ${back.projects.length} projects (${r.cohort.projects} in the cohort), ${events} journey events, ${back.scfPages.length} SCF pages, ${back.register.length} register rows; as of ${ASOF}, launch ages to ${RETENTION_ASOF}`,
);
