/**
 * Project lifecycle metrics: how many listed projects launched, how many of
 * those are alive now under several definitions of "alive", split SCF-funded
 * vs everyone else, by cohort, and (once a dated history exists) how many
 * projects alive on one day were still alive N days later.
 *
 * Pure: it reads dated snapshots of what the directory served
 * (data/snapshots/projects/<YYYY-MM-DD>.json.gz, written daily by
 * scripts/data/snapshot-project-status.ts) and returns the report. Nothing
 * here asserts a number the snapshots do not hold: a definition that has no
 * data yet says when it will.
 */

import { ONCHAIN_SEEDS } from "../data/onchain-contracts";
import {
	type OnchainReading,
	type OnchainUseReport,
	onchainUse,
} from "./onchain-use";
import { isStrongStatusBasis } from "./project-status";
import { NON_PROJECT_CATEGORIES } from "./project-types";

/** One project as the directory served it on the snapshot day. */
export interface SnapshotRow {
	slug: string;
	status: string;
	/** statusBasis: what the status rests on. */
	basis: string | null;
	asOf: string | null;
	/** Ever reached live (lifecycle.wasLive), for an Inactive project. */
	wasLive: boolean | null;
	/** Latest commit across the project's linked repos (YYYY-MM-DD). */
	lastActivity: string | null;
	/** SCF-funded per the official SCF record (scfAwarded). */
	scf: boolean;
	/** SCF award rounds, ascending; may be empty for an SCF project. */
	scfRounds: number[];
	/** deployment.network and its basis. */
	network: string | null;
	networkBasis: string | null;
	category: string | null;
	repos: number;
	/** First listed in the directory (YYYY-MM-DD); null = not read. */
	listed: string | null;
	/** The weekly on-chain reading the project served that day; null = it
	 * serves none. Absent on snapshots written before 2026-11-23, which did
	 * not record it: not a reading of "none". */
	onchain?: OnchainReading | null;
	/** Newest dated release of the project's app or package from the store's
	 * or registry's own record (src/data/app-releases.ts), YYYY-MM-DD; null =
	 * none listed or not read that day. Absent before 2026-12-16. */
	lastRelease?: string | null;
	/** A company's own page last showing its Stellar product. */
	lastOperatingPage?: string | null;
	/** Newest operation the project's own accounts sent (Horizon), YYYY-MM-DD;
	 * null = none read. Absent before 2026-12-16. */
	lastAccountActivity?: string | null;
	/** Newest weekly on-chain reading at which the project's asset supply
	 * rose: units only its issuer can create (issuanceDates). Absent before
	 * 2026-12-16. */
	lastIssuance?: string | null;
	/** Newest ledger at which one of its contracts' instance entries was
	 * written (Soroban RPC), YYYY-MM-DD: use that emits no event still writes
	 * state. Absent before 2026-12-16. */
	lastContractWrite?: string | null;
	/** DefiLlama TVL in USD (tvlUSD) and the day it was read. */
	tvl?: number | null;
	tvlAsOf?: string | null;
}

/** TVL below this is dust left in a contract, not a product in use.
 * ponytail: a flat floor; a TVL trend would tell a live protocol from a
 * drained one if a lane ever stores the history. */
export const TVL_FLOOR_USD = 1000;

export interface Snapshot {
	date: string;
	projects: SnapshotRow[];
}

export const ACTIVE_WINDOW_DAYS = 180;

export const DEFINITIONS = {
	launched:
		"Reached live: status Live now, or Inactive with a record that it was live before. Development and pre-release projects have not launched.",
	markedLive: "Status Live, on any evidence.",
	liveOnStrongEvidence:
		"Status Live where the status rests on the product itself (repo activity, on-chain activity, a product integration, a package release or a human check), not on its website answering or on the team's own announcement.",
	observedActive: `Activity we can date within ${ACTIVE_WINDOW_DAYS} days of the snapshot: a commit in a linked repo, an event from one of its contracts in the weekly on-chain reading (a token contract's events are holders moving it and do not count), a write to one of its contracts' instance state (Soroban RPC), new supply of its asset between two weekly readings (only the issuer can create it; a transfer between holders does not count), a new version of its app in the App Store, of its package in a registry or of its GitHub release, read from the store's own record, the company's own page still offering its Stellar product (an exchange, custodian or app with no public code or contracts of its own), an operation sent by one of its own accounts or its asset's issuer (Horizon); never a project whose status is Inactive. DefiLlama TVL of at least $1,000 read within the window and a mainnet deployment seen on chain are listed beside dated evidence but never count on their own. Snapshots before 2026-11-23 hold no on-chain reading and those before 2026-12-16 no release, account or TVL reading, so earlier days count less.`,
	building: `Not launched yet (status Development or Pre-Release) and still being worked on: the same dated evidence as observedActive, within ${ACTIVE_WINDOW_DAYS} days of the snapshot. Development says how far along a project is, not whether anyone works on it.`,
	noActivityData:
		"Launched, with no linked repo commit and no on-chain activity or deployment on record: alive or not, we cannot observe it.",
} as const;

const DAY = 86_400_000;
const daysBetween = (a: string, b: string) =>
	Math.round((Date.parse(b) - Date.parse(a)) / DAY);

export const isLaunched = (p: SnapshotRow) =>
	p.status === "Live" || (p.status === "Inactive" && p.wasLive === true);
export const isMarkedLive = (p: SnapshotRow) => p.status === "Live";
/** Not launched yet: being built, or about to ship. */
export const isPreLaunch = (p: SnapshotRow) =>
	p.status === "Development" || p.status === "Pre-Release";
/** Strong = STRONG_STATUS_BASES, the one list every surface reads. */
export const isLiveOnStrongEvidence = (p: SnapshotRow) =>
	p.status === "Live" && isStrongStatusBasis(p.basis);
const onchainLive = (p: SnapshotRow) =>
	p.network === "mainnet" && p.networkBasis === "onchain-activity";
const inWindow = (at: string | null | undefined, date: string) => {
	if (!at) return false;
	const d = daysBetween(at.slice(0, 10), date);
	return d >= 0 && d <= ACTIVE_WINDOW_DAYS;
};

/** Token contracts named in the seeds (SAC or SEP-41), by address. Read here
 * rather than from the stored reading so snapshots written before the mark
 * existed are judged by the same rule. */
export const TOKEN_KINDS: ReadonlyMap<string, "sac" | "sep41"> = new Map(
	ONCHAIN_SEEDS.flatMap((x) =>
		(x.contracts ?? []).flatMap((c) =>
			c.token ? [[c.address, c.token] as const] : [],
		),
	),
);

/** What shows a project active. A status check is not here: its date is
 * when a lane or a curator read the project, not when it was used. */
export type ActiveBy =
	| "repoCommit"
	| "contractEvent"
	| "contractWrite"
	| "assetIssuance"
	| "release"
	| "operatingPage"
	| "accountActivity"
	| "tvl"
	| "mainnetDeployment";

/**
 * Why a project counts as observed active on `date`, newest dated evidence
 * first; null when nothing we hold shows activity. A mainnet deployment the
 * network field records as seen on chain carries no date of its own.
 */
export function activeEvidence(
	p: SnapshotRow,
	date: string,
): { by: ActiveBy[]; lastActiveAt: string | null } | null {
	// A person or a verdict judged it inactive: a signal never overrides that.
	if (p.status === "Inactive") return null;
	const dated: Array<[ActiveBy, string]> = [];
	if (inWindow(p.lastActivity, date) && p.lastActivity)
		dated.push(["repoCommit", p.lastActivity.slice(0, 10)]);
	const events = (p.onchain?.contracts ?? [])
		.filter((c) => !(c.token ?? TOKEN_KINDS.get(c.id)))
		.map((c) => c.lastEventAt)
		.filter((at): at is string => inWindow(at, date))
		.sort();
	if (events.length)
		dated.push(["contractEvent", events[events.length - 1].slice(0, 10)]);
	// Anyone holding a token can move it, so a transfer says nothing about the
	// project. New supply does: only the issuer can create it.
	if (p.lastContractWrite && inWindow(p.lastContractWrite, date))
		dated.push(["contractWrite", p.lastContractWrite.slice(0, 10)]);
	if (p.lastIssuance && inWindow(p.lastIssuance, date))
		dated.push(["assetIssuance", p.lastIssuance.slice(0, 10)]);
	if (p.lastRelease && inWindow(p.lastRelease, date))
		dated.push(["release", p.lastRelease.slice(0, 10)]);
	if (p.lastOperatingPage && inWindow(p.lastOperatingPage, date))
		dated.push(["operatingPage", p.lastOperatingPage.slice(0, 10)]);
	if (p.lastAccountActivity && inWindow(p.lastAccountActivity, date))
		dated.push(["accountActivity", p.lastAccountActivity.slice(0, 10)]);
	dated.sort((a, b) => b[1].localeCompare(a[1]));
	const by = dated.map(([b]) => b);
	// TVL is money held on the day DefiLlama was read: a state. Money left in a
	// contract nobody touches still shows, so it backs other evidence and never
	// makes a project active on its own.
	// Only dated evidence makes a project active. TVL and a mainnet deployment
	// are states with no date of their own: listed beside it, never alone.
	if (!dated.length) return null;
	if ((p.tvl ?? 0) >= TVL_FLOOR_USD && inWindow(p.tvlAsOf ?? null, date))
		by.push("tvl");
	if (onchainLive(p)) by.push("mainnetDeployment");
	return { by, lastActiveAt: dated[0][1] };
}

/** Per slug, the newest on-chain reading day at which the asset's supply
 * outside the issuer rose over the reading before it. Supply counts every
 * unit outside the issuer (balances, pools, claimable balances, contracts),
 * so it can only rise when the issuer creates units. */
export function issuanceDates(snapshots: Snapshot[]): Map<string, string> {
	const seen = new Map<string, Array<[string, number, string]>>();
	for (const s of [...snapshots].sort((a, b) => a.date.localeCompare(b.date)))
		for (const p of s.projects) {
			const at = p.onchain?.asOf?.slice(0, 10);
			const a = p.onchain?.asset;
			const supply = a?.supply;
			if (!at || !a || typeof supply !== "number") continue;
			const list = seen.get(p.slug) ?? [];
			if (list.at(-1)?.[0] !== at)
				list.push([at, supply, `${a.code}:${a.issuer}`]);
			seen.set(p.slug, list);
		}
	const out = new Map<string, string>();
	for (const [slug, list] of seen)
		for (let i = list.length - 1; i > 0; i--) {
			// Only readings of the asset the row holds now: a changed seed is
			// not a mint, so stop at the change.
			if (list[i][2] !== list[i - 1][2]) break;
			// From a supply above zero: a failed read is not a mint either.
			if (list[i - 1][1] > 0 && list[i][1] > list[i - 1][1]) {
				out.set(slug, list[i][0]);
				break;
			}
		}
	return out;
}

export const isObservedActive = (p: SnapshotRow, date: string) =>
	activeEvidence(p, date) !== null;

export interface GroupCounts {
	listed: number;
	launched: number;
	markedLive: number;
	liveOnStrongEvidence: number;
	observedActive: number;
	noActivityData: number;
}

function count(rows: SnapshotRow[], date: string): GroupCounts {
	const launched = rows.filter(isLaunched);
	return {
		listed: rows.length,
		launched: launched.length,
		markedLive: launched.filter(isMarkedLive).length,
		liveOnStrongEvidence: launched.filter(isLiveOnStrongEvidence).length,
		observedActive: launched.filter((p) => isObservedActive(p, date)).length,
		noActivityData: launched.filter(
			(p) =>
				p.lastActivity === null &&
				!onchainLive(p) &&
				!isObservedActive(p, date),
		).length,
	};
}

const isScf = (p: SnapshotRow) => p.scf;

export function scfEra(firstRound: number | undefined): string {
	if (firstRound === undefined) return "round unknown";
	if (firstRound <= 15) return "rounds 1-15";
	if (firstRound <= 30) return "rounds 16-30";
	if (firstRound <= 45) return "rounds 31-45";
	return "rounds 46+";
}

type AliveDef = "markedLive" | "liveOnStrongEvidence" | "observedActive";
const ALIVE: Record<AliveDef, (p: SnapshotRow, date: string) => boolean> = {
	markedLive: (p) => isMarkedLive(p),
	liveOnStrongEvidence: (p) => isLiveOnStrongEvidence(p),
	observedActive: (p, d) => isObservedActive(p, d),
};

export interface SurvivalReading {
	from: string;
	to: string;
	days: number;
	group: "all" | "scf" | "nonScf";
	definition: AliveDef;
	aliveAtStart: number;
	stillAlive: number;
}

export interface LifecycleReport {
	latestSnapshot: string;
	historyStart: string;
	snapshots: number;
	definitions: typeof DEFINITIONS;
	groups: { all: GroupCounts; scf: GroupCounts; nonScf: GroupCounts };
	cohorts: {
		scfByFirstRound: Array<{ cohort: string } & GroupCounts>;
		nonScfByListedYear: Array<{ cohort: string } & GroupCounts>;
	};
	changes: {
		since: string;
		newlyLaunched: string[];
		newlyInactive: string[];
		revived: string[];
	};
	survival: {
		windowDays: number;
		availableFrom: string;
		readings: SurvivalReading[];
	};
	/** Absent on reports written before 2026-11-23. */
	onchainUse?: OnchainUseReport;
	/** Every launched project observed active on the latest snapshot, with
	 * what shows it. Absent on reports written before 2026-12-16. */
	active?: EvidenceList;
	/** Every project not launched yet with dated activity: being built.
	 * Absent on reports written before 2026-12-17. */
	building?: EvidenceList;
}

export interface EvidenceList {
	asOf: string;
	byEvidence: Record<ActiveBy, number>;
	projects: Array<{
		slug: string;
		by: ActiveBy[];
		lastActiveAt: string | null;
	}>;
}

/**
 * Pure. `history` in any order; the latest snapshot sets the current counts.
 * Survival pairs each snapshot with the one `windowDays` later (up to a week
 * late, a missed run is not a death) and follows the same slugs: a project
 * missing from the later snapshot counts as not alive, since a published
 * project that leaves the directory has ended or been merged.
 */
export function lifecycleMetrics(
	history: Snapshot[],
	windowDays = ACTIVE_WINDOW_DAYS,
): LifecycleReport {
	if (!history.length) throw new Error("no snapshots");
	const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
	// A row ever classed Community or Content (an education program, a
	// podcast) is listed but is not a project: it leaves every snapshot, so it
	// neither counts nor reads as a project that ended.
	const notProject = new Set(
		sorted.flatMap((s) =>
			s.projects
				.filter((p) => NON_PROJECT_CATEGORIES.includes(p.category ?? ""))
				.map((p) => p.slug),
		),
	);
	const snaps = sorted.map((s) => ({
		...s,
		projects: s.projects.filter((p) => !notProject.has(p.slug)),
	}));
	const first = snaps[0];
	const latest = snaps[snaps.length - 1];
	const rows = latest.projects;
	const scf = rows.filter(isScf);
	const nonScf = rows.filter((p) => !isScf(p));

	const byKey = <T extends string>(
		list: SnapshotRow[],
		key: (p: SnapshotRow) => T,
	) => {
		const m = new Map<T, SnapshotRow[]>();
		for (const p of list) m.set(key(p), [...(m.get(key(p)) ?? []), p]);
		return (
			[...m.entries()]
				// Known cohorts in order, the unknown bucket last.
				.sort(
					([a], [b]) =>
						Number(a.includes("unknown")) - Number(b.includes("unknown")) ||
						a.localeCompare(b, undefined, { numeric: true }),
				)
				.map(([cohort, ps]) => ({ cohort, ...count(ps, latest.date) }))
		);
	};

	const firstBySlug = new Map(first.projects.map((p) => [p.slug, p]));
	const changes = {
		since: first.date,
		newlyLaunched: rows
			.filter((p) => {
				const was = firstBySlug.get(p.slug);
				return isLaunched(p) && (!was || !isLaunched(was));
			})
			.map((p) => p.slug),
		newlyInactive: rows
			.filter(
				(p) =>
					p.status === "Inactive" && firstBySlug.get(p.slug)?.status === "Live",
			)
			.map((p) => p.slug),
		revived: rows
			.filter(
				(p) =>
					p.status === "Live" && firstBySlug.get(p.slug)?.status === "Inactive",
			)
			.map((p) => p.slug),
	};

	const readings: SurvivalReading[] = [];
	for (const start of snaps) {
		const end = snaps.find((s) => {
			const d = daysBetween(start.date, s.date);
			return d >= windowDays && d <= windowDays + 7;
		});
		if (!end) continue;
		const later = new Map(end.projects.map((p) => [p.slug, p]));
		for (const group of ["all", "scf", "nonScf"] as const) {
			const pool = start.projects.filter((p) =>
				group === "all" ? true : group === "scf" ? isScf(p) : !isScf(p),
			);
			for (const definition of Object.keys(ALIVE) as AliveDef[]) {
				const alive = pool.filter((p) => ALIVE[definition](p, start.date));
				readings.push({
					from: start.date,
					to: end.date,
					days: daysBetween(start.date, end.date),
					group,
					definition,
					aliveAtStart: alive.length,
					stillAlive: alive.filter((p) => {
						const q = later.get(p.slug);
						return !!q && ALIVE[definition](q, end.date);
					}).length,
				});
			}
		}
	}

	return {
		latestSnapshot: latest.date,
		historyStart: first.date,
		snapshots: snaps.length,
		definitions: DEFINITIONS,
		groups: {
			all: count(rows, latest.date),
			scf: count(scf, latest.date),
			nonScf: count(nonScf, latest.date),
		},
		cohorts: {
			scfByFirstRound: byKey(scf, (p) => scfEra(p.scfRounds[0])),
			nonScfByListedYear: byKey(nonScf, (p) =>
				p.listed ? p.listed.slice(0, 4) : "listed date unknown",
			),
		},
		changes,
		survival: {
			windowDays,
			availableFrom: new Date(Date.parse(first.date) + windowDays * DAY)
				.toISOString()
				.slice(0, 10),
			readings,
		},
		onchainUse: onchainUse(snaps),
		active: evidenceList(rows, latest.date, isLaunched),
		building: evidenceList(rows, latest.date, isPreLaunch),
	};
}

function evidenceList(
	rows: SnapshotRow[],
	date: string,
	keep: (p: SnapshotRow) => boolean,
): EvidenceList {
	const byEvidence: Record<ActiveBy, number> = {
		repoCommit: 0,
		contractEvent: 0,
		contractWrite: 0,
		assetIssuance: 0,
		release: 0,
		operatingPage: 0,
		accountActivity: 0,
		tvl: 0,
		mainnetDeployment: 0,
	};
	const projects = rows
		.filter(keep)
		.flatMap((p) => {
			const e = activeEvidence(p, date);
			if (!e) return [];
			for (const b of e.by) byEvidence[b] += 1;
			return [{ slug: p.slug, ...e }];
		})
		.sort((a, b) => a.slug.localeCompare(b.slug));
	return { asOf: date, byEvidence, projects };
}
