/**
 * SCF's own payment record (src/lib/scf-paid.ts). Every SCF project page
 * carries totalAwarded and totalPaid; the sync never stored the second. A
 * Build award paid in full is SCF's record that its final (mainnet launch)
 * tranche was paid, so the paid total is split into a share per Build award,
 * by era: rounds 30 to 40 in thirds, 41 and later in the Handbook's four
 * tranches (0.1, 0.3, 0.6, 1). Legacy awards are paid in full. Where the
 * total does not split one way, the share is null, never a guess.
 */
import { describe, expect, it } from "vitest";
import { readScfPage } from "../../../scripts/eval/scf-official";
import {
	nextScfPaid,
	type PaidPage,
	type PreviousPaidRead,
	paidReadPage,
	samePaid,
	servedScfPaid,
	splitPaidPage,
} from "../scf-paid";
import { type CoverageRow, roundCoverage } from "../scf-round-counts";

const PAGE = "https://communityfund.stellar.org/project/";

/** A page's project record as SCF embeds it (liqvid-hrr's shape). */
const page = (
	slug: string,
	totals: { awarded: number; paid: number },
	subs: Array<{
		id: string;
		status?: string;
		round: string;
		budget: number;
		type: string;
	}>,
) =>
	`{"project":{"id":"rec${slug.replace(/-/g, "")}","title":"${slug}","slug":"${slug}","totalAwarded":${totals.awarded},"totalPaid":${totals.paid},"siteUrls":{},"awarded":true,"submissions":[${subs
		.map(
			(s) =>
				`{"id":"${s.id}","title":"t","status":"${s.status ?? "Awarded"}","project":"rec${slug.replace(/-/g, "")}","projectName":"$1","roundName":"${s.round}","budget":${s.budget},"awardType":"${s.type}","isCvvc":false}`,
		)
		.join(",")}]}}`;

const paidOf = (html: string, slug: string): PaidPage => {
	const paid = readScfPage(html, slug)?.paid;
	if (!paid) throw new Error("no paid read");
	return paid[0];
};

// liqvid-hrr as read 2026-11-23: #37 and #45 Build awards, #30 and #44 lost.
const liqvid = page("liqvid-hrr", { awarded: 235000, paid: 166750 }, [
	{ id: "recLau45", round: "SCF #45", budget: 97500, type: "Build" },
	{
		id: "recIPO44",
		status: "Not Awarded",
		round: "SCF #44",
		budget: 97500,
		type: "Build",
	},
	{ id: "rec2aZ37", round: "SCF #37", budget: 137500, type: "Build" },
	{
		id: "rec91j30",
		status: "Not Awarded",
		round: "SCF #30",
		budget: 135000,
		type: "Build",
	},
]);

describe("the paid total split into Build tranche shares", () => {
	it("reads totalPaid and the awarded submissions off the page", () => {
		const p = paidOf(liqvid, "liqvid-hrr");
		expect(p.totalPaid).toBe(166750);
		expect(p.awards.map((a) => a.round).sort()).toEqual([37, 45]);
	});

	it("splits both eras: #37 (thirds) paid in full, #45 (four tranches) at 30%", () => {
		const s = splitPaidPage(paidOf(liqvid, "liqvid-hrr"));
		expect(s.split).toBe("exact");
		const by = Object.fromEntries(s.builds.map((b) => [b.award.round, b]));
		expect(by[37]).toMatchObject({ schedule: "thirds", paidShare: 1 });
		expect(by[45]).toMatchObject({ schedule: "four-tranche", paidShare: 0.3 });
	});

	it("a thirds-era award two thirds paid", () => {
		const s = splitPaidPage(
			paidOf(
				page("x-a1b", { awarded: 90000, paid: 60000 }, [
					{ id: "rec36", round: "SCF #36", budget: 90000, type: "Build" },
				]),
				"x-a1b",
			),
		);
		expect(s.builds[0].paidShare).toBeCloseTo(2 / 3);
	});

	it("a Legacy award beside a Build award is paid in full, so the rest is the Build share", () => {
		const s = splitPaidPage(
			paidOf(
				page("lb-c2d", { awarded: 210000, paid: 170000 }, [
					{
						id: "rec27",
						round: "SCF #27",
						budget: 90000,
						type: "Legacy v5.0 Community Award",
					},
					{ id: "rec33", round: "SCF #33", budget: 120000, type: "Build" },
				]),
				"lb-c2d",
			),
		);
		expect(s.split).toBe("exact");
		expect(s.builds).toHaveLength(1);
		expect(s.builds[0].paidShare).toBeCloseTo(2 / 3);
	});

	it("paid above awarded fits no schedule: null, not a guess", () => {
		// pg-atlas-dse, 2026-11-23: one #41 Build award, $150,000 awarded,
		// $168,500 paid.
		const s = splitPaidPage(
			paidOf(
				page("pg-atlas-dse", { awarded: 150000, paid: 168500 }, [
					{ id: "rec41", round: "SCF #41", budget: 150000, type: "Build" },
				]),
				"pg-atlas-dse",
			),
		);
		expect(s.split).toBe("no-fit");
		expect(s.builds[0].paidShare).toBeNull();
		const served = servedScfPaid(
			nextScfPaid({
				pages: [
					paidOf(
						page("pg-atlas-dse", { awarded: 150000, paid: 168500 }, [
							{ id: "rec41", round: "SCF #41", budget: 150000, type: "Build" },
						]),
						"pg-atlas-dse",
					),
				],
				now: "2026-11-24T00:00:00.000Z",
			}),
		);
		expect(served?.buildAwards[0]).toMatchObject({
			paidShare: null,
			finalTranchePaid: null,
			tranchesPaid: null,
		});
	});

	it("a total that splits two ways names no share", () => {
		// two #44 awards of the same budget, one at 0.6 and one at 0.3: the
		// page cannot say which
		const s = splitPaidPage(
			paidOf(
				page("amb-e3f", { awarded: 200000, paid: 90000 }, [
					{ id: "recA", round: "SCF #44", budget: 100000, type: "Build" },
					{ id: "recB", round: "SCF #44", budget: 100000, type: "Build" },
				]),
				"amb-e3f",
			),
		);
		expect(s.split).toBe("ambiguous");
		expect(s.builds.map((b) => b.paidShare)).toEqual([null, null]);
	});

	it("a non-Build award SCF marks part paid is held to its share", () => {
		const s = splitPaidPage(
			paidOf(
				page("pg-g4h", { awarded: 200000, paid: 110000 }, [
					{
						id: "recPG",
						status: "Awarded (50%)",
						round: "Public Goods Award Q2 '26",
						budget: 100000,
						type: "Public Goods Award",
					},
					{ id: "rec44", round: "SCF #44", budget: 100000, type: "Build" },
				]),
				"pg-g4h",
			),
		);
		// read as paid in full it would fit #44 at 0.1
		expect(s.builds[0].paidShare).toBe(0.6);
	});

	it("a page with only a Liquidity award has no Build award to read", () => {
		const s = splitPaidPage(
			paidOf(
				page("blend-i5j", { awarded: 50000, paid: 50000 }, [
					{
						id: "recLQ",
						round: "Liquidity Award - '24 Q1",
						budget: 50000,
						type: "Liquidity Award",
					},
				]),
				"blend-i5j",
			),
		);
		expect(s).toEqual({ split: "exact", builds: [] });
	});
});

describe("dating a payment between two sync reads", () => {
	const at45 = (paid: number) =>
		paidOf(
			page("liqvid-hrr", { awarded: 235000, paid }, [
				{ id: "recLau45", round: "SCF #45", budget: 97500, type: "Build" },
				{ id: "rec2aZ37", round: "SCF #37", budget: 137500, type: "Build" },
			]),
			"liqvid-hrr",
		);
	const T0 = "2026-11-25T06:40:00.000Z";
	const T1 = "2026-12-02T06:40:00.000Z";
	const T1end = "2026-12-02T06:55:00.000Z";
	const first = nextScfPaid({
		pages: [at45(166750)],
		now: "2026-11-25T06:50:00.000Z",
	});
	const previous: PreviousPaidRead = {
		startedAt: T0,
		readAt: "2026-11-25T06:55:00.000Z",
		pages: new Map([["liqvid-hrr", paidReadPage(at45(166750))]]),
	};

	it("the first read dates nothing before it", () => {
		expect(first?.notSeenAt).toBeNull();
		expect(first?.builds.every((b) => b.paidShareNotSeenAt === null)).toBe(
			true,
		);
	});

	it("an unchanged read keeps its dates and plans no write", () => {
		const again = nextScfPaid({
			pages: [at45(166750)],
			stored: first,
			reads: [previous],
			now: T1end,
		});
		expect(samePaid(again, first)).toBe(true);
		expect(again?.seenBy).toBe(first?.seenBy);
	});

	it("a tranche paid between two reads is dated to that window", () => {
		// #45 moves from 0.3 to 0.6 of $97,500: +$29,250
		const next = nextScfPaid({
			pages: [at45(196000)],
			stored: first,
			reads: [{ ...previous, startedAt: T1 }],
			now: T1end,
		});
		expect(samePaid(next, first)).toBe(false);
		expect(next).toMatchObject({ seenBy: T1end, notSeenAt: T1 });
		const b45 = next?.builds.find((b) => b.round === 45);
		expect(b45).toMatchObject({
			paidShare: 0.6,
			paidShareSeenBy: T1end,
			paidShareNotSeenAt: T1,
		});
		// #37's share did not move: its dates stand
		const b37 = next?.builds.find((b) => b.round === 37);
		expect(b37?.paidShareSeenBy).toBe(first?.builds[1]?.paidShareSeenBy);
		const served = servedScfPaid(next);
		expect(served?.buildAwards.find((b) => b.round === 45)).toMatchObject({
			tranchesPaid: 3,
			tranches: 4,
			finalTranchePaid: false,
		});
		expect(served?.buildAwards.find((b) => b.round === 37)).toMatchObject({
			tranchesPaid: 3,
			tranches: 3,
			finalTranchePaid: true,
		});
	});

	it("no window when the previous read did not show another share", () => {
		// the stored row lagged (a failed write): the previous read already
		// showed 0.6, so the change is dated only by now
		const next = nextScfPaid({
			pages: [at45(196000)],
			stored: first,
			reads: [
				{
					startedAt: T1,
					readAt: T1end,
					pages: new Map([["liqvid-hrr", paidReadPage(at45(196000))]]),
				},
			],
			now: T1end,
		});
		expect(
			next?.builds.find((b) => b.round === 45)?.paidShareNotSeenAt,
		).toBeNull();
	});
});

describe("a 1% top-up, and a share that never falls", () => {
	// SCF's pages as read 2026-12-02: at least 20 paid totals rose by exactly 1% of one
	// Build award's budget between the 24 and 25 Nov reads, and nothing else.
	const chop = (paid: number) =>
		paidOf(
			page("choppaddi-vmf", { awarded: 150000, paid }, [
				{
					id: "recgP37fNORj33Hlt",
					round: "SCF #44",
					budget: 80000,
					type: "Build",
				},
				{
					id: "recXUXrowPzwvX8EZ",
					round: "SCF #38",
					budget: 70000,
					type: "Build",
				},
				{
					id: "recbSDYUiqDJxtjb0",
					status: "Not Awarded",
					round: "SCF #35",
					budget: 100000,
					type: "Build",
				},
			]),
			"choppaddi-vmf",
		);
	const lend = (paid: number) =>
		paidOf(
			page("lendwise-snq", { awarded: 66670, paid }, [
				{
					id: "recmK8tdxCKvSU3GS",
					round: "SCF #45",
					budget: 66670,
					type: "Build",
				},
				{
					id: "recnVbM6thDOxmE6p",
					status: "Not Awarded",
					round: "SCF #44",
					budget: 120000,
					type: "Build",
				},
			]),
			"lendwise-snq",
		);
	const R24 = {
		startedAt: "2026-11-24T04:07:01.017Z",
		readAt: "2026-11-24T04:20:00.000Z",
	};
	const R25 = {
		startedAt: "2026-11-25T17:35:00.000Z",
		readAt: "2026-11-25T17:50:00.000Z",
	};
	const NOW = "2026-12-09T07:00:00.000Z";
	const shares = (s: ReturnType<typeof splitPaidPage>) =>
		Object.fromEntries(s.builds.map((b) => [b.award.round, b.paidShare]));

	it("fastbuka: 94,000 to 94,700 is 1% of #38's 70,000, not #38 falling to 2/3", () => {
		expect(shares(splitPaidPage(chop(94000)))).toEqual({ 44: 0.3, 38: 1 });
		const s = splitPaidPage(chop(94700));
		expect(s.split).toBe("exact");
		expect(shares(s)).toEqual({ 44: 0.3, 38: 1 });
	});

	it("lendwise: 66,670 to 67,336.7 is paid in full plus 1%", () => {
		const s = splitPaidPage(lend(67336.7));
		expect(s.split).toBe("exact");
		expect(shares(s)).toEqual({ 45: 1 });
	});

	it("a 1% top-up is read only on an award paid in full", () => {
		// 61,000 on one #44 award of 100,000 would be 0.6 plus 1%
		const s = splitPaidPage(
			paidOf(
				page("part-m7n", { awarded: 100000, paid: 61000 }, [
					{ id: "recP44", round: "SCF #44", budget: 100000, type: "Build" },
				]),
				"part-m7n",
			),
		);
		expect(s.split).toBe("no-fit");
		expect(s.builds[0].paidShare).toBeNull();
	});

	it("the served rows come back, dated to the 24 Nov read, not to the fix", () => {
		// what the 25 Nov run recorded and stored (the misread)
		const read25 = new Map([
			[
				"choppaddi-vmf",
				{
					page: "choppaddi-vmf",
					totalAwarded: 150000,
					totalPaid: 94700,
					split: "exact" as const,
					builds: [
						{ submission: "recgP37fNORj33Hlt", paidShare: 0.6 },
						{ submission: "recXUXrowPzwvX8EZ", paidShare: 2 / 3 },
					],
				},
			],
			[
				"lendwise-snq",
				{
					page: "lendwise-snq",
					totalAwarded: 66670,
					totalPaid: 67336.7,
					split: "no-fit" as const,
					builds: [{ submission: "recmK8tdxCKvSU3GS", paidShare: null }],
				},
			],
		]);
		const read24 = new Map([
			["choppaddi-vmf", paidReadPage(chop(94000))],
			["lendwise-snq", paidReadPage(lend(66670))],
		]);
		const reads: PreviousPaidRead[] = [
			{ ...R25, pages: read25 },
			{ ...R24, pages: read24 },
		];
		const storedChop = {
			totalAwarded: 150000,
			totalPaid: 94700,
			seenBy: "2026-11-25T17:42:52.971Z",
			notSeenAt: R24.startedAt,
			split: "exact" as const,
			builds: [
				{
					submission: "recgP37fNORj33Hlt",
					sourceUrl: `${PAGE}choppaddi-vmf`,
					round: 44,
					budgetUSD: 80000,
					schedule: "four-tranche" as const,
					paidShare: 0.6,
					paidShareSeenBy: "2026-11-25T17:42:52.971Z",
					paidShareNotSeenAt: R24.startedAt,
				},
				{
					submission: "recXUXrowPzwvX8EZ",
					sourceUrl: `${PAGE}choppaddi-vmf`,
					round: 38,
					budgetUSD: 70000,
					schedule: "thirds" as const,
					paidShare: 2 / 3,
					paidShareSeenBy: "2026-11-25T17:42:52.971Z",
					paidShareNotSeenAt: R24.startedAt,
				},
			],
		};
		const chopNext = nextScfPaid({
			pages: [chop(94700)],
			stored: storedChop,
			reads,
			now: NOW,
		});
		expect(samePaid(chopNext, storedChop)).toBe(false);
		const served = servedScfPaid(chopNext);
		expect(served?.split).toBe("exact");
		// the totals did not change: their dates stand
		expect(served).toMatchObject({
			totalPaidUSD: 94700,
			seenBy: storedChop.seenBy,
			notSeenAt: R24.startedAt,
		});
		expect(served?.buildAwards).toMatchObject([
			{
				round: 44,
				paidShare: 0.3,
				tranchesPaid: 2,
				paidShareSeenBy: R24.readAt,
				paidShareNotSeenAt: null,
			},
			{
				round: 38,
				paidShare: 1,
				finalTranchePaid: true,
				paidShareSeenBy: R24.readAt,
				paidShareNotSeenAt: null,
			},
		]);

		const lendNext = servedScfPaid(
			nextScfPaid({
				pages: [lend(67336.7)],
				stored: {
					totalAwarded: 66670,
					totalPaid: 67336.7,
					seenBy: "2026-11-25T17:40:31.811Z",
					notSeenAt: R24.startedAt,
					split: "no-fit",
					builds: [
						{
							submission: "recmK8tdxCKvSU3GS",
							sourceUrl: `${PAGE}lendwise-snq`,
							round: 45,
							budgetUSD: 66670,
							schedule: "four-tranche",
							paidShare: null,
							paidShareSeenBy: null,
							paidShareNotSeenAt: null,
						},
					],
				},
				reads,
				now: NOW,
			}),
		);
		expect(lendNext?.buildAwards[0]).toMatchObject({
			paidShare: 1,
			finalTranchePaid: true,
			paidShareSeenBy: R24.readAt,
			paidShareNotSeenAt: null,
		});
	});

	// two awards whose earlier and later totals each split one way
	const two = (paid: number) =>
		paidOf(
			page("two-k6l", { awarded: 172000, paid }, [
				{ id: "recT36", round: "SCF #36", budget: 72000, type: "Build" },
				{ id: "recF44", round: "SCF #44", budget: 100000, type: "Build" },
			]),
			"two-k6l",
		);
	const at = (paid: number, r: { startedAt: string; readAt: string }) => ({
		...r,
		pages: new Map([["two-k6l", paidReadPage(two(paid))]]),
	});

	it("an award paid in full stays so while SCF's paid total does not fall", () => {
		// 24 Nov: #36 1, #44 0.1. Now 108,000 splits as #36 2/3, #44 0.6: a
		// higher total cannot unpay #36
		expect(shares(splitPaidPage(two(82000)))).toEqual({ 36: 1, 44: 0.1 });
		expect(shares(splitPaidPage(two(108000)))).toEqual({ 36: 2 / 3, 44: 0.6 });
		const next = nextScfPaid({
			pages: [two(108000)],
			reads: [at(82000, R24)],
			now: NOW,
		});
		// and the split that puts #36 lower is not used for #44 (see below)
		expect(next?.builds).toMatchObject([
			{ round: 36, paidShare: 1, paidShareSeenBy: R24.readAt },
			{ round: 44, paidShare: null },
		]);
		// and on a page that no longer splits at all, across the next run too
		const odd = nextScfPaid({
			pages: [two(108123)],
			reads: [at(108123, R25), at(82000, R24)],
			now: NOW,
		});
		expect(odd?.split).toBe("no-fit");
		expect(odd?.builds).toMatchObject([
			{ round: 36, paidShare: 1, paidShareSeenBy: R24.readAt },
			{ round: 44, paidShare: null },
		]);
	});

	it("a part-paid share a later read puts lower is unknown, not the lower reading", () => {
		// #36 at 2/3 then read at 1/3 on a higher total
		expect(shares(splitPaidPage(two(58000)))).toEqual({ 36: 2 / 3, 44: 0.1 });
		expect(shares(splitPaidPage(two(124000)))).toEqual({ 36: 1 / 3, 44: 1 });
		const next = servedScfPaid(
			nextScfPaid({
				pages: [two(124000)],
				reads: [at(58000, R24)],
				now: NOW,
			}),
		);
		expect(next?.buildAwards[0]).toMatchObject({
			round: 36,
			paidShare: null,
			finalTranchePaid: null,
		});
		// the split that puts #36 lower is not used for #44 either: #36 at
		// 2/3 or more leaves at most 76,000 for #44, so 1 is not known
		expect(next?.buildAwards[1]).toMatchObject({
			round: 44,
			paidShare: null,
			finalTranchePaid: null,
		});
	});

	it("the hold outlasts the run that holds it: a replan plans nothing", () => {
		// the execute stores today's read as split; the next run reads it
		const R2 = {
			startedAt: "2026-12-09T06:40:00.000Z",
			readAt: "2026-12-09T06:55:00.000Z",
		};
		const LATER = "2026-12-09T08:00:00.000Z";
		for (const [before, after, held] of [
			[82000, 108000, 1],
			[58000, 124000, null],
		] as const) {
			const run = nextScfPaid({
				pages: [two(after)],
				reads: [at(before, R24)],
				now: NOW,
			});
			const replan = nextScfPaid({
				pages: [two(after)],
				stored: run,
				reads: [at(after, R2), at(before, R24)],
				now: LATER,
			});
			expect(run?.builds[0].paidShare).toBe(held);
			expect(replan?.builds.map((b) => b.paidShare)).toEqual(
				run?.builds.map((b) => b.paidShare),
			);
			expect(samePaid(replan, run)).toBe(true);
		}
	});

	it("a split the rule disowns never serves, holds or dates a sibling's share", () => {
		// 108,000 splits #36 2/3 and #44 0.6; #36 was paid in full at 82,000,
		// so 36,000 is left for #44: 0.36, no step of its schedule
		const held = nextScfPaid({
			pages: [two(108000)],
			reads: [at(82000, R24)],
			now: NOW,
		});
		expect(held?.split).toBe("exact");
		expect(held?.builds.map((b) => b.paidShare)).toEqual([1, null]);
		// 124,000 (disowned, #44 read as 1) and then 148,000, which splits
		// #36 2/3 and #44 1: #44's 1 was first seen now, not at 124,000
		const R2 = {
			startedAt: "2026-12-09T06:40:00.000Z",
			readAt: "2026-12-09T06:55:00.000Z",
		};
		const later = nextScfPaid({
			pages: [two(148000)],
			reads: [at(124000, R2), at(58000, R24)],
			now: "2026-12-16T07:00:00.000Z",
		});
		expect(later?.builds[1]).toMatchObject({
			round: 44,
			paidShare: 1,
			paidShareSeenBy: "2026-12-16T07:00:00.000Z",
			paidShareNotSeenAt: null,
		});
		// nor is it held to that read's 1: 132,000 splits #36 1 and #44 0.6
		const after = nextScfPaid({
			pages: [two(132000)],
			reads: [at(124000, R2), at(58000, R24)],
			now: "2026-12-16T07:00:00.000Z",
		});
		expect(after?.builds.map((b) => b.paidShare)).toEqual([1, 0.6]);
	});

	it("an ambiguous split that puts a part-paid award below its floor serves no sibling", () => {
		const three = (paid: number) =>
			paidOf(
				page("three-q2w", { awarded: 240000, paid }, [
					{ id: "recA44", round: "SCF #44", budget: 100000, type: "Build" },
					{ id: "recB38", round: "SCF #38", budget: 60000, type: "Build" },
					{ id: "recC45", round: "SCF #45", budget: 80000, type: "Build" },
				]),
				"three-q2w",
			);
		// 64,000: #44 0, #38 2/3, #45 0.3. 110,000 fits (0.1, 1/3, 1) and
		// (0.3, 0, 1): both put #38 below 2/3, so #45's 1 rests on a split
		// the floor rules out
		expect(shares(splitPaidPage(three(64000)))).toEqual({
			44: 0,
			38: 2 / 3,
			45: 0.3,
		});
		const amb = splitPaidPage(three(110000));
		expect(amb.split).toBe("ambiguous");
		expect(shares(amb)).toEqual({ 44: null, 38: null, 45: 1 });
		const next = servedScfPaid(
			nextScfPaid({
				pages: [three(110000)],
				reads: [
					{
						...R24,
						pages: new Map([["three-q2w", paidReadPage(three(64000))]]),
					},
				],
				now: NOW,
			}),
		);
		expect(
			next?.buildAwards.map((b) => [b.paidShare, b.finalTranchePaid]),
		).toEqual([
			[null, null],
			[null, null],
			[null, null],
		]);
	});

	it("SCF's own paid total falling lowers a share, dated between the reads", () => {
		const next = nextScfPaid({
			pages: [lend(40002)],
			reads: [
				{
					...R24,
					pages: new Map([["lendwise-snq", paidReadPage(lend(66670))]]),
				},
			],
			now: NOW,
		});
		expect(next?.builds[0]).toMatchObject({
			paidShare: 0.6,
			paidShareSeenBy: NOW,
			paidShareNotSeenAt: R24.startedAt,
		});
	});
});

describe("Build awards whose final tranche SCF paid, per round", () => {
	const row = (slug: string, paid: unknown): CoverageRow => ({
		slug,
		status: "Live",
		scf: {
			awarded: true,
			awardedRounds: [45],
			sourceUrl: `${PAGE}${slug}`,
			paid,
		},
	});
	const listed = [
		{
			round: 45,
			phase: "Ended",
			pageUrl: null,
			readAt: null,
			undecided: 0,
			awards: [
				{ page: "a", submission: null },
				{ page: "b", submission: null },
			],
		},
	];
	const build = (slug: string, paidShare: number | null) => ({
		builds: [
			{
				submission: `rec${slug}`,
				sourceUrl: `${PAGE}${slug}`,
				round: 45,
				paidShare,
			},
		],
	});

	it("counts read shares and paid finals", () => {
		const [r] = roundCoverage(listed, [
			row("a", build("a", 1)),
			row("b", build("b", 0.3)),
		]);
		expect(r).toMatchObject({ buildSharesRead: 2, buildFinalTranchePaid: 1 });
	});

	it("null before any paid read is stored, never 0", () => {
		const [r] = roundCoverage(listed, [
			row("a", undefined),
			row("b", undefined),
		]);
		expect(r.buildSharesRead).toBeNull();
		expect(r.buildFinalTranchePaid).toBeNull();
	});
});
