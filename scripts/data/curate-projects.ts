/** READ-ONLY by default. Targeted, owner-reviewed edits to project records —
 * the projects counterpart to curate-partners.ts. Only touches the exact slugs
 * listed below; never bulk-edits.
 *
 *   pnpm exec tsx scripts/data/curate-projects.ts            # dry run
 *   pnpm exec tsx scripts/data/curate-projects.ts --execute  # writes
 *
 * DESCRIPTION_FIXES — overwrite shortDescription for a specific slug. Used to
 * close directory-omission findings where a record's prose is stale/incomplete
 * (e.g. sls-017: LOBSTR's record omitted its XRP Ledger support, so a consumer
 * synthesizing from directory data alone concluded "Stellar-only" by omission).
 * Every value is grounded in the provider's own current site copy — no
 * fabrication.
 */
import "../load-env";
import { getPayload } from "payload";
import {
	parseGithubIdentity,
	parseGithubRepoRef,
} from "../../src/lib/github-identity";
import { fillScfFromDupe } from "../../src/lib/scf-merge";
import { availabilityPatch } from "../../src/lib/wallet-coverage";
import configPromise from "../../src/payload.config";
import { exitAfterFlush } from "../lib/exit-after-flush";
import {
	ALIAS_ADD,
	AVAILABILITY_CHECKED,
	AVAILABILITY_SET,
	type AvailabilityRow,
	CANONICAL_SET,
	CATEGORY_SET,
	DESCRIPTION_FIXES,
	DOCS_LINKS,
	GITHUB_LINK_FIX,
	GITHUB_LINK_REMOVE,
	GITHUB_REPOS_ADD,
	GITHUB_REPOS_SET,
	LIFECYCLE_NOTE_SET,
	LOGO_SET,
	lifecycleNoteHold,
	NAME_FIXES,
	PRODUCT_KIND,
	PROMINENCE_SET,
	REBRANDS,
	SEEDS,
	STATUS_FIX,
	STATUS_SOURCE_BACKFILL,
	STATUS_SOURCE_RETRACT,
	SUPPORTED_NETWORKS,
	statusFixHold,
	statusFixNote,
	statusFixWasLive,
	TWITTER_LINK_FIX,
	TYPE_ADD,
	TYPES_ADD,
	TYPES_SET,
	VENUE_ROLE,
	WALLET_AVAILABILITY,
	WEBSITE_FIXES,
	WEBSITE_REMOVE,
	WEBSITE_REMOVE_DEAD,
} from "./curation-maps";

/** Stored repo entries, normalised and deduped. An entry that names no GitHub
 *  repository (another forge's host as the owner) is dropped rather than
 *  repaired — see parseGithubRepoRef. */
function normalizedRepos(
	raw: Array<{ owner: string; name: string }> | undefined,
): Array<{ owner: string; name: string }> {
	const out: Array<{ owner: string; name: string }> = [];
	for (const r of raw ?? []) {
		const ref = parseGithubRepoRef(r?.owner, r?.name);
		if (!ref) continue;
		if (
			out.some(
				(o) =>
					o.owner.toLowerCase() === ref.owner.toLowerCase() &&
					o.name.toLowerCase() === ref.name.toLowerCase(),
			)
		)
			continue;
		out.push(ref);
	}
	return out;
}

const EXECUTE = process.argv.includes("--execute");

// raven#8 / sls-018 (data half): multi-product projects are indexable under
// EVERY capability they demonstrably have, not a single dominant category.
// ADDITIVE — merges into `types`, never removes. Grounded in the provider's
// own products (Etherfuse FX = a live Mexico on/off-ramp API).
/**
 * SCF Public Goods Award recipients — CSV-CONFIRMED rounds only (pg-atlas-
 * frontend Airtable exports, Status=Awarded). Merged proposal PRs are NOT
 * award proof (rejected proposals get merged too); Q2'26 outcomes live on
 * Tansu and are excluded until readable. Recon 2026-07-20: 17 proposal
 * projects, 12 CSV-confirmed awardees, 10 with CERTAIN directory slugs
 * (the Soneso Flutter base SDK has no directory record; Hardware Wallet
 * Support is a multi-repo workstream with no dedicated record).
 */
/**
 * SCF award-linkage repairs (raven sls-058 / our #744) — legacy-era awards the
 * automated pipeline structurally cannot see.
 *
 * Both projects are marked scfAwarded:false while their OFFICIAL submission
 * records say Awarded. Root cause isn't a scrape bug: neither project appears
 * on communityfund.stellar.org/projects AT ALL (verified 2026-07-28 — zero
 * hits for either name in the listing HTML), and that listing is the entire
 * comparison population for both the ingest and the scf-crosscheck detector.
 * A legacy award attached to a project absent from the listing is invisible
 * to every listing-derived check — the UNDERSTATED class exists and simply
 * never gets to run on these rows.
 *
 * So these are asserted here, each backed by its official submission record
 * (fetched and read 2026-07-28, award name + amount + round confirmed on the
 * page). scf-crosscheck carries the same entries as CURATED_LEGACY_AWARDS and
 * re-verifies BOTH sides on every run — the official page still says Awarded,
 * and our API actually serves it — so a silent revert or a source change
 * pages us instead of waiting for Raven's next eval round.
 *
 * DISCIPLINE for adding entries: only from a communityfund.stellar.org
 * submission record you have OPENED and READ (award name, amount, round).
 * Never from a project's own site, a tweet, or memory — this is money data,
 * the single most-cited SCF fact.
 */
const SCF_LEGACY_AWARDS: Record<
	string,
	{ round: number; usd: number; award: string; evidence: string }
> = {
	sstream: {
		round: 16,
		usd: 36_000,
		award: "Legacy v4.0 Award",
		evidence: "https://communityfund.stellar.org/submissions/recnfJhEt3t2QogUI",
	},
	wagelink: {
		round: 24,
		usd: 50_000,
		award: "Legacy v5.0 Activation Award",
		evidence:
			"https://communityfund.stellar.org/project/wagelink-sdp-integration-i2b",
	},
};

/** SCF submission linkage from the 2026-08-31 absence review
 * (docs/SCF-SEED-REVIEW-2026-08-31.md). Promote-only, rounds WITHOUT
 * amounts: every entry's evidence is its SCF project page, opened and read
 * during the review — the page proves the submission and its rounds, but
 * per-round dollar figures are the crosscheck lanes' job and are never
 * invented here. Merges awarded:true + rounds; never removes, never touches
 * totals. Rows listed with "?" rounds in the review are deliberately absent. */
const SCF_SUBMISSION_LINKS: Record<
	string,
	{ rounds: number[]; evidence: string }
> = {
	// the 19 approved creates (seeded this run — SEEDS runs first)
	loop: {
		rounds: [40],
		evidence:
			"https://communityfund.stellar.org/project/loop-cashback-everywhere-with-stellar-zom",
	},
	"crediolabs-ai": {
		rounds: [44],
		evidence: "https://communityfund.stellar.org/project/crediolabsai-ut9",
	},
	// policywright / account-demolisher (2026-09-06): the cited page shows ONE
	// awarded submission (#44); the earlier rounds were badge-inherited, no
	// page carries them (Wayback CDX: no other page). Enrich exact-syncs the
	// page and this map put the rounds back — the row flipped every execute.
	policywright: {
		rounds: [44],
		evidence: "https://communityfund.stellar.org/project/policywright-j8x",
	},
	"vrf-soroban": {
		rounds: [44],
		evidence: "https://communityfund.stellar.org/project/vrf-soroban-8yl",
	},
	komet: {
		rounds: [28, 30],
		evidence:
			"https://communityfund.stellar.org/project/komet-formal-verification-o0s",
	},
	"roberto-sanz-criptomonedas": {
		rounds: [22, 24],
		evidence: "https://communityfund.stellar.org/project/social-podcast-ini",
	},
	janus: {
		rounds: [45],
		evidence: "https://communityfund.stellar.org/project/janus-m2t",
	},
	// kutana/sendana rounds corrected 2026-09-01 (crosscheck roundsOverstated,
	// verified by hand against the pages' per-submission verdicts): the review
	// read the top badge list, which includes NOT-awarded submission rounds —
	// the documented buildAwardRounds trap, entered through the manual lane.
	// kutana: #38/#39/#43/#44 submissions read "Not Awarded"/"Panel Review
	// Failed"; the #45 submission ($97k budget = the page's totalAwarded,
	// totalPaid $9.7k) is the award. Same shape for sendana ($100k/#45).
	kutana: {
		rounds: [45],
		evidence: "https://communityfund.stellar.org/project/kutana-9ti",
	},
	// sorted/crebit corrected 2026-09-01 (post-enrich sweep of the same
	// badge-inheritance class): crebit #44 is affirmatively "Not Awarded";
	// sorted #44 is neutral Pre-Screen but the page's own arithmetic proves
	// it contributed nothing (totalAwarded $150k equals the #45 budget
	// alone). Both awards are #45; enrich already wrote the rows — these
	// entries just stop the union-merge from resurrecting the dead rounds.
	sorted: {
		rounds: [45],
		evidence: "https://communityfund.stellar.org/project/sorted-jqh",
	},
	sendana: {
		rounds: [45],
		evidence: "https://communityfund.stellar.org/project/sendana-axa",
	},
	"account-demolisher": {
		rounds: [44],
		evidence:
			"https://communityfund.stellar.org/project/account-demolisher-bfe",
	},
	etesia: {
		rounds: [44],
		evidence: "https://communityfund.stellar.org/project/etesia-rgj",
	},
	"nouns-builder-protocol": {
		rounds: [44],
		evidence:
			"https://communityfund.stellar.org/project/nouns-builder-protocol-ae7",
	},
	yolat: {
		rounds: [44],
		evidence: "https://communityfund.stellar.org/project/yolat-bl5",
	},
	crebit: {
		rounds: [45],
		evidence: "https://communityfund.stellar.org/project/crebit-rate-locks-ril",
	},
	pagcrypto: {
		rounds: [42],
		evidence:
			"https://communityfund.stellar.org/project/regulated-brl-settlement-for-fx-and-institutional-payments-on-stellar-2vu",
	},
	// upesa/verseprop rounds corrected 2026-09-01 (same badge-inheritance
	// class as kutana/sendana, caught at slug-override verification): the
	// pages affirmatively verdict upesa #41 and verseprop #31/#32 "Not
	// Awarded"; the awards are #42 and #33 ("Awarded" cards, $86k / $112,020).
	upesa: {
		rounds: [42],
		evidence: "https://communityfund.stellar.org/project/liquid-by-upesa-dvq",
	},
	fxdao: {
		rounds: [13],
		evidence: "https://communityfund.stellar.org/project/fxdao-xov",
	},
	// the duplicates whose rounds the review read off their SCF pages
	verseprop: {
		rounds: [33],
		evidence:
			"https://communityfund.stellar.org/project/a-real-estate-tokenization-platform-ss1",
	},
	ctx: {
		rounds: [19, 41],
		evidence:
			"https://communityfund.stellar.org/project/prices-api-rfp-ctx-1vo",
	},
	inferera: {
		rounds: [41],
		evidence:
			"https://communityfund.stellar.org/project/soroban-disassembler-working-title-ply",
	},
	simbolik: {
		rounds: [41],
		evidence:
			"https://communityfund.stellar.org/project/advanced-debugging-for-soroban-contracts-5sr",
	},
	fairblock: {
		rounds: [40],
		evidence:
			"https://communityfund.stellar.org/project/confidential-transfers-and-balances-hdt",
	},
	tucambio: {
		rounds: [37, 43],
		evidence:
			"https://communityfund.stellar.org/project/seasonal-workers-payroll-lru",
	},
	womenbiz: {
		rounds: [29],
		evidence:
			"https://communityfund.stellar.org/project/stellar-women-bootcamp-r5v",
	},
	// #35 dropped 2026-09-06: the cited page marks it "Not Awarded" (badge-
	// inherited); #38 $70k + #44 $80k are its awarded cards. The page is now
	// slug-joined to the row (enrich SCF_SLUG_OVERRIDES), so this is satisfied.
	fastbuka: {
		rounds: [38, 44],
		evidence: "https://communityfund.stellar.org/project/choppaddi-vmf",
	},
	untangled: {
		rounds: [41],
		evidence: "https://communityfund.stellar.org/project/octopos-g6i",
	},
	// coala-pay is MULTI-PAGE (2026-09-01 verification): r22 ($50k) verified
	// on anticipatory-aid-on-soroban-f7j, r35 ($60k) verified on
	// coala-pay-billy-wallet-9mi, r31 unverdicted on both pages (kept —
	// never accuse on silence). Deliberately NOT slug-joined; the union
	// merge below is what records the verified rounds.
	// r31 is on neither page (unverdicted) — dropped 2026-09-06; the enrich
	// fold now carries both pages' awards, so this entry is satisfied.
	"coala-pay": {
		rounds: [22, 35],
		evidence:
			"https://communityfund.stellar.org/project/anticipatory-aid-on-soroban-f7j",
	},
	// escala corrected 2026-09-01 (badge-inheritance class, caught at
	// linkage verification): the page marks #42/#43 "Not Awarded"; the award
	// is #44 ($70k Build).
	escala: {
		rounds: [44],
		evidence:
			"https://communityfund.stellar.org/project/embedded-collective-investment-via-soroban-syi",
	},
	lobster: {
		rounds: [42],
		evidence:
			"https://communityfund.stellar.org/project/institutional-liquidity-infrastructure-for-stellar-k5c",
	},
	"dfs-labs": {
		rounds: [24],
		evidence: "https://communityfund.stellar.org/project/stellar-surge-1gh",
	},
	ichi: {
		rounds: [26],
		evidence: "https://communityfund.stellar.org/project/solo-labs-iy1",
	},
	"the-aha-company": {
		rounds: [41],
		evidence:
			"https://communityfund.stellar.org/project/smart-account-onboarding-8yr",
	},
	"soroban-decompiler": {
		rounds: [41],
		evidence:
			"https://communityfund.stellar.org/project/rfp-soroban-wasm-specialized-reverse-engineering-tool-mxh",
	},
};

const PG_AWARDS: Record<string, { rounds: string[]; evidence: string }> = {
	"stellar-php-sdk": {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	"ios-stellar-sdk": {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	"java-stellar-sdk": {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	"python-stellar-sdk": {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	"net-stellar-sdk": {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	opengrants: {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	// CoinFabrik's audit tooling — distinct from our stellar-scout
	scout: {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	"stellar-light": {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	stellarchain: {
		rounds: ["2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	// Seeded this run (see SEEDS) — Soneso's base Flutter SDK, CSV-confirmed
	// Q4'25+Q1'26 awardee; the PG loop runs after Seeds so it lands same-run.
	"flutter-stellar-sdk": {
		rounds: ["2025Q4", "2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
	"scaffold-stellar": {
		rounds: ["2026Q1"],
		evidence:
			"https://github.com/SCF-Public-Goods-Maintenance/pg-atlas-frontend/tree/main/data",
	},
};

/** EXACT-SYNC types for curated slugs — the corrective sibling of TYPES_ADD.
 * Use when a record carries a WRONG type (self-audit #414: 12 records typed
 * Bridge with empty supportedNetworks — most were mis-typed oracles/wallets/
 * security tools, so "Bridge" broke the bridge-corridor ground-truth check
 * and polluted Bridge browses). Each row = the record's full verified types. */
/** SCF fact corrections vs the OFFICIAL communityfund project pages (sls-027/
 * sls-030, dual-lane verified by our consumer 2026-07-10). Overwrites the scf
 * group for listed slugs — the official page is the source of truth. */
const SCF_PAGE = "https://communityfund.stellar.org/project/";
/** A row that stored another project's SCF page: no award is its own. */
const SCF_UNLINK = {
	awarded: false,
	totalAwarded: null,
	awardedRounds: [],
	unlink: true,
};
const SCF_FIX: Record<
	string,
	{
		awarded: boolean;
		/** null = the project's SCF-page total is undisclosed — preserve, never derive from round sums. */
		totalAwarded: number | null;
		awardedRounds: number[];
		/** sls-061: per-round official amounts for projects the SCF API cannot
		 * match (no API entry → the enricher can never populate roundAwards).
		 * Only with hand-verified per-round sources; amountUSD null = award
		 * confirmed, amount not verifiable — never guessed. */
		roundAwards?: Array<{
			round: number;
			amountUSD: number | null;
			awardType: string | null;
		}>;
		/** true = the stored join is a fossil of the pre-2026-08-12 substring
		 * matcher (another project's page written onto this row): drop the page
		 * linkage (slug / sourceUrl / lastAwardedRound) too, not just the facts,
		 * SCF's payment record for that page (paid), and every stored round
		 * award (roundAwards is written empty unless the entry states its own). */
		unlink?: boolean;
		/** sls-116: the SCF page slug the values were read from, written as
		 * scf.slug and scf.sourceUrl, so a human-verified award cites a source
		 * page too. Four of these rows served scfSourceUrl null. */
		page?: string;
	}
> = {
	// sls-027: official page shows 7 submissions, 4 AWARDED (#16 $150K, #20
	// $100K, #25 $94.5K + Q1-2024 Liquidity $50K); #18/#24 explicitly NOT
	// awarded. Total was right, membership wasn't.
	phoenix: { awarded: true, totalAwarded: 394500, awardedRounds: [16, 20, 25] },
	// 2026-09-06: fossil of the pre-2026-08-12 substring matcher — OpenGrants
	// ("opengrants" ⊃ "pen") was written onto PEN, Anclap's asset row. No SCF
	// page is titled PEN (listing + Wayback CDX checked); anclap-r4u is the
	// COMPANY page (r7/r17/r26) and no Anclap row exists — left unjoined, a
	// company award does not belong on an asset row. opengrants-fdb joins our
	// `opengrants` row via SCF_PAGES_BEYOND_CAP (enrich-from-scf.ts).
	pen: { awarded: false, totalAwarded: null, awardedRounds: [], unlink: true },
	// 2026-09-06: the same wrong-row class, caught by link intersection. SCF's
	// only Hermes page (hermes-isy, "Stellar's Own Perpetual Exchange") links
	// github.com/zenith-protocols = our ZENEX row; the name matcher wrote its
	// $150,000 SCF #32 award onto this row, OrbitCDP's separate Hermes
	// (github.com/orbit-cdp/hermes). Unlinked here; the page is bound to zenex
	// in SCF_SLUG_OVERRIDES (enrich-from-scf.ts).
	hermes: {
		awarded: false,
		totalAwarded: null,
		awardedRounds: [],
		unlink: true,
	},
	// 2026-12-04: eleven more rows that stored another project's SCF page,
	// found by comparing each row's site, GitHub owner and X account with
	// the page's own (the hermes class above). Each page was read on that
	// date and names a different company from the row; where that company
	// has a row, it already carries the page and the award.
	// AgTrail (agtrail.agrolinking.com), on `agtrail`:
	// https://communityfund.stellar.org/project/agtrail-stellar-food-traceability-rpw
	rails: SCF_UNLINK, // rails.xyz
	trace: SCF_UNLINK, // tracefinance.com
	// BP Ventures (bpventures.us, github.com/bp-ventures), on `bp-ventures`:
	// https://communityfund.stellar.org/project/bpv-stellarmesh-anchor-afq
	mesh: SCF_UNLINK, // meshpay.com
	// Choppaddi (choppaddi.com, github.com/fastbuka), on `fastbuka`:
	// https://communityfund.stellar.org/project/choppaddi-vmf
	dd: SCF_UNLINK, // dapp.webacy.com; Webacy's own award is on `webacy-inc`
	// Merkle Science (merklescience.com), on `merkle-science`:
	// https://communityfund.stellar.org/project/merkle-science-plattform-for-soroban-lhx
	merkl: SCF_UNLINK, // merkl.xyz
	// PagCrypto (pagcrypto.finance, which redirects to pag.finance), on
	// `pagcrypto`:
	// https://communityfund.stellar.org/project/regulated-brl-settlement-for-fx-and-institutional-payments-on-stellar-2vu
	brl: SCF_UNLINK, // ntokens.com
	// Stellar Surge (dfslab.net, which redirects to dfs.vc), on `dfs-labs`:
	// https://communityfund.stellar.org/project/stellar-surge-1gh
	ars: SCF_UNLINK, // anclap.com; Anclap's own awards are on `anclap`
	// Unstoppable Money (unstoppable.money), on `unstoppable-wallet`:
	// https://communityfund.stellar.org/project/unstoppable-money-eii
	lemon: SCF_UNLINK, // lemon.me
	// VANK (thisisvank.com), on `vank`:
	// https://communityfund.stellar.org/project/vank-anchor-usdc-cop-onoff-ramp-for-the-stellar-ecosystem-xeq
	usdc: SCF_UNLINK, // circle.com
	// The Wirex and Vottun SDK (wirexapp.com), on `wirex-pay`:
	// https://communityfund.stellar.org/project/wirex-vottun-stellar-sdk-a-scalable-development-framework-icl
	velo: SCF_UNLINK, // velo.org
	// An empty SCF entry: no links, no submissions, no award.
	// https://communityfund.stellar.org/project/stellar-flutter-sdk-mw3
	arf: SCF_UNLINK, // arf.one
	// bridge and blink are not here. Each served another company's award
	// (lomi.'s SCF #45, Blink Wallet's SCF #44). Both recipients are seeded
	// now (SEEDS) and their pages bound to them (SCF_SLUG_OVERRIDES), so the
	// SCF sync moves each award and clears the old row itself.
	// sls-026: live said $391K + rounds [17,23,27,30]; official = $291K PAID,
	// round 30 marked Ineligible. Paid awards only.
	aquarius: {
		awarded: true,
		totalAwarded: 291000,
		awardedRounds: [17, 23, 27],
	},
	// sls-030: official pages show $150K (r13) + $141K (r18); record said false.
	// sls-061: comet has NO entry in the SCF projects API (only the unrelated
	// "Komet"), so the enricher can never populate roundAwards — curated here
	// from the same sls-030 hand-verified official pages. awardType wasn't
	// captured in that verification → null, never guessed.
	// sls-063 (2026-08-11): 7 rows whose official pages are either absent from
	// the SCF listing (sstream/wagelink/unalivio/tucambio) or don't parse the
	// award under any candidate slug (stride/palremit/autoaction — stride-4uu
	// etc. exist but carry no parseable award verdict). Round + budget from the
	// finding's official-submission recheck, spot-verified; totals preserved
	// verbatim (null = undisclosed, never derived). awardType null — never
	// guessed. Digibank r44 deliberately NOT inferred, per the finding.
	sstream: {
		awarded: true,
		totalAwarded: 36000,
		awardedRounds: [16],
		roundAwards: [{ round: 16, amountUSD: 36000, awardType: null }],
		page: "sstream-bu1", // read 2026-11-12: #16 $36,000, total $36,000
	},
	wagelink: {
		awarded: true,
		totalAwarded: 50000,
		awardedRounds: [24],
		roundAwards: [{ round: 24, amountUSD: 50000, awardType: null }],
		page: "wagelink-sdp-integration-i2b", // read 2026-11-12: #24 $50,000
	},
	// sls-116: unalivio-nil, outside the listing, read 2026-11-12 (site
	// unalivio.com, the row's): three awards, #16 $82,390, #29 $49,300 and
	// #32 $18,475, total $150,165. The block carried #32 alone.
	unalivio: {
		awarded: true,
		totalAwarded: 150165,
		awardedRounds: [16, 29, 32],
		roundAwards: [
			{ round: 16, amountUSD: 82390, awardType: "Legacy v4.0 Award" },
			{ round: 29, amountUSD: 49300, awardType: "Legacy v5.0 Community Award" },
			{ round: 32, amountUSD: 18475, awardType: "Build" },
		],
		page: "unalivio-nil",
	},
	// tucambio re-verified 2026-09-06 on seasonal-workers-payroll-lru (the
	// project's only live page; tucambio-wallets-lru renders no payload):
	// #37 $75,000 + #43 $100,000, page total $175,000. The old [37] entry
	// fought SCF_SUBMISSION_LINKS' [37, 43] on every execute.
	tucambio: {
		awarded: true,
		totalAwarded: 175000,
		awardedRounds: [37, 43],
		roundAwards: [
			{ round: 37, amountUSD: 75000, awardType: "Build" },
			{ round: 43, amountUSD: 100000, awardType: "Build" },
		],
	},
	stride: {
		awarded: true,
		totalAwarded: 120000,
		awardedRounds: [33],
		roundAwards: [{ round: 33, amountUSD: 120000, awardType: "Build" }], // type read off the page 2026-09-06 (it parses now)
	},
	palremit: {
		awarded: true,
		totalAwarded: 60000,
		awardedRounds: [32],
		roundAwards: [{ round: 32, amountUSD: 60000, awardType: "Build" }], // type read off the page 2026-09-06
	},
	autoaction: {
		awarded: true,
		totalAwarded: 50000,
		awardedRounds: [29],
		roundAwards: [
			{
				round: 29,
				amountUSD: 50000,
				awardType: "Legacy v5.0 Activation Award",
			},
		], // type read off the page 2026-09-06
	},
	comet: {
		awarded: true,
		totalAwarded: 291000,
		awardedRounds: [13, 18],
		roundAwards: [
			{ round: 13, amountUSD: 150000, awardType: null },
			{ round: 18, amountUSD: 141000, awardType: null },
		],
		page: "comet-pas", // read 2026-11-12 (github.com/CometDEX): #13 $150,000, #18 $141,000
	},
	// sls-043: the canonical band row claimed SCF #41 / $100K while the alias
	// row (band-protocol, merged 2026-07-10 S3b wave) carried the OFFICIAL
	// facts. communityfund.stellar.org/project/band-protocol-2ob (read
	// 2026-07-11): ONE awarded submission — "Band Protocol Oracle Solution,
	// SCF #16, $60.0K, Legacy v4.0 Award, Awarded"; Total awarded $60.0K.
	// No round-41 award exists on the official record, so the canonical row's
	// #41/$100K had no source and contradicted its own shadow.
	band: { awarded: true, totalAwarded: 60000, awardedRounds: [16] },
	// ── ambiguous-13 wave (2026-07-11, scf-membership-postwave
	// roundsOverstated) ── each record claimed rounds whose submissions the
	// official page marks with NEGATIVE verdicts the fix-wave parser doesn't
	// read ("Prescreen Failed" / "Rejected - timeout" / "Panel Review Failed"
	// / "Ineligible") — hand-verified per record against the page's RENDERED
	// submission cards AND the official SCF round recaps
	// (medium.com/stellar-community, full awardee lists). Every total below
	// equals the already-stored value AND reconciles exactly with the
	// per-round recap amounts — these rows change ROUNDS only.
	// page grantfox-4zq: #40 Awarded, #38 Not Awarded, #37 Prescreen Failed;
	// SCF #40 recap lists "Grant Fox — $60,000" = page total $60.0K; absent
	// from the #37 recap's full 19-project list.
	grantfox: { awarded: true, totalAwarded: 60000, awardedRounds: [40] },
	// page cartwey-aku: #38 Awarded, #35 Prescreen Failed, #34 Not Awarded;
	// #38 recap lists Cartwey $60,000 = page total $60.0K; absent from the
	// #35 recap's full 21-project list.
	cartwey: { awarded: true, totalAwarded: 60000, awardedRounds: [38] },
	// page freedom-pay-wallet-umi: #38 Awarded, #30/#31 Prescreen Failed,
	// #22 Not Awarded (Kickstart #9 card is non-numeric "Information
	// Collection"); #38 recap lists Freedom Pay Wallet $150,000 = page total;
	// absent from the #30 and #31 recaps' full 22-project lists.
	"freedom-pay-wallet": {
		awarded: true,
		totalAwarded: 150000,
		awardedRounds: [38],
	},
	// page alternun-16y: #27 Awarded (card: Legacy v5.0 Activation Award,
	// budget 32000 = page total $32.0K), #30 Prescreen Failed, #37 Not
	// Awarded, #40 "Rejected - timeout" (same verdict on its own
	// communityfund awards-record page); absent from the #30/#37/#40 recap
	// full lists.
	alternun: { awarded: true, totalAwarded: 32000, awardedRounds: [27] },
	// page nobak-ncp: #23 Awarded, #31 Not Awarded, and NO #8 card at all;
	// the official "Announcing the winners of SCF#8" post (11 winners) does
	// NOT include Nobak; #23 recap: "Nobak: Custodial Wallet Signer —
	// $34,500" = page total $34.5K.
	nobak: { awarded: true, totalAwarded: 34500, awardedRounds: [23] },
	// page sorobanhooks-slr: Awarded ONLY #33 ($25.0K) + #37 ($30.0K) = page
	// total $55.0K; #31(x2)/#32/#41/#42 Not Awarded or Prescreen Failed, #39
	// Prescreen Failed; recap amounts match (#33 $25,000 + #37 $30,000) and
	// it is absent from the #31/#32/#39/#41/#42 recap full lists.
	sorobanhooks: { awarded: true, totalAwarded: 55000, awardedRounds: [33, 37] },
	// identity: our surgepay (surgepay.tech) = page surgepay-e9w (site
	// www.surgepay.tech); the other listing match (surge-pay-jze) is a
	// different zero-award record (only a Kickstart #10 "Information
	// Collection" card). Page: #41 Awarded, #38/#40 Not Awarded, #36
	// Prescreen Failed; #41 recap lists SurgePay $115,000 = page total;
	// absent from the #36/#38/#40 recap full lists.
	surgepay: { awarded: true, totalAwarded: 115000, awardedRounds: [41] },
	// page joonapay-ego: #41 Awarded, #32/#35 Not Awarded, #30/#31 Prescreen
	// Failed; #41 recap lists JoonaPay $90,000. Re-read 2026-12-18: #46
	// Awarded $60,000 (Build), listed in SDF's SCF #46 recap; page total now
	// $150.0K. Until this entry carried #46, it held the award off the row.
	"joona-pay": {
		awarded: true,
		totalAwarded: 150000,
		awardedRounds: [41, 46],
		roundAwards: [
			{ round: 41, amountUSD: 90000, awardType: "Build" },
			{ round: 46, amountUSD: 60000, awardType: "Build" },
		],
		page: "joonapay-ego",
	},
	// page airgap-3ht: #35 Awarded, #34 Not Awarded, #44 Prescreen Failed
	// (no #44 recap published yet — the page verdict is the negative);
	// #35 recap lists AirGap $60,000 = page total $60.0K.
	airgap: { awarded: true, totalAwarded: 60000, awardedRounds: [35] },
	// page peerpesa-tjf: #33 Awarded only; #32 Not Awarded, #37/#39/#42/#44
	// Prescreen Failed, #43 Panel Review Failed; #33 recap lists PeerPesa
	// $45,000 = page total $45.0K; absent from the #37/#39/#42/#43 recap
	// full lists (no #44 recap published yet — page verdict).
	peerpesa: { awarded: true, totalAwarded: 45000, awardedRounds: [33] },
	// page sytemap-c7p: #29 Awarded only; #30/#31/#33/#39 Not Awarded,
	// #36/#37 Prescreen Failed; #29 recap lists "HouseAfrica's Sytemap"
	// $35,000 = page total $35.0K; absent from the #30/#31/#33/#36/#37/#39
	// recap full lists.
	sytemap: { awarded: true, totalAwarded: 35000, awardedRounds: [29] },
	// page venerez-bvc: #36 Awarded, #34/#35 Not Awarded, #30 Prescreen
	// Failed (Kickstart #9 card is non-numeric); #36 recap lists Venerez
	// $99,675 = page total $99.7K; absent from the #30/#35 recap full lists.
	venerez: { awarded: true, totalAwarded: 99675, awardedRounds: [36] },
	// page abroad-lxb: #32 + #35 Awarded, #31 Not Awarded, #40 Ineligible
	// (the aquarius paid-awards-only precedent); #32 recap $56,120 + #35
	// recap $93,700 = page total $149,820 EXACTLY; absent from the #40
	// recap's full 24-project list.
	abroad: { awarded: true, totalAwarded: 149820, awardedRounds: [32, 35] },
	// sls-116 decisions (owner-approved 2026-11-23): each row stored a fossil
	// page from the pre-2026-08-12 substring matcher ("apay" inside
	// "coala-pay", "trak" inside "devtrak") with awarded false, which the SCF
	// sync holds as a correction; its own page and award are written here.
	// The page's awarded submission is the one the row's source record cites.
	apay: {
		awarded: true,
		totalAwarded: null, // the page discloses no amount (total 0)
		awardedRounds: [4],
		roundAwards: [
			{ round: 4, amountUSD: null, awardType: "Legacy v1.0 Award" },
		],
		page: "apayio-lpa",
	},
	trak: {
		awarded: true,
		totalAwarded: 16737.09,
		awardedRounds: [6],
		roundAwards: [
			{ round: 6, amountUSD: 16737.09, awardType: "Legacy v2.0 Award" },
		],
		page: "ayadee-trak-j7v",
	},
};

// sls-050: rename continuity — served as the `identity` block and matched as
// exact-name in search. Exact-sync per slug (source-verified renames only).
const IDENTITY_FIX: Record<
	string,
	{ aliases: string[]; renamedAt?: string; renameSourceUrl?: string }
> = {
	// Raven #39: row renamed Wirex Pay → Wirex (NAME_FIXES); the product
	// name stays searchable. Source: Wirex & Stellar dual-stablecoin Visa
	// settlement announcement (PR Newswire, 2025-11-18).
	"wirex-pay": {
		aliases: ["Wirex Pay"],
		renamedAt: "2025-11-18",
		renameSourceUrl:
			"https://lumenloop.com/news/wirex-stellar-go-live-dual-stablecoin-visa-settlement-usdc",
	},
	// Vesseo is SDF-subsidiary Sunship's consumer USDC wallet, formerly
	// Vibrant (the record's own description + vesseoapp.com; Tyler's P4 H3
	// primary-source extraction cites current material as "the Vesseo app").
	vesseo: {
		aliases: ["Vibrant"],
		// "Adiós Vibrant, hola Vesseo" — Vesseo's own announcement, dated
		// Apr 22 2025; corroborated by Wayback (vesseoapp.com's first 200
		// snapshot same day) and the vibrantapp.com 301. Q4 cold-agent run
		// flagged renamedAt null as asserted-but-absent provenance.
		renamedAt: "2025-04-22",
		renameSourceUrl:
			"https://vesseoapp.com/blog-ar/adi%C3%B3s-vibrant-hola-vesseo",
	},
	// REBRANDS freighter: SDF's own announcement; the rename PRs in
	// stellar/freighter-mobile and stellar/stellar-docs merged 2026-10-29.
	freighter: {
		aliases: ["Freighter"],
		renamedAt: "2026-10-29",
		renameSourceUrl:
			"https://stellar.org/blog/foundation-news/freighter-is-now-varial",
	},
};

/** Review finding 27 one-shot corrections — OVERWRITES coverage.countries for
 * rows the 2026-07-07 sync mis-wrote with the partner's incorporation country.
 * Grounding per row: [] = the corridor is regional/global (the partner record's
 * `regions` carries it; a wrong single country is worse than honest absence).
 * bitso's corridors are proven by its own CNBV/GFSC compliance currencies
 * (MXN/BRL/ARS/COP). Rows retire (no-op) once applied — equality-checked. */
/** #742 products model (sls-023/029 root): per-product deployment records.
 * EVERY row cites its evidence; a product without a verifiable evidenceUrl
 * does not ship (WisdomTree/Figure rows await verified mappings; deferred is
 * honest, fabricated is not). Oracle-feed records are not written here: the
 * oracle registry (src/data/oracle-registry.ts) is their one writer, and the
 * search route serves no stored oracle-feed row for a provider it lists.
 * Exact-sync on the value tuple; asOf = the date the evidence was last
 * verified. */
const PRODUCTS_FIX: Record<
	string,
	Array<{
		name: string;
		kind: string;
		network: string;
		status: string;
		contractId?: string | null;
		evidenceUrl: string;
		asOf: string;
		note?: string;
	}>
> = {
	dtcc: [
		{
			name: "DTCC tokenized-collateral platform (Stellar availability)",
			kind: "rwa-asset",
			network: "mainnet",
			status: "announced",
			evidenceUrl: "https://stellar.org/case-studies/dtcc",
			asOf: "2026-08-13",
			note: "operator states Stellar availability expected H1 2027; provider row status Development covers the org, this row covers the product claim",
		},
	],
	// sls-029 (2026-11-11): oracle-feed records moved to
	// src/data/oracle-registry.ts, their one writer, with every published
	// contract per network and a lane that reads each feed's freshness. [] so
	// exact-sync clears the stored copies; the search route already serves
	// the registry's records in their place.
	lightecho: [],
	chainlink: [],
};

const COVERAGE_COUNTRY_FIX: Record<string, string[]> = {
	"boss-pay": [], // HQ=US; corridors = Africa/LatAm remittance (regions field)
	"ripe-money": [], // HQ=Singapore; "off-ramp for Asia"
	"coca-wallet": [], // HQ=UAE; global wallet
	"blox-global": [], // HQ=US; "stablecoins globally"
	bitso: ["Mexico", "Brazil", "Argentina", "Colombia"],
};

/** sls-032 (#516): curated route-level bridge evidence — the first rows of
 * the `routes` field on Projects. EXACT-SYNC for listed slugs (the canonical
 * place to update a listed project's routes is HERE). Every row is grounded
 * in the provider's OWN docs/APIs, re-using the #414-wave primary-source
 * evidence recorded on SUPPORTED_NETWORKS (curation-maps.ts); chain names re-use the same
 * vocabulary ("evm" umbrella). Rules:
 *   - assetRepresentation states what the DESTINATION asset is (canonical =
 *     issuer-native, e.g. Circle-issued USDC via CCTP burn-mint).
 *   - Quote-time facts (fees, availability, current quotes) are NOT encoded.
 *   - rubic deliberately gets NO route rows: its verified #414 evidence is
 *     chain-level integration (its own chains API), not per-pair/per-asset
 *     route evidence — an aggregator's asset outcome is quote-time, which is
 *     exactly the sls-032 caveat. Its chain matrix stays on supportedNetworks.
 */
interface CuratedRoute {
	fromChain: string;
	toChain: string;
	direction: "one-way" | "bidirectional";
	assets: string[];
	assetRepresentation:
		| "canonical"
		| "wrapped"
		| "bridged"
		| "interchain"
		| null;
	mechanism: string;
	sourceUrl: string;
	asOf: string;
}
/** Fan a common route template out over destination chains (all rows here are
 * Stellar-anchored: fromChain stellar, direction covers the reverse leg). */
const stellarRoutes = (
	toChains: string[],
	base: Omit<CuratedRoute, "fromChain" | "toChain">,
): CuratedRoute[] =>
	toChains.map((toChain) => ({ fromChain: "stellar", toChain, ...base }));

const ROUTES_SET: Record<string, CuratedRoute[]> = {
	// usdcswap.com sitemap enumerates STE↔ETH/ARB/OPT/BASE/POL/AVA/SOL routes;
	// Circle CCTP + horizon shipped in the app bundle (verified 2026-07-11,
	// #414 wave). All seven destinations are CCTP domains → burn-mint canonical
	// Circle USDC, both directions.
	"usdc-swap": stellarRoutes(
		[
			"ethereum",
			"arbitrum",
			"optimism",
			"base",
			"polygon",
			"avalanche",
			"solana",
		],
		{
			direction: "bidirectional",
			assets: ["USDC"],
			assetRepresentation: "canonical",
			mechanism: "cctp-burn-mint",
			sourceUrl: "https://usdcswap.com",
			asOf: "2026-07-11",
		},
	),
	// Allbridge Core's Stellar routes (native-liquidity-pool USDC to EVM,
	// Solana, Tron and Sui, verified 2026-07-09) ended with its pools:
	// docs-core.allbridge.io says Core's liquidity pools were discontinued in
	// July 2026 and Stellar is unavailable on the relaunched, CCTP-based Core
	// pending audit (read 2026-10-23, lane DQ1). Empty = exact-sync clears the
	// stored rows, served as routes null (not curated), not as route-free.
	// The operator names no Stellar route for Allbridge Next. estrela carried a
	// copy of the Core matrix, but its SCF page (SCF #22 and #35, read
	// 2026-10-23) describes Allbridge's Soroban stablecoin AMM
	// (allbridge-io/dex-soroban-contracts), not the Core bridge: the copied
	// routes never described it.
	allbridge: [],
	estrela: [],
	// developers.circle.com/cctp/concepts/supported-chains-and-domains: Stellar
	// is CCTP V2 domain 27 (verified 2026-07-09, #414 wave). CCTP is the RAIL
	// (see its description): burn-and-mint of Circle-issued canonical USDC —
	// the positive half of the sls-032 canonical-vs-USDC.axl regression.
	"circle-cctp-cross-chain-transfer-protocol": stellarRoutes(
		["evm", "solana", "sui", "aptos", "noble", "starknet"],
		{
			direction: "bidirectional",
			assets: ["USDC"],
			assetRepresentation: "canonical",
			mechanism: "cctp-burn-mint",
			sourceUrl:
				"https://developers.circle.com/cctp/concepts/supported-chains-and-domains",
			asOf: "2026-07-09",
		},
	),
};

/** Duplicate-record merges (lessons class 10; Engine B S3's 12 groups,
 * identity-verified 2026-07-10 — every pair shares the same website, so these
 * are the same entity twice, not name collisions (class 21 check done).
 * Recurring shape: an SCF-derived record (funding, empty desc) + a
 * lumenloop-enriched record (desc/GitHub, no funding) split one project's
 * facts across two rows.
 *
 * Per merge: the CANONICAL record absorbs the dupe's complementary facts
 * (fill-if-empty only — desc/github verbatim from the dupe's own record);
 * the DUPE gets canonicalSlug → canonical + status Draft (hidden, the same
 * end state the dedup lane writes — a duplicate is hidden, NEVER dead, and
 * Inactive is a death verdict) + a lifecycle note. Nothing is deleted, and a
 * shadow that already carries a human death verdict keeps it. `copyScf` is for the rename case (ultra-swap → usdc-swap) where
 * the award sits on the stale-named record: the shadow's WHOLE SCF record
 * moves into the canonical's empty award fields (fill-if-empty, citation
 * atomic — see src/lib/scf-merge.ts). It copied three of nine fields until
 * 2026-09-14, which left lulpay serving $58,000 with no round records and no
 * source after the lul→lulpay merge. */
const DUPE_MERGES: Array<{
	dupe: string;
	canonical: string;
	fill?: { shortDescription?: string; github?: string };
	copyScf?: boolean;
}> = [
	// ── find-active round 2, 2026-12-16 (owner: fold) ─────────────────────
	// One product seeded twice, found when the same page, account or app
	// answered for both rows. The row we keep is the curated one; the award
	// moves where it sat on the other.
	// globachain.com redirects to zynta.com (read 2026-12-16): one company,
	// renamed; the SCF record sits on the old name.
	{ dupe: "globachain", canonical: "zynta", copyScf: true },
	// Owner call 2026-12-16: one framework, two Lumen Loop seeds. Both rows
	// link github.com/stellar-scaffold/cli and x.com/theahaco; the releases
	// and the SCF join sit on scaffold-stellar.
	{ dupe: "stellar-scaffold", canonical: "scaffold-stellar" },
	// Both "Wirex", one wirexapp.com; wirex-pay carries the curated name,
	// site, types and status.
	{ dupe: "wirex", canonical: "wirex-pay" },
	// webacy, webacy-inc and dd: one company (docs.webacy.com; dd's site is
	// dapp.webacy.com and its description is webacy-inc's word for word).
	{ dupe: "webacy", canonical: "webacy-inc" },
	{ dupe: "dd", canonical: "webacy-inc" },
	// One swap aggregator (docs.houdini.com); houdiniswap holds the award.
	{ dupe: "houdini", canonical: "houdiniswap" },
	// One gift-card cashback app; loop holds the award.
	{ dupe: "loop-finance", canonical: "loop" },
	// Same App Store app (id 1601795189, "Shaheen money") and the same
	// account in shaheen.money's stellar.toml; empowch holds the award.
	{ dupe: "shaheen-money", canonical: "empowch" },
	// Same BLNT-Protocol GitHub org and the same pool contracts.
	{ dupe: "blnt-protocol", canonical: "blnt" },
	// ── Same-entity sweep 2026-09-08 ────────────────────────────────────────
	// Found by grouping active rows on website-host + github-OWNER and keeping
	// groups whose shortDescription is byte-identical: 21 groups shared both
	// links, 4 had identical descriptions, 2 survived verification.
	//
	// ambergroup.io serves "Amber Group: Building the Future of Digital Assets"
	// and the string ZET appears ZERO times on it. The rows are otherwise
	// indistinguishable — same website, same github org, same types ['RWA'],
	// same category, byte-identical description, neither carrying an SCF award.
	// Nothing separates them: one entity, seeded twice.
	{ dupe: "zet", canonical: "amber" },
	// ── 2026-09-15, found while closing the last SCF "absence" ───────────────
	// One company, seeded twice. Both rows carry the SAME website
	// (pag.finance) and the same types; pagcrypto is the stale name — the site
	// titles itself "PagFinance" and the operator's own anchor publishes
	// ORG_NAME = "PagFinance" at brlp.money/.well-known/stellar.toml for the
	// BRLP issuer GDD3ZAU3…NPRF, whose Horizon home_domain points back at
	// brlp.money.
	//
	// The split is doing visible damage: pagcrypto holds the SCF #42 / $96,000
	// award and the github link, while pagfinance answers scf.awarded:false,
	// so an agent that finds the brand-named row is told the project has no
	// SCF funding. Exactly the rename case copyScf exists for — the award sits
	// on the stale-named record.
	//
	// The SCF entry also reads ABSENT to scf-absence-diff because the fund
	// lists pagcrypto.finance while both rows carry pag.finance, and the
	// submission title is descriptive. Merging does not fix that match; the
	// reviewed-absent verdict alongside this records why.
	{
		dupe: "pagcrypto",
		canonical: "pagfinance",
		fill: { github: "https://github.com/PagCrypto" },
		copyScf: true,
	},
	// lulpay.com serves "LulPay - Send Money to Uganda Instantly", so the
	// canonical is the row whose name the product actually uses. The award
	// rides across: `lul` holds SCF slug lul-serving-the-unbanked-ckz, rounds 29
	// and 38, $58,000 — ONE submission across two rounds, not two products —
	// and lulpay carries none, so copyScf moves it instead of stranding it.
	{ dupe: "lul", canonical: "lulpay", copyScf: true },
	//
	// NOT FOLDED, and the reason is the point: inference + inferera share
	// inferara.com and github.com/inferara with byte-identical descriptions,
	// which is exactly what put them on this list. They are not one product.
	// Their SCF records are two different submissions from one research group:
	//   inference  → inference-xfj                           round 39  $149,730
	//   inferera   → soroban-disassembler-working-title-ply   round 41  $100,000
	// Folding them would have destroyed a $100,000 award record. The identical
	// description is a seed artifact — both rows inherited the GROUP's blurb —
	// so on this list "same description" is a reason to LOOK, never a verdict.
	// Same shape as lightsail/xlm.sh and ultra-stellar/lobstr: one org, several
	// products, correctly separate rows.
	// 2026-11-12 (identity lane): still two products. inferera is renamed
	// soroban-ret (NAME_FIXES), the decompiler its award paid for, and the
	// two rows stop sharing a site and an org link.
	//
	// ── Identity lane 2026-11-12 (owner request). Each pair was read from its
	// own site, repo, README and SCF page. Folded only where both rows are one
	// product; the canonical is the row with the newer or stronger status
	// evidence, or the current name, and copyScf moves an award that sits on
	// the shadow only.
	// safustaking.com serves one product ("SAFU Staking": stake USDC in one
	// pool on Stellar), the site both rows link; SCF's safu-protocol-dmh
	// (#44, $30,000) names that site. safu holds the stronger evidence
	// (product-integration, 2026-09-04); safu-protocol sat at Development on
	// a page answering.
	{ dupe: "safu-protocol", canonical: "safu", copyScf: true },
	// Byte-identical description, same site and same repo
	// (CryptixAG/Tokenlaunchpad): the cryptix row IS the token launchpad,
	// named for its company. cryptix.ag is a venture builder that lists
	// Stellar among 20 supported chains and carries no Stellar product of its
	// own. The canonical keeps its human Inactive verdict (tokenlaunchpad.eu
	// redirects to cryptix.ag); the shadow's Live label was unverified.
	{ dupe: "cryptix", canonical: "stellar-token-launchpad" },
	// Same repo, Beans-BV/dotnet-stellar-sdk, the .NET SDK SCF funds as a
	// public good (net-sdk-cfe). The canonical is the row Stellar's SDK page
	// names; the award record moves with the fold.
	{ dupe: "net-sdk", canonical: "net-stellar-sdk", copyScf: true },
	// Same repo, Soneso/stellar-ios-mac-sdk; ios-stellar-sdk already cites
	// its SCF public-goods page (ios-stellar-sdk-tdq).
	{ dupe: "ios-mac-stellar-sdk", canonical: "ios-stellar-sdk" },
	// Same site (lusty.finance) and repo (utkurock/Lusty); owner go
	// 2026-11-12 on the TODO decision. lusty carries the 2026-11-07 verdict
	// (Pre-Release: testnet only, vault absent from mainnet) and the
	// product's own name; SCF #44 ($82,500) moves over from lusty-finance.
	{ dupe: "lusty-finance", canonical: "lusty", copyScf: true },
	// Autowhale renamed itself Renesis: autowhale.io and autowhale.net
	// redirect to renesis.fi, whose organization record names Autowhale GmbH
	// as the legal name, and both rows describe one portfolio management and
	// execution system. The rename case: current name canonical, the SCF #34
	// award ($150,000) moves from the old name.
	{ dupe: "autowhale", canonical: "renesis", copyScf: true },
	// Same repo, NibrasD/Stellar-VRF (ECVRF plus drand for Soroban), which is
	// SCF #44's VRF-Soroban (GITHUB_LINK_FIX vrf-soroban says why). The
	// shadow had no description and its Live label rested on commits; the
	// canonical moves to Live on its mainnet contract (STATUS_FIX), so the
	// fold hides no running product.
	{ dupe: "stellar-vrf", canonical: "vrf-soroban" },
	// Same repo (bytemaster333/Soroban-ELK) and same app: SCF's
	// stellar-command-insights-sci-czo (#29, $35,000) names both the repo
	// and soroban-elk's netlify site as Stellar Command Insights'.
	{ dupe: "soroban-elk", canonical: "stellar-command-insights" },
	// sls-116 (2026-11-12): one project, two rows. Both list team.finance,
	// which serves "Team Finance" and is run by TrustSwap Inc. ("TrustSwap
	// Inc. All Rights Reserved"), and SCF's only page for it,
	// trustswap-team-finance-coa, is titled "TrustSwap: Team Finance" (SCF
	// #36, $120,000). Their status evidence is the same (site-liveness on
	// team.finance, 2026-08-27). trustswap is canonical: it is the older row
	// (2026-03-10), Verified (Community), the only one that cites the SCF
	// page (official-record), and its description says what the product is
	// on Stellar in our words; team-finance (LumenloopSeed, 2026-06-29)
	// carries the page's own marketing copy and an uncited copy of the award.
	// The product's name still resolves: a lookup of a shadow's name folds to
	// its canonical row.
	{ dupe: "team-finance", canonical: "trustswap" },
	// NOT FOLDED, 2026-11-12: one maker, two products, each its own SCF
	// record. A shared link was the wrong one and is fixed in the link maps;
	// both rows stay.
	//   estrela / allbridge: Estrela is Allbridge's Soroban stablecoin AMM
	//     (SCF #22 and #35), Allbridge Core its bridge (SCF #20 and #23);
	//     allbridge.io presents Estrela as "an AMM built on Soroban".
	//   octarine / mystic: Octarine (SCF #44) is the RFQ venue "powered by
	//     Mystic"; Mystic (SCF #29) is its RWA lending market.
	//   chaincerts / chaincred, catalyst / chef, rampmedaddy / wellspring,
	//   pakananet / stellar-razor-and-blazor-suite: different products,
	//     different SCF records; one row of each pair cited the other's repo.
	// ── Weakest-queue triage 2026-08-28: the dashboard's 40%-score rows were
	// mostly no-basis DUPLICATES of already-triaged rows. Folding removes them
	// from every serving surface and from the queue.
	// same thebluemarble.io; canonical already Inactive human-verified (the
	// lapsed domain now serves a Vietnamese gambling site - noted 2026-08-28)
	{ dupe: "blue-marble", canonical: "the-blue-marble" },
	// the OLD domain-move row (sorobansecurity.com) of the project that now
	// lives at stellarsecurityportal.com (see WEBSITE_FIXES)
	{ dupe: "soroban-security-portal", canonical: "stellar-security-portal" },
	// same ortege.ai, with CONFLICTING statuses across the pair (Live vs
	// Inactive) - the canonical keeps Live pending a deeper look (site
	// currently TLS-broken, 2026-08-28)
	{ dupe: "ortege-ai", canonical: "ortege" },
	// lumosdao.io 308s to lumoscore.com - same project, rebranded. Both rows
	// Draft; owner assessment 2026-08-28: "not a good project at all" - keep
	// Draft, do NOT promote in future passes.
	{ dupe: "lumos-dao", canonical: "lumosdao" },
	// Raven #39 sweep: coca-wallet is an empty Inactive shadow of coca
	// (same coca.xyz site, no description, no basis).
	{ dupe: "coca-wallet", canonical: "coca" },
	{ dupe: "stellarexpert", canonical: "stellar-expert" },
	{
		dupe: "sorobanpulse",
		canonical: "soroban-pulse",
		fill: {
			shortDescription:
				"SorobanPulse showcases Soroban's true potential through data and metrics from real world problem-solving dApps.",
			github: "https://github.com/crosschainlabs-stellar/sorobanpulse-webapp",
		},
	},
	{
		dupe: "sorobanhub",
		canonical: "soroban-hub",
		fill: {
			shortDescription:
				"Manage, monitor and interact with your deployed contracts from a single and free to use desktop app.",
		},
	},
	{ dupe: "passport", canonical: "stellar-passport" },
	{
		dupe: "givecredit",
		canonical: "give-credit",
		fill: {
			shortDescription:
				"Offset carbon emissions with tax-deductible XLM donations - automated by Soroban.",
			github: "https://github.com/collaborativeeconomics/give-credit",
		},
	},
	{
		dupe: "stellarcarbon",
		canonical: "stellar-carbon",
		fill: {
			shortDescription:
				"Stellarcarbon offers transparent, nature-based carbon offsetting by registering offsets on both the Stellar blockchain and the Verra Registry, enabling users to voluntarily offset their carbon footprint through on-chain and off-chain records.",
			github: "https://github.com/stellarcarbon",
		},
	},
	{ dupe: "ultra-swap", canonical: "usdc-swap", copyScf: true },
	{ dupe: "honeycoin", canonical: "honey-coin" },
	{ dupe: "coinsph", canonical: "coins-ph" },
	{ dupe: "cashabroad", canonical: "cash-abroad" },
	{ dupe: "arka-fund", canonical: "arkafund" },
	// Liveness triage 2026-07-10: 13th pair — same project, different
	// spellings ("ChainsAtlas"/"ChainAtlas"), missed by the S3 name
	// normalization. Canonical = chainsatlas (SCF-funded, gh org).
	{ dupe: "chainatlas", canonical: "chainsatlas" },
	// ── S3b domain-keyed dupes wave (boxy "run it" 2026-07-10): 26 pairs
	// found by the new same-website-apex sweep, identity verified per pair
	// (shared apex = shared entity; canonical = SCF-funded record, else the
	// richer one; org product-families went to the sweep ALLOWLIST instead,
	// never merged). Decision matrix in scratchpad s3b-triage.json. ──
	{ dupe: "band-protocol", canonical: "band" }, // sls-043: the "$100k/#41" on the canonical was unsourced — official record (project/band-protocol-2ob) shows ONE award, SCF #16 $60K; SCF_FIX aligns the canonical to it, shadow already agreed
	{ dupe: "gateway", canonical: "gatewayfm" },
	{ dupe: "reclaim-protocol", canonical: "reclaim" },
	{ dupe: "volta", canonical: "volta-circuit" },
	{ dupe: "diameter", canonical: "diameter-pay" },
	{ dupe: "baf-nework", canonical: "baf" }, // typo'd slug ("nework")
	{ dupe: "blockeden", canonical: "blockedenxyz" },
	{ dupe: "ortege-ai", canonical: "ortege" },
	{ dupe: "aha-labs", canonical: "the-aha-company" }, // same org, two namings; canonical = the richer record (5 repos)
	// The sorobansecurity.com → stellarsecurityportal.com rebrand (sls-003
	// URL migration): current brand = canonical, absorbs the SCF award —
	// the ultra-swap→usdc-swap pattern.
	{
		dupe: "soroban-security-portal",
		canonical: "stellar-security-portal",
		copyScf: true,
	},
	{
		dupe: "expand",
		canonical: "expand-network",
		fill: {
			shortDescription:
				"Expand.network offers a unified API that connects developers to over 100 decentralized finance (DeFi) endpoints across more than 40 blockchains and protocols, including both EVM and non-EVM platforms.",
			github: "https://github.com/expand-network",
		},
	},
	{ dupe: "digibank-sdp", canonical: "digibank" }, // the SDP row is a submission-title variant of the same company (award amount None — no numeric loss)
	{ dupe: "trace-finance", canonical: "trace" },
	{ dupe: "ripe-money", canonical: "ripe" },
	{ dupe: "pakana", canonical: "pakananet" }, // pakananet carries the $45.2k SCF award
	{ dupe: "meria", canonical: "meria-defi" },
	{ dupe: "coca-wallet", canonical: "coca" },
	// Owner, 2026-09-06: "orbitcdp was built by zenith but orbit died; hermes
	// was a product of zenith but renamed to zenex". So this row is not a
	// second perpetual exchange — it is the same product under its Orbit-era
	// home (github.com/orbit-cdp/hermes), and the live one is zenex
	// (zenex.trade, github.com/zenith-protocols). SCF's only Hermes page is
	// already bound to zenex in SCF_SLUG_OVERRIDES; this folds the row so the
	// old name stops standing as a separate project.
	{ dupe: "hermes", canonical: "zenex" },
	{ dupe: "alfred-pay", canonical: "alfred" },
	{ dupe: "blue-marble", canonical: "the-blue-marble" },
	{ dupe: "mica-rent", canonical: "mica" },
	{ dupe: "elroy-app", canonical: "elroy" },
	{ dupe: "blox-global", canonical: "blox" },
	{ dupe: "huma-finance", canonical: "huma" },
	{ dupe: "bim", canonical: "bim-exchange" },
	{ dupe: "normal-finance", canonical: "normal" }, // shadow has 5 linked repos vs canonical's 1 — repos.projectSlug repoint is a known follow-up
	{ dupe: "liqvid", canonical: "liqvidxyz" },
	{
		dupe: "balanced",
		canonical: "balanced-network",
		fill: {
			shortDescription:
				"Balanced is a cross-chain DEX and stablecoin that enables native cross-chain DeFi primitives for any ecosystem.",
			github: "https://github.com/balancednetwork",
		},
	},
	// zkliquid rebranded to LiquidsFi — zkliquid's OWN description says so
	// ("ZKLiquid has rebranded to LiquidsFi (liquids.fi)") and both records
	// carry the same website + github. Held-queue item from the 2026-07-15
	// tag pass, closed 2026-07-16; also clears half the self-audit
	// bridge-corridors red (the shadow stops serving as an empty-networks
	// Bridge row). No SCF on either record — plain lineage merge.
	{ dupe: "zkliquid", canonical: "liquidsfi" },
];

const ASOF = new Date().toISOString().slice(0, 10);
const csv = (s?: string | null): string[] =>
	s
		? String(s)
				.split(",")
				.map((x) => x.trim())
				.filter(Boolean)
		: [];

async function main() {
	if (
		Object.keys(DESCRIPTION_FIXES).length === 0 &&
		Object.keys(SUPPORTED_NETWORKS).length === 0
	) {
		console.error("Nothing to do — no fixes configured.");
		process.exit(1);
	}
	const payload = await getPayload({ config: await configPromise });
	console.log(
		`Mode: ${EXECUTE ? "EXECUTE (writes)" : "DRY RUN (read-only)"}\n`,
	);

	const writes: Array<{
		id: string;
		slug: string;
		data: Record<string, unknown>;
	}> = [];

	// builtBy is NOT curated here: it isn't a Projects field — a lane that
	// wrote it (2026-08-14) was a silent-drop no-op (payload drops unknown
	// keys, reports success). Served builtBy derives from the ENTITIES
	// collection; fix the entity record/links instead. S0 guards the serve.

	console.log("── Description fixes (overwrite shortDescription) ──");
	for (const [slug, desc] of Object.entries(DESCRIPTION_FIXES)) {
		const res = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = res.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project with slug "${slug}" — skipped`);
			continue;
		}
		if (d.shortDescription === desc) {
			console.log(`  ${slug}: already up to date, skip`);
			continue;
		}
		console.log(`  ${slug}:`);
		console.log(`    old: ${d.shortDescription ?? "(none)"}`);
		console.log(`    new: ${desc}`);
		writes.push({ id: d.id, slug, data: { shortDescription: desc } });
	}

	// ── sls-091 sweep (REPORT-ONLY): description vs deployment network ──
	// Zenex served "Currently on testnet, with mainnet pending" beside an
	// evidenced deployment.network of mainnet. Flags any row whose description
	// contradicts its mainnet or testnet deployment (every basis is evidence:
	// contract joins, on-chain activity, operator artifacts), reading the
	// description this run leaves behind (a DESCRIPTION_FIXES entry counts as
	// already applied). Prints for review; a confirmed row gets a
	// DESCRIPTION_FIXES entry. A failed read is said and skipped: a report must
	// never stop the lane's writes.
	console.log("\n── Network contradiction sweep (report-only, no writes) ──");
	try {
		// Says the product runs on testnet, or is not on mainnet yet.
		const TESTNET_TEXT =
			/\b(?:currently|only|still|live|running|deployed|launched|available) (?:on|in|to) (?:the )?(?:stellar )?testnet\b|\bon (?:the )?stellar testnet\b|\btestnet[- ](?:only|beta)\b|\bmainnet (?:is |launch(?:ing)? )?(?:pending|coming|soon|planned|upcoming|in q[1-4])\b|\b(?:coming|launching) (?:soon )?to (?:stellar )?mainnet\b|\bnot (?:yet )?(?:live |deployed |launched )?on (?:stellar )?mainnet\b|\bupcoming mainnet\b/i;
		// Says it is live on mainnet; "not live", "will be live" and "isn't
		// live" are the opposite claim.
		const MAINNET_TEXT =
			/(?<!\b(?:not|never|be|yet)\s|n't\s)\b(?:live|launched|deployed|running) on (?:the )?(?:stellar )?mainnet\b/i;
		const rows = await payload.find({
			collection: "projects",
			where: { "deployment.network": { in: ["mainnet", "testnet"] } },
			pagination: false,
			depth: 0,
			select: { slug: true, shortDescription: true, deployment: true },
			overrideAccess: true,
		});
		let flagged = 0;
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		for (const p of rows.docs as any[]) {
			const net = p.deployment?.network;
			const text: string =
				DESCRIPTION_FIXES[p.slug] ?? p.shortDescription ?? "";
			const hit =
				net === "mainnet"
					? text.match(TESTNET_TEXT)
					: net === "testnet"
						? text.match(MAINNET_TEXT)
						: null;
			if (!hit) continue;
			flagged++;
			console.log(
				`  ${p.slug}: deployment says ${net}, description says "${hit[0]}"`,
			);
		}
		console.log(
			`  ${flagged} contradiction(s) among ${rows.docs.length} rows with a mainnet or testnet deployment`,
		);
	} catch (e) {
		console.error(
			`  ✗ sweep could not run (${(e as Error).message}); nothing checked, writes unaffected`,
		);
	}

	// ── sls-012: structured anchor coverage, synced from the partner record ──
	// The partner directory already carries structured seps / currencies /
	// country; project rows (searchProjects category=Anchor) only had prose.
	// Copy them onto the matching project (fill-if-empty), dated with asOf.
	console.log("\n── Coverage from partner records (fill-if-empty) ──");
	const partnersRes = await payload.find({
		collection: "partner-accounts",
		where: { status: { equals: "published" } },
		limit: 300,
		depth: 0,
		overrideAccess: true,
	});
	// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
	for (const pt of partnersRes.docs as any[]) {
		const seps: string[] = pt.seps ?? [];
		const currencies = csv(pt.compliance?.currencies);
		// Review 2026-07-08 finding 27: pt.country is the partner's primary
		// JURISDICTION (incorporation/HQ), NOT its fiat corridor — copying it
		// wrote "United States" as boss-pay's corridor (its corridors are
		// Africa/LatAm) and "Singapore" for ripe-money (Asia off-ramp). Corridor
		// countries now come ONLY from the explicit grounded map below; the sync
		// carries currencies (compliance-grounded) + SEPs (toml-grounded), which
		// ARE corridor facts.
		const countries: string[] = [];
		if (!seps.length && !currencies.length && !countries.length) continue;
		// Partner slug is often `anchor-<name>`; the project slug is `<name>`.
		const candidates = [pt.slug, String(pt.slug).replace(/^anchor-/, "")];
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		let proj: any = null;
		for (const slug of candidates) {
			const r = await payload.find({
				collection: "projects",
				where: { slug: { equals: slug } },
				limit: 1,
				depth: 0,
				overrideAccess: true,
			});
			if (r.docs[0]) {
				proj = r.docs[0];
				break;
			}
		}
		if (!proj) continue;
		const ex = proj.coverage ?? {};
		if (ex.countries?.length || ex.currencies?.length || ex.seps?.length) {
			console.log(`  ${proj.slug}: coverage already set, skip`);
			continue;
		}
		console.log(
			`  ${proj.slug} ← ${pt.slug}: seps=${seps.join("/") || "-"} ccy=${currencies.join("/") || "-"} countries=${countries.join("/") || "-"}`,
		);
		writes.push({
			id: proj.id,
			slug: proj.slug,
			data: { coverage: { countries, currencies, seps, asOf: ASOF } },
		});
	}

	// ── statusSourceUrl retract: null EXACTLY the mangled/contradicted value ──
	console.log("\n── Status source retract (audit C2) ──");
	for (const [slug, badUrl] of Object.entries(STATUS_SOURCE_RETRACT)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) continue;
		if (d.statusSourceUrl !== badUrl) {
			console.log(`  ${slug}: current source is not the retracted value, skip`);
			continue;
		}
		console.log(`  ${slug}: statusSourceUrl NULLED (was ${badUrl})`);
		if (EXECUTE) {
			await payload.update({
				collection: "projects",
				id: d.id,
				data: { statusSourceUrl: null },
				context: { internal: true },
				overrideAccess: true,
			});
		}
	}

	// ── statusSourceUrl backfill: fill-only-if-empty, verdict untouched ──
	console.log("\n── Status source backfill (fill-only-if-empty) ──");
	for (const [slug, srcUrl] of Object.entries(STATUS_SOURCE_BACKFILL)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if (d.statusSourceUrl) {
			console.log(`  ${slug}: already sourced, skip`);
			continue;
		}
		// Audit C5: the map is FOR human-verified Inactive rows — a row that has
		// since flipped to Live must never get a dead-site URL stamped as its
		// status receipt.
		if (d.status !== "Inactive") {
			console.log(`  ${slug}: status is ${d.status}, not Inactive — skip`);
			continue;
		}
		console.log(`  ${slug}: statusSourceUrl ← ${srcUrl}`);
		if (EXECUTE) {
			await payload.update({
				collection: "projects",
				id: d.id,
				data: { statusSourceUrl: srcUrl },
				context: { internal: true },
				overrideAccess: true,
			});
		}
	}

	// ── raven#8 / sls-018: additive types for multi-product projects ──
	console.log("\n── Types add (merge, never remove) ──");
	for (const [slug, addTypes] of Object.entries(TYPES_ADD)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const existing: string[] = Array.isArray(d.types) ? d.types : [];
		const missing = addTypes.filter((t) => !existing.includes(t));
		if (!missing.length) {
			console.log(
				`  ${slug}: types already include ${addTypes.join("/")}, skip`,
			);
			continue;
		}
		const next = [...existing, ...missing];
		console.log(
			`  ${slug}: types [${existing.join(", ")}] → [${next.join(", ")}]`,
		);
		writes.push({ id: d.id, slug, data: { types: next } });
	}

	// ── sls-025: additive github.repos rows (merge, never remove) ──
	console.log("\n── GitHub repos add (merge, never remove) ──");
	for (const [slug, addRepos] of Object.entries(GITHUB_REPOS_ADD)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const existing: Array<{ owner?: string; name?: string }> =
			d.github?.repos ?? [];
		const key = (o?: string, n?: string) =>
			`${(o ?? "").toLowerCase()}/${(n ?? "").toLowerCase()}`;
		const have = new Set(existing.map((e) => key(e.owner, e.name)));
		const missing = addRepos.filter((a) => !have.has(key(a.owner, a.name)));
		if (!missing.length) {
			console.log(`  ${slug}: github.repos already include all rows, skip`);
			continue;
		}
		console.log(
			`  ${slug}: github.repos +${missing.map((m) => `${m.owner}/${m.name}`).join(", ")}`,
		);
		writes.push({
			id: d.id,
			slug,
			data: {
				github: {
					...(d.github ?? {}),
					repos: [
						...existing.map((e) => ({ owner: e.owner, name: e.name })),
						...missing,
					],
				},
			},
		});
	}

	// ── GITHUB_REPOS_SET: the whole github group, exact (2026-11-12) ──
	// enrich-repos claims every repo in github.repos, and orgLogin makes the
	// row a sibling of that org, so a link fix alone left a lost repo claimed.
	console.log("\n── GitHub repos set (exact github group) ──");
	const groupText = (g?: {
		orgLogin?: string | null;
		repos?: Array<{ owner?: string; name?: string }> | null;
	}) =>
		`orgLogin ${g?.orgLogin || "(none)"}, repos ${
			(g?.repos ?? []).map((x) => `${x.owner}/${x.name}`).join(" ") || "(none)"
		}`;
	for (const [slug, want] of Object.entries(GITHUB_REPOS_SET)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}", skipped`);
			continue;
		}
		const have = groupText(d.github);
		if (have.toLowerCase() === groupText(want).toLowerCase()) {
			console.log(`  ${slug}: github group already set, skip`);
			continue;
		}
		console.log(`  ${slug}: github {${have}} → {${groupText(want)}}`);
		writes.push({
			id: d.id,
			slug,
			data: {
				github: {
					...(d.github ?? {}),
					orgLogin: want.orgLogin,
					repos: want.repos.map((x) => ({ owner: x.owner, name: x.name })),
				},
			},
		});
	}

	// ── raven#8 sweep (REPORT-ONLY): capability-mismatch axes ──
	// Generalizes the dual-identity ramp sweep (the pattern that hid
	// Etherfuse) to a table of axes: partner capability evidence → the
	// project type that evidence implies. A CANDIDATE fires when the linked
	// project carries NONE of the implied types (and its category doesn't
	// already cover it). Prints for owner review; confirmed rows are
	// hand-promoted into TYPES_ADD above. Never writes.
	// (idea: capability-mismatch-sweep.md — raven#8 asked to "audit for
	// other multi-product projects"; audd is the proving candidate.)
	console.log("\n── Capability-mismatch sweep (report-only, no writes) ──");
	{
		// Narrow on purpose: only sectors whose implied type is unambiguous.
		// defi→DEX/Lending, identity, data→Indexer/Analytics are too loose —
		// a "defi"-sector wallet is not thereby a DEX (report noise, not truth).
		const SECTOR_TYPE: Record<string, string> = {
			payments: "Payments",
			rwa: "RWA",
			stablecoins: "Stablecoin",
			ai: "AI",
			gaming: "Gaming",
		};
		const CAP_AXES: Array<{
			id: string;
			// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
			implied: (pt: any) => string[];
			coveredByCategory?: (cat: string) => boolean;
		}> = [
			{
				id: "anchor",
				implied: (pt) =>
					pt.partnerType === "anchor" ||
					pt.partnerType === "on-off-ramp" ||
					(Array.isArray(pt.rampTypes) && pt.rampTypes.length > 0)
						? ["Anchor"]
						: [],
				coveredByCategory: (c) => c === "Anchor",
			},
			{
				id: "sectors",
				implied: (pt) =>
					(Array.isArray(pt.sectors) ? pt.sectors : [])
						.map((s: string) => SECTOR_TYPE[s])
						.filter(Boolean),
			},
			{
				// Keyed on onchain[] (domain-matched PROVEN issuance from
				// stellar.expert), never on assets[] — that field conflates
				// "issues" with "supports" (Bitso supports USDC; Circle
				// issues it). The issues-vs-supports cousin of the
				// contains-substring trap.
				id: "issued-asset",
				implied: (pt) =>
					Array.isArray(pt.onchain) && pt.onchain.length > 0
						? ["Stablecoin", "RWA"]
						: [],
				coveredByCategory: (c) => c === "Asset",
			},
		];

		const anchorsRes = await payload.find({
			collection: "partner-accounts",
			where: { status: { equals: "published" } },
			limit: 300,
			depth: 0,
			overrideAccess: true,
		});
		let candidates = 0;
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		for (const pt of anchorsRes.docs as any[]) {
			// Resolve the project once per partner: the verified projectSlug
			// join first (covers franklin-templeton→benji, gmo-zcom-trust→gyen
			// etc., where the strip heuristic fails), heuristic as fallback.
			const slugCands = [
				pt.projectSlug,
				pt.slug,
				String(pt.slug).replace(/^anchor-/, ""),
			].filter(Boolean);
			// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
			let proj: any = null;
			for (const slug of slugCands) {
				const r = await payload.find({
					collection: "projects",
					where: { slug: { equals: slug } },
					limit: 1,
					depth: 0,
					overrideAccess: true,
				});
				if (r.docs[0]) {
					proj = r.docs[0];
					break;
				}
			}
			if (!proj) continue;
			const types: string[] = Array.isArray(proj.types) ? proj.types : [];
			for (const axis of CAP_AXES) {
				const implied = axis.implied(pt);
				if (!implied.length) continue;
				if (axis.coveredByCategory?.(proj.category)) continue;
				const missing = implied.filter((t) => !types.includes(t));
				if (!missing.length) continue;
				candidates++;
				console.log(
					`  CANDIDATE [${axis.id}] ${proj.slug}: category=${proj.category} types=[${types.join(", ")}] → add [${missing.join("/")}] ← partner ${pt.slug} (type=${pt.partnerType}, sectors=${(Array.isArray(pt.sectors) ? pt.sectors : []).join("/") || "-"})`,
				);
			}
		}

		// Axis D (project-internal): curated bridge-route evidence without the
		// Bridge type. No partner-side bridge signal exists (partnerType has no
		// bridge value; supportedNetworks is project-only) — and multichain ≠
		// bridge (LOBSTR spans stellar+xrpl and is a Wallet), so this keys on
		// routes[], never supportedNetworks.
		// NO where clause at all: `{ routes: { exists: true } }` on the array
		// field crashes in the mongo adapter's Query cast (first live run,
		// 2026-07-20). Fetch the narrow projection of the whole collection
		// and JS-filter — the `in` + post-filter discipline from the
		// contains-substring lesson, taken to its safe extreme.
		const routed = await payload.find({
			collection: "projects",
			limit: 2000,
			depth: 0,
			overrideAccess: true,
			select: { slug: true, category: true, types: true, routes: true },
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		for (const proj of routed.docs as any[]) {
			if (!Array.isArray(proj.routes) || proj.routes.length === 0) continue;
			const types: string[] = Array.isArray(proj.types) ? proj.types : [];
			if (types.includes("Bridge")) continue;
			candidates++;
			console.log(
				`  CANDIDATE [routes] ${proj.slug}: category=${proj.category} types=[${types.join(", ")}] → add [Bridge] ← ${proj.routes.length} curated route(s) on the row itself`,
			);
		}

		if (!candidates)
			console.log("  (none — every capability axis agrees with its project)");
	}

	// ── github.orgLogin normalization (derived, not a map) ──
	// The field is a GitHub login. The public intake form takes free text, so
	// rows arrived holding submission URLs, owner/repo pairs, other forges'
	// hostnames and comma-joined junk. Every reader rejects those shapes, so
	// those projects were never fanned out to their repos and the API served a
	// hostname where a login belongs. parseGithubIdentity is the same function
	// the intake route now applies at the boundary, so this pass converges: a
	// normalised value re-normalises to itself and plans nothing.
	//
	// Rows whose value names another forge lose the field entirely — an absent
	// GitHub owner, not a repaired one. The forge URL belongs in links.
	console.log("\n── github.orgLogin normalization ──");
	{
		const all = await payload.find({
			collection: "projects",
			limit: 5000,
			depth: 0,
			overrideAccess: true,
		});
		let planned = 0;
		for (const doc of all.docs) {
			// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
			const d = doc as any;
			const cur = d.github?.orgLogin;
			if (typeof cur !== "string" || !cur) continue;
			const { orgLogin, repo } = parseGithubIdentity(cur);
			if (orgLogin === cur && !repo) continue;
			const repos = normalizedRepos(d.github?.repos);
			// A submission URL that names a repository is the only record we have
			// of it; keep it so enrich-repos can verify and score it. Never
			// duplicate one the row already carries.
			const addRepo =
				repo &&
				!repos.some((r) => r.owner === repo.owner && r.name === repo.name)
					? repo
					: null;
			if (orgLogin === cur && !addRepo) continue;
			planned++;
			console.log(
				`  ${d.slug}: orgLogin "${cur}" → ${orgLogin ? `"${orgLogin}"` : "(none — not a GitHub owner)"}${addRepo ? ` + repo ${addRepo.owner}/${addRepo.name}` : ""}`,
			);
			writes.push({
				id: d.id,
				slug: d.slug,
				data: {
					github: {
						...(d.github ?? {}),
						orgLogin: orgLogin ?? null,
						repos: addRepo ? [...repos, addRepo] : repos,
					},
				},
			});
		}
		if (!planned)
			console.log("  (none — every stored orgLogin is already a GitHub login)");

		// Same free text, one level down: github.repos[] entries holding another
		// forge's host as the owner, a person's display name, or a second URL
		// glued to the repo name. Runs over every row, including those whose
		// orgLogin was already clean.
		let repoPlanned = 0;
		for (const doc of all.docs) {
			// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
			const d = doc as any;
			if (writes.some((w) => w.id === d.id)) continue; // already rewritten above
			const cur: Array<{ owner: string; name: string }> = d.github?.repos ?? [];
			if (!cur.length) continue;
			const want = normalizedRepos(cur);
			const same =
				want.length === cur.length &&
				want.every(
					(r, i) => r.owner === cur[i]?.owner && r.name === cur[i]?.name,
				);
			if (same) continue;
			repoPlanned++;
			console.log(
				`  ${d.slug}: repos [${cur.map((r) => `${r.owner}/${r.name}`).join(", ")}] → [${want.map((r) => `${r.owner}/${r.name}`).join(", ")}]`,
			);
			writes.push({
				id: d.id,
				slug: d.slug,
				data: { github: { ...(d.github ?? {}), repos: want } },
			});
		}
		if (!repoPlanned)
			console.log("  (none — every stored repo entry names a GitHub repo)");
	}

	// ── finding 27: corridor-country corrections (OVERWRITE, equality-guarded) ──
	console.log("\n── Coverage country corrections (finding 27) ──");
	for (const [slug, fix] of Object.entries(COVERAGE_COUNTRY_FIX)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const cur: string[] = d.coverage?.countries ?? [];
		if (JSON.stringify(cur) === JSON.stringify(fix)) {
			console.log(`  ${slug}: already corrected, skip`);
			continue;
		}
		console.log(
			`  ${slug}: countries [${cur.join(", ")}] → [${fix.join(", ")}]`,
		);
		writes.push({
			id: d.id,
			slug,
			data: { coverage: { ...(d.coverage ?? {}), countries: fix, asOf: ASOF } },
		});
	}

	// ── sls-017 (durable): supportedNetworks (fill-if-empty) ──
	// ── curated seeds (create-if-missing, never update) ──
	console.log("\n── Seeds (create-if-missing) ──");
	for (const seed of SEEDS) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: seed.slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		if (r.docs[0]) {
			// Diagnostic (2026-08-31): fxdao and enerdao "existed" while the
			// public API served neither — a bare skip hides WHAT exists. Print
			// the blocking row's status and name, so a hidden Draft (the dedup
			// lane's hiding mechanism) is visible in the log instead of reading
			// as an already-served project.
			// biome-ignore lint/suspicious/noExplicitAny: diagnostic read
			const blocking = r.docs[0] as any;
			console.log(
				`  ${seed.slug}: exists, skip (status=${blocking?.status}, name=${blocking?.name})`,
			);
			continue;
		}
		console.log(
			`  ${seed.slug}: CREATE (${seed.status}, ${seed.types.join("/")})`,
		);
		if (EXECUTE) {
			try {
				await payload.create({
					collection: "projects",
					// The seed literals' inferred union produced a types-ratchet
					// signature that CHURNED on every map edit (the baselined message
					// is length-truncated, so upstream string-length changes moved its
					// tail): closed with the site cast the sibling prod writers use.
					// biome-ignore lint/suspicious/noExplicitAny: see above
					data: seed as any,
					overrideAccess: true,
				});
				console.log(`  created: ${seed.slug}`);
			} catch (err) {
				console.error(`  CREATE FAILED: ${seed.slug} — ${String(err)}`);
				process.exitCode = 1;
			}
		}
	}

	// ── rebrands (name + website + description together) ──
	console.log("\n── Rebrands ──");
	for (const [slug, rb] of Object.entries(REBRANDS)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		// biome-ignore lint/suspicious/noExplicitAny: partial update payload
		const data: any = {};
		if (d.name !== rb.name) data.name = rb.name;
		if (d.shortDescription !== rb.description)
			data.shortDescription = rb.description;
		const normUrl = (u: string) => u.replace(/\/+$/, "");
		if (normUrl(d.links?.website ?? "") !== normUrl(rb.website))
			data.links = { ...(d.links ?? {}), website: rb.website };
		if (!Object.keys(data).length) {
			console.log(`  ${slug}: already rebranded, skip`);
			continue;
		}
		console.log(
			`  ${slug}: ${d.name} → ${rb.name} (${Object.keys(data).join(", ")})`,
		);
		writes.push({ id: d.id, slug, data });
	}

	// ── launch-status corrections (from-guarded, retire once applied) ──
	// ── PG Award truth (merge rounds, never remove; CSV-confirmed only) ──
	console.log("\n── Public Goods Award rounds (merge, never remove) ──");
	for (const [slug, pg] of Object.entries(PG_AWARDS)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const existing: string[] = Array.isArray(d.publicGoods?.awardRounds)
			? d.publicGoods.awardRounds
			: [];
		const missing = pg.rounds.filter((x) => !existing.includes(x));
		if (!missing.length && d.publicGoods?.evidenceUrl === pg.evidence) {
			console.log(`  ${slug}: rounds already [${existing.join(", ")}], skip`);
			continue;
		}
		const next = [...existing, ...missing];
		console.log(
			`  ${slug}: pgAwardRounds [${existing.join(", ")}] → [${next.join(", ")}]`,
		);
		writes.push({
			id: d.id,
			slug,
			data: { publicGoods: { awardRounds: next, evidenceUrl: pg.evidence } },
		});
	}

	// PROMOTE-ONLY: this section can mark a project awarded and merge rounds in;
	// it can never un-award, remove a round, or overwrite a nonzero total. An
	// existing nonzero totalAwarded that disagrees with our figure is a
	// reconciliation question for a human, not something a script should settle
	// by overwriting — so it logs and leaves it.
	console.log("\n── SCF legacy award linkage (promote-only, #744) ──");
	for (const [slug, a] of Object.entries(SCF_LEGACY_AWARDS)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const scf = d.scf ?? {};
		const rounds: number[] = Array.isArray(scf.awardedRounds)
			? scf.awardedRounds.map(Number)
			: [];
		const hasRound = rounds.includes(a.round);
		if (scf.awarded && hasRound) {
			console.log(`  ${slug}: already awarded w/ round ${a.round}, skip`);
			continue;
		}
		const nextRounds = hasRound
			? rounds
			: [...rounds, a.round].sort((x, y) => x - y);
		const existingTotal = Number(scf.totalAwarded) || 0;
		if (existingTotal > 0 && existingTotal !== a.usd) {
			console.log(
				`  ${slug}: totalAwarded already ${existingTotal} ≠ ${a.usd} — merging round only, total left for human reconciliation`,
			);
		}
		console.log(
			`  ${slug}: scfAwarded ${!!scf.awarded} → true, rounds [${rounds.join(", ")}] → [${nextRounds.join(", ")}]${existingTotal === 0 ? `, totalAwarded → ${a.usd}` : ""} (${a.award}, ${a.evidence})`,
		);
		writes.push({
			id: d.id,
			slug,
			data: {
				scf: {
					awarded: true,
					awardedRounds: nextRounds,
					lastAwardedRound: Math.max(
						Number(scf.lastAwardedRound) || 0,
						a.round,
					),
					...(existingTotal === 0 ? { totalAwarded: a.usd } : {}),
				},
			},
		});
	}

	console.log("\n── Status fixes (from-guarded) ──");
	// ── The curator gate (2026-08-29, the hoops confession) ────────────────
	// The automated path already enforces "a 200 is not a business": the
	// weekly link-check reads what a 2xx SERVED and the basis upgrader
	// refuses non-product pages. Manual curation BYPASSED that whole layer —
	// a hand-written site-liveness Live stamp shipped off a 200 whose page
	// literally said TESTNET and "JOIN THE WAITLIST". Per the closure rule,
	// the fix is not "read more carefully": it is making this path unable to
	// repeat it. Any STATUS_FIX asserting Live on a machine basis
	// (site-liveness) has its sourceUrl FETCHED and scanned for pre-launch
	// markers at apply time; a hit refuses the entry loudly, in dry-run and
	// execute alike. human-verified entries still pass — that basis is a
	// person taking responsibility for having actually read the page — but
	// the marker scan warns on them too, so the diff shows the contradiction.
	const PRELAUNCH_MARKERS =
		/\b(testnet[- ]?only|available on testnet|on testnet|TESTNET|join the waitlist|joins? our waitlist|coming soon|mainnet (opens|soon|launch)|funds are not real|not yet (live|launched)|pre-?launch)\b/i;
	// SCOPE: a PRODUCT page. The markers above are claims when a landing page
	// makes them ("join the waitlist", "coming soon"); they are ordinary
	// vocabulary in a package registry document, where TESTNET is a network
	// constant every Stellar SDK documents beside MAINNET.
	//
	// Measured 2026-09-08 across the 59 Live rows that publish a verified
	// package: this scan fired on 21 of them — soroswap (@soroswap/sdk lists
	// `SupportedNetworks.MAINNET | SupportedNetworks.TESTNET`, mainnet first),
	// reflector ("Beam oracle client for Testnet" next to "oracle on Pubnet"),
	// OpenZeppelin, SDF's own passkey-kit, and stellar-pay, which is ours. All
	// unambiguously live. A 36% false-positive rate is not a gate, it is noise
	// that trains people to ignore a REFUSED line.
	//
	// So the scan is skipped for registry documents. It is not a weakening: for
	// basis `package-release` the evidence is that a versioned artifact exists
	// with a registry-served backlink to this repo, and the README prose was
	// never the claim being made.
	const REGISTRY_HOSTS =
		/^https?:\/\/(registry\.npmjs\.org|jsr\.io\/api|crates\.io\/api|pypi\.org\/pypi)\//i;
	const prelaunchScan = async (
		url: string,
	): Promise<{ hit: string | null; ok: boolean }> => {
		if (REGISTRY_HOSTS.test(url)) return { hit: null, ok: true };
		try {
			const res = await fetch(url, {
				headers: { "User-Agent": "stellarlight-curator-gate" },
				redirect: "follow",
			});
			if (!res.ok) return { hit: null, ok: false };
			const text = (await res.text())
				.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ")
				.replace(/<[^>]+>/g, " ")
				.replace(/\s+/g, " ");
			const m = PRELAUNCH_MARKERS.exec(text);
			return { hit: m ? m[0] : null, ok: true };
		} catch {
			return { hit: null, ok: false };
		}
	};

	for (const [slug, fix] of Object.entries(STATUS_FIX)) {
		if (fix.to === "Live" && fix.sourceUrl && fix.basis !== "human-verified") {
			const scan = await prelaunchScan(fix.sourceUrl);
			if (scan.hit) {
				console.error(
					`  REFUSED ${slug}: Live stamp on ${fix.basis}, but ${fix.sourceUrl} carries pre-launch marker "${scan.hit}" — a 200 is not a business. Read the page; if Live is still right, use basis human-verified and own it.`,
				);
				process.exitCode = 1;
				continue;
			}
			if (!scan.ok)
				console.log(
					`  WARN ${slug}: could not verify ${fix.sourceUrl} for the Live stamp (fetch failed) — entry proceeds, but the evidence is unconfirmed`,
				);
		} else if (fix.to === "Live" && fix.sourceUrl) {
			const scan = await prelaunchScan(fix.sourceUrl);
			if (scan.hit)
				console.log(
					`  WARN ${slug}: human-verified Live, but the page carries "${scan.hit}" — the human owns this contradiction`,
				);
		}

		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		// A lineage shadow is owned by the fold (Draft + canonicalSlug). A
		// status entry naming one would overwrite that — the third writer the
		// 2026-09-05 audit warned about. Fix the canonical row instead.
		if (d.canonicalSlug) {
			console.log(
				`  ${slug}: is a shadow of ${d.canonicalSlug} — skip (fix the canonical row)`,
			);
			continue;
		}
		// A lineage shadow is not a record: its status is the fold's (Draft +
		// canonicalSlug, #1337) and no curated entry may write onto it — a
		// STATUS_FIX keyed by a shadow slug would silently re-open a hidden
		// duplicate (audit 2026-09-05, "one field, one writer").
		if (d.canonicalSlug) {
			console.log(
				`  ${slug}: shadow of ${d.canonicalSlug} — curated status entry skipped; re-key it to the canonical row`,
			);
			continue;
		}
		// The from-guard and the stronger-basis rule, in that order
		// (statusFixHold, curation-maps.ts, where a test runs them).
		const hold = statusFixHold(fix, d);
		if (hold === "from-guard") {
			// An entry that already moved the row keeps owning its lifecycle note:
			// when the stored note lags the verdict (fill-if-empty left the earlier
			// Live packet note on five rows retired or downgraded on 2026-09-06),
			// refresh the note alone. Status, basis and dates are not touched.
			// The entry also owns lifecycle.wasLive (statusFixWasLive): retiring
			// a row from Live to Inactive records that it ran, and correcting a
			// Live label to Development or Pre-Release leaves no record of a
			// launch. Reading every `from: "Live"` as a launch left 21 pre-launch
			// rows saying "used to be live" (2026-11-12).
			const wasLive = statusFixWasLive(fix, {
				status: d.status,
				wasLive: d.lifecycle?.wasLive,
			});
			const needsWasLive = wasLive !== null;
			const needsNote =
				fix.from !== fix.to &&
				d.status === fix.to &&
				fix.note &&
				d.lifecycle?.note !== fix.note;
			if (needsNote || needsWasLive) {
				const parts = [
					needsNote ? "lifecycle note refreshed to the verdict" : null,
					wasLive === true
						? "wasLive set (the entry retired it FROM Live)"
						: wasLive === false
							? `wasLive cleared (${fix.to}${fix.asOf ? ` as of ${fix.asOf}` : ""}: no record of a launch)`
							: null,
				].filter(Boolean);
				console.log(`  ${slug}: already ${fix.to} — ${parts.join("; ")}`);
				writes.push({
					id: d.id,
					slug,
					data: {
						lifecycle: {
							...(d.lifecycle ?? {}),
							...(needsNote ? { note: fix.note } : {}),
							...(needsWasLive ? { wasLive } : {}),
						},
					},
				});
				continue;
			}
			console.log(
				`  ${slug}: status '${d.status}' ≠ '${fix.from}', skip (retired or manually set)`,
			);
			continue;
		}
		// A weak curated basis never overwrites a strong one a lane earned. The
		// July entry for blend (from Live, to Live, basis site-liveness) re-stamped
		// site-liveness on every execute, erasing the onchain-activity the basis
		// lane keeps awarding (1,682 subinvocations in the window, 2026-09-05) —
		// 16 STATUS_FIX entries carry a weak basis and could do the same. When
		// the status is unchanged, the stored strong provenance IS the better
		// evidence; there is nothing to write. A status MOVE is a verdict and
		// still writes as the entry says.
		// The FIFTH copy of this list, found 2026-09-08 while wiring
		// package-release, was a local const inside this loop, so the sweep that
		// replaced the four exported copies did not see it. Left stale it is a
		// live bug: a row that had EARNED package-release would not be
		// recognised as strong, and a weak curated entry could overwrite it.
		// statusFixHold reads the shared list (isStrongStatusBasis).
		// lifecycle.wasLive is the entry's verdict (statusFixWasLive), judged
		// against the status this pass leaves. Neither a basis hold nor a stamp
		// already in sync on every other field cancels it: chaincred's and
		// pactta's overrides were skipped by the in-sync check (2026-11-12).
		const wasLive = statusFixWasLive(fix, {
			status: fix.to,
			wasLive: d.lifecycle?.wasLive,
		});
		const wasLiveOnly = (why: string) => {
			console.log(
				`  ${slug}: ${why}; ${wasLive ? "wasLive set" : `wasLive cleared (${fix.to}${fix.asOf ? ` as of ${fix.asOf}` : ""}: no record of a launch)`}`,
			);
			writes.push({
				id: d.id,
				slug,
				data: { lifecycle: { ...(d.lifecycle ?? {}), wasLive } },
			});
		};
		if (hold === "stronger-basis" || hold === "earned-basis") {
			if (wasLive !== null) wasLiveOnly(`keeps ${d.statusBasis} (basis hold)`);
			else if (hold === "stronger-basis")
				console.log(
					`  ${slug}: keeps ${d.statusBasis} — the curated ${fix.basis} entry is weaker than the basis a lane earned; nothing written`,
				);
			else
				console.log(
					`  ${slug}: keeps ${d.statusBasis}, a basis a lane earned over the curated ${fix.basis} entry; nothing written`,
				);
			continue;
		}
		// Idempotence (2026-09-06): a stamp whose every field already matches
		// the row is not a write. 141 from===to entries were re-written on every
		// execute — "143 applied" meant nothing, and the noise hid that tucambio
		// flipped between two curate maps each run. A stamp only fills an empty
		// note (or replaces one with replaceNote), so statusFixNote says whether
		// the note is in sync.
		const note = statusFixNote(fix, d.lifecycle?.note);
		if (
			fix.from === fix.to &&
			(!fix.asOf || String(d.statusAsOf ?? "").slice(0, 10) === fix.asOf) &&
			(!fix.sourceUrl || d.statusSourceUrl === fix.sourceUrl) &&
			(!fix.basis || d.statusBasis === fix.basis) &&
			note === null
		) {
			if (wasLive === null)
				console.log(`  ${slug}: stamp already in sync, skip`);
			else wasLiveOnly("stamp in sync");
			continue;
		}
		console.log(`  ${slug}: status ${fix.from} → ${fix.to}`);
		// biome-ignore lint/suspicious/noExplicitAny: partial update payload
		const data: any = { status: fix.to };
		// Inactive flips carry their evidence as ecosystem memory (fill-if-
		// empty): "X WAS a live Y that shut down" beats silence for consumers.
		// A status MOVE is a verdict: its note replaces whatever was there. A
		// stamp (from === to) only fills an empty note, unless replaceNote.
		if (note) data.lifecycle = { ...(d.lifecycle ?? {}), note };
		// lifecycle.wasLive rides the same write (computed above).
		if (wasLive !== null)
			data.lifecycle = { ...(d.lifecycle ?? {}), ...data.lifecycle, wasLive };
		// sls-024: date + source + kind-of-evidence ride the same write, so the
		// served label stops being an unprovenanced bare string.
		if (fix.asOf) data.statusAsOf = fix.asOf;
		if (fix.sourceUrl) data.statusSourceUrl = fix.sourceUrl;
		if (fix.basis) data.statusBasis = fix.basis;
		writes.push({ id: d.id, slug, data });
	}

	// ── LIFECYCLE_NOTE_SET: note-only, exact-sync (sls-029) ──
	// Touches lifecycle.note and nothing else, so status provenance and
	// status ownership stay as they are.
	console.log("\n── Lifecycle notes (note-only, exact-sync) ──");
	for (const [slug, note] of Object.entries(LIFECYCLE_NOTE_SET)) {
		if (lifecycleNoteHold(slug, { status: "Live" }) === "status-fix") {
			console.log(
				`  WARN ${slug}: a STATUS_FIX entry owns this row's lifecycle; skipped here`,
			);
			continue;
		}
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}", skipped`);
			continue;
		}
		if (lifecycleNoteHold(slug, d) === "not-live") {
			console.log(
				`  ${slug}: status '${d.status}', not Live; the stored note stands, skip`,
			);
			continue;
		}
		if (d.lifecycle?.note === note) {
			console.log(`  ${slug}: lifecycle note already in sync, skip`);
			continue;
		}
		console.log(`  ${slug}: lifecycle note`);
		console.log(`    old: ${d.lifecycle?.note ?? "(none)"}`);
		console.log(`    new: ${note}`);
		writes.push({
			id: d.id,
			slug,
			data: { lifecycle: { ...(d.lifecycle ?? {}), note } },
		});
	}

	console.log("\n── Website fixes (dead recorded URL → verified live URL) ──");
	// ── PROMINENCE_SET: editorial rank boost, exact-sync ──
	for (const [slug, prominence] of Object.entries(PROMINENCE_SET)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if ((d.prominence ?? 0) === prominence) {
			console.log(`  ${slug}: prominence already ${prominence}, skip`);
			continue;
		}
		console.log(`  ${slug}: prominence ${d.prominence ?? 0} → ${prominence}`);
		writes.push({ id: d.id, slug, data: { prominence } });
	}

	// ── SCF submission linkage (2026-08-31 review) — promote-only, no amounts ──
	console.log("\n── SCF submission linkage (absence review, promote-only) ──");
	for (const [slug, a] of Object.entries(SCF_SUBMISSION_LINKS)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped (seed missing?)`);
			continue;
		}
		const scf = d.scf ?? {};
		const rounds: number[] = Array.isArray(scf.awardedRounds)
			? scf.awardedRounds.map(Number)
			: [];
		const nextRounds = [...new Set([...rounds, ...a.rounds])].sort(
			(x, y) => x - y,
		);
		if (scf.awarded && nextRounds.length === rounds.length) {
			console.log(`  ${slug}: already awarded w/ all rounds, skip`);
			continue;
		}
		console.log(
			`  ${slug}: scfAwarded ${!!scf.awarded} → true, rounds [${rounds.join(", ")}] → [${nextRounds.join(", ")}] (${a.evidence})`,
		);
		writes.push({
			id: d.id,
			slug,
			data: {
				scf: {
					awarded: true,
					awardedRounds: nextRounds,
					lastAwardedRound: Math.max(
						Number(scf.lastAwardedRound) || 0,
						...a.rounds,
					),
				},
			},
		});
	}

	// ── ALIAS_ADD: rename-continuity aliases (sls-050 as data) ──
	for (const [slug, addAliases] of Object.entries(ALIAS_ADD)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		// aliases is hasMany TEXT — an array of plain strings (write the same
		// shape back; an object shape would be silently dropped, the
		// payload-silent-drop trap).
		const current: string[] = Array.isArray(d.aliases)
			? d.aliases.filter((a: unknown): a is string => typeof a === "string")
			: [];
		const missing = addAliases.filter((a) => !current.includes(a));
		if (!missing.length) {
			console.log(
				`  ${slug}: aliases already carry ${addAliases.join(",")}, skip`,
			);
			continue;
		}
		console.log(
			`  ${slug}: aliases [${current.join(",")}] +${missing.join(",")}`,
		);
		writes.push({
			id: d.id,
			slug,
			data: { aliases: [...current, ...missing] },
		});
	}

	// ── TYPE_ADD: additive type tags (Oracle vertical, guard D 2026-08-27) ──
	for (const [slug, addTypes] of Object.entries(TYPE_ADD)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const current: string[] = Array.isArray(d.types) ? d.types : [];
		const missing = addTypes.filter((t) => !current.includes(t));
		if (!missing.length) {
			console.log(`  ${slug}: types already carry ${addTypes.join(",")}, skip`);
			continue;
		}
		// ADD-only merge — write the full array (hasMany), never a partial.
		console.log(
			`  ${slug}: types [${current.join(",")}] +${missing.join(",")}`,
		);
		writes.push({ id: d.id, slug, data: { types: [...current, ...missing] } });
	}

	// ── NAME_FIXES: registered renames (sync-protected via curatedFieldsFor) ──
	for (const [slug, name] of Object.entries(NAME_FIXES)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if (d.name === name) {
			console.log(`  ${slug}: name already "${name}", skip`);
			continue;
		}
		console.log(`  ${slug}: name "${d.name}" → "${name}"`);
		writes.push({ id: d.id, slug, data: { name } });
	}

	const r2Ready = !!(
		process.env.R2_ACCESS_KEY_ID &&
		process.env.R2_SECRET_ACCESS_KEY &&
		process.env.R2_BUCKET &&
		process.env.R2_ENDPOINT
	);
	if (Object.keys(LOGO_SET).length && EXECUTE && !r2Ready) {
		// 2026-09-23: two logos were "set" this way and 404ed — the files went
		// to the runner's disk and vanished with the job.
		console.error(
			"  LOGO_SET: REFUSED — R2 is not configured here (R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY / R2_BUCKET / R2_ENDPOINT). An upload would land on the runner's disk and vanish. Add the secrets (enrich-scf.yml names them) and re-run.",
		);
		process.exitCode = 1;
	}
	for (const [slug, spec] of Object.entries(LOGO_SET)) {
		if (EXECUTE && !r2Ready) break;
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const logoId =
			d.logo && typeof d.logo === "object" ? d.logo.id : (d.logo ?? null);
		const current = logoId
			? await payload
					.findByID({
						collection: "media",
						id: logoId,
						depth: 0,
						overrideAccess: true,
					})
					.catch(() => null)
			: null;
		const source = spec.url ?? (spec.file ? `file:${spec.file}` : "");
		if (!source) {
			console.error(`  ${slug}: LOGO_SET entry has neither url nor file`);
			process.exitCode = 1;
			continue;
		}
		// biome-ignore lint/suspicious/noExplicitAny: media doc shape
		const cur = current as any;
		if (String(cur?.alt ?? "").includes(source)) {
			// the record says so; make sure the file actually serves before
			// trusting it — an upload that missed R2 leaves a doc and no bytes
			const served = cur?.filename
				? await fetch(
						`https://stellarlight.xyz/api/media/file/${encodeURIComponent(String(cur.filename))}`,
					)
						.then((res) => res.ok)
						.catch(() => false)
				: false;
			if (served) {
				console.log(`  ${slug}: logo already from ${source}, skip`);
				continue;
			}
			console.log(
				`  ${slug}: logo record points at ${source} but the file does not serve — re-uploading`,
			);
		}
		console.log(`  ${slug}: logo ← ${source} (${spec.note})`);
		if (!EXECUTE) continue;
		let buffer: Buffer;
		let type: string;
		if (spec.file) {
			const { readFileSync } = await import("node:fs");
			buffer = readFileSync(spec.file);
			type = spec.file.endsWith(".png")
				? "image/png"
				: spec.file.endsWith(".svg")
					? "image/svg+xml"
					: "image/jpeg";
		} else {
			const res = await fetch(spec.url as string, {
				headers: { "User-Agent": "Mozilla/5.0 (stellarlight curate)" },
			});
			if (!res.ok) {
				console.error(`  ${slug}: logo download failed — HTTP ${res.status}`);
				process.exitCode = 1;
				continue;
			}
			type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
			buffer = Buffer.from(await res.arrayBuffer());
		}
		let mimetype = type;
		let ext =
			type === "image/png"
				? ".png"
				: type === "image/jpeg"
					? ".jpg"
					: type === "image/webp"
						? ".webp"
						: "";
		if (type === "image/svg+xml" || source.endsWith(".svg")) {
			// next/image serves no SVG: rasterise to a padded 512px PNG
			const sharp = (await import("sharp")).default;
			const inner = await sharp(buffer, { density: 600 })
				.resize(400, 400, { fit: "inside" })
				.png()
				.toBuffer();
			buffer = await sharp({
				create: {
					width: 512,
					height: 512,
					channels: 4,
					background: { r: 0, g: 0, b: 0, alpha: 0 },
				},
			})
				.composite([{ input: inner, gravity: "center" }])
				.png()
				.toBuffer();
			mimetype = "image/png";
			ext = ".png";
		} else if (!ext) {
			console.error(`  ${slug}: unsupported logo type "${type}"`);
			process.exitCode = 1;
			continue;
		}
		const media = await payload.create({
			collection: "media",
			data: { alt: `${d.name} logo (${source})` },
			file: {
				data: buffer,
				name: `${slug}-logo${ext}`,
				mimetype,
				size: buffer.length,
			},
			overrideAccess: true,
		});
		await payload.update({
			collection: "projects",
			id: d.id,
			data: { logo: media.id },
			overrideAccess: true,
		});
		console.log(
			`  ${slug}: logo set (media ${media.id}, ${buffer.length} bytes)`,
		);
	}

	for (const [slug, canonical] of Object.entries(CANONICAL_SET)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if (d.canonicalSlug === canonical) {
			console.log(`  ${slug}: already a shadow of ${canonical}, skip`);
			continue;
		}
		console.log(
			`  ${slug}: canonicalSlug "${d.canonicalSlug ?? ""}" → "${canonical}"`,
		);
		writes.push({ id: d.id, slug, data: { canonicalSlug: canonical } });
	}

	for (const [slug, website] of Object.entries(WEBSITE_FIXES)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		// Payload normalizes stored URLs (strips www.) — compare both sides
		// normalized or these rows re-plan forever (caught on the S3b dry-run:
		// 7 already-applied website fixes re-planned as writes).
		const norm = (u: string) =>
			(u ?? "").replace(/^(https?:\/\/)www\./, "$1").replace(/\/+$/, "");
		if (norm(d.links?.website) === norm(website)) {
			console.log(`  ${slug}: website already current, skip`);
			continue;
		}
		console.log(
			`  ${slug}: website ${d.links?.website ?? "(none)"} → ${website}`,
		);
		writes.push({
			id: d.id,
			slug,
			data: { links: { ...(d.links ?? {}), website } },
		});
	}

	console.log("\n── Website removals (hijacked + dead, value-keyed) ──");
	for (const [slug, hijacked] of Object.entries({
		...WEBSITE_REMOVE,
		...WEBSITE_REMOVE_DEAD,
	})) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const norm = (u: string) =>
			(u ?? "").replace(/^(https?:\/\/)www\./, "$1").replace(/\/+$/, "");
		if (!d.links?.website) {
			console.log(`  ${slug}: website already empty, skip`);
			continue;
		}
		if (norm(d.links.website) !== norm(hijacked)) {
			console.log(
				`  ${slug}: website is ${d.links.website}, not the recorded value — skip (relinked since)`,
			);
			continue;
		}
		// Not "hijacked": this map holds BOTH hijacked domains and merely dead
		// ones (its own section header says so), and most entries are an NXDOMAIN
		// or a 404. The log is what a reviewer reads before approving a prod
		// write, so it should not assert a cause the entry does not carry — the
		// reason lives in the comment beside each entry.
		console.log(`  ${slug}: website REMOVED (was ${d.links.website})`);
		writes.push({
			id: d.id,
			slug,
			data: { links: { ...(d.links ?? {}), website: null } },
		});
	}

	console.log("\n── GitHub link removals (dead citations, value-keyed) ──");
	for (const [slug, dead] of Object.entries(GITHUB_LINK_REMOVE)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const norm = (u: string) => (u ?? "").replace(/\/+$/, "");
		if (!d.links?.github) {
			console.log(`  ${slug}: github link already empty, skip`);
			continue;
		}
		if (norm(d.links.github) !== norm(dead)) {
			console.log(
				`  ${slug}: github is ${d.links.github}, not the recorded dead value — skip (relinked since)`,
			);
			continue;
		}
		// The reason lives beside each entry: most are a 404, some are another
		// product's live repo (2026-11-12), so the log asserts no cause.
		console.log(`  ${slug}: github REMOVED (was ${d.links.github})`);
		writes.push({
			id: d.id,
			slug,
			data: { links: { ...(d.links ?? {}), github: null } },
		});
	}

	console.log("\n── GitHub link fixes (equality-guarded) ──");
	for (const [slug, github] of Object.entries(GITHUB_LINK_FIX)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if ((d.links?.github ?? "").replace(/\/+$/, "") === github) {
			console.log(`  ${slug}: github link already current, skip`);
			continue;
		}
		console.log(`  ${slug}: github ${d.links?.github ?? "(none)"} → ${github}`);
		writes.push({
			id: d.id,
			slug,
			data: { links: { ...(d.links ?? {}), github } },
		});
	}

	console.log("\nX link fixes (equality-guarded)");
	for (const [slug, twitter] of Object.entries(TWITTER_LINK_FIX)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}", skipped`);
			continue;
		}
		if ((d.links?.twitter ?? "").replace(/\/+$/, "") === twitter) {
			console.log(`  ${slug}: X link already current, skip`);
			continue;
		}
		console.log(`  ${slug}: X ${d.links?.twitter ?? "(none)"} to ${twitter}`);
		writes.push({
			id: d.id,
			slug,
			data: { links: { ...(d.links ?? {}), twitter } },
		});
	}

	console.log("\n── Supported networks (fill-if-empty) ──");
	for (const [slug, fix] of Object.entries(IDENTITY_FIX)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: raw Payload doc
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" for IDENTITY_FIX — skipped`);
			continue;
		}
		const cur: string[] = Array.isArray(d.aliases) ? d.aliases : [];
		if (
			cur.join(",") === fix.aliases.join(",") &&
			(d.renameSourceUrl ?? undefined) === fix.renameSourceUrl &&
			// renamedAt is a date field: compare the day, not the stored timestamp
			// (wirex-pay and vesseo re-wrote identical aliases on every execute)
			String(d.renamedAt ?? "").slice(0, 10) === (fix.renamedAt ?? "")
		) {
			console.log(`  ${slug}: identity already in sync, skip`);
			continue;
		}
		console.log(
			`  ${slug}: identity aliases=[${cur.join(", ")}] → [${fix.aliases.join(", ")}]`,
		);
		writes.push({
			id: d.id,
			slug,
			data: {
				aliases: fix.aliases,
				...(fix.renamedAt ? { renamedAt: fix.renamedAt } : {}),
				...(fix.renameSourceUrl
					? { renameSourceUrl: fix.renameSourceUrl }
					: {}),
			},
		});
	}

	for (const [slug, fix] of Object.entries(SCF_FIX)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const cur = d.scf ?? {};
		// sls-116: each award names the page it was verified on, the row's own
		// (this block owns the row's awards; enrich holds a human-verified row)
		const pageUrl = fix.unlink
			? null
			: fix.page
				? SCF_PAGE + fix.page
				: (cur.sourceUrl ?? null);
		// An unlink keeps no stored round award: the list was read off the
		// other project's page. hermes served ZENEX's SCF #32 award this way
		// until 2026-12-04. An empty list is the claim: checked, none.
		const wantRA = (
			(fix.roundAwards ?? (fix.unlink ? [] : cur.roundAwards) ?? []) as Array<{
				round?: number | null;
				awardName?: string | null;
				amountUSD?: number | null;
				awardType?: string | null;
			}>
		).map((r) => ({
			round: r.round ?? null,
			awardName: r.awardName ?? null,
			amountUSD: r.amountUSD ?? null,
			awardType: r.awardType ?? null,
			sourceUrl: pageUrl,
		}));
		const raTuple = (
			rows: Array<{
				round?: number | null;
				awardName?: string | null;
				amountUSD?: number | null;
				awardType?: string | null;
				sourceUrl?: string | null;
			}>,
		) =>
			JSON.stringify(
				rows.map((r) => [
					r.round ?? null,
					r.awardName ?? null,
					r.amountUSD ?? null,
					r.awardType ?? null,
					r.sourceUrl ?? null,
				]),
			);
		const raInSync = raTuple(cur.roundAwards ?? []) === raTuple(wantRA);
		// A fix that adds a round must move the page's last awarded round with
		// it, never lower it: JoonaPay served lastAwardedRound 41 beside a #46
		// award (2026-12-19). A null stays null (an admission, not a claim to
		// fill in), and an unlink drops the page linkage, so null.
		const curLast =
			typeof cur.lastAwardedRound === "number" ? cur.lastAwardedRound : null;
		const wantLast = fix.unlink
			? null
			: curLast !== null && fix.awardedRounds.length
				? Math.max(curLast, ...fix.awardedRounds)
				: (cur.lastAwardedRound ?? null);
		const lastInSync = (cur.lastAwardedRound ?? null) === wantLast;
		if (
			cur.awarded === fix.awarded &&
			cur.totalAwarded === fix.totalAwarded &&
			(cur.awardedRounds ?? []).join(",") === fix.awardedRounds.join(",") &&
			raInSync &&
			lastInSync &&
			(!fix.unlink || (cur.slug == null && cur.paid == null)) &&
			(!fix.page ||
				(cur.slug === fix.page && cur.sourceUrl === SCF_PAGE + fix.page)) &&
			// provenance first-stamp (same gap enrich had, #828): a curated row
			// whose values are in sync but whose basis is missing still needs
			// the human-verified stamp — in-sync is not stamped.
			cur.basis === "human-verified"
		) {
			console.log(`  ${slug}: scf already in sync, skip`);
			continue;
		}
		console.log(
			`  ${slug}: scf awarded=${cur.awarded}→${fix.awarded} total=${cur.totalAwarded}→${fix.totalAwarded} rounds=[${(cur.awardedRounds ?? []).join(",")}]→[${fix.awardedRounds.join(",")}]${fix.page ? ` source=${cur.sourceUrl ?? null}→${SCF_PAGE}${fix.page}` : ""}${fix.unlink ? ` page=${cur.slug ?? null}→null` : ""}${raInSync ? "" : ` roundAwards=${(cur.roundAwards ?? []).length}→${wantRA.length}`}${lastInSync ? "" : ` lastAwardedRound=${cur.lastAwardedRound ?? null}→${wantLast}`}`,
		);
		const { unlink, page, ...scfFix } = fix;
		writes.push({
			id: d.id,
			slug,
			data: {
				scf: {
					...cur,
					...scfFix,
					lastAwardedRound: wantLast,
					roundAwards: wantRA,
					// the page's payment record goes with the page (the SCF sync
					// writes paid: null with a stranded award for the same reason)
					...(unlink
						? {
								slug: null,
								sourceUrl: null,
								lastAwardedRound: null,
								paid: null,
							}
						: {}),
					...(page ? { slug: page, sourceUrl: SCF_PAGE + page } : {}),
					// curated corrections are page-verified by a human where the
					// official record is ambiguous — the strongest basis we serve
					basis: "human-verified",
					asOf: new Date().toISOString().slice(0, 10),
				},
			},
		});
	}

	for (const [slug, want] of Object.entries(PRODUCTS_FIX)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		// exact-sync on the value tuple (ignore Payload array-row ids)
		const tup = (rows: unknown) =>
			JSON.stringify(
				// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
				((rows as any[]) ?? []).map((x) => [
					x.name,
					x.kind,
					x.network,
					x.status,
					x.contractId ?? null,
					x.evidenceUrl,
					x.asOf,
					x.note ?? null,
				]),
			);
		if (tup(d.products) === tup(want)) {
			console.log(`  ${slug}: products already in sync, skip`);
			continue;
		}
		console.log(`  ${slug}: products → ${want.length} record(s)`);
		writes.push({ id: d.id, slug, data: { products: want } });
	}

	for (const [slug, want] of Object.entries(TYPES_SET)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const cur: string[] = Array.isArray(d.types) ? d.types : [];
		if (cur.join(",") === want.join(",")) {
			console.log(`  ${slug}: types already in sync, skip`);
			continue;
		}
		console.log(`  ${slug}: types [${cur.join(", ")}] → [${want.join(", ")}]`);
		writes.push({ id: d.id, slug, data: { types: want } });
	}

	for (const [slug, want] of Object.entries(CATEGORY_SET)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if (d.category === want) continue;
		console.log(`  ${slug}: category ${d.category} → ${want}`);
		writes.push({ id: d.id, slug, data: { category: want } });
	}

	for (const [slug, nets] of Object.entries(SUPPORTED_NETWORKS)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		const cur: string[] = Array.isArray(d.supportedNetworks)
			? d.supportedNetworks
			: [];
		// EXACT-SYNC for curated slugs: the matrix above is the source of
		// truth (primary-source-verified). Equality no-ops keep reruns clean.
		if (cur.join(",") === nets.join(",")) {
			console.log(`  ${slug}: already in sync, skip`);
			continue;
		}
		console.log(`  ${slug}: [${cur.join(", ")}] → [${nets.join(", ")}]`);
		writes.push({ id: d.id, slug, data: { supportedNetworks: nets } });
	}

	console.log("\n── Wallet productKind (sls-033 #519, fill-if-different) ──");
	for (const [slug, want] of Object.entries(PRODUCT_KIND)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if (d.productKind === want) {
			console.log(`  ${slug}: productKind already ${want}, skip`);
			continue;
		}
		console.log(`  ${slug}: productKind ${d.productKind ?? "null"} → ${want}`);
		writes.push({ id: d.id, slug, data: { productKind: want } });
	}

	console.log(
		"\n── Wallet availability and checks (sls-033 #519, EXACT-SYNC) ──",
	);
	// One writer, one pass: rows from AVAILABILITY_SET and WALLET_AVAILABILITY
	// (both in curation-maps.ts, where a test reads them), and the dated
	// check from AVAILABILITY_CHECKED, planned together
	// per row by availabilityPatch (src/lib/wallet-coverage.ts). A slug in
	// both rows maps would be written twice with different rows, so the run
	// stops before planning. A slug in a rows map and AVAILABILITY_CHECKED is
	// allowed: its rows are written and its check is cleared.
	const twice = Object.keys(WALLET_AVAILABILITY).filter(
		(s) => s in AVAILABILITY_SET,
	);
	if (twice.length) {
		console.error(
			`Fatal: ${twice.join(", ")} named by both AVAILABILITY_SET and WALLET_AVAILABILITY`,
		);
		process.exit(1);
	}
	const rowsBySlug: Record<string, AvailabilityRow[]> = {
		...AVAILABILITY_SET,
		...WALLET_AVAILABILITY,
	};
	for (const slug of new Set([
		...Object.keys(rowsBySlug),
		...Object.keys(AVAILABILITY_CHECKED),
	])) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" (skipped)`);
			continue;
		}
		const patch = availabilityPatch(
			d,
			rowsBySlug[slug],
			AVAILABILITY_CHECKED[slug],
		);
		if (!patch.availability && !patch.availabilityCheck) {
			console.log(`  ${slug}: availability already in sync, skip`);
			continue;
		}
		if (patch.availability)
			console.log(
				`  ${slug}: availability → ${patch.availability.length} platform row(s)`,
			);
		const check = patch.availabilityCheck;
		if (check)
			console.log(
				check.result
					? `  ${slug}: availability check → ${check.result} (${check.checkedAt})`
					: `  ${slug}: availability check cleared, the row has availability`,
			);
		writes.push({ id: d.id, slug, data: { ...patch } });
	}

	console.log("\n── Bridge routes (sls-032 #516, EXACT-SYNC) ──");
	// Normalize to the curated shape (drop Payload row ids) so reruns no-op.
	// biome-ignore lint/suspicious/noExplicitAny: Payload array-field row shape
	const normRoutes = (rows: any): string =>
		JSON.stringify(
			(Array.isArray(rows) ? rows : []).map((r) => ({
				fromChain: r.fromChain ?? null,
				toChain: r.toChain ?? null,
				direction: r.direction ?? null,
				assets: Array.isArray(r.assets) ? r.assets : [],
				assetRepresentation: r.assetRepresentation ?? null,
				mechanism: r.mechanism ?? null,
				sourceUrl: r.sourceUrl ?? null,
				asOf: r.asOf ?? null,
			})),
		);
	for (const [slug, routes] of Object.entries(ROUTES_SET)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if (normRoutes(d.routes) === normRoutes(routes)) {
			console.log(`  ${slug}: routes already in sync, skip`);
			continue;
		}
		console.log(
			`  ${slug}: routes ← ${routes.length} row(s) (${routes
				.map((rt) => `${rt.fromChain}↔${rt.toChain}`)
				.join(", ")})`,
		);
		writes.push({ id: d.id, slug, data: { routes } });
	}

	console.log("\n── DEX venue roles (sls-035 #517, EXACT-SYNC) ──");
	for (const [slug, role] of Object.entries(VENUE_ROLE)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if (d.venueRole === role) {
			console.log(`  ${slug}: venueRole already '${role}', skip`);
			continue;
		}
		console.log(`  ${slug}: venueRole ${d.venueRole ?? "null"} → ${role}`);
		writes.push({ id: d.id, slug, data: { venueRole: role } });
	}

	console.log("\n── Duplicate merges (canonicalSlug lineage, class 10) ──");
	for (const m of DUPE_MERGES) {
		const [rc, rd] = await Promise.all(
			[m.canonical, m.dupe].map((slug) =>
				payload.find({
					collection: "projects",
					where: { slug: { equals: slug } },
					limit: 1,
					depth: 0,
					overrideAccess: true,
				}),
			),
		);
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const canon = rc.docs[0] as any;
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const dupe = rd.docs[0] as any;
		if (!canon || !dupe) {
			console.log(`  WARN: ${m.canonical}/${m.dupe} — record missing, skipped`);
			continue;
		}
		if (canon.canonicalSlug) {
			console.log(
				`  WARN: canonical ${m.canonical} itself points at '${canon.canonicalSlug}' — review, skipped`,
			);
			continue;
		}

		// canonical absorbs complementary facts (fill-if-empty only)
		// biome-ignore lint/suspicious/noExplicitAny: partial update payload
		const cData: any = {};
		if (m.fill?.shortDescription && !canon.shortDescription?.trim())
			cData.shortDescription = m.fill.shortDescription;
		if (m.fill?.github && !canon.links?.github)
			cData.links = { ...(canon.links ?? {}), github: m.fill.github };
		if (m.copyScf) {
			const moved = fillScfFromDupe(canon.scf, dupe.scf);
			if (moved) {
				cData.scf = moved.scf;
				console.log(
					`  ${m.canonical}: SCF record ← ${m.dupe} (${moved.filled.join(", ")})`,
				);
			}
		}
		if (Object.keys(cData).length) {
			console.log(
				`  ${m.canonical}: absorb from ${m.dupe} (${Object.keys(cData).join(", ")})`,
			);
			writes.push({ id: canon.id, slug: m.canonical, data: cData });
		}

		// dupe becomes a lineage shadow (guarded; never deleted)
		// biome-ignore lint/suspicious/noExplicitAny: partial update payload
		const dData: any = {};
		if (!dupe.canonicalSlug) dData.canonicalSlug = m.canonical;
		else if (dupe.canonicalSlug !== m.canonical) {
			console.log(
				`  WARN: ${m.dupe} already points at '${dupe.canonicalSlug}' ≠ '${m.canonical}' — review, skipped`,
			);
			continue;
		}
		// ONE OWNER, ONE STATUS FOR A DUPLICATE (2026-09-05). This wrote
		// Inactive — a DEATH VERDICT ("defunct/abandoned") on a row that is
		// merely a duplicate — and it fought the dedup lane, which parks the
		// lower-ranked twin at Draft: on 2026-09-05 detect-duplicate-projects
		// hid 11 rows as Draft and this step re-marked them Inactive 30 minutes
		// later, leaving 29+ duplicates served through the raw API as dead
		// projects. A duplicate is HIDDEN, never dead: park it at Draft, the
		// same end state the dedup lane writes. Name continuity survives —
		// statusAdmissionWhere() admits a shadow as a fold candidate at ANY
		// status, so a lookup of the old name still folds to the canonical.
		//
		// EXCEPT a human death verdict: a genuinely dead project that also
		// happens to be a duplicate keeps the status a human gave it. No lane
		// overwrites that.
		const humanDeathVerdict =
			dupe.status === "Inactive" &&
			dupe.statusBasis === "human-verified" &&
			!!dupe.statusSourceUrl;
		if (humanDeathVerdict) {
			console.log(
				`  ${m.dupe}: human death verdict kept, not re-parked (Inactive, human-verified, ${dupe.statusSourceUrl})`,
			);
		} else if (dupe.status !== "Draft") {
			dData.status = "Draft";
		}
		if (!dupe.lifecycle?.note)
			dData.lifecycle = {
				...(dupe.lifecycle ?? {}),
				note: `Duplicate record of '${m.canonical}' (same project, split entry) — funding, status and repos live on the canonical record. Merged ${ASOF}.`,
			};
		if (Object.keys(dData).length) {
			// Name the status TRANSITION, not just the key: this line is the dry
			// run's only evidence of what the pass would do to a duplicate, and
			// "status was 'Inactive'" reads identically whether the pass parks the
			// row at Draft or re-marks it dead.
			console.log(
				`  ${m.dupe}: → shadow of ${m.canonical} (${Object.keys(dData).join(", ")}; status '${dupe.status}' ${dData.status ? `→ '${dData.status}'` : "kept"})`,
			);
			writes.push({ id: dupe.id, slug: m.dupe, data: dData });
		} else {
			console.log(
				`  ${m.dupe}: already linked + parked (${dupe.status}), skip`,
			);
		}
	}

	console.log("\n── Docs links (fill-if-empty) ──");
	for (const [slug, docsUrl] of Object.entries(DOCS_LINKS)) {
		const r = await payload.find({
			collection: "projects",
			where: { slug: { equals: slug } },
			limit: 1,
			depth: 0,
			overrideAccess: true,
		});
		// biome-ignore lint/suspicious/noExplicitAny: Payload doc shape
		const d = r.docs[0] as any;
		if (!d) {
			console.log(`  WARN: no project "${slug}" — skipped`);
			continue;
		}
		if (d.links?.docs) {
			console.log(`  ${slug}: links.docs already set, skip`);
			continue;
		}
		console.log(`  ${slug}: links.docs → ${docsUrl}`);
		writes.push({
			id: d.id,
			slug,
			data: { links: { ...(d.links ?? {}), docs: docsUrl } },
		});
	}

	console.log(`\n${writes.length} write(s) planned.`);
	if (!EXECUTE) {
		console.log("DRY RUN — none applied.");
		// honor exitCode set by failed writes/creates (a bare exit(0) was
		// stomping it — the 2026-07-09 seed failure ran green).
		return exitAfterFlush(process.exitCode ?? 0);
	}
	// Per-write isolation (2026-07-09 incident: one ValidationError — an
	// enum value missing from the Types options — aborted the whole batch,
	// losing 12 valid writes). A bad row fails loudly; the rest still land.
	let failed = 0;
	// Two sections can plan a write for the same row, and each builds its patch
	// by spreading the group as it was READ — `{ ...d.links, website: null }`.
	// Applied in sequence the second patch's stale spread RESURRECTS what the
	// first cleared, and merging the patches does not help: the later one still
	// carries the stale sibling. On 2026-09-07 mimoto and sorosorcerer were
	// named by both GITHUB_LINK_REMOVE and WEBSITE_REMOVE_DEAD, both writes
	// reported success, and each row ended with one link cleared and the other
	// restored. 42 of 44 removals stuck; the two that did not were exactly the
	// two with a second write in the same run.
	//
	// So the patches are reduced to their INTENT. Every patch for a row was
	// built from the same stored group, so the keys where a patch DIFFERS from
	// what is stored are precisely what that section meant to change. Union the
	// differences and one write carries them all.
	const byRow = new Map<string, Array<(typeof writes)[number]>>();
	for (const w of writes) {
		const k = String(w.id);
		byRow.set(k, [...(byRow.get(k) ?? []), w]);
	}
	const merged: typeof writes = [];
	for (const [, group] of byRow) {
		if (group.length === 1) {
			merged.push(group[0]);
			continue;
		}
		const stored = (await payload.findByID({
			collection: "projects",
			id: group[0].id,
			depth: 0,
			overrideAccess: true,
			// biome-ignore lint/suspicious/noExplicitAny: stored doc shape
		})) as any;
		const data: Record<string, unknown> = {};
		for (const w of group) {
			for (const [key, val] of Object.entries(
				w.data as Record<string, unknown>,
			)) {
				const cur = stored?.[key];
				if (
					val &&
					cur &&
					typeof val === "object" &&
					typeof cur === "object" &&
					!Array.isArray(val) &&
					!Array.isArray(cur)
				) {
					// Group patch: keep only the keys this section actually changed.
					const base = (data[key] ?? { ...(cur as object) }) as Record<
						string,
						unknown
					>;
					for (const [k2, v2] of Object.entries(
						val as Record<string, unknown>,
					)) {
						if ((cur as Record<string, unknown>)[k2] !== v2) base[k2] = v2;
					}
					data[key] = base;
				} else {
					data[key] = val;
				}
			}
		}
		merged.push({ ...group[0], data });
		console.log(
			`  (${group.length} patches for ${group[0].slug} reduced to their intent — a stale spread would have resurrected one)`,
		);
	}
	for (const w of merged) {
		try {
			await payload.update({
				collection: "projects",
				id: w.id,
				data: w.data,
				overrideAccess: true,
			});
			console.log(`  wrote: ${w.slug}`);
		} catch (err) {
			failed++;
			console.error(`  FAILED: ${w.slug} — ${String(err)}`);
		}
	}
	if (failed) {
		console.error(`\n${failed} write(s) FAILED — fix and re-run.`);
		process.exitCode = 1;
	}
	console.log(
		`\nDONE: ${merged.length} write(s) applied (${writes.length} planned).`,
	);
	// exit(0) STOMPED the exitCode set above (same bug enrich-repos fixed):
	// failed writes exited green. Honor the failure code.
	exitAfterFlush(process.exitCode ?? 0);
}

main().catch((e) => {
	console.error("Fatal:", e);
	process.exit(1);
});
