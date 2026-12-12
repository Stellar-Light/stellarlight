// @vitest-environment node

/**
 * The SDF cohort is served to named partners only. The gate: no key, or a
 * partner key not named in COHORT_PARTNERS, gets a 401 with one line and
 * nothing else; a named partner's key gets the data. A journey comes back
 * oldest first with every event's evidence, strength and basis. The funnel
 * counts on a fixture the way the register counts on the real data.
 */
import { NextRequest } from "next/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { GET as restGET } from "@/app/api/cohort/[...rest]/route";
import { GET as awardsGET } from "@/app/api/cohort/awards/route";
import { GET as checkpointsGET } from "@/app/api/cohort/checkpoints/route";
import { GET as contractsGET } from "@/app/api/cohort/contracts/route";
import { GET as hackathonsGET } from "@/app/api/cohort/hackathons/route";
import { GET as journeyGET } from "@/app/api/cohort/journey/route";
import { GET as monthlyGET } from "@/app/api/cohort/monthly/route";
import { GET as specGET } from "@/app/api/cohort/openapi.json/route";
import { GET as projectsGET } from "@/app/api/cohort/projects/route";
import { GET as retentionGET } from "@/app/api/cohort/retention/route";
import { GET as startGET } from "@/app/api/cohort/route";
import { cohortSpec, partnerSpec, spec } from "@/lib/openapi-spec";
import {
	operationOf,
	responseSchema,
	undeclaredInServed,
} from "../../../scripts/contract/served-shape";
import {
	BANNED_IN_BUNDLE,
	type Checkpoint,
	COHORT_DEFINITIONS,
	COHORT_ENDPOINTS,
	type CohortBundle,
	type CohortProject,
	checkpointProblems,
	checkpointRows,
	checkpointsLeftOut,
	checkpointTable,
	cohortCsv,
	cohortRetention,
	cohortStart,
	encryptBundle,
	filterProjects,
	hackathonCoverage,
	journeyOf,
	kindsReadable,
	launchPeriodOf,
	liveNowProblems,
	liveNowTable,
	MONTH_FIELDS,
	outsideCallerOf,
	RETENTION_DEFINITIONS,
	retentionTable,
	servedText,
} from "../sdf-cohort";

const fixture = vi.hoisted(() => ({ buf: null as Buffer | null }));
vi.mock("node:fs", async (orig) => {
	const fs = await orig<typeof import("node:fs")>();
	const readFileSync = ((path: unknown, ...rest: unknown[]) =>
		String(path).endsWith("cohort.json.gz.enc") && fixture.buf
			? fixture.buf
			: (fs.readFileSync as (...a: unknown[]) => unknown)(
					path,
					...rest,
				)) as typeof fs.readFileSync;
	return { ...fs, default: { ...fs, readFileSync }, readFileSync };
});

const KEY = Buffer.alloc(32, 7).toString("base64");

/** The fields the gate, filters and aggregates read; the rest stay absent. */
const plusDays = (d: string, n: number) =>
	new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000)
		.toISOString()
		.slice(0, 10);
type CpKind = NonNullable<Checkpoint["kinds"]>[number];
/** One checkpoint of a launch, its dates following the rule; a null kinds is a window still open. */
function cp(
	launch: string,
	day: Checkpoint["day"],
	reading: Checkpoint["reading"],
	kinds: CpKind[] | null = [],
	kindsRead: CpKind[] | null = ["code", "on-chain"],
	over: Partial<Checkpoint> = {},
): Checkpoint {
	return {
		day,
		date: plusDays(launch, day),
		windowFrom: plusDays(launch, Math.max(day - 30, 1)),
		windowTo: plusDays(launch, day + 30),
		reading,
		kinds,
		kindsRead: kinds === null ? null : kindsRead,
		needsReview: false,
		usedByOthersEvidence: null,
		usedByOthersSource: null,
		scfApplications: kinds === null ? null : [],
		...over,
	};
}

function proj(over: Partial<CohortProject>): CohortProject {
	const p = {
		name: null,
		inCohort: true,
		category: null,
		status: null,
		scfAwarded: true,
		firstScfAward: null,
		firstAwardType: null,
		firstAwardSize: null,
		buildAwards: null,
		mainnetTranchePaid: null,
		launchBasis: null,
		launchEvidence: null,
		launchBeforeFirstAward: null,
		launchKnownDate: null,
		launchKnownBasis: null,
		launchWindow: null,
		daysAwardToLaunch: null,
		launchDate: null,
		launchEvidenceUrl: null,
		launchExplorerUrl: null,
		statusBasis: null,
		lastPaymentBy: null,
		statusDisputed: false,
		inactiveRecordedOn: null,
		shutdownAnnouncedFrom: null,
		shutdownAnnouncedTo: null,
		shutdownFrom: null,
		shutdownTo: null,
		shutdownWhat: null,
		shutdownUrl: null,
		stopReportedByOthers: null,
		lastSignOfLife: null,
		lastSignOfLifeWhat: null,
		lastSignOfLifeUrl: null,
		inactiveNote: null,
		scfPaidAtLeastAwarded: null,
		scfTotalAwardedUsd: null,
		scfTotalPaidUsd: null,
		lastOnchainEvent: null,
		lastCommit: null,
		contracts: null,
		lastActivity: null,
		lastActivityEvent: null,
		lastActivityPrecision: null,
		lastCommitPrecision: null,
		lastOnchainEventPrecision: null,
		firstOutsideCallerMonth: null,
		sameTeamAs: null,
		day180Date: null,
		firstScfRound: null,
		day180Reading: null,
		day180KindsReadable: null,
		day180Chain: null,
		day180OutsideCaller: null,
		builderSupport: [],
		day180TwoSignals: null,
		day180SignalKinds: null,
		checkpoints: null,
		confidence: null,
		confidenceScore: null,
		confidenceBasis: null,
		planType: null,
		scfAwardKinds: [],
		scfAwardCount: 0,
		operatingNow: null,
		observable: null,
		onchainIds: {
			contracts: [],
			deployersToExclude: [],
			accounts: [],
			assets: [],
		},
		usage: null,
		evidenceNotes: [],
		gaps: [],
		statusHistory: [],
		hackathons: [],
		contractsMentioned: 0,
		contractsWeaker: 0,
		teamAddressesToExclude: [],
		idSearch: "not yet checked",
		idSearchMethods: [],
		idSearchNote: null,
		...over,
	} as CohortProject;
	return { ...p, launchPeriod: p.inCohort ? launchPeriodOf(p) : null };
}

const BUNDLE: CohortBundle = {
	asOf: "2026-11-23",
	retentionAsOf: "2026-11-24",
	asOfDates: { statuses: "2026-11-24" },
	builtAt: "2026-11-24T00:00:00.000Z",
	sources: ["fixture"],
	register: [],
	projects: [
		// dated launch a year ago, operating
		proj({
			slug: "alpha",
			name: "Alpha",
			status: "Live",
			category: "Tooling",
			firstScfAward: "2024-05-01",
			firstAwardType: "build",
			launchEvidence: "on-chain",
			launchKnownBasis: "dated",
			launchKnownDate: "2025-06-01",
			launchDate: "2025-06-01",
			checkpoints: [
				cp(
					"2025-06-01",
					30,
					"active",
					["code", "used by others"],
					["code", "used by others"],
					{
						usedByOthersEvidence:
							"https://github.com/someone/app/blob/0123abc/package.json",
						usedByOthersSource: "packages",
					},
				),
				cp("2025-06-01", 90, "one signal kind", ["code"], ["code"], {
					needsReview: true,
					scfApplications: ["awarded: Alpha v2 (SCF #30), decided 2025-09-10"],
				}),
				cp("2025-06-01", 180, "active", ["code", "on-chain"]),
				cp("2025-06-01", 365, "too early", null),
			],
			operatingNow: "on-chain",
			scfAwardKinds: ["build"],
			scfAwardCount: 1,
			day180TwoSignals: "active",
			day180SignalKinds: ["on-chain", "code"],
			day180KindsReadable: ["on-chain", "code"],
			day180Chain: {
				contractsRead: 1,
				events: 1200,
				eventsIsFloor: true,
				eventsOutsideTeam: 1100,
				outsideIsFloor: true,
				outsideCallers: 30,
				callersIsFloor: false,
				eventsBar: "met",
				note: null,
			},
			day180OutsideCaller: "in the window",
			confidence: "high",
			confidenceScore: 3,
			confidenceBasis: "day-180 signals seen: on-chain (2) + code (1) = 3",
			planType: "developer tool",
			onchainIds: {
				contracts: ["CABC"],
				deployersToExclude: ["GDEP"],
				accounts: [],
				assets: [],
			},
			usage: [
				{
					tier: "strong",
					distinctCallers30d: 4,
					distinctCallers90d: 12,
					events30d: 40,
					events60d: 80,
					events90d: 120,
					lowerBound: false,
					readAt: "2026-11-24T03:00:00Z",
				},
			],
			evidenceNotes: ["fixture note"],
			launchEvidenceUrl: "https://api.stellarindex.io/v1/contracts/CABC",
			contracts: 1,
			contractsMentioned: 1,
			contractsWeaker: 2,
			teamAddressesToExclude: [
				{
					address: "GDEP",
					reasons: ["deployer", "admin"],
					evidence: "created CABC; named under an admin-like key in the storage of CABC",
				},
				{
					address: "GFEED",
					reasons: ["price-feed caller"],
					evidence: "every call seen was a price-feed function: write_prices (96)",
				},
			],
			idSearch: "found",
			idSearchMethods: [{ how: "repository scan", on: "2026-11-22" }],
			statusHistory: [
				{
					date: "2026-10-04",
					from: "Pre-Release",
					to: "Live",
					dateMeans: "recorded",
					basis: "human-verified",
					url: null,
				},
			],
			hackathons: [
				{
					event: "Stellar Hacks: Agents",
					endedAt: "2026-04-13",
					name: "Alpha",
					basis: "product",
					placement: "1st",
					winner: true,
					prizeUsd: 2000,
					url: "https://dorahacks.io/buidl/1",
				},
			],
		}),
		// launch known only from SCF's payment, 30 days ago
		proj({
			slug: "beta",
			status: "Live",
			category: "Anchor",
			firstScfAward: "2025-01-10",
			firstAwardType: "legacy",
			launchEvidence: "none",
			launchKnownBasis: "scf-mainnet-paid-by",
			launchKnownDate: "2026-10-25",
			mainnetTranchePaid: true,
			operatingNow: "none",
		}),
		// SCF-funded, no launch evidence
		proj({
			slug: "gamma",
			status: "Inactive",
			firstScfAward: "2024-02-01",
			launchEvidence: "none",
		}),
		// not SCF
		// recorded Live, and our own readings say otherwise
		proj({
			slug: "delta",
			status: "Live",
			scfAwarded: false,
			statusDisputed: true,
			idSearch: "checked, none found",
			idSearchMethods: [
				{ how: "repository scan", on: "2026-11-22" },
				{ how: "read by hand", on: "2026-12-09" },
			],
			idSearchNote: "an off-chain service",
		}),
	],
	journey: {
		alpha: [
			[
				"2025-06-01",
				"day",
				null,
				"launched",
				"contract created on mainnet",
				"CABC",
				"https://api.stellarindex.io/v1/contracts/CABC",
				"stellarindex",
				"strong",
				"ledger close time",
			],
			[
				"2024-05-01",
				"day",
				null,
				"funded",
				"SCF award",
				"round 27, 45000 USD",
				"https://communityfund.stellar.org/project/alpha",
				"SCF public award record",
				"strong",
				"SCF round decision date",
			],
			[
				"2025-11-28",
				"day",
				null,
				"other",
				"day 180 after launch",
				"activity seen (commits)",
				null,
				"computed",
				"derived",
				"launch date plus 180 days",
			],
		],
	},
	ids: [
		{
			slug: "alpha",
			project: "Alpha",
			kind: "contract",
			id: "CABC",
			tier: "proved",
			evidence: "the deployed code is defined in its repository",
			evidenceUrl: "https://github.com/alpha/alpha",
			created: "2025-06-01",
			lastSeen: "2026-11-20",
			note: null,
		},
		{
			slug: "alpha",
			project: "Alpha",
			kind: "contract",
			id: "CMEN",
			tier: "mentioned",
			evidence: "named in its repository",
			evidenceUrl: "https://github.com/alpha/alpha/blob/HEAD/README.md",
			created: null,
			lastSeen: null,
			note: "code not matched",
		},
		{
			slug: null,
			project: null,
			kind: "contract",
			id: "CUNA",
			tier: "unattached",
			evidence: "source matched to a repository",
			evidenceUrl: null,
			created: null,
			lastSeen: null,
			note: "a hackathon entry's repository",
		},
	],
	awards: [
		{
			id: "a1",
			slug: "alpha",
			project: "Alpha",
			scfPage: "https://communityfund.stellar.org/project/alpha-x",
			submission: "Alpha on Stellar",
			submissionUrl: "https://communityfund.stellar.org/submissions/rec1",
			roundName: "SCF #42",
			round: 42,
			awardType: "Build",
			kind: "build",
			status: "Awarded",
			decided: "2026-04-02",
			amountUsd: 90000,
			schedule: "four-tranche",
			paidShare: 1,
			paidThrough: "mainnet",
			paidShareSeenBy: "2026-11-24",
			paidShareNotSeenAt: null,
			mainnetTranchePaid: true,
			tranchesPaid: 4,
			tranchesTotal: 4,
			pagePaidAtLeastAwarded: true,
			plannedMainnetOverdueDays: null,
			plannedMainnetBy: "2026-09-30",
			plannedMainnetBasis: "labelled completion date",
			onchainMetric: "100 accounts",
		},
		{
			id: "a2",
			slug: null,
			project: "Unlisted",
			scfPage: "https://communityfund.stellar.org/project/unlisted-y",
			submission: null,
			submissionUrl: null,
			roundName: "SCF Public Goods - Q1 '26",
			round: null,
			awardType: "Public Goods Award",
			kind: "public-goods",
			status: "Awarded",
			decided: null,
			amountUsd: null,
			schedule: null,
			paidShare: null,
			paidThrough: null,
			paidShareSeenBy: null,
			paidShareNotSeenAt: null,
			mainnetTranchePaid: null,
			tranchesPaid: null,
			tranchesTotal: null,
			pagePaidAtLeastAwarded: null,
			plannedMainnetOverdueDays: null,
			plannedMainnetBy: null,
			plannedMainnetBasis: null,
			onchainMetric: null,
		},
	],
	hackathonEvents: [
		{
			id: "stellar-hacks-agents",
			name: "Stellar Hacks: Agents",
			kind: "hackathon",
			organiser: "Stellar Development Foundation",
			start: "2026-03-30",
			end: "2026-04-13",
			place: null,
			prizeAsStated: "$10,000",
			onPublicApi: true,
			winnersPublished: "yes",
			entryListPublished: "yes",
			entriesStated: 3,
			entriesNamed: 2,
			winnersNamed: 1,
			projectsMatched: 1,
			url: "https://dorahacks.io/hackathon/stellar-agents",
			note: null,
		},
		{
			id: "campus-hack-2023",
			name: "Campus Hack",
			kind: "student hackathon with a Stellar prize",
			organiser: null,
			start: null,
			end: "2023-10-01",
			place: "Toronto",
			prizeAsStated: null,
			onPublicApi: false,
			winnersPublished: "no",
			entryListPublished: "could not check",
			entriesStated: null,
			entriesNamed: 1,
			winnersNamed: 0,
			projectsMatched: 0,
			url: null,
			note: "the gallery is hidden",
		},
	],
	hackathonEntries: [
		{
			slug: "alpha",
			project: "Alpha",
			status: "Live",
			scfAwarded: true,
			firstScfAward: "2025-01-01",
			// funded in 2025, entered in 2026: the award did not follow the entry
			scfAwardAfterEntry: false,
			eventId: "stellar-hacks-agents",
			event: "Stellar Hacks: Agents",
			endedAt: "2026-04-13",
			name: "Alpha",
			basis: "product",
			placement: "1st",
			winner: true,
			prizeUsd: 2000,
			prizeAsStated: "$2,000",
			url: "https://dorahacks.io/buidl/1",
			evidenceUrl: "https://github.com/alpha/alpha",
		},
		{
			slug: null,
			project: null,
			status: null,
			scfAwarded: null,
			firstScfAward: null,
			scfAwardAfterEntry: null,
			eventId: "stellar-hacks-agents",
			event: "Stellar Hacks: Agents",
			endedAt: "2026-04-13",
			name: "Nobody's bot",
			basis: null,
			placement: null,
			winner: false,
			prizeUsd: null,
			prizeAsStated: null,
			url: "https://dorahacks.io/buidl/2",
			evidenceUrl: null,
		},
		{
			slug: null,
			project: null,
			status: null,
			scfAwarded: null,
			firstScfAward: null,
			scfAwardAfterEntry: null,
			eventId: "campus-hack-2023",
			event: "Campus Hack",
			endedAt: "2023-10-01",
			name: "Ledger kiosk",
			basis: null,
			placement: null,
			winner: null,
			prizeUsd: null,
			prizeAsStated: null,
			url: null,
			evidenceUrl: null,
		},
	],
	// MONTH_FIELDS order
	months: [
		// biome-ignore format: one row per month
		["alpha", "2025-06", false, 12, 2, 1, 0, 400, 500, true, true, "ab12", null, null, null, 0, 0],
		// biome-ignore format: one row per month
		["alpha", "2025-07", false, 0, 0, 0, 0, 380, 0, false, null, null, null, null, null, 1, 0],
		// biome-ignore format: one row per month
		["beta", "2025-07", false, null, null, null, null, null, null, null, null, null, null, null, null, 0, 0],
	],
	scfPages: [
		{
			scfSlug: "alpha-x",
			slug: "alpha",
			split: "exact",
			buildAwards: [
				{
					round: 41,
					budgetUsd: 100,
					schedule: "four-tranche",
					paidShare: 1,
					mainnetTranchePaid: true,
				},
			],
		},
	],
};

function req(path: string, headers: Record<string, string> = {}) {
	return new NextRequest(`https://stellarlight.xyz${path}`, {
		headers: { "x-forwarded-for": "203.0.113.50", ...headers },
	});
}

beforeAll(() => {
	process.env.SCOUT_PARTNER_KEYS = "sdf:sk_cohort_ok, other:sk_other";
	process.env.COHORT_PARTNERS = "sdf";
	process.env.COHORT_DATA_KEY = KEY;
	fixture.buf = encryptBundle(BUNDLE, KEY);
});

describe("day-180 kinds readable", () => {
	it("follows the row's own code and on-chain readings", () => {
		// a kind read as active was readable: the headline's both-readable group
		// once missed 16 rows active on a kind it called unreadable
		expect(kindsReadable("active", "not covered")).toEqual(["code"]);
		expect(kindsReadable("not active", "active")).toEqual(["on-chain", "code"]);
		expect(kindsReadable("not covered", null)).toEqual([]);
	});
});

describe("day-180 outside caller", () => {
	// launch 2025-01-01: the window runs 2025-05-31 to 2025-07-30, so June is
	// wholly inside it and May and July are edge months
	const chain = {
		contractsRead: 1,
		events: null,
		eventsIsFloor: false,
		eventsOutsideTeam: null,
		outsideIsFloor: false,
		outsideCallers: null,
		callersIsFloor: false,
		eventsBar: "could not check" as const,
		note: null,
	};
	const month = (m: string, outside: boolean | null) =>
		MONTH_FIELDS.map((f) =>
			f === "slug"
				? "x"
				: f === "month"
					? m
					: f === "outsideCaller"
						? outside
						: null,
		);
	it("counts a month wholly inside the window, and only flags an edge month", () => {
		expect(outsideCallerOf("2025-01-01", chain, [month("2025-06", true)])).toBe(
			"in the window",
		);
		expect(
			outsideCallerOf("2025-01-01", chain, [
				month("2025-05", true),
				month("2025-06", null),
			]),
		).toBe("edge month only");
		expect(
			outsideCallerOf("2025-01-01", chain, [
				month("2025-05", false),
				month("2025-06", false),
				month("2025-07", false),
			]),
		).toBe("none in the window");
		expect(outsideCallerOf("2025-01-01", chain, [])).toBe("could not check");
		expect(outsideCallerOf("2025-01-01", null, [])).toBeNull();
	});
	it("trusts the chain block's own count over the months", () => {
		expect(
			outsideCallerOf(
				"2025-01-01",
				{ ...chain, eventsOutsideTeam: 3, eventsBar: "not met", events: 3 },
				[],
			),
		).toBe("in the window");
		expect(
			outsideCallerOf(
				"2025-01-01",
				{ ...chain, events: 0, eventsOutsideTeam: 0, eventsBar: "not met" },
				[month("2025-05", true)],
			),
		).toBe("none in the window");
	});
});

describe("what may not be served", () => {
	const banned = (t: string) => BANNED_IN_BUNDLE.some((x) => x.test(t));
	it("catches home paths and internal job names, not web addresses", () => {
		expect(banned('"see ~/rounds/x.csv"')).toBe(true);
		expect(banned("/Users/someone/x")).toBe(true);
		expect(banned("from d1202-scf-paid")).toBe(true);
		expect(banned("from r1204-sdf-data")).toBe(true);
		expect(banned("file:///home/someone/x")).toBe(true);
		expect(banned("https://jsr.io/@a/b/doc/~/Contract")).toBe(false);
		expect(banned("https://docs.a.org/home/addresses")).toBe(false);
	});
	it("catches our own working words, not a team's file names", () => {
		expect(banned("Held already, see lane H2.")).toBe(true);
		expect(banned("$30,000 (our site)")).toBe(true);
		expect(banned("launch date plus 180 days; see scf_cohort.csv")).toBe(true);
		expect(banned("package.json; dependency present")).toBe(false);
		expect(banned("a fast lane for payments")).toBe(false);
	});
	it("catches a lane of any month, a pointer to any file, and an address", () => {
		expect(banned("from r1005-scf-x")).toBe(true);
		expect(banned("see facts-register.md")).toBe(true);
		expect(banned("see notes.txt")).toBe(true);
		expect(banned("Lane H2 found it")).toBe(true);
		expect(banned("after a recheck of the page")).toBe(true);
		expect(
			banned("its token contract, which this round leaves out, carries events"),
		).toBe(true);
		expect(banned("SCF round 30 paid this round's first tranche")).toBe(false);
		expect(banned("write to someone@example.org")).toBe(true);
		expect(banned("C:\\Users\\someone\\x")).toBe(true);
		expect(banned('{"fact":"Contracts","value":"TODO"}')).toBe(true);
		expect(banned('"a TODO list app on Stellar"')).toBe(false);
		expect(banned("https://medium.com/@stellarorg/a-post")).toBe(false);
		expect(banned("@stellar/stellar-sdk@13.0.0; soroban-client")).toBe(false);
	});
	it("reads a project's name nowhere, since a project may be called Raven", () => {
		const text = servedText({
			...BUNDLE,
			ids: BUNDLE.ids.map((x) => ({ ...x, project: "Raven" })),
			awards: BUNDLE.awards.map((x) => ({ ...x, project: "Raven" })),
			hackathonEntries: BUNDLE.hackathonEntries.map((x) => ({
				...x,
				project: "Raven",
			})),
		});
		expect(banned(text)).toBe(false);
	});
});

describe("cohort key gate", () => {
	const routes = [
		["/api/cohort/projects", projectsGET],
		["/api/cohort/journey?slug=alpha", journeyGET],
		["/api/cohort/retention", retentionGET],
		["/api/cohort/contracts", contractsGET],
		["/api/cohort/awards", awardsGET],
		["/api/cohort", startGET],
		["/api/cohort/monthly", monthlyGET],
		["/api/cohort/checkpoints", checkpointsGET],
		["/api/cohort/hackathons", hackathonsGET],
		["/api/cohort/openapi.json", specGET],
	] as const;

	it.each(routes)("%s: no key is a 401 and nothing else", async (path, get) => {
		const res = await get(req(path));
		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({
			error: "A cohort partner key is required.",
			start: "/api/cohort",
			hint: "Send it as Authorization: Bearer <key> or x-api-key, and start at GET /api/cohort.",
		});
		expect(res.headers.get("x-ratelimit-limit")).toBeNull();
	});

	it.each(routes)(
		"%s: a partner key not named in COHORT_PARTNERS is a 401",
		async (path, get) => {
			for (const h of [
				{ authorization: "Bearer sk_other" } as Record<string, string>,
				{ "x-api-key": "sk_other" },
				{ authorization: "Bearer sk_cohort_o" },
			]) {
				const res = await get(req(path, h));
				expect(res.status).toBe(401);
				const body = await res.json();
				expect(Object.keys(body).sort()).toEqual(["error", "hint", "start"]);
				// a key that was sent is refused in words, not asked for again
				expect(body.error).toBe("This key does not open the cohort data.");
			}
		},
	);

	it.each(routes)(
		"%s: a named partner's key reads the data, never cached",
		async (path, get) => {
			for (const h of [
				{ authorization: "Bearer sk_cohort_ok" } as Record<string, string>,
				{ "x-api-key": "sk_cohort_ok" },
			]) {
				const res = await get(req(path, h));
				expect(res.status).toBe(200);
				expect(res.headers.get("cache-control")).toBe("private, no-store");
				const body = await res.json();
				if (path.endsWith("openapi.json")) continue;
				expect(body.meta.asOf).toBe("2026-11-23");
				expect(body.meta.start).toContain("GET /api/cohort");
				// the whole manual is on the start page and the totals only
				const full = ["/api/cohort", "/api/cohort/retention"].includes(path);
				if (full) expect(body.meta.cannotSee.length).toBeGreaterThan(5);
				// absent when a route has no limit of its own, never an empty list
				expect(body.meta.cannotSee).not.toEqual([]);
				expect("endpoints" in body.meta).toBe(full);
				expect("sources" in body.meta).toBe(full);
			}
		},
	);

	it("a spent rate window is a 429 no cache may keep", async () => {
		const from = { "x-forwarded-for": "203.0.113.77" };
		let res = await hackathonsGET(req("/api/cohort/hackathons", from));
		for (let i = 0; i < 80 && res.status !== 429; i++)
			res = await hackathonsGET(req("/api/cohort/hackathons", from));
		expect(res.status).toBe(429);
		expect(res.headers.get("cache-control")).toContain("no-store");
		expect(res.headers.get("x-robots-tag")).toContain("noindex");
	});

	it("a key that does not open the bundle is a 503, never data", async () => {
		process.env.COHORT_DATA_KEY = Buffer.alloc(32, 9).toString("base64");
		try {
			const res = await retentionGET(
				req("/api/cohort/retention", { "x-api-key": "sk_cohort_ok" }),
			);
			expect(res.status).toBe(503);
		} finally {
			process.env.COHORT_DATA_KEY = KEY;
		}
	});
});

describe("cohort projects", () => {
	const ok = { "x-api-key": "sk_cohort_ok" };
	it("filters and pages, and rejects values it does not know", async () => {
		const body = await (
			await projectsGET(
				req("/api/cohort/projects?scfAwarded=true&awardType=build", ok),
			)
		).json();
		expect(body.projects.map((p: CohortProject) => p.slug)).toEqual(["alpha"]);
		expect(body.meta.counts).toEqual({
			returned: 1,
			total: 1,
			// the headline totals count only these
			inCohort: 1,
			nextOffset: null,
		});
		expect(
			(
				await (
					await projectsGET(req("/api/cohort/projects?status=Development", ok))
				).json()
			).meta.counts.total,
		).toBe(0);
		const disputed = async (v: string) =>
			(
				await (
					await projectsGET(req(`/api/cohort/projects?statusDisputed=${v}`, ok))
				).json()
			).projects.map((p: CohortProject) => p.slug);
		expect(await disputed("true")).toEqual(["delta"]);
		expect(await disputed("false")).not.toContain("delta");
		for (const q of [
			"statusDisputed=maybe",
			"awardType=grant",
			"awardKind=grant",
			"status=Dead",
			"category=Nope",
			"x=1",
			"inCohort=maybe",
			"planType=toy",
			"launchPeriod=2024",
			"launchedSince=2024",
			// a day that does not exist
			"launchedSince=2026-02-30",
			"launchedSince=2026-13-45",
			// drafts are not served, so Draft is no status to ask for
			"status=Draft",
			// a param given twice, or given empty, is refused, not guessed at
			"status=Live&status=Inactive",
			"status=",
			"day180TwoSignals=yes",
			// the filter is named after the field it reads; the old name is unknown
			"day180=active",
			"fields=slug,nope",
			// paging that is not a whole number is refused, not replaced
			"limit=-5",
			"limit=abc",
			"limit=0",
			"offset=-1",
			"offset=1.5",
		])
			expect(
				(await projectsGET(req(`/api/cohort/projects?${q}`, ok))).status,
			).toBe(400);
	});
	it("lists the records of one confidence, the ones a panel reviews", async () => {
		const get = async (q: string) =>
			projectsGET(req(`/api/cohort/projects?${q}`, ok));
		const high = await (await get("confidence=high")).json();
		expect(high.projects.map((p: CohortProject) => p.slug)).toEqual(["alpha"]);
		expect(high.meta.filters.confidence).toBe("high");
		const bad = await get("confidence=sure");
		expect(bad.status).toBe(400);
		expect((await bad.json()).validValues).toEqual(["high", "medium", "low"]);
		// a number too long to be one is refused, never read as the default
		for (const q of [`offset=${"9".repeat(40)}`, `limit=${"9".repeat(40)}`])
			expect((await get(q)).status).toBe(400);
		// a limit over the maximum is refused with the way to page, never cut
		// quietly to a short page that reads as the whole set
		const over = await get("limit=999999");
		expect(over.status).toBe(400);
		expect((await over.json()).hint).toMatch(/1 to 500.*nextOffset/);
		const first = await (await get("limit=1")).json();
		expect(first.meta.counts.nextOffset).toBe(
			first.meta.counts.total > 1 ? 1 : null,
		);
		expect(
			(await (await get(`limit=500&offset=0`)).json()).meta.counts.nextOffset,
		).toBeNull();
	});

	it("serves the slugs it holds and names the ones it does not", async () => {
		const get = (q: string) =>
			projectsGET(req(`/api/cohort/projects?${q}`, ok));
		const some = await (await get("slug=alpha,nope,Nada")).json();
		expect(some.projects.map((p: CohortProject) => p.slug)).toEqual(["alpha"]);
		expect(some.meta.unknownSlugs).toEqual(["nope", "nada"]);
		expect(some.meta.filters.slug).toEqual(["alpha"]);
		expect(some.meta.filters.slugs).toBeUndefined();
		expect(
			(await (await get("slug=alpha")).json()).meta.unknownSlugs,
		).toBeUndefined();
		// none known: nothing to serve
		const none = await get("slug=nope,nada");
		expect(none.status).toBe(404);
		expect((await none.json()).unknownSlugs).toEqual(["nope", "nada"]);
		// a CSV has no place to name them, so it stops
		const csv = await get("slug=alpha,nope&format=csv");
		expect(csv.status).toBe(404);
		expect((await csv.json()).unknownSlugs).toEqual(["nope"]);
	});
	it("never reads a list of nothing as no filter, and keeps a row joinable", async () => {
		const get = (q: string) =>
			projectsGET(req(`/api/cohort/projects?${q}`, ok));
		// a list of only commas would have returned the whole table
		for (const q of ["slug=,", "slug=,,,&format=csv", "fields=,"])
			expect((await get(q)).status, q).toBe(400);
		// fields= always carries the key column, and every answer names its build
		const res = await get("slug=alpha&fields=name");
		expect(Object.keys((await res.json()).projects[0])).toEqual([
			"slug",
			"name",
		]);
		expect(res.headers.get("X-Cohort-Built-At")).toBe(BUNDLE.builtAt);
		expect(
			(await get("format=csv")).headers.get("Content-Disposition"),
		).toContain("-built-");
		// a journey with an empty slug is told what to send, not to leave it out
		const empty = await journeyGET(req("/api/cohort/journey?slug=", ok));
		expect((await empty.json()).error).toBe("slug is required.");
	});
	it("answers the rows a total counts, with only the columns asked for", async () => {
		const get = async (q: string) =>
			(await projectsGET(req(`/api/cohort/projects?${q}`, ok))).json();
		const era = await get(
			"inCohort=true&scfAwarded=true&launchPeriod=since-soroban&fields=slug,launchKnownDate",
		);
		expect(era.meta.counts.total).toBe(
			cohortRetention(BUNDLE).sorobanEra.groups[0].launched,
		);
		expect(era.projects).toEqual([
			{ slug: "alpha", launchKnownDate: "2025-06-01" },
			{ slug: "beta", launchKnownDate: "2026-10-25" },
		]);
		expect(
			(await get("day180TwoSignals=active&slug=alpha,beta")).meta.counts.total,
		).toBe(1);
		// beta's 2026-10-25 is an upper bound, not a launch day: it proves no
		// launch after any date, so the filter leaves it out
		expect((await get("launchedSince=2026-01-01")).meta.counts.total).toBe(0);
		expect(
			(await get("launchedSince=2025-01-01")).projects.map(
				(p: CohortProject) => p.slug,
			),
		).toEqual(["alpha"]);
		// several whole rows say how to ask for less; a short answer does not
		expect((await get("inCohort=true")).meta.hint).toContain("fields=");
		expect(era.meta.hint).toBeUndefined();
		const draft = await projectsGET(
			req("/api/cohort/projects?status=Draft", ok),
		);
		expect((await draft.json()).validValues).not.toContain("Draft");
		// a short question gets a short answer: its rows and what its columns
		// mean, not every definition
		expect(Object.keys(era.meta.definitions)).toEqual(["launchKnown"]);
		expect(JSON.stringify(era).length).toBeLessThan(6000);
		expect((await get("slug=alpha")).meta.definitions).toBeUndefined();
		const csv = await (
			await projectsGET(
				req("/api/cohort/projects?format=csv&fields=slug,status", ok),
			)
		).text();
		expect(csv.split("\r\n").slice(0, 2)).toEqual([
			"slug,status",
			"alpha,Live",
		]);
	});
	it("names every team address with its reasons, and tells not looked from looked and found none", async () => {
		const rows = (
			await (
				await projectsGET(
					req(
						"/api/cohort/projects?fields=teamAddressesToExclude,idSearch,idSearchMethods,idSearchNote,contractsWeaker,onchainIds",
						ok,
					),
				)
			).json()
		).projects as CohortProject[];
		const by = Object.fromEntries(rows.map((p) => [p.slug, p]));
		// the full list holds deployersToExclude, which stays as it was
		expect(by.alpha.onchainIds.deployersToExclude).toEqual(["GDEP"]);
		expect(
			by.alpha.teamAddressesToExclude.map((t) => [t.address, t.reasons]),
		).toEqual([
			["GDEP", ["deployer", "admin"]],
			["GFEED", ["price-feed caller"]],
		]);
		expect(by.alpha.contractsWeaker).toBe(2);
		// three states: an empty onchainIds is not the same answer twice
		expect(
			rows.map((p) => [p.slug, p.idSearch, p.idSearchMethods.length]),
		).toEqual([
			["alpha", "found", 1],
			["beta", "not yet checked", 0],
			["gamma", "not yet checked", 0],
			["delta", "checked, none found", 2],
		]);
		expect(by.delta.onchainIds.contracts).toEqual([]);
		expect(by.delta.idSearchNote).toBe("an off-chain service");
		for (const k of ["teamAddressesToExclude", "idSearch", "contractsWeaker"])
			expect(COHORT_DEFINITIONS[k as keyof typeof COHORT_DEFINITIONS]).toBeTruthy();
		// a spreadsheet can filter on the state; the list rides as JSON
		const csv = await (
			await projectsGET(
				req(
					"/api/cohort/projects?format=csv&slug=alpha&fields=idSearch,teamAddressesToExclude",
					ok,
				),
			)
		).text();
		const [head, line] = csv.split("\r\n");
		expect(head).toBe("slug,idSearch,teamAddressesToExclude");
		expect(line.startsWith("alpha,found,")).toBe(true);
		expect(line).toContain('""reasons"":[""deployer"",""admin""]');
	});
});

describe("cohort contracts", () => {
	const ok = { "x-api-key": "sk_cohort_ok" };
	const get = async (q: string) =>
		contractsGET(req(`/api/cohort/contracts${q}`, ok));
	const idsOf = async (q: string) =>
		(await (await get(q)).json()).ids.map((x: { id: string }) => x.id);

	it("keeps proved, mentioned and unattached contracts apart", async () => {
		expect(await idsOf("")).toEqual(["CABC", "CMEN", "CUNA"]);
		expect(await idsOf("?tier=proved")).toEqual(["CABC"]);
		expect(await idsOf("?tier=unattached")).toEqual(["CUNA"]);
		expect(await idsOf("?slug=alpha")).toEqual(["CABC", "CMEN"]);
		expect(await idsOf("?kind=asset")).toEqual([]);
		// an asset's built-in token contract is its own kind, never a contract
		expect(await idsOf("?kind=asset-contract")).toEqual([]);
		expect(await idsOf("?limit=1&offset=1")).toEqual(["CMEN"]);
	});

	it("rejects values it does not know, and a project it does not hold", async () => {
		for (const q of [
			"?tier=strong",
			"?kind=wallet",
			"?x=1",
			"?kind=asset&kind=contract",
			"?kind=",
		])
			expect((await get(q)).status).toBe(400);
		expect((await (await get("?x=1")).json()).validParams).toContain("tier");
		expect((await get("?slug=nope")).status).toBe(404);
		// several projects in one call, the unknown ones named
		const some = await (await get("?slug=alpha,nope")).json();
		expect(some.ids.map((x: { id: string }) => x.id)).toEqual(["CABC", "CMEN"]);
		expect(some.meta.unknownSlugs).toEqual(["nope"]);
		expect(some.meta.filters.slug).toEqual(["alpha"]);
	});

	it("looks ids up, and tells an id it does not hold from one that is not an id", async () => {
		const contract = "CAS3FL6TLZKDGGSISDBWGGPXT3NRR4DYTZD7YOD3HMYO6LTJUVGRVEAM";
		const issuer = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";
		const body = await (
			await get(
				`?id=cabc,CZZZ,${contract},usdc:${issuer},${contract.slice(0, 55)}A`,
			)
		).json();
		expect(body.ids.map((x: { id: string }) => x.id)).toEqual(["CABC"]);
		expect(body.ids[0].project).toBe("Alpha");
		// well formed and not held: says nothing about whether they exist
		expect(body.meta.notInOurMap).toEqual([contract, `usdc-${issuer}`]);
		// a failed checksum or a made-up id is not an id at all
		expect(body.meta.malformedIds).toEqual([
			"CZZZ",
			`${contract.slice(0, 55)}A`,
		]);
		// a mistyped id comes back as it was sent, so it can be found again
		expect((await (await get("?id=czzz")).json()).meta.malformedIds).toEqual([
			"czzz",
		]);
		// a CSV has no place to name an id it cannot answer, so it stops
		const csv = await get(`?id=cabc,CZZZ,${contract}&format=csv`);
		expect(csv.status).toBe(404);
		expect(await csv.json()).toMatchObject({
			notInOurMap: [contract],
			malformedIds: ["CZZZ"],
		});
		expect((await get("?id=cabc&format=csv")).status).toBe(200);
		const clean = await (await get(`?id=${contract}`)).json();
		expect(clean.meta.malformedIds).toBeUndefined();
		expect((await (await get("")).json()).meta.notInOurMap).toBeUndefined();
		for (const q of ["?limit=x", "?offset=-2"])
			expect((await get(q)).status).toBe(400);
		const many = Array.from({ length: 201 }, (_, i) => `C${i}`).join(",");
		expect((await get(`?id=${many}`)).status).toBe(400);
	});

	it("matches an asset code only as written, and a key in any case", async () => {
		const issuer = "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN";
		const asset = { ...BUNDLE.ids[0], kind: "asset" as const };
		BUNDLE.ids.push({ ...asset, id: `bnUSD-${issuer}` });
		// the open bundle is kept per data key: another key makes it read again
		const otherKey = Buffer.alloc(32, 9).toString("base64");
		fixture.buf = encryptBundle(BUNDLE, otherKey);
		process.env.COHORT_DATA_KEY = otherKey;
		try {
			// BNUSD is another asset: it is not answered with bnUSD's row
			const other = await (await get(`?id=BNUSD-${issuer}`)).json();
			expect(other.ids).toEqual([]);
			expect(other.meta.notInOurMap).toEqual([`BNUSD-${issuer}`]);
			expect(await idsOf(`?id=bnUSD:${issuer.toLowerCase()}`)).toEqual([
				`bnUSD-${issuer}`,
			]);
			// an asset code is 1 to 12 letters or digits
			expect(
				(await (await get(`?id=!!-${issuer}`)).json()).meta.malformedIds,
			).toEqual([`!!-${issuer}`]);
		} finally {
			BUNDLE.ids.pop();
			fixture.buf = encryptBundle(BUNDLE, KEY);
			process.env.COHORT_DATA_KEY = KEY;
		}
	});

	it("a mentioned contract never counts as the project's own", () => {
		const r = cohortRetention(BUNDLE);
		expect(r.ids.byTier).toMatchObject({
			proved: 1,
			mentioned: 1,
			unattached: 1,
		});
		expect(r.ids.projectsWithProvedOrLabelledContract).toBe(1);
		expect(r.ids.projectsWithMentionedOnly).toBe(0);
	});
});

describe("cohort awards", () => {
	const get = async (q: string) =>
		awardsGET(req(`/api/cohort/awards${q}`, { "x-api-key": "sk_cohort_ok" }));
	const names = async (q: string) =>
		(await (await get(q)).json()).awards.map(
			(x: { project: string }) => x.project,
		);

	it("filters, and leaves awards it cannot read out of both paid answers", async () => {
		expect(await names("")).toEqual(["Alpha", "Unlisted"]);
		expect(await names("?round=42")).toEqual(["Alpha"]);
		expect(await names("?round=41-42")).toEqual(["Alpha"]);
		expect(await names("?round=30-41")).toEqual([]);
		expect(await names("?kind=public-goods")).toEqual(["Unlisted"]);
		expect(await names("?mainnetPaid=true")).toEqual(["Alpha"]);
		expect(await names("?mainnetPaid=false")).toEqual([]);
		expect(await names("?slug=alpha")).toEqual(["Alpha"]);
	});

	it("lists the awards it cannot read, and counts them when a filter leaves them out", async () => {
		expect(await names("?mainnetPaid=unknown")).toEqual(["Unlisted"]);
		const no = await (await get("?mainnetPaid=false")).json();
		expect(no.meta.counts).toEqual({
			returned: 0,
			total: 0,
			nextOffset: null,
			mainnetPaidUnknown: 1,
		});
		expect(no.meta.filters.mainnetPaid).toBe(false);
		const unknown = await (await get("?mainnetPaid=unknown")).json();
		expect(unknown.meta.filters.mainnetPaid).toBe("unknown");
		expect(unknown.meta.counts.mainnetPaidUnknown).toBeUndefined();
		expect(
			(await (await get("")).json()).meta.counts.mainnetPaidUnknown,
		).toBeUndefined();
	});

	it("rejects values it does not know", async () => {
		for (const q of [
			"?kind=grant",
			"?round=x",
			// a range that runs backwards would match nothing in silence
			"?round=42-41",
			"?mainnetPaid=1",
			"?y=1",
			"?limit=none",
		])
			expect((await get(q)).status).toBe(400);
		expect((await (await get("?round=42-41")).json()).hint).toContain("41-42");
		expect((await get("?slug=nope")).status).toBe(404);
		for (const q of ["?kind=build&kind=legacy", "?round="])
			expect((await get(q)).status).toBe(400);
		// several projects in one call, the unknown ones named
		const some = await (await get("?slug=alpha,nope")).json();
		expect(some.awards.map((x: { project: string }) => x.project)).toEqual([
			"Alpha",
		]);
		expect(some.meta.unknownSlugs).toEqual(["nope"]);
		expect(some.meta.filters.slug).toEqual(["alpha"]);
		expect((await get("?slug=alpha,nope&format=csv")).status).toBe(404);
	});
});

describe("cohort hackathons", () => {
	const ok = { "x-api-key": "sk_cohort_ok" };
	const get = async (q: string) =>
		hackathonsGET(req(`/api/cohort/hackathons${q}`, ok));
	const names = async (q: string) =>
		(await (await get(`?table=entries${q}`)).json()).entries.map(
			(x: { name: string }) => x.name,
		);

	it("lists every event, on the public API or not, and says what is published", async () => {
		const body = await (await get("")).json();
		expect(body.entries).toBeUndefined();
		expect(
			body.events.map((e: { id: string; onPublicApi: boolean }) => [
				e.id,
				e.onPublicApi,
			]),
		).toEqual([
			["stellar-hacks-agents", true],
			["campus-hack-2023", false],
		]);
		expect(body.meta.coverage).toEqual({
			events: 2,
			eventsOnPublicApi: 1,
			eventsWithWinnersPublished: 1,
			eventsWithEntryListPublished: 1,
			entries: 3,
			entryRows: BUNDLE.hackathonEntries.length,
			entriesTiedToAProject: 1,
			projectsWithAnEntry: 1,
			projectsFundedAfterAnEntry: 0,
			projectsFundedAfterATeamEntryOnly: 0,
		});
		// a project counts once, however many of its entries came before the award
		const later = BUNDLE.hackathonEntries.map((e) => ({
			...e,
			scfAwardAfterEntry: e.slug ? true : null,
		}));
		expect(
			hackathonCoverage({
				...BUNDLE,
				hackathonEntries: [...later, ...later],
			}).projectsFundedAfterAnEntry,
		).toBe(1);
		// another entry by the same team is not the project's own way in
		const team = hackathonCoverage({
			...BUNDLE,
			hackathonEntries: later.map((e) => ({
				...e,
				basis: e.slug ? ("team" as const) : null,
			})),
		});
		expect(team.projectsFundedAfterAnEntry).toBe(0);
		expect(team.projectsFundedAfterATeamEntryOnly).toBe(1);
		// two entries of one name at one event are two entries, as the event counts them
		const twin = { ...BUNDLE.hackathonEntries[1], url: "https://dev.to/copy" };
		expect(
			hackathonCoverage({
				...BUNDLE,
				hackathonEntries: [...BUNDLE.hackathonEntries, twin],
			}).entries,
		).toBe(4);
	});

	it("keeps an entry that became the project apart from the team's others", async () => {
		expect(await names("&basis=product")).toEqual(["Alpha"]);
		expect(await names("&basis=team")).toEqual([]);
		const bad = await get("?table=entries&basis=own");
		expect(bad.status).toBe(400);
		expect((await bad.json()).validValues).toEqual(["product", "team"]);
		// it filters entries, so the events table refuses it
		expect((await get("?basis=product")).status).toBe(400);
	});

	it("keeps a loss apart from an event with no results", async () => {
		expect(await names("")).toEqual(["Alpha", "Nobody's bot", "Ledger kiosk"]);
		expect(await names("&matched=true")).toEqual(["Alpha"]);
		expect(await names("&matched=false")).toEqual([
			"Nobody's bot",
			"Ledger kiosk",
		]);
		expect(await names("&winner=true")).toEqual(["Alpha"]);
		expect(await names("&winner=false")).toEqual(["Nobody's bot"]);
		// an event with no results is its own answer, and is counted when left out
		expect(await names("&winner=unknown")).toEqual(["Ledger kiosk"]);
		const won = await (await get("?table=entries&winner=true")).json();
		expect(won.meta.counts).toEqual({
			returned: 1,
			total: 1,
			nextOffset: null,
			winnerUnknown: 1,
		});
		// what the project became rides on the entry: no second call
		expect(won.entries[0]).toMatchObject({
			slug: "alpha",
			status: "Live",
			scfAwarded: true,
			firstScfAward: "2025-01-01",
		});
		expect(await names("&event=campus-hack-2023")).toEqual(["Ledger kiosk"]);
		expect(await names("&slug=alpha")).toEqual(["Alpha"]);
		const some = await (await get("?table=entries&slug=alpha,nope")).json();
		expect(some.meta.unknownSlugs).toEqual(["nope"]);
		expect(some.entries).toHaveLength(1);
		const csv = await (await get("?table=entries&format=csv")).text();
		expect(
			csv
				.split("\r\n")[0]
				.startsWith(
					"slug,project,status,scfAwarded,firstScfAward,scfAwardAfterEntry,eventId,",
				),
		).toBe(true);
		expect(csv.trimEnd().split("\r\n")).toHaveLength(4);
	});

	it("rejects values it does not know, and filters that do not apply", async () => {
		for (const q of [
			"?table=prizes",
			"?matched=true",
			"?table=entries&winner=maybe",
			"?table=entries&limit=-1",
			"?x=1",
			"?format=xlsx",
		])
			expect((await get(q)).status).toBe(400);
		expect((await get("?table=entries&event=nope")).status).toBe(404);
		expect((await get("?table=entries&slug=nope")).status).toBe(404);
	});
});

describe("cohort CSV", () => {
	const ok = { "x-api-key": "sk_cohort_ok" };
	it("answers every matching row, and text cannot run as a formula", async () => {
		const res = await awardsGET(
			req("/api/cohort/awards?format=csv&limit=1", ok),
		);
		expect(res.headers.get("content-type")).toContain("text/csv");
		expect(res.headers.get("cache-control")).toContain("no-store");
		const lines = (await res.text()).trimEnd().split("\r\n");
		expect(lines).toHaveLength(1 + BUNDLE.awards.length);
		expect(lines[0].startsWith("id,slug,project,scfPage,")).toBe(true);
		const csv = await cohortCsv(
			"awards",
			BUNDLE,
			[{ ...BUNDLE.awards[0], onchainMetric: '=HYPERLINK("x")', round: -1 }],
			{},
		).text();
		expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
		expect(csv).toContain(",-1,");
		// a list of words is one readable cell, not code
		const words = await cohortCsv(
			"projects",
			BUNDLE,
			[
				{
					...BUNDLE.projects[0],
					builderSupport: ["SCF award", "hackathon prize"],
				},
			],
			{},
			["slug", "builderSupport"],
		).text();
		expect(words).toContain("alpha,SCF award; hackathon prize");
		// checked and none is not the same cell as not known
		const cell = async (builderSupport: string[] | null) =>
			(
				await cohortCsv(
					"projects",
					BUNDLE,
					[{ ...BUNDLE.projects[0], builderSupport }],
					{},
					["slug", "builderSupport"],
				).text()
			).split("\r\n")[1];
		expect(await cell([])).toBe("alpha,[]");
		expect(await cell(null)).toBe("alpha,");
		// a list a team wrote is text too: its first word cannot be a formula
		const tools = await cohortCsv(
			"projects",
			BUNDLE,
			[{ ...BUNDLE.projects[0], tools: ["@stellar/js-xdr", "soroban-cli"] }],
			{},
			["slug", "tools"],
		).text();
		expect(tools).toContain("alpha,'@stellar/js-xdr; soroban-cli");
	});
	it("needs a key and a format it knows", async () => {
		expect((await awardsGET(req("/api/cohort/awards?format=csv"))).status).toBe(
			401,
		);
		for (const get of [projectsGET, contractsGET, awardsGET])
			expect((await get(req("/api/cohort/x?format=xlsx", ok))).status).toBe(
				400,
			);
	});
});

describe("launches since Soroban's mainnet", () => {
	it("places only dated launches at day 180, and counts the rest apart", () => {
		const [scf, rest] = cohortRetention(BUNDLE).sorobanEra.groups;
		expect(scf).toMatchObject({
			group: "SCF-funded",
			launched: 2,
			dated: 1,
			bySCFPaymentOnly: 1,
			reachedDay180: 1,
			withReading: 1,
			active: 1,
			launchUnknown: 1,
		});
		expect(rest).toMatchObject({ launched: 0, launchUnknown: 1 });
	});

	it("leaves a launch from before Soroban out", () => {
		const old = proj({
			slug: "old",
			launchEvidence: "product",
			launchKnownBasis: "dated",
			launchKnownDate: "2024-02-19",
			day180TwoSignals: "active",
		});
		const r = cohortRetention({
			...BUNDLE,
			projects: [...BUNDLE.projects, old],
		});
		expect(r.sorobanEra.groups[0].launched).toBe(2);
	});
});

describe("launch period", () => {
	const period = (
		conclusion: "between" | "by" | "before-soroban" | "not-launched",
		notBefore: string | null,
		notAfter: string | null,
		launchKnownBasis: CohortProject["launchKnownBasis"] = notAfter
			? "bounded"
			: null,
	) =>
		launchPeriodOf({
			launchKnownDate: notAfter,
			launchKnownBasis,
			launchWindow: {
				conclusion,
				notBefore,
				notBeforeUrl: null,
				notAfter,
				notAfterUrl: null,
				basis: "fixture",
				confidence: "medium",
			},
		});
	it("says since or before Soroban only when the bounds prove it", () => {
		expect(period("between", "2024-06-01", "2025-01-01")).toBe("since-soroban");
		expect(period("between", "2023-06-01", "2024-06-01")).toBe(
			"launched-period-unknown",
		);
		expect(period("by", null, "2025-01-01")).toBe("launched-period-unknown");
		expect(period("by", null, "2025-01-01", "scf-mainnet-paid-by")).toBe(
			"since-soroban",
		);
		expect(period("before-soroban", null, "2022-01-01")).toBe("before-soroban");
		expect(period("not-launched", "2025-01-01", null)).toBe("not-launched");
	});
	it("puts every cohort project in exactly one group", () => {
		for (const [i, n] of [
			[0, 3],
			[1, 1],
		]) {
			const g = cohortRetention(BUNDLE).sorobanEra.groups[i];
			expect(
				g.launched +
					g.launchedBeforeSoroban +
					g.launchedPeriodUnknown +
					g.notLaunched +
					g.launchUnknown,
			).toBe(n);
		}
	});
});

describe("day-180 breakdown table", () => {
	it("adds up in every cut and names the projects behind each row", () => {
		const t = retentionTable(BUNDLE);
		const launched = (cut: string) =>
			t
				.filter((r) => r.group === "SCF-funded" && r.cut === cut)
				.reduce((n, r) => n + r.launched, 0);
		for (const cut of new Set(t.map((r) => r.cut)))
			expect(launched(cut)).toBe(2);
		expect(t[0]).toMatchObject({
			cut: "all",
			launched: 2,
			withLaunchDay: 1,
			reachedDay180: 1,
			active: 1,
			activeNotCountingScf: 1,
			bothReadable: 1,
			activeOfBoth: 1,
			couldStillPass: 0,
			eventsBarMet: 1,
			eventsBarChecked: 1,
			outsideCallerInWindow: 1,
			eventsBarNotMetOutsideCallerInWindow: 0,
			slugs: ["alpha", "beta"],
		});
	});
	it("cuts by confidence and by builder support, the plan's two origins", () => {
		const t = retentionTable(BUNDLE).filter((r) => r.group === "All projects");
		const values = (cut: string) =>
			t.filter((r) => r.cut === cut).map((r) => r.value);
		expect(values("confidence").length).toBeGreaterThan(0);
		expect(
			values("confidence").every((v) =>
				["high", "medium", "low", "not rated"].includes(v),
			),
		).toBe(true);
		expect(
			values("builder support").every((v) =>
				["SCF award or hackathon prize on record", "none on record"].includes(
					v,
				),
			),
		).toBe(true);
		const all = t.find((r) => r.cut === "all")?.launched;
		for (const cut of ["confidence", "builder support"])
			expect(
				t.filter((r) => r.cut === cut).reduce((n, r) => n + r.launched, 0),
			).toBe(all);
	});
	it("gives a launch known only by an upper bound no half-year", () => {
		expect(
			retentionTable(BUNDLE)
				.filter((r) => r.group === "SCF-funded" && r.cut === "launch half-year")
				.map((r) => [r.value, r.slugs]),
		).toEqual([
			["2025 H1", ["alpha"]],
			["no launch day", ["beta"]],
		]);
	});
	it("never counts a project we see through one kind as a plain miss", () => {
		const seenOnce = (slug: string, over: Partial<CohortProject>) =>
			proj({
				slug,
				launchKnownBasis: "dated",
				launchKnownDate: "2025-01-01",
				day180TwoSignals: "one signal kind",
				day180SignalKinds: ["code"],
				day180KindsReadable: ["code"],
				...over,
			});
		const [all] = retentionTable({
			...BUNDLE,
			projects: [
				seenOnce("code-only", {}),
				seenOnce("both", { day180KindsReadable: ["on-chain", "code"] }),
				seenOnce("scf-helped", {
					day180TwoSignals: "active",
					day180SignalKinds: ["code", "SCF"],
				}),
			],
		});
		expect(all).toMatchObject({
			reachedDay180: 3,
			active: 1,
			activeNotCountingScf: 0,
			bothReadable: 1,
			activeOfBoth: 0,
			couldStillPass: 1,
			// the honest range: what we read, and what it could still be
			activeShareOfBoth: 0,
			activeShareFloor: 0.333,
			activeShareCeiling: 0.667,
			activeSlugs: ["scf-helped"],
		});
	});
	it("has a row for all projects, and no share of nothing", () => {
		const t = retentionTable(BUNDLE);
		const all = (group: string) =>
			t.find((r) => r.group === group && r.cut === "all");
		const whole = all("All projects");
		for (const k of ["launched", "reachedDay180", "active"] as const)
			expect(whole?.[k]).toBe(
				(all("SCF-funded")?.[k] ?? 0) + (all("Everyone else")?.[k] ?? 0),
			);
		// the groups an existing reader indexes stay first
		expect(t[0].group).toBe("SCF-funded");
		expect(t.at(-1)?.group).toBe("All projects");
		// cuts by SCF award are not made for projects with no award
		expect(
			t.some((r) => r.group === "All projects" && r.cut === "first award type"),
		).toBe(false);
		const none = t.find((r) => r.value === "no launch day");
		expect(none).toMatchObject({
			reachedDay180: 0,
			activeShareOfBoth: null,
			activeShareFloor: null,
			activeShareCeiling: null,
			activeSlugs: [],
		});
	});
	it("answers the figures short when asked to", async () => {
		const get = async (q: string) =>
			retentionGET(
				req(`/api/cohort/retention${q}`, { "x-api-key": "sk_cohort_ok" }),
			);
		const full = await (await get("")).json();
		const short = await (await get("?slugs=false")).json();
		expect(full.sorobanEra.table[0].activeSlugs).toEqual(["alpha"]);
		expect(short.sorobanEra.table[0].slugs).toBeUndefined();
		expect(short.sorobanEra.table[0].activeSlugs).toBeUndefined();
		expect(short.sorobanEra.table[0].active).toBe(
			full.sorobanEra.table[0].active,
		);
		// only the terms these figures use, each one a term the start page has
		expect(Object.keys(full.meta.definitions).sort()).toEqual(
			[...RETENTION_DEFINITIONS].sort(),
		);
		for (const k of RETENTION_DEFINITIONS)
			expect(COHORT_DEFINITIONS[k]).toBe(full.meta.definitions[k]);
		for (const q of ["?slugs=maybe", "?slugs=", "?x=1"])
			expect((await get(q)).status).toBe(400);
	});
	it("is the retention endpoint's CSV", async () => {
		const res = await retentionGET(
			req("/api/cohort/retention?format=csv", {
				"x-api-key": "sk_cohort_ok",
			}),
		);
		const lines = (await res.text()).trimEnd().split("\r\n");
		expect(lines).toHaveLength(1 + retentionTable(BUNDLE).length);
		// both project lists are one cell each, joined with spaces
		expect(lines[1].endsWith(",alpha,alpha beta")).toBe(true);
		// a row with no active project says so: [] is looked and none, a blank is not known
		const none = retentionTable(BUNDLE).findIndex(
			(r) => r.activeSlugs.length === 0,
		);
		expect(none).toBeGreaterThan(-1);
		expect(lines[1 + none]).toMatch(/,\[\],[a-z -]+$/);
	});
});

describe("cohort filters and figures added after the outside tests", () => {
	const ok = { "x-api-key": "sk_cohort_ok" };
	const alpha = BUNDLE.projects.find(
		(p) => p.slug === "alpha",
	) as CohortProject;
	it("awardKind matches a later award, awardType only the first", () => {
		const later = {
			...BUNDLE,
			projects: [
				{
					...alpha,
					firstAwardType: "legacy" as const,
					scfAwardKinds: ["legacy", "build"] as CohortProject["scfAwardKinds"],
				},
			],
		};
		expect(filterProjects(later, { awardKind: "build" })).toHaveLength(1);
		expect(filterProjects(later, { awardType: "build" })).toHaveLength(0);
	});
	it("names the slugs asked for that no monthly source can see", async () => {
		const meta = async (q: string) =>
			(await (await monthlyGET(req(`/api/cohort/monthly?${q}`, ok))).json())
				.meta;
		expect((await meta("slug=alpha,gamma")).slugsWithNoMonths).toEqual([
			"gamma",
		]);
		expect("slugsWithNoMonths" in (await meta("slug=alpha"))).toBe(false);
	});
	it("lists the projects SCF paid for mainnet that the cohort leaves out", () => {
		const r = cohortRetention({
			...BUNDLE,
			projects: [
				...BUNDLE.projects,
				{
					...alpha,
					slug: "zeta",
					inCohort: false,
					status: "Development",
					mainnetTranchePaid: true,
				},
			],
		});
		expect(r.cohort.mainnetPaidOutsideCohort).toEqual(["zeta"]);
		expect(cohortRetention(BUNDLE).cohort.mainnetPaidOutsideCohort).toEqual([]);
	});
	it("an operation that takes format=csv declares a text/csv answer", () => {
		const ops = Object.values(cohortSpec.paths).map(
			(item) => (item as { get: { parameters?: { name?: string }[] } }).get,
		);
		const csv = ops.filter((op) =>
			(op.parameters ?? []).some((x) => x.name === "format"),
		);
		expect(csv.length).toBeGreaterThan(4);
		for (const op of csv)
			expect(
				(op as unknown as { responses: Record<string, { content: object }> })
					.responses["200"].content,
			).toHaveProperty(["text/csv"]);
	});
});

describe("cohort months", () => {
	const ok = { "x-api-key": "sk_cohort_ok" };
	it("filters by project and month, and keeps not seen apart from none", async () => {
		const body = await (
			await monthlyGET(
				req("/api/cohort/monthly?slug=alpha,beta&from=2025-07", ok),
			)
		).json();
		expect(body.meta.counts.total).toBe(2);
		expect(body.months[0]).toMatchObject({ slug: "alpha", commits: 0 });
		expect(body.months[1]).toMatchObject({ slug: "beta", commits: null });
		const some = await (
			await monthlyGET(req("/api/cohort/monthly?slug=alpha,nope", ok))
		).json();
		expect(some.meta.unknownSlugs).toEqual(["nope"]);
		expect(some.months.every((m: { slug: string }) => m.slug === "alpha")).toBe(
			true,
		);
		expect(
			(
				await (
					await monthlyGET(req("/api/cohort/monthly?format=csv", ok))
				).text()
			)
				.split("\r\n")[0]
				.startsWith("slug,month,partial,commits,"),
		).toBe(true);
	});
	it("rejects values it does not know", async () => {
		for (const [q, status] of [
			["from=2025", 400],
			["to=2025-13", 400],
			// a range that runs backwards would match nothing in silence
			["from=2025-12&to=2025-01", 400],
			["from=2025-01&from=2025-02", 400],
			["from=", 400],
			["limit=ten", 400],
			["format=csv&limit=ten&offset=-1", 400],
			["slug=nope", 404],
			["slug=alpha,nope&format=csv", 404],
		] as const)
			expect(
				(await monthlyGET(req(`/api/cohort/monthly?${q}`, ok))).status,
			).toBe(status);
	});
});

describe("a path that is no endpoint", () => {
	it("answers 404 with the endpoints, behind the same key", async () => {
		const url = "/api/cohort/Retention";
		expect((await restGET(req(url))).status).toBe(401);
		const res = await restGET(req(url, { "x-api-key": "sk_cohort_ok" }));
		expect(res.status).toBe(404);
		const body = await res.json();
		expect(body.error).toContain(url);
		expect(body.endpoints).toEqual(Object.keys(COHORT_ENDPOINTS));
	});
	it("the start page takes no parameters, and says so", async () => {
		const res = await startGET(
			req("/api/cohort?slug=alpha", { "x-api-key": "sk_cohort_ok" }),
		);
		expect(res.status).toBe(400);
		expect(await res.json()).toMatchObject({
			validParams: [],
			hint: "This call takes no parameters.",
		});
	});
});

describe("where an agent starts", () => {
	const ok = { "x-api-key": "sk_cohort_ok" };
	const GETS: Record<string, (r: NextRequest) => Promise<Response>> = {
		"/api/cohort/retention": retentionGET,
		"/api/cohort/projects": projectsGET,
		"/api/cohort/contracts": contractsGET,
		"/api/cohort/awards": awardsGET,
		"/api/cohort/monthly": monthlyGET,
		"/api/cohort/hackathons": hackathonsGET,
		"/api/cohort/journey": journeyGET,
	};
	it("every call the start page suggests answers 200", async () => {
		for (const { get } of cohortStart(BUNDLE).questions) {
			const [path] = get.split("?");
			const url = get.replace("slug=blend", "slug=alpha");
			expect([get, (await GETS[path](req(url, ok))).status]).toEqual([
				get,
				200,
			]);
		}
	});
	it("the served description covers every endpoint and every reference", async () => {
		expect((await specGET(req("/api/cohort/openapi.json"))).status).toBe(401);
		const doc = await (
			await specGET(req("/api/cohort/openapi.json", ok))
		).json();
		expect(Object.keys(doc.paths).sort()).toEqual(
			Object.keys(COHORT_ENDPOINTS)
				.filter((p) => p !== "/api/cohort/openapi.json")
				.sort(),
		);
		for (const [, name] of JSON.stringify(doc).matchAll(
			/"#\/components\/schemas\/([^"]+)"/g,
		))
			expect(Object.keys(doc.components.schemas)).toContain(name);
		expect(cohortSpec.info.title).toContain("cohort");
		// it uses nullable and nothing 3.1-only, and says which rules it follows
		expect(doc.openapi).toBe("3.0.3");
		expect(
			(await specGET(req("/api/cohort/openapi.json?x=1", ok))).status,
		).toBe(400);
		for (const path of Object.values(doc.paths) as {
			get: { responses: object };
		}[])
			expect(Object.keys(path.get.responses)).toContain("429");
		expect(JSON.stringify(doc)).not.toMatch(/"(const|prefixItems|\$defs)":/);
	});
	it("points to the public calls the same key opens, and says which data wins", () => {
		const also = cohortStart(BUNDLE).alsoWithThisKey;
		expect(also.rule).toContain("quote this cohort data");
		for (const c of also.calls) {
			expect(c.get.startsWith("/api/")).toBe(true);
			expect(c.get.startsWith("/api/cohort")).toBe(false);
			// every one is an operation of the public document
			expect(Object.keys(spec.paths)).toContain(c.get.split("?")[0]);
		}
	});
});

describe("cohort journey", () => {
	it("is oldest first and keeps every event's evidence, strength and basis", async () => {
		const res = await journeyGET(
			req("/api/cohort/journey?slug=alpha", { "x-api-key": "sk_cohort_ok" }),
		);
		const body = await res.json();
		expect(body.events.map((e: { event: string }) => e.event)).toEqual([
			"SCF award",
			"contract created on mainnet",
			"day 180 after launch",
		]);
		expect(body.events[0]).toEqual({
			date: "2024-05-01",
			datePrecision: "day",
			dateUpper: null,
			stage: "funded",
			event: "SCF award",
			detail: "round 27, 45000 USD",
			evidenceUrl: "https://communityfund.stellar.org/project/alpha",
			source: "SCF public award record",
			strength: "strong",
			basis: "SCF round decision date",
		});
		expect(body.meta.counts).toEqual({ events: 3, withEvidenceUrl: 2 });
		// every stage served is a stage the answer explains
		for (const e of body.events)
			expect(Object.keys(body.meta.stages)).toContain(e.stage);
		expect(body.summary).toMatchObject({
			name: "Alpha",
			status: "Live",
			statusDisputed: false,
			launchKnownDate: "2025-06-01",
		});
		// one project per call: two slugs is a question for another endpoint
		const two = await journeyGET(
			req("/api/cohort/journey?slug=alpha,beta", {
				"x-api-key": "sk_cohort_ok",
			}),
		);
		expect(two.status).toBe(400);
		expect((await two.json()).hint).toContain("/api/cohort/projects");
		expect(journeyOf(BUNDLE, "delta")).toEqual([]);
		expect(journeyOf(BUNDLE, "nope")).toBeNull();
		expect(
			(
				await journeyGET(
					req("/api/cohort/journey?slug=nope", { "x-api-key": "sk_cohort_ok" }),
				)
			).status,
		).toBe(404);
	});
});

describe("cohort funnel", () => {
	it("counts SCF-funded, launch known, past day 180, operating now", () => {
		const r = cohortRetention(BUNDLE);
		expect(r.funnel.map((s) => [s.stage, s.projects, s.of])).toEqual([
			["SCF-funded", 3, 4],
			["Launch known", 2, 3],
			["Past day 180", 1, 2],
			["Operating now", 1, 1],
		]);
		expect(r.scfConfirmedRetention).toMatchObject({
			paidInFull: 1,
			launchAtLeast180DaysOld: 0,
		});
		expect(r.deliveryByRound).toMatchObject({
			awardsRead: 1,
			mainnetTranchePaid: 1,
			scfProjects: 1,
		});
		expect(r.scf.day180TwoSignals.active).toBe(1);
		expect(r.usage.all.bands.find((b) => b.band === "10 to 49")?.projects).toBe(
			1,
		);
	});

	it("leaves rows whose operating state was not read out of the operating denominator", () => {
		const young = proj({
			slug: "epsilon",
			status: "Live",
			firstScfAward: "2026-10-01",
			launchEvidence: "product",
			launchKnownBasis: "dated",
			launchKnownDate: "2025-01-01",
			operatingNow: null,
		});
		const r = cohortRetention({
			...BUNDLE,
			projects: [...BUNDLE.projects, young],
		});
		expect(r.funnel[2].projects).toBe(2);
		expect(r.funnel[3]).toMatchObject({ projects: 1, of: 1 });
		expect(r.funnelNotRead).toBe(1);
	});
});

/** The cohort operations live only in the partner document (partnerSpec),
 * not the public contract, so served-bodies-spec.test.ts never sees them;
 * each body is held to the partner document here, on this file's synthetic
 * bundle. */
const COHORT_SPEC_CHECKED = [
	"/api/cohort",
	"/api/cohort/monthly",
	"/api/cohort/checkpoints",
	"/api/cohort/retention",
	"/api/cohort/projects",
	"/api/cohort/contracts",
	"/api/cohort/awards",
	"/api/cohort/hackathons",
	"/api/cohort/hackathons?table=entries",
	"/api/cohort/journey?slug=alpha",
] as const;

type Ops = Record<string, Record<string, Record<string, unknown>>>;
const partnerOnlyOps = (s: { paths: Record<string, unknown> }) =>
	Object.values(s.paths as Ops).flatMap((item) =>
		Object.values(item).flatMap((op) =>
			op["x-partner-only"] ? [String(op.operationId)] : [],
		),
	);

describe("partner-only operations stay out of the public spec", () => {
	it("points only at definitions the start page serves", () => {
		const named = [
			...JSON.stringify(cohortSpec).matchAll(/meta\.definitions\.(\w+)/g),
		].map((m) => m[1]);
		expect(named.length).toBeGreaterThan(20);
		expect(named.filter((k) => !(k in COHORT_DEFINITIONS))).toEqual([]);
	});
	it("the partner document carries the nine cohort operations", () => {
		expect(partnerOnlyOps(partnerSpec).sort()).toEqual([
			"getCohortFigures",
			"getCohortJourney",
			"getCohortStart",
			"listCohortAwards",
			"listCohortCheckpoints",
			"listCohortHackathons",
			"listCohortIds",
			"listCohortMonths",
			"listCohortRows",
		]);
	});

	it("the public spec carries no x-partner-only operation", () => {
		expect(partnerOnlyOps(spec)).toEqual([]);
	});
});

describe("cohort bodies against the partner document", () => {
	const gets = {
		"/api/cohort": startGET,
		"/api/cohort/monthly": monthlyGET,
		"/api/cohort/checkpoints": checkpointsGET,
		"/api/cohort/retention": retentionGET,
		"/api/cohort/projects": projectsGET,
		"/api/cohort/contracts": contractsGET,
		"/api/cohort/awards": awardsGET,
		"/api/cohort/hackathons": hackathonsGET,
		"/api/cohort/hackathons?table=entries": hackathonsGET,
		"/api/cohort/journey?slug=alpha": journeyGET,
	};
	it.each(COHORT_SPEC_CHECKED)(
		"%s serves nothing its schema does not declare",
		async (url) => {
			const res = await gets[url](req(url, { "x-api-key": "sk_cohort_ok" }));
			expect(res.status).toBe(200);
			const op = operationOf(partnerSpec, url);
			expect(op, `no GET operation serves ${url}`).toBeDefined();
			expect(
				undeclaredInServed(
					partnerSpec,
					responseSchema(partnerSpec, op?.path ?? ""),
					await res.json(),
				),
			).toEqual([]);
		},
	);
});

describe("checkpoints", () => {
	const READ_TO = "2026-12-05";
	const L = "2026-01-10";
	const sound = (over: Partial<CohortProject> = {}) =>
		proj({
			slug: "s",
			category: "Protocol/Contract",
			launchDate: L,
			checkpoints: [
				cp(L, 30, "active", ["code", "on-chain"]),
				cp(L, 90, "one signal kind", ["code"]),
				cp(L, 180, "no activity seen", []),
				cp(L, 365, "too early", null),
			],
			...over,
		});
	const withCp = (i: number, over: Partial<Checkpoint>) => {
		const p = sound();
		const cps = [...(p.checkpoints ?? [])];
		cps[i] = { ...cps[i], ...over };
		return { ...p, checkpoints: cps };
	};

	it("a sound row has no problem, and null checkpoints are not checked", () => {
		expect(checkpointProblems(sound(), READ_TO)).toEqual([]);
		expect(checkpointProblems(sound({ checkpoints: null }), READ_TO)).toEqual(
			[],
		);
	});

	// each of these passed the first build check (audit, 9 December)
	it.each([
		[
			"every reading set to active",
			() => ({
				...sound(),
				checkpoints:
					sound().checkpoints?.map((c) => ({
						...c,
						reading: "active" as const,
					})) ?? null,
			}),
		],
		[
			"a reading changed with its kinds kept",
			() => withCp(2, { reading: "one signal kind" }),
		],
		[
			"four entries of one day",
			() => ({
				...sound(),
				checkpoints: [0, 1, 2, 3].map(() => cp(L, 180, "no activity seen", [])),
			}),
		],
		[
			"a closed window marked too early",
			() =>
				withCp(2, {
					reading: "too early",
					kinds: null,
					kindsRead: null,
					scfApplications: null,
				}),
		],
		[
			"an open window that holds lists",
			() => withCp(3, { kinds: [], kindsRead: [], scfApplications: [] }),
		],
		[
			"dates a year off",
			() =>
				withCp(0, {
					date: plusDays(L, 395),
					windowFrom: plusDays(L, 365),
					windowTo: plusDays(L, 425),
				}),
		],
		[
			"a kind seen that was not read",
			() => withCp(1, { kindsRead: ["on-chain"] }),
		],
		["needsReview against the lists", () => withCp(1, { needsReview: true })],
		["quiet called on code alone", () => withCp(2, { kindsRead: ["code"] })],
		[
			"use by others on a project that is not a tool",
			() => withCp(2, { kindsRead: ["code", "on-chain", "used by others"] }),
		],
		[
			"hackathon read where no entry was seen",
			() => withCp(2, { kindsRead: ["code", "hackathon", "on-chain"] }),
		],
		["kinds out of order", () => withCp(0, { kinds: ["on-chain", "code"] })],
		[
			"a kind no checkpoint knows",
			() =>
				withCp(1, {
					kinds: ["SCF" as CpKind],
					kindsRead: ["SCF" as CpKind, "code", "on-chain"],
				}),
		],
		[
			"an open window that holds evidence",
			() => withCp(3, { usedByOthersSource: "packages" }),
		],
		[
			"packages used by others on a project that is not a tool",
			() =>
				withCp(1, {
					reading: "active",
					kinds: ["code", "used by others"],
					kindsRead: ["code", "on-chain", "used by others"],
					usedByOthersEvidence: "https://github.com/x/y/blob/1/package.json",
					usedByOthersSource: "packages",
				}),
		],
		[
			"use by others seen with no evidence",
			() => ({
				...withCp(0, {
					kinds: ["code", "used by others"],
					kindsRead: ["code", "used by others"],
				}),
				category: "Tooling",
			}),
		],
		["checkpoints with no launch date", () => sound({ launchDate: null })],
	] as const)("refuses %s", (_name, make) => {
		expect(checkpointProblems(make(), READ_TO)).not.toEqual([]);
	});

	it("a tool is settled by code and its use by others, any other project by code and the chain", () => {
		const lists = {
			kindsRead: ["code", "used by others"] as CpKind[],
		};
		const tool = { ...withCp(2, lists), category: "Tooling" };
		expect(checkpointProblems(tool, READ_TO)).toEqual([]);
		// the same quiet reading with code alone read is not a finding: a person settles it
		const codeOnly = withCp(2, {
			reading: "could not check",
			kindsRead: ["code"],
			needsReview: true,
		});
		expect(checkpointProblems(codeOnly, READ_TO)).toEqual([]);
		expect(
			checkpointProblems({ ...codeOnly, category: "Tooling" }, READ_TO),
		).toEqual([]);
	});

	it("any project's chain used by an account outside the team is used by others, from outside callers", () => {
		const outside = withCp(1, {
			reading: "active",
			kinds: ["code", "used by others"],
			kindsRead: ["code", "on-chain", "used by others"],
			usedByOthersEvidence:
				"an account outside the team sent or signed a transaction behind its contract events in 2026-04",
			usedByOthersSource: "outside callers",
		});
		expect(checkpointProblems(outside, READ_TO)).toEqual([]);
	});

	const table = () => {
		const A = "2025-03-01";
		return {
			...BUNDLE,
			projects: [
				proj({
					slug: "a",
					scfAwarded: true,
					launchDate: A,
					checkpoints: [
						cp(A, 30, "active", ["code", "on-chain"]),
						cp(A, 90, "one signal kind", ["on-chain"], ["on-chain"], {
							needsReview: true,
						}),
						cp(A, 180, "no activity seen", []),
						cp(A, 365, "active", ["code", "on-chain"]),
					],
				}),
				proj({
					slug: "b",
					scfAwarded: false,
					launchDate: L,
					checkpoints: [
						cp(L, 30, "active", ["code", "on-chain"]),
						cp(L, 90, "could not check", [], [], {
							needsReview: true,
						}),
						cp(L, 180, "one signal kind", ["code"]),
						cp(L, 365, "too early", null),
					],
				}),
				proj({
					slug: "out",
					inCohort: false,
					launchDate: L,
					checkpoints: [cp(L, 30, "active", ["code", "on-chain"])],
				}),
				proj({
					slug: "in-2026",
					checkpoints: null,
					launchWindow: {
						conclusion: "between",
						notBefore: "2026-02-01",
						notBeforeUrl: null,
						notAfter: "2026-09-01",
						notAfterUrl: null,
						basis: "",
						confidence: "medium",
					},
				}),
				proj({
					slug: "by-2026",
					checkpoints: null,
					launchWindow: {
						conclusion: "by",
						notBefore: null,
						notBeforeUrl: null,
						notAfter: "2026-05-01",
						notAfterUrl: null,
						basis: "",
						confidence: "medium",
					},
				}),
				proj({ slug: "no-bound", checkpoints: null, launchWindow: null }),
				proj({
					slug: "cannot-say",
					checkpoints: null,
					launchWindow: {
						conclusion: "cannot-say",
						notBefore: null,
						notBeforeUrl: null,
						notAfter: null,
						notAfterUrl: null,
						basis: "",
						confidence: "low",
					},
				}),
			],
		} as CohortBundle;
	};
	const row = (
		t: ReturnType<typeof checkpointTable>,
		year: number,
		day: number,
		group = "all",
	) => t.find((r) => r.year === year && r.day === day && r.group === group);

	it("by launch year the four days follow one set of launches", () => {
		const t = checkpointTable(table(), "launch");
		expect(row(t, 2025, 365)).toMatchObject({
			windowClosed: 1,
			active: 1,
			activeShareFloor: 1,
		});
		expect(row(t, 2026, 365)).toMatchObject({
			windowClosed: 0,
			windowStillOpen: 1,
			activeShareFloor: null,
			activeShareCeiling: null,
		});
		expect(row(t, 2026, 90)).toMatchObject({
			windowClosed: 1,
			couldNotCheck: 1,
			needsReview: 1,
			activeShareFloor: 0,
			activeShareCeiling: 1,
			smallGroup: true,
		});
		expect(row(t, 2026, 30, "SCF-funded")).toMatchObject({ windowClosed: 0 });
		expect(row(t, 2026, 30, "not SCF-funded")).toMatchObject({ active: 1 });
	});

	it("by checkpoint year a day 365 comes from the year before's launches", () => {
		const t = checkpointTable(table(), "checkpoint");
		expect(row(t, 2026, 365)).toMatchObject({ windowClosed: 1, active: 1 });
		expect(row(t, 2027, 365)).toMatchObject({
			windowClosed: 0,
			windowStillOpen: 1,
		});
		expect(row(t, 2025, 30)).toMatchObject({ windowClosed: 1, active: 1 });
	});

	it("every row adds up, and nothing outside the cohort or undated enters", () => {
		const b = table();
		for (const t of [
			checkpointTable(b, "launch"),
			checkpointTable(b, "checkpoint"),
		])
			for (const r of t) {
				expect(r.windowClosed).toBe(
					r.active + r.oneSignalKind + r.noActivitySeen + r.couldNotCheck,
				);
				expect(r.needsReview).toBeLessThanOrEqual(r.windowClosed - r.active);
			}
		expect(new Set(checkpointRows(b).map((r) => r.slug))).toEqual(
			new Set(["a", "b"]),
		);
		expect(checkpointsLeftOut(b)).toEqual({
			withoutDatedLaunch: 4,
			launchBoundedInsideOneYear: [{ year: 2026, projects: 1 }],
			launchBoundedOtherwise: 1,
			noLaunchBound: 2,
		});
	});

	// live now: one closed 61-day window for every project in the cohort, launch date or not
	const now = (
		reading: Checkpoint["reading"],
		kinds: CpKind[],
		over: Partial<Checkpoint> = {},
	) => {
		const {
			day: _d,
			date: _t,
			...c
		} = cp("2026-08-06", 90, reading, kinds, undefined, over);
		return c;
	};
	it("live now is a closed 61-day window whose reading follows its lists", () => {
		const p = (
			liveNow: CohortProject["liveNow"],
			category = "Protocol/Contract",
		) => proj({ slug: "n", category, liveNow });
		expect(
			liveNowProblems(p(now("active", ["code", "on-chain"])), READ_TO),
		).toEqual([]);
		expect(liveNowProblems(p(null), READ_TO)).toEqual([]);
		expect(
			liveNowProblems(
				p(
					now("could not check", [], {
						kindsRead: ["code"],
						needsReview: true,
					}),
				),
				READ_TO,
			),
		).toEqual([]);
		expect(
			liveNowProblems(
				p(now("active", ["code", "on-chain"], { windowFrom: "2026-10-06" })),
				READ_TO,
			),
		).not.toEqual([]);
		expect(
			liveNowProblems(p(now("active", ["code", "on-chain"])), "2026-12-03"),
		).not.toEqual([]);
		expect(
			liveNowProblems(p(now("too early", ["code", "on-chain"])), READ_TO),
		).not.toEqual([]);
		expect(liveNowProblems(p(now("active", ["code"])), READ_TO)).not.toEqual(
			[],
		);
		expect(
			liveNowProblems(
				p(now("no activity seen", [], { kindsRead: ["code"] })),
				READ_TO,
			),
		).not.toEqual([]);
	});

	it("the live-now table counts every project in the cohort by launch year, undated ones too", () => {
		const b = {
			...BUNDLE,
			projects: [
				proj({
					slug: "x",
					launchDate: "2025-02-01",
					scfAwarded: true,
					liveNow: now("active", ["code", "on-chain"]),
				}),
				proj({
					slug: "y",
					scfAwarded: false,
					launchDate: null,
					liveNow: now("could not check", [], {
						kindsRead: ["code"],
						needsReview: true,
					}),
				}),
				proj({ slug: "z", inCohort: false, liveNow: null }),
			],
		} as CohortBundle;
		const t = liveNowTable(b);
		expect([t.windowFrom, t.windowTo]).toEqual(["2026-10-05", "2026-12-04"]);
		const r = (launched: string, group = "all") =>
			t.rows.find((x) => x.launched === launched && x.group === group);
		expect(r("any")).toMatchObject({
			projects: 2,
			active: 1,
			needsReview: 1,
			activeShareFloor: 0.5,
			activeShareCeiling: 1,
			smallGroup: true,
		});
		expect(r("2025", "SCF-funded")).toMatchObject({ projects: 1, active: 1 });
		expect(r("no dated launch")).toMatchObject({
			projects: 1,
			couldNotCheck: 1,
		});
		expect(r("no dated launch", "SCF-funded")).toMatchObject({
			projects: 0,
			activeShareFloor: null,
		});
		for (const x of t.rows)
			expect(x.projects).toBe(
				x.active + x.oneSignalKind + x.noActivitySeen + x.couldNotCheck,
			);
	});

	const ok = { "x-api-key": "sk_cohort_ok" };
	const get = async (q = "") =>
		checkpointsGET(req(`/api/cohort/checkpoints${q}`, ok));

	it("the list serves one row per checkpoint, filters it, and refuses a wrong value", async () => {
		const all = await (await get()).json();
		expect(
			all.checkpoints.map((r: { slug: string; day: number }) => [
				r.slug,
				r.day,
			]),
		).toEqual([
			["alpha", 30],
			["alpha", 90],
			["alpha", 180],
			["alpha", 365],
		]);
		expect(all.checkpoints[0]).toMatchObject({
			launchYear: 2025,
			checkpointYear: 2025,
			category: "Tooling",
		});
		const review = await (await get("?needsReview=true")).json();
		expect(review.checkpoints.map((r: { day: number }) => r.day)).toEqual([90]);
		expect(review.meta.counts.total).toBe(1);
		expect(
			(await (await get("?checkpointYear=2026")).json()).checkpoints.map(
				(r: { day: number }) => r.day,
			),
		).toEqual([365]);
		expect(
			(await (await get("?reading=active&day=180")).json()).meta.counts.total,
		).toBe(1);
		for (const q of [
			"?day=60",
			"?day=3e1",
			"?day=30.0",
			"?reading=alive",
			"?needsReview=maybe",
			"?launchYear=26",
			"?year=2026",
		])
			expect((await get(q)).status, q).toBe(400);
	});

	it("the CSV has one line per checkpoint and says read-and-none apart from not read", async () => {
		const res = await get("?format=csv");
		expect(res.headers.get("content-type")).toContain("text/csv");
		const lines = (await res.text()).trim().split("\r\n");
		expect(lines).toHaveLength(5);
		expect(lines[0].split(",")).toContain("usedByOthersEvidence");
		// day 180: an empty list of SCF applications is [], read and none
		expect(lines[3]).toMatch(/,\[\]$/);
		// day 365: the window is open, so the lists are empty cells
		expect(lines[4]).toMatch(/too early,,,false,,,$/);
	});

	it("retention counts them both ways and names what is left out", async () => {
		const body = await (
			await retentionGET(req("/api/cohort/retention", ok))
		).json();
		expect(Object.keys(body.checkpointTable)).toEqual([
			"byLaunchYear",
			"byCheckpointYear",
			"leftOut",
		]);
		expect(body.meta.definitions.checkpointTable).toContain("byLaunchYear");
		expect(
			body.checkpointTable.byLaunchYear.find(
				(r: { year: number; day: number; group: string }) =>
					r.year === 2025 && r.day === 30 && r.group === "all",
			),
		).toMatchObject({ active: 1, windowClosed: 1 });
	});
});
