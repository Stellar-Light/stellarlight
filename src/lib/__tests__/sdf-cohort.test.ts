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
import { GET as awardsGET } from "@/app/api/cohort/awards/route";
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
	COHORT_ENDPOINTS,
	type CohortBundle,
	type CohortProject,
	cohortCsv,
	cohortRetention,
	cohortStart,
	encryptBundle,
	journeyOf,
	launchPeriodOf,
	retentionTable,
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
		day180Date: null,
		firstScfRound: null,
		day180Reading: null,
		day180KindsReadable: null,
		day180Chain: null,
		builderSupport: [],
		day180TwoSignals: null,
		day180SignalKinds: null,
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
			held: true,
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
			held: false,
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
		["/api/cohort/hackathons", hackathonsGET],
		["/api/cohort/openapi.json", specGET],
	] as const;

	it.each(routes)("%s: no key is a 401 and nothing else", async (path, get) => {
		const res = await get(req(path));
		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({
			error: "A cohort partner key is required.",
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
				expect(Object.keys(body).sort()).toEqual(["error", "hint"]);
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
		expect(body.meta.counts).toEqual({ returned: 1, total: 1 });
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
			"status=Dead",
			"category=Nope",
			"x=1",
			"inCohort=maybe",
			"planType=toy",
			"launchPeriod=2024",
			"launchedSince=2024",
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
	it("serves the slugs it holds and names the ones it does not", async () => {
		const get = (q: string) =>
			projectsGET(req(`/api/cohort/projects?${q}`, ok));
		const some = await (await get("slug=alpha,nope,Nada")).json();
		expect(some.projects.map((p: CohortProject) => p.slug)).toEqual(["alpha"]);
		expect(some.meta.unknownSlugs).toEqual(["nope", "nada"]);
		expect(some.meta.filters.slugs).toEqual(["alpha"]);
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
		expect((await get("launchedSince=2026-01-01")).meta.counts.total).toBe(1);
		// a short question gets a short answer: its rows and what its columns
		// mean, not every definition
		expect(Object.keys(era.meta.definitions)).toEqual(["launchKnown"]);
		expect(JSON.stringify(era).length).toBeLessThan(6000);
		expect((await get("slug=alpha")).meta.definitions).toBeUndefined();
		expect((await get("limit=9999")).meta.filters.limit).toBe(500);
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
		expect(await idsOf("?limit=1&offset=1")).toEqual(["CMEN"]);
	});

	it("rejects values it does not know, and a project it does not hold", async () => {
		for (const q of ["?tier=strong", "?kind=wallet", "?x=1"])
			expect((await get(q)).status).toBe(400);
		expect((await get("?slug=nope")).status).toBe(404);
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
		expect(body.meta.notInOurMap).toEqual([contract, `USDC-${issuer}`]);
		// a failed checksum or a made-up id is not an id at all
		expect(body.meta.malformedIds).toEqual([
			"CZZZ",
			`${contract.slice(0, 55)}A`,
		]);
		const clean = await (await get(`?id=${contract}`)).json();
		expect(clean.meta.malformedIds).toBeUndefined();
		expect((await (await get("")).json()).meta.notInOurMap).toBeUndefined();
		for (const q of ["?limit=x", "?offset=-2"])
			expect((await get(q)).status).toBe(400);
		const many = Array.from({ length: 201 }, (_, i) => `C${i}`).join(",");
		expect((await get(`?id=${many}`)).status).toBe(400);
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

	it("lists every event, held or not, and says what is published", async () => {
		const body = await (await get("")).json();
		expect(body.entries).toBeUndefined();
		expect(
			body.events.map((e: { id: string; held: boolean }) => [e.id, e.held]),
		).toEqual([
			["stellar-hacks-agents", true],
			["campus-hack-2023", false],
		]);
		expect(body.meta.coverage).toEqual({
			events: 2,
			eventsHeld: 1,
			eventsWithWinnersPublished: 1,
			eventsWithEntryListPublished: 1,
			entries: 3,
			entriesTiedToAProject: 1,
			projectsWithAnEntry: 1,
		});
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
				.startsWith("slug,project,status,scfAwarded,firstScfAward,eventId,"),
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
		expect(lines[0].startsWith("slug,project,scfPage,")).toBe(true);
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
			slugs: ["alpha", "beta"],
		});
	});
	it("gives a launch known only by an upper bound no half-year", () => {
		expect(
			retentionTable(BUNDLE)
				.filter((r) => r.cut === "launch half-year")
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
		});
	});
	it("is the retention endpoint's CSV", async () => {
		const res = await retentionGET(
			req("/api/cohort/retention?format=csv", {
				"x-api-key": "sk_cohort_ok",
			}),
		);
		const lines = (await res.text()).trimEnd().split("\r\n");
		expect(lines).toHaveLength(1 + retentionTable(BUNDLE).length);
		expect(lines[1].endsWith(",alpha beta")).toBe(true);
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
			["limit=ten", 400],
			["slug=nope", 404],
			["slug=alpha,nope&format=csv", 404],
		] as const)
			expect(
				(await monthlyGET(req(`/api/cohort/monthly?${q}`, ok))).status,
			).toBe(status);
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
		expect(body.summary).toMatchObject({
			name: "Alpha",
			status: "Live",
			statusDisputed: false,
			launchKnownDate: "2025-06-01",
		});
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
	it("the partner document carries the eight cohort operations", () => {
		expect(partnerOnlyOps(partnerSpec).sort()).toEqual([
			"getCohortFigures",
			"getCohortJourney",
			"getCohortStart",
			"listCohortAwards",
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
