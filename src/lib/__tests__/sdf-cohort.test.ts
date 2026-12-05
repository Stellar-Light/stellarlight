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
import { GET as journeyGET } from "@/app/api/cohort/journey/route";
import { GET as projectsGET } from "@/app/api/cohort/projects/route";
import { GET as retentionGET } from "@/app/api/cohort/retention/route";
import { partnerSpec, spec } from "@/lib/openapi-spec";
import {
	operationOf,
	responseSchema,
	undeclaredInServed,
} from "../../../scripts/contract/served-shape";
import {
	BANNED_IN_BUNDLE,
	type CohortBundle,
	type CohortProject,
	cohortCsv,
	cohortRetention,
	encryptBundle,
	journeyOf,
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
	return {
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
		day180Reading: null,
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
		shutdownAnnounced: null,
		hackathons: [],
		contractsMentioned: 0,
		...over,
	} as CohortProject;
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
		proj({ slug: "delta", status: "Live", scfAwarded: false }),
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
			plannedMainnetBy: null,
			plannedMainnetBasis: null,
			onchainMetric: null,
		},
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
});

describe("cohort key gate", () => {
	const routes = [
		["/api/cohort/projects", projectsGET],
		["/api/cohort/journey?slug=alpha", journeyGET],
		["/api/cohort/retention", retentionGET],
		["/api/cohort/contracts", contractsGET],
		["/api/cohort/awards", awardsGET],
	] as const;

	it.each(routes)("%s: no key is a 401 and nothing else", async (path, get) => {
		const res = await get(req(path));
		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({
			error: "A cohort partner key is required.",
			hint: "Send it as Authorization: Bearer <key> or x-api-key.",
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
				expect(Object.keys(await res.json()).sort()).toEqual(["error", "hint"]);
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
				expect(body.meta.asOf).toBe("2026-11-23");
				expect(body.meta.cannotSee.length).toBeGreaterThan(0);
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
		for (const q of ["awardType=grant", "status=Dead", "category=Nope", "x=1"])
			expect(
				(await projectsGET(req(`/api/cohort/projects?${q}`, ok))).status,
			).toBe(400);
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
		expect(await names("?kind=public-goods")).toEqual(["Unlisted"]);
		expect(await names("?mainnetPaid=true")).toEqual(["Alpha"]);
		expect(await names("?mainnetPaid=false")).toEqual([]);
		expect(await names("?slug=alpha")).toEqual(["Alpha"]);
	});

	it("rejects values it does not know", async () => {
		for (const q of ["?kind=grant", "?round=x", "?mainnetPaid=1", "?y=1"])
			expect((await get(q)).status).toBe(400);
		expect((await get("?slug=nope")).status).toBe(404);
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
	"/api/cohort/retention",
	"/api/cohort/projects",
	"/api/cohort/contracts",
	"/api/cohort/awards",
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
	it("the partner document carries the five cohort operations", () => {
		expect(partnerOnlyOps(partnerSpec).sort()).toEqual([
			"getCohortFigures",
			"getCohortJourney",
			"listCohortAwards",
			"listCohortIds",
			"listCohortRows",
		]);
	});

	it("the public spec carries no x-partner-only operation", () => {
		expect(partnerOnlyOps(spec)).toEqual([]);
	});
});

describe("cohort bodies against the partner document", () => {
	const gets = {
		"/api/cohort/retention": retentionGET,
		"/api/cohort/projects": projectsGET,
		"/api/cohort/contracts": contractsGET,
		"/api/cohort/awards": awardsGET,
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
