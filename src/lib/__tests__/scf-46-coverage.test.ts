/**
 * SCF #46 (2026-12-18): SCF's listing names 37 pages whose last award is round
 * 46. Twelve join their own row by scf.slug. The 24 with no row, and Borderless
 * Wallet (folded by name into another company's row), are seeded in SEEDS
 * (scripts/data/curation-maps.ts) and joined to their own SCF page by slug in
 * SCF_SLUG_OVERRIDES (scripts/data/scf-joins.ts), never by name.
 * enrich-scf writes their SCF fields.
 */
import { describe, expect, it } from "vitest";
import { SEEDS } from "../../../scripts/data/curation-maps";
import {
	type JoinRow,
	matchListingRow,
	SCF_SLUG_OVERRIDES,
} from "../../../scripts/data/scf-joins";
import { uniqueNames } from "../../../scripts/eval/scf-official";

const PAGE = "https://communityfund.stellar.org/project/";

/** SCF page slug, the listing's title for it, our seed's slug. */
const AWARDEES: Array<[string, string, string]> = [
	[
		"trustless-zkps-for-stellar-ledgers-mfq",
		"Trustless ZKPs for Stellar Ledgers",
		"trustless-zkps",
	],
	["frgmnt-gw8", "Frgmnt", "frgmnt"],
	["ipsa-get", "ipsa", "ipsa"],
	[
		"radius-repo-infrastructure-for-tokenized-assets-on-stellar-zop",
		"Radius: Repo Infrastructure for Tokenized Assets on Stellar",
		"radius",
	],
	[
		"flyn-non-custodial-payouts-as-a-service-ulz",
		"Flyn: Non-Custodial Payouts as a Service",
		"flyn",
	],
	["trakx-pg1", "Trakx", "trakx"],
	["brickken-qf0", "Brickken", "brickken"],
	[
		"saldo-wallet-cross-border-bill-pay-tm1",
		"Saldo Wallet - Cross-Border Bill Pay",
		"saldo-wallet",
	],
	["nora-finance-yzo", "Nora Finance", "nora-finance"],
	["nostro-643", "Nostro", "nostro"],
	[
		"blockradar-connecting-global-south-fintechs-to-stellar-ramps-ptd",
		"Blockradar: Connecting Global South Fintechs to Stellar Ramps",
		"blockradar",
	],
	["hator-securities-u4v", "HATOR SECURITIES", "hator-securities"],
	["anyenk-gsk", "Anyenk", "anyenk"],
	[
		"jamgroup-tcp-jam-stellar-ecosystem-integration-5vz",
		"JamGroup (TCP + JAM) - Stellar Ecosystem Integration",
		"jamgroup",
	],
	["sabai-protocol-ptw", "Sabai Protocol", "sabai-protocol"],
	["openfi-2ea", "OpenFi", "openfi"],
	[
		"zimbo-a-payments-wallet-for-everyday-life-in-the-lusophone-africa-cmu",
		"Zimbo \u2014 a payments wallet for everyday life in the Lusophone Africa",
		"zimbo",
	],
	["chatterpay-qx3", "ChatterPay", "chatterpay"],
	["sendzz-sr2", "sendzz", "sendzz"],
	[
		"genghis-agentic-commerce-checkout-9j9",
		"Genghis: Agentic Commerce Checkout ",
		"genghis",
	],
	[
		"kobotai-conversational-commerce-and-financial-infra-for-informal-smes-sd1",
		"KobotAI: Conversational Commerce and Financial Infra for Informal SMEs",
		"kobotai",
	],
	["tazipay-axc", "TaziPay", "tazipay"],
	["xboard-h8h", "xBoard", "xboard"],
	["borderless-wallet-d5i", "Borderless Wallet", "borderless-wallet"],
	[
		"stellar-ecosystem-stats-by-skyhitz-hdl",
		"Stellar Ecosystem Stats by Skyhitz",
		"stellar-ecosystem-stats",
	],
];

const seed = (slug: string) => SEEDS.find((s) => s.slug === slug);

describe("the 25 SCF #46 awardees without a row of their own are seeded", () => {
	it("each seed cites its source and claims no more than the team said", () => {
		expect(AWARDEES).toHaveLength(25);
		for (const [page, , slug] of AWARDEES) {
			const s = seed(slug);
			expect(s, slug).toBeDefined();
			expect(s?.statusAsOf, slug).toBe("2026-12-18");
			// a stored list is served as complete ("curated")
			expect(s?.supportedNetworks, slug).toEqual([]);
			// one field, one writer: the SCF fields are enrich-scf's
			expect(s && "scf" in s, slug).toBe(false);
			if (slug === "stellar-ecosystem-stats") {
				// the site is the product, and it answers
				expect(s?.status).toBe("Live");
				expect(s?.statusBasis).toBe("site-liveness");
				expect(s?.statusSourceUrl).toBe(s?.links.website);
				continue;
			}
			// the team's own words: Stellar is being added, not live yet
			expect(s?.status, slug).toBe("Development");
			expect(s?.statusBasis, slug).toBe("operator-announcement");
			expect(s?.statusSourceUrl, slug).toBe(PAGE + page);
		}
	});

	it("no two seeds share a slug", () => {
		const slugs = SEEDS.map((s) => s.slug);
		expect(new Set(slugs).size).toBe(slugs.length);
	});

	it("each joins its page by slug, even beside a row whose name a matcher could take", () => {
		const rows: JoinRow[] = [
			...SEEDS.map((s) => ({ slug: s.slug, name: s.name, links: s.links })),
			// rows already in the directory that share a word with a #46 title
			{ slug: "trustless-work", name: "Trustless Work" },
			{
				slug: "skyhitz",
				name: "Skyhitz",
				links: { website: "https://skyhitz.io/" },
			},
			// Borderless (borderlesspayments.xyz, #20 and #22), a different company
			{
				slug: "borderless",
				name: "Borderless",
				links: { website: "https://borderlesspayments.xyz/" },
			},
			{ slug: "stellar-harness", name: "Stellar Harness" },
		];
		const index = {
			rows,
			bySlug: new Map(rows.map((r) => [r.slug, r])),
			identityOf: (r: JoinRow) => r.slug,
			byNormName: uniqueNames(rows, (r: JoinRow) => r.slug),
		};
		for (const [page, title, slug] of AWARDEES) {
			expect(SCF_SLUG_OVERRIDES[page], page).toBe(slug);
			expect(matchListingRow({ slug: page, title }, index)?.slug, page).toBe(
				slug,
			);
		}
	});
});
