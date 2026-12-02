/**
 * SCF's own payment record per project (pure logic, no I/O). Every SCF
 * project page carries two figures from SCF's books, totalAwarded and
 * totalPaid. A Build award is paid in tranches and the last one is the
 * mainnet launch, so a Build award paid in full is SCF's own record that the
 * team delivered its mainnet launch (or the final deliverable the award
 * allowed in its place).
 *
 * The schedule by era, read off the paid shares on single-award pages
 * (2026-11-23, 530 pages): Build rounds 30 to 40 pay in three equal tranches
 * (cumulative 1/3, 2/3, 1); Build rounds 41 and later pay the Handbook's four
 * (10% on acceptance, MVP 20%, testnet 30%, mainnet 40%: cumulative 0.1, 0.3,
 * 0.6, 1). Legacy and other awards were paid in full on every single-award
 * page read, so they say nothing about a launch; one whose status names a
 * share ("Awarded (50%)") is held to it.
 *
 * The page gives one paid total, so a share per award exists only where the
 * total splits one way: every award's share comes from its schedule and the
 * shares times the budgets sum to the paid total, less at most one top-up of
 * 1% of the budget of one Build award paid in full (TOP_UP). Where it does not split, the share
 * is null, never a guess.
 *
 * A share never falls between reads unless SCF's own paid total for the page
 * falls (nextScfPaid): an award read as paid in full stays so, any other
 * share a later read puts lower, or cannot split, is null, and that read's
 * split is not used for the page's other awards either.
 *
 * The writer is scripts/enrich-from-scf.ts (projects.scf.paid, and one
 * scf-paid-reads row per execute); the API serves it as scfPaid.
 */

export const PAID_SCHEDULES = ["thirds", "four-tranche"] as const;
export type PaidSchedule = (typeof PAID_SCHEDULES)[number];
const SHARES: Record<PaidSchedule, number[]> = {
	thirds: [0, 1 / 3, 2 / 3, 1],
	"four-tranche": [0, 0.1, 0.3, 0.6, 1],
};

/** Why a page's paid total did or did not split into per-award shares. */
export const PAID_SPLITS = [
	"exact",
	"ambiguous",
	"no-fit",
	"budgets-differ",
	"no-figures",
	"no-schedule",
] as const;
export type PaidSplit = (typeof PAID_SPLITS)[number];

/** One awarded submission on an SCF project page. */
export interface PaidAward {
	/** SCF's submission record id. */
	submission: string;
	round: number | null;
	awardType: string | null;
	budgetUSD: number | null;
	/** "Awarded", or "Awarded (50%)" for one SCF marks part paid. */
	status: string;
}

/** One SCF project page's own payment figures and awarded submissions. */
export interface PaidPage {
	sourceUrl: string;
	totalAwarded: number | null;
	totalPaid: number | null;
	awards: PaidAward[];
}

/** One Build award as projects.scf.paid stores it. */
export interface StoredBuildAward {
	submission: string;
	sourceUrl: string;
	round: number | null;
	budgetUSD: number | null;
	schedule: PaidSchedule | null;
	paidShare: number | null;
	/** End of the first sync read that showed this share. */
	paidShareSeenBy: string | null;
	/** Start of the sync read before it, which showed another share. */
	paidShareNotSeenAt: string | null;
}

/** projects.scf.paid. One writer: the SCF sync. */
export interface StoredScfPaid {
	totalAwarded: number | null;
	totalPaid: number | null;
	seenBy: string;
	notSeenAt: string | null;
	split: PaidSplit;
	builds: StoredBuildAward[];
}

/** One page in a scf-paid-reads row: the sync's read of it. */
export interface PaidReadPage {
	page: string;
	totalAwarded: number | null;
	totalPaid: number | null;
	split: PaidSplit;
	builds: Array<{ submission: string; paidShare: number | null }>;
}

/** One stored scf-paid-reads row, as the next run reads it. */
export interface PreviousPaidRead {
	startedAt: string;
	/** When the read ended (the row's readAt). */
	readAt: string;
	pages: ReadonlyMap<string, PaidReadPage>;
}

/**
 * Between the 2026-11-24 and 11-25 reads, at least 20 SCF pages' paid totals
 * rose by exactly 1% of one Build award's budget and by nothing else
 * (fastbuka 94,000 to 94,700 beside a #38 award of 70,000; lendwise 66,670 to
 * 67,336.7 on its one #45 award). Read 2026-12-02, 20 pages split only with
 * it, and on all 20 the award carrying it was paid in full, so a top-up is
 * read only on an award paid in full (tipper and minah rose by 1% too and
 * split neither way). The page does not say what the 1% is, so the split
 * reads through it and states no share for it.
 */
const TOP_UP = 0.01;

/**
 * How far a fit may sit from SCF's paid total. On SCF's pages read 2026-12-02
 * every best fit sat within $0.01 of the total or more than $300 from it,
 * except fastbuka's misread at $33.33; the 0.2% of the awarded total allowed
 * before ($300 there) is what let that misread fit.
 */
const TOLERANCE_USD = 1;

const isBuild = (a: PaidAward) => /^Build\b/i.test(a.awardType ?? "");

export function scheduleOf(round: number | null): PaidSchedule | null {
	if (round === null || round < 30) return null;
	return round <= 40 ? "thirds" : "four-tranche";
}

export const pageSlugOf = (sourceUrl: string) =>
	sourceUrl.replace(/^.*\/project\//, "");

/** The page's paid total split into a share per Build award. */
export function splitPaidPage(page: PaidPage): {
	split: PaidSplit;
	builds: Array<{
		award: PaidAward;
		schedule: PaidSchedule | null;
		paidShare: number | null;
	}>;
} {
	const builds = page.awards.filter(isBuild);
	const none = (split: PaidSplit) => ({
		split,
		builds: builds.map((award) => ({
			award,
			schedule: scheduleOf(award.round),
			paidShare: null,
		})),
	});
	const { totalAwarded, totalPaid } = page;
	if (totalAwarded === null || totalPaid === null) return none("no-figures");
	if (page.awards.some((a) => a.budgetUSD === null))
		return none("budgets-differ");
	const budgets = page.awards.map((a) => a.budgetUSD ?? 0);
	if (Math.abs(budgets.reduce((s, b) => s + b, 0) - totalAwarded) > 1)
		return none("budgets-differ");
	const options = page.awards.map((a) => {
		if (!isBuild(a)) {
			const pct = /\((\d+(?:\.\d+)?)%\)/.exec(a.status)?.[1];
			return [pct ? Number(pct) / 100 : 1];
		}
		const s = scheduleOf(a.round);
		return s ? SHARES[s] : null;
	});
	if (options.some((o) => o === null)) return none("no-schedule");
	const opts = options as number[][];
	// ponytail: brute force over every combination; a page past 100k
	// combinations (7+ Build awards) is reported ambiguous, never searched.
	if (opts.reduce((n, o) => n * o.length, 1) > 100_000)
		return none("ambiguous");
	const tol = TOLERANCE_USD;
	let combos: number[][] = [[]];
	for (const o of opts) combos = combos.flatMap((c) => o.map((x) => [...c, x]));
	const fits = combos.filter((c) => {
		const rest = totalPaid - c.reduce((s, f, i) => s + f * budgets[i], 0);
		return (
			Math.abs(rest) <= tol ||
			page.awards.some(
				(a, i) =>
					isBuild(a) &&
					c[i] === 1 &&
					Math.abs(rest - TOP_UP * budgets[i]) <= tol,
			)
		);
	});
	if (!fits.length) return none("no-fit");
	let exact = true;
	const out = builds.map((award) => {
		const i = page.awards.indexOf(award);
		const seen = new Set(fits.map((c) => c[i]));
		if (seen.size > 1) exact = false;
		return {
			award,
			schedule: scheduleOf(award.round),
			paidShare: seen.size === 1 ? [...seen][0] : null,
		};
	});
	return { split: exact ? "exact" : "ambiguous", builds: out };
}

/** The page as a scf-paid-reads row records it. */
export function paidReadPage(page: PaidPage): PaidReadPage {
	const s = splitPaidPage(page);
	return {
		page: pageSlugOf(page.sourceUrl),
		totalAwarded: page.totalAwarded,
		totalPaid: page.totalPaid,
		split: s.split,
		builds: s.builds.map((b) => ({
			submission: b.award.submission,
			paidShare: b.paidShare,
		})),
	};
}

const sum = (xs: Array<number | null>) =>
	xs.every((x) => typeof x === "number")
		? (xs as number[]).reduce((s, x) => s + x, 0)
		: null;

/**
 * A row's paid record from the pages read for it now (one, or several a row
 * folds). Dates carry over while the figures stand; a changed total is seen
 * by `now` (a time after the pages were read) and not seen at the start of
 * the previous sync read when that read showed a different value.
 *
 * A Build award's share is checked against the earlier reads (`reads`, every
 * stored scf-paid-reads row, newest first), each re-split by this code with
 * today's awards when the page's awarded total is unchanged: a recorded
 * share can be an older code's misread. The rule is replayed over those
 * reads in order, so what a read served (not the split it recorded) is what
 * later reads are held to. A share never falls unless SCF's own paid total
 * for the page fell: then the lower reading stands, dated between the two
 * reads. Otherwise a split that puts any award below the highest share
 * served since is not used for the page: an award read as paid in full stays
 * paid in full with its dates, and every other share on the page is null
 * (unknown: an old share would read as "not yet" for an award SCF may since
 * have paid, and the split's other shares rest on the share it got wrong). A
 * share is seen by the earliest read in the unbroken run of reads that
 * served it, and not seen at the start of the read before that run when it
 * served another share. Null when no page was read.
 *
 * ponytail: a re-split uses today's award statuses, so a non-Build award
 * whose "Awarded (50%)" changed between reads with the awarded total
 * unchanged re-splits that old read wrongly (no row on 2026-12-02); store
 * the statuses in scf-paid-reads if that ever happens.
 */
export function nextScfPaid(input: {
	pages: readonly PaidPage[];
	stored?: StoredScfPaid | null;
	reads?: readonly PreviousPaidRead[];
	now: string;
}): StoredScfPaid | null {
	const { pages, now } = input;
	const reads = input.reads ?? [];
	const previous = reads[0] ?? null;
	// a stored value of another shape is no record
	const stored = Array.isArray(input.stored?.builds) ? input.stored : null;
	if (!pages.length) return null;
	const splits = pages.map((p) => ({ page: p, ...splitPaidPage(p) }));
	const totalAwarded = sum(pages.map((p) => p.totalAwarded));
	const totalPaid = sum(pages.map((p) => p.totalPaid));
	const prevPages = pages.map((p) =>
		previous?.pages.get(pageSlugOf(p.sourceUrl)),
	);
	const totalsKept =
		stored &&
		stored.totalAwarded === totalAwarded &&
		stored.totalPaid === totalPaid;
	const prevTotals = prevPages.every(Boolean)
		? [
				sum(prevPages.map((p) => p?.totalAwarded ?? null)),
				sum(prevPages.map((p) => p?.totalPaid ?? null)),
			]
		: null;
	const builds = splits.flatMap((s) => {
		const subs = s.builds.map((b) => b.award.submission);
		// this page in each earlier read, oldest first: its split per award
		const hist = [...reads].reverse().flatMap((r) => {
			const p = r.pages.get(pageSlugOf(s.page.sourceUrl));
			if (!p) return [];
			const again =
				p.totalAwarded === s.page.totalAwarded
					? splitPaidPage({ ...s.page, totalPaid: p.totalPaid }).builds
					: null;
			const shares = subs.map(
				(x) =>
					(again
						? again.find((b) => b.award.submission === x)?.paidShare
						: p.builds.find((b) => b.submission === x)?.paidShare) ?? null,
			);
			return [{ read: r, paid: p.totalPaid, shares }];
		});
		// What the rule serves at each read and now, replayed in order, so a
		// held share outlasts the run that holds it (reads record the split,
		// not what was served). floor: the highest share served per award
		// since SCF's paid total last fell.
		const floor = new Map<number, number>();
		let lastPaid: number | null = null;
		const served = [
			...hist,
			{ paid: s.page.totalPaid, shares: s.builds.map((b) => b.paidShare) },
		].map(({ paid, shares }) => {
			if (typeof paid === "number") {
				if (lastPaid !== null && paid < lastPaid) floor.clear();
				lastPaid = paid;
			}
			// a split that puts any award below its floor is not evidence for
			// the page: an award paid in full stays so, every other share is null
			const disowned = shares.some((x, i) => {
				const b = floor.get(i);
				return b !== undefined && (x === null ? b === 1 : x < b);
			});
			const out = disowned
				? shares.map((_, i) => (floor.get(i) === 1 ? 1 : null))
				: shares;
			out.forEach((x, i) => {
				if (x !== null) floor.set(i, Math.max(floor.get(i) ?? 0, x));
			});
			return out;
		});
		const today = served.length - 1;
		return s.builds.map((b, j): StoredBuildAward => {
			const paidShare = served[today][j];
			const was = stored?.builds.find(
				(x) => x.submission === b.award.submission,
			);
			const base = {
				submission: b.award.submission,
				sourceUrl: s.page.sourceUrl,
				round: b.award.round,
				budgetUSD: b.award.budgetUSD,
				schedule: b.schedule,
				paidShare,
			};
			if (paidShare === null)
				return { ...base, paidShareSeenBy: null, paidShareNotSeenAt: null };
			if (was && was.paidShare === paidShare && was.paidShareSeenBy)
				return {
					...base,
					paidShareSeenBy: was.paidShareSeenBy,
					paidShareNotSeenAt: was.paidShareNotSeenAt,
				};
			let seenBy = now;
			let notSeenAt: string | null = null;
			for (let i = today - 1; i >= 0; i--) {
				if (served[i][j] === paidShare) {
					seenBy = hist[i].read.readAt;
					continue;
				}
				if (served[i][j] !== null) notSeenAt = hist[i].read.startedAt;
				break;
			}
			return {
				...base,
				paidShareSeenBy: seenBy,
				paidShareNotSeenAt: notSeenAt,
			};
		});
	});
	return {
		totalAwarded,
		totalPaid,
		seenBy: totalsKept ? stored.seenBy : now,
		notSeenAt: totalsKept
			? stored.notSeenAt
			: previous &&
					prevTotals &&
					prevTotals.every((t) => t !== null) &&
					(prevTotals[0] !== totalAwarded || prevTotals[1] !== totalPaid)
				? previous.startedAt
				: null,
		split: splits.find((s) => s.split !== "exact")?.split ?? "exact",
		builds,
	};
}

/** Whether two paid records state the same figures (dates aside): the
 * sync writes only on a change, so a re-run right after plans nothing. */
export function samePaid(
	a: StoredScfPaid | null | undefined,
	b: StoredScfPaid | null | undefined,
): boolean {
	const key = (r: StoredScfPaid | null | undefined) =>
		Array.isArray(r?.builds)
			? JSON.stringify([
					r.totalAwarded,
					r.totalPaid,
					r.split,
					r.builds.map((x) => [
						x.submission,
						x.sourceUrl,
						x.round,
						x.budgetUSD,
						x.schedule,
						x.paidShare,
					]),
				])
			: null;
	return key(a) === key(b);
}

/** Tranches a share stands for under its schedule: [paid, of]. */
function tranches(
	schedule: PaidSchedule | null,
	share: number | null,
): [number, number] | null {
	if (!schedule || share === null) return null;
	const i = SHARES[schedule].findIndex((s) => Math.abs(s - share) < 1e-9);
	return i < 0 ? null : [i, SHARES[schedule].length - 1];
}

export interface ServedScfPaid {
	totalAwardedUSD: number | null;
	totalPaidUSD: number | null;
	seenBy: string;
	notSeenAt: string | null;
	split: PaidSplit;
	buildAwards: Array<{
		round: number | null;
		sourceUrl: string;
		budgetUSD: number | null;
		schedule: PaidSchedule | null;
		paidShare: number | null;
		tranchesPaid: number | null;
		tranches: number | null;
		finalTranchePaid: boolean | null;
		paidShareSeenBy: string | null;
		paidShareNotSeenAt: string | null;
	}>;
}

/** The row's scfPaid block; null when the sync has stored no paid read. */
export function servedScfPaid(raw: unknown): ServedScfPaid | null {
	const r = raw as StoredScfPaid | null | undefined;
	if (!r || typeof r !== "object" || !Array.isArray(r.builds)) return null;
	return {
		totalAwardedUSD: r.totalAwarded ?? null,
		totalPaidUSD: r.totalPaid ?? null,
		seenBy: r.seenBy,
		notSeenAt: r.notSeenAt ?? null,
		split: r.split,
		buildAwards: r.builds.map((b) => {
			const t = tranches(b.schedule, b.paidShare);
			return {
				round: b.round ?? null,
				sourceUrl: b.sourceUrl,
				budgetUSD: b.budgetUSD ?? null,
				schedule: b.schedule ?? null,
				paidShare: b.paidShare ?? null,
				tranchesPaid: t ? t[0] : null,
				tranches: t ? t[1] : null,
				finalTranchePaid: b.paidShare === null ? null : b.paidShare === 1,
				paidShareSeenBy: b.paidShareSeenBy ?? null,
				paidShareNotSeenAt: b.paidShareNotSeenAt ?? null,
			};
		}),
	};
}
