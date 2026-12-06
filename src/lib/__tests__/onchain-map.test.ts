import { beforeEach, describe, expect, it } from "vitest";
import map from "../../data/onchain-map.json";
import {
	attributionsOf,
	buildContractsRegistry,
	resetContractsRegistryCache,
} from "../contracts-registry";
import {
	accountOwners,
	endedAtOf,
	leaveOutOtherOperators,
	ONCHAIN_MAP_EVIDENCE,
	type OnchainMapLink,
	orphanLosses,
	selectLinks,
	settledElsewhere,
} from "../onchain-map";
import { accountPresence, contractPresence } from "../onchain-sources";

const C1 = "CCUN4RXU5VNDHSF4S4RKV4ZJYMX2YWKOH6L4AKEKVNVDQ7HY5QIAO4UB";
const C2 = "CAWGFKEL4XSE7JHVZLFIXSDVK7HNI57VFU4OPVRV7NHECRXCZ3ZNDNTR";
const G1 = "GALLBRBQHAPW5FOVXXHYWR6J4ZDAQ35BMSNADYGBW25VOUHUYRZM4XIL";
const row = (slug: string, address: string, tier = "strong") => ({
	slug,
	address,
	tier,
});

describe("selectLinks: the on-chain map's rules", () => {
	it("keeps an address an issuer and its tokens share for each member, one tier down, issuer first", () => {
		const { kept, left } = selectLinks([
			row("usdx", C1),
			row("fxdao", C1),
			row("eurx", C1, "labelled"),
		]);
		expect(left).toEqual([]);
		expect(kept.map((k) => [k.slug, k.tier])).toEqual([
			["usdx", "labelled"],
			["fxdao", "labelled"],
			["eurx", "labelled"],
		]);
		for (const k of kept)
			expect(k.sharedWithinFamily).toEqual(["fxdao", "usdx", "eurx"]);
	});

	it("links an address two unrelated projects hold to neither", () => {
		const { kept, left } = selectLinks([
			row("allbridge", G1),
			row("estrela", G1, "labelled"),
			row("allbridge", C2),
			row("estrela", C2),
		]);
		expect(kept).toEqual([]);
		expect(left.map((l) => l.reason)).toEqual(
			Array(4).fill("linked to 2 projects outside any issuer-and-token family"),
		);
	});

	it("gives a group shared by hand to its one member", () => {
		const { kept, left } = selectLinks([
			row("stellar-disbursement-platform-sdp", G1, "labelled"),
			row("stellar-development-foundation", G1, "labelled"),
		]);
		expect(kept.map((k) => k.slug)).toEqual(["stellar-development-foundation"]);
		expect(kept[0].sharedWithinFamily).toBeUndefined();
		expect(left[0].reason).toBe(
			"shared group given to stellar-development-foundation",
		);
	});

	it("keeps strong and labelled links only; a weaker link to another project still makes the address ambiguous", () => {
		const { kept, left } = selectLinks([
			row("acta", C1, "strong"),
			row("lumagg", C2, "weaker"),
			row("phoenix", G1, "labelled"),
			row("lumagg", G1, "weaker"),
		]);
		expect(kept.map((k) => [k.slug, k.tier])).toEqual([["acta", "strong"]]);
		expect(left.map((l) => [l.row.slug, l.reason])).toEqual([
			["lumagg", "weaker tier"],
			["phoenix", "linked to 2 projects outside any issuer-and-token family"],
			["lumagg", "weaker tier"],
		]);
	});

	it("the shipped file obeys its own rules: nothing weaker, no address on two projects outside a family, a public source for every link", () => {
		const links = map.links as Array<{
			slug: string;
			address: string;
			tier: string;
			sourceUrl: string;
			sharedWithinFamily?: string[];
		}>;
		expect(links.length).toBeGreaterThan(0);
		expect(selectLinks(map.links as OnchainMapLink[]).kept).toHaveLength(
			links.length,
		);
		const bySlug = new Map<string, Set<string>>();
		for (const l of map.links) {
			expect(["strong", "labelled"]).toContain(l.tier);
			for (const e of l.evidence)
				expect(ONCHAIN_MAP_EVIDENCE as readonly string[]).toContain(e);
			expect(l.sourceUrl).toMatch(/^https:\/\//);
			bySlug.set(l.address, (bySlug.get(l.address) ?? new Set()).add(l.slug));
		}
		for (const l of links)
			if ((bySlug.get(l.address)?.size ?? 0) > 1)
				expect(l.sharedWithinFamily?.slice().sort()).toEqual(
					[...(bySlug.get(l.address) ?? [])].sort(),
				);
	});

	// 2026-12-04: the transfer protocol row held Circle's four accounts, tied
	// by the site domain it shares with circle. Circle's own account file
	// names them as Circle's, two of them the USDC and EURC issuers
	// (https://www.circle.com/.well-known/stellar.toml); its page of the
	// protocol's Stellar contracts names contracts and no account
	// (https://developers.circle.com/cctp/references/stellar-contracts).
	const CCTP = "circle-cctp-cross-chain-transfer-protocol";

	it("a product of the issuer is not one of its tokens: an account it is said to share with the family is linked to none", () => {
		const { kept, left } = selectLinks([
			row("circle", G1, "labelled"),
			row("usdc", G1, "labelled"),
			row(CCTP, G1, "labelled"),
		]);
		expect(kept).toEqual([]);
		expect(left.map((l) => l.reason)).toEqual(
			Array(3).fill("linked to 3 projects outside any issuer-and-token family"),
		);
	});

	it("the shipped file: the transfer protocol row holds its three contracts and no account, and Circle's four accounts stay with circle", () => {
		const links = map.links as OnchainMapLink[];
		const of = (slug: string, kind: string) =>
			links
				.filter((l) => l.slug === slug && l.kind === kind)
				.map((l) => l.address);
		expect(of(CCTP, "account")).toEqual([]);
		expect(of(CCTP, "contract")).toEqual([
			"CACMENFFJPJMSDAJQLX4R7K3SFZIW2LJSE3R2UMLGSWHFHS353FVXAZV",
			"CAE2G5Z77UP7GYPYGFOWFGW7C7J6I4YP2AFGSADRKQY62SYUFLPNFTXL",
			"CBZL2IH7F6BIDAA3WBNXYKIXSATJGMSW7K5P5MJ6STX5RXN47TZJDF5T",
		]);
		expect(of("circle", "account")).toEqual([
			"GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
			"GDEWOLMOPAVRTGNJVWOE6U6LHZVAWIJZVWM6PDLCFTUTJJEKSU32TO5W",
			"GDHU6WRG4IEQXM5NZ4BMPKOXHW76MZM4Y2IEMFDVXBSDP6SJY4ITNPP2",
			"GDJTEHOH3ORSNXAJCDLARTL6JQJHMBAL3EUUWZ5FDNBDF5HHUJOH5E7K",
		]);
		// the one account circle and usdc share is the USDC issuer (the token
		// rows below), and no family names the protocol
		for (const l of links)
			if (l.address.startsWith("GA5ZSEJY"))
				expect(l.sharedWithinFamily).toEqual(["circle", "usdc"]);
		expect(links.some((l) => l.sharedWithinFamily?.includes(CCTP))).toBe(false);
	});

	// 2026-12-04: a token row is one asset. It held every account of the
	// company that issues it, so usdc carried the EURC issuer and ars the PEN
	// issuer. Each keeps the account that issues its own asset, which the
	// ledger names: https://horizon.stellar.org/assets?asset_code=<code>&asset_issuer=<issuer>
	// lists the asset under that issuer, with the issuer's home domain.
	/** Token row, its asset code, the account that issues it. */
	const TOKEN_ISSUER: Array<[string, string, string]> = [
		["ars", "ARS", "GCYE7C77EB5AWAA25R5XMWNI2EDOKTTFTTPZKM2SR5DI4B4WFD52DARS"],
		["pen", "PEN", "GA4TDPNUCZPTOHB3TKUYMDCRVATXKEADH7ZEYEBWJKQKE2UBFCYNBPEN"],
		[
			"usdx",
			"USDx",
			"GAVH5ZWACAY2PHPUG4FL3LHHJIYIHOFPSIUGM2KHK25CJWXHAV6QKDMN",
		],
		[
			"eurx",
			"EURx",
			"GAVH5ZWACAY2PHPUG4FL3LHHJIYIHOFPSIUGM2KHK25CJWXHAV6QKDMN",
		],
		[
			"gbpx",
			"GBPx",
			"GAVH5ZWACAY2PHPUG4FL3LHHJIYIHOFPSIUGM2KHK25CJWXHAV6QKDMN",
		],
		["kes", "KES", "GA2MSSZKJOU6RNL3EJKH3S5TB5CDYTFQFWRYFGUJVIN5I6AOIRTLUHTO"],
		["rwf", "RWF", "GA2MSSZKJOU6RNL3EJKH3S5TB5CDYTFQFWRYFGUJVIN5I6AOIRTLUHTO"],
		["tzs", "TZS", "GA2MSSZKJOU6RNL3EJKH3S5TB5CDYTFQFWRYFGUJVIN5I6AOIRTLUHTO"],
		[
			"mxne",
			"MXNe",
			"GCQCNWT22JDLENQAVIE6DRJGHWAQ6EX2H5ABGPV55EJUPPZM5UA7KHZR",
		],
		[
			"gyen",
			"GYEN",
			"GDF6VOEGRWLOZ64PQQGKD2IYWA22RLT37GJKS2EJXZHT2VLAGWLC5TOB",
		],
		[
			"zusd",
			"ZUSD",
			"GDF6VOEGRWLOZ64PQQGKD2IYWA22RLT37GJKS2EJXZHT2VLAGWLC5TOB",
		],
		[
			"usdc",
			"USDC",
			"GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
		],
		// MYKOBO's EURC row held MYKOBO's two other accounts too.
		[
			"eurckobo",
			"EURC",
			"GAQRF3UGHBT6JYQZ7YSUYCIYWAF4T2SAA5237Q5LIQYJOHHFAWDXZ7NM",
		],
	];

	it("the shipped file: a token row holds the issuer of its own asset and no other account of the company", () => {
		const links = map.links as OnchainMapLink[];
		const accounts = (slug: string) =>
			links
				.filter((l) => l.slug === slug && l.kind === "account")
				.map((l) => l.address);
		for (const [slug, , issuer] of TOKEN_ISSUER)
			expect(accounts(slug), slug).toEqual([issuer]);
		// the company keeps every account, its tokens' issuers among them
		expect(accounts("circle")).toHaveLength(4);
		expect(accounts("anclap")).toHaveLength(3);
		expect(accounts("fxdao")).toHaveLength(2);
		expect(accounts("mykobo")).toHaveLength(3);
		// an account one row holds names no family
		const holders = new Map<string, number>();
		for (const l of links)
			holders.set(l.address, (holders.get(l.address) ?? 0) + 1);
		for (const l of links)
			if (holders.get(l.address) === 1)
				expect(l.sharedWithinFamily, `${l.slug} ${l.address}`).toBeUndefined();
	});

	// 2026-12-04: the account that issues YBX sat on soroban-governor. Its
	// home domain is script3.io, the domain of the governor's site, and the
	// public directory names it "YieldBlox DAO", the name it also gives a
	// contract on yieldblox.finance:
	// https://horizon.stellar.org/accounts/GBUYYBXWCLT2MOSSHRFCKMEDFOVSCAXNIEW424GLN666OEXHAAWBDYMX
	// https://horizon.stellar.org/assets?asset_code=YBX&asset_issuer=GBUYYBXWCLT2MOSSHRFCKMEDFOVSCAXNIEW424GLN666OEXHAAWBDYMX
	// https://github.com/stellar-expert/public-directory/blob/HEAD/accounts/GBUYYBXWCLT2MOSSHRFCKMEDFOVSCAXNIEW424GLN666OEXHAAWBDYMX.json
	const YBX_ISSUER = "GBUYYBXWCLT2MOSSHRFCKMEDFOVSCAXNIEW424GLN666OEXHAAWBDYMX";

	it("the shipped file: the YBX issuer, labelled YieldBlox DAO, is yieldblox's, and soroban-governor holds nothing", () => {
		const links = map.links as OnchainMapLink[];
		expect(
			links
				.filter((l) => l.address === YBX_ISSUER)
				.map((l) => [l.slug, l.kind, l.tier, l.label, l.evidence]),
		).toEqual([
			[
				"yieldblox",
				"account",
				"labelled",
				"YieldBlox DAO",
				["public-directory-label"],
			],
		]);
		expect(links.filter((l) => l.slug === "soroban-governor")).toEqual([]);
	});

	it("the shipped file: soroban-governor, left with no join key, gives up its stored copy of the YBX issuer", () => {
		const { accounts, write } = orphanLosses(
			"soroban-governor",
			{ accounts: [{ address: YBX_ISSUER, label: "YieldBlox DAO" }] },
			new Map(),
			accountOwners(selectLinks(map.links as OnchainMapLink[]).kept),
		);
		expect(accounts.gone.map((g) => g.to)).toEqual(["yieldblox"]);
		// an empty list here is a claim: the row was checked and holds none
		expect(write).toEqual({ accounts: [] });
	});
});

// The comet case, 2026-11-24, from the ledger: Stellar Index's comet
// registry listed three pools because they run Comet's code. Blend's
// deployer created CAS3FL6 (through Comet's factory) and BLNT's deployer
// created the other two (BLNT's own deployment record names them).
const BLEND_DEPLOYER =
	"GDJEHTBE6ZHUXSWFI642DCGLUOECLHPF3KSXHPXTSTJ7E3JF6MQ5EZYY";
const BLNT_DEPLOYER =
	"GDEA2WMOWYQ3T56A2PZH5QYYEQBAORW2AUUJYX4FFD5GDPESAICTFTAL";
const CAS3FL6 = "CAS3FL6TLZKDGGSISDBWGGPXT3NRR4DYTZD7YOD3HMYO6LTJUVGRVEAM";
const CDQMIKIH = "CDQMIKIHKA5UY3FQJ2UDTLNX3GOPD3GPNZWSPTOBVOHEUMQJQXOPC7Y3";
const CA5HX3D4 = "CA5HX3D47PQZWC2E7VWXCKH4534P2NOJEOIXAWU47MI4QV2FQUYY3FLC";
const link = (
	slug: string,
	address: string,
	evidence: string[],
	createdBy: string | null,
) => ({ slug, address, kind: "contract", tier: "strong", evidence, createdBy });

describe("leaveOutOtherOperators: code alone does not say who runs a contract", () => {
	it("a registry row created by another project's deployer is left out, the operator's own link stays", () => {
		const rows = [
			link("comet", CAS3FL6, ["protocol-registry"], BLEND_DEPLOYER),
			link("comet", CDQMIKIH, ["protocol-registry"], BLNT_DEPLOYER),
			link("comet", CA5HX3D4, ["protocol-registry"], BLNT_DEPLOYER),
			link("blend", C1, ["directory"], BLEND_DEPLOYER),
			link("blnt", CDQMIKIH, ["directory"], BLNT_DEPLOYER),
			link("blnt", CA5HX3D4, ["directory"], BLNT_DEPLOYER),
		];
		const { kept, left } = leaveOutOtherOperators(rows);
		expect(left.map((l) => [l.row.slug, l.row.address])).toEqual([
			["comet", CAS3FL6],
			["comet", CDQMIKIH],
			["comet", CA5HX3D4],
		]);
		expect(left[0].reason).toBe(
			"created by the deployer of blend, not of comet: code alone does not say who runs it",
		);
		// With the registry rows gone, the operators' links are not shared.
		expect(selectLinks(kept).kept.map((k) => `${k.slug} ${k.address}`)).toEqual(
			[`blend ${C1}`, `blnt ${CDQMIKIH}`, `blnt ${CA5HX3D4}`],
		);
	});

	it("the same rule covers a code proof: Blend's code deployed by BLNT is not Blend's", () => {
		const { left } = leaveOutOtherOperators([
			link("blend", C2, ["own-wasm-meta"], BLNT_DEPLOYER),
			link("blnt", C1, ["directory"], BLNT_DEPLOYER),
		]);
		expect(left.map((l) => l.row.address)).toEqual([C2]);
	});

	it("keeps a code-only link whose creator deployed for nobody else, for this project too, or is unknown", () => {
		const rows = [
			link("band", C1, ["protocol-registry"], G1),
			link("rozo", C2, ["protocol-registry"], BLNT_DEPLOYER),
			link("rozo", CAS3FL6, ["directory"], BLNT_DEPLOYER),
			link("blnt", CDQMIKIH, ["directory"], BLNT_DEPLOYER),
			link("comet", CA5HX3D4, ["protocol-registry"], null),
		];
		const { kept, left } = leaveOutOtherOperators(rows);
		expect(left).toEqual([]);
		expect(kept).toHaveLength(rows.length);
	});

	it("only own evidence makes a deployer a project's: another code-only or weaker link does not", () => {
		const { left } = leaveOutOtherOperators([
			link("comet", CAS3FL6, ["protocol-registry"], BLEND_DEPLOYER),
			link("blend", C1, ["own-repo-interface"], BLEND_DEPLOYER),
			{
				...link("blend", C2, ["same-deployer"], BLEND_DEPLOYER),
				tier: "weaker",
			},
		]);
		expect(left).toEqual([]);
	});

	it("the shipped file: comet holds none of the three pools, each sits with the project whose deployer created it", () => {
		const holder = (address: string) =>
			map.links.filter((l) => l.address === address).map((l) => l.slug);
		expect(map.links.filter((l) => l.slug === "comet")).toEqual([]);
		expect(holder(CAS3FL6)).toEqual(["blend"]);
		expect(holder(CDQMIKIH)).toEqual(["blnt"]);
		expect(holder(CA5HX3D4)).toEqual(["blnt"]);
		expect(
			(map.counts.left as Record<string, number>)[
				"created by the deployer of blnt, not of comet: code alone does not say who runs it"
			],
		).toBe(2);
	});

	it("the shipped file carries BLNT's deployment with ledger-proved creations, and Blend v2.1 on blend", () => {
		const blnt = map.links.filter((l) => l.slug === "blnt");
		expect(blnt.filter((l) => l.kind === "contract")).toHaveLength(9);
		for (const l of blnt) {
			expect(l.tier).toBe("strong");
			expect(l.createdLedger).toBeGreaterThan(0);
		}
		// Launch basis: the first contract of the V3 set the manifests record.
		const first = blnt
			.filter((l) => l.kind === "contract" && l.label !== "BLNT asset (SAC)")
			.sort((a, b) => (a.createdLedger ?? 0) - (b.createdLedger ?? 0))[0];
		expect([first.address, first.createdAt, first.createdLedger]).toEqual([
			CDQMIKIH,
			"2026-10-25T19:18:53Z",
			65134030,
		]);
		expect(blnt.find((l) => l.kind === "account")?.address).toBe(
			"GAP2ACGH3O6TRFAERGM4USJ6XWU3U2BFIK224JPV6NI3CUNEEEGTBTFB",
		);
		const blend = new Set(
			map.links.filter((l) => l.slug === "blend").map((l) => l.address),
		);
		for (const a of [
			"CCS4AZ5ORM6VLLPJTJUFRNXWBMHOO3L5WHHRPL2ZMILE35ZDMQFHOQMJ",
			"CACUXRNBUFV7BFPKUDLVJFQI6H7EHHNSJPOFJSCWJCYUUYMORM6C63AL",
			"CASYAKK3SHDN6S2E6IUOBVRXT3KKPVQCVQO4GNBDTVE6XZQQMW4UMIHE",
		])
			expect(blend.has(a), a).toBe(true);
	});

	// 2026-12-04: /api/contracts listed two of these three under their repos
	// (source-matched) with no project, since neither row lists a repo. Each
	// is named in the "mainnet" table of the project's own README (the
	// pinned line), every function the deployed code exports is defined in
	// that repo at that commit, and its creator made no other project's
	// contracts.
	it("the shipped file gives chimpdao and the-signal their own mainnet contracts, each a code proof with its creation ledger", () => {
		const of = (slug: string) =>
			map.links
				.filter((l) => l.slug === slug)
				.map((l) => [
					l.address,
					`${l.kind} ${l.tier}`,
					l.evidence[0],
					l.createdAt,
					l.createdLedger,
					l.sourceUrl,
				]);
		const chimp =
			"https://github.com/consulting-manao/chimpdao-contracts/blob/b2e0c3c38f24b1cc65c29c26246f19fc8aaad6db/README.md";
		expect(of("chimpdao")).toEqual([
			[
				"CCTPN4LRCNJBLC3VVEYET7MRLQHSAAXTQG4YBG7W3HORHZFHJIIQ7BLO",
				"contract strong",
				"own-repo-interface",
				"2026-02-27T12:40:23Z",
				61422614,
				`${chimp}#L88`,
			],
			[
				"CCWQBP7UOTSHMNEVE2P2DCLNI37CFA4WNPMUBNES5BH7QEEEUBXL7Y5Z",
				"contract strong",
				"own-repo-interface",
				"2026-02-27T12:16:05Z",
				61422364,
				`${chimp}#L87`,
			],
		]);
		expect(of("the-signal")).toEqual([
			[
				"CDZSYODEHRJPMN63RDARHEH5NUOXWC76MFM67MEAZYOWY2YJC34OS2Z4",
				"contract strong",
				"own-repo-interface",
				"2026-07-24T23:08:56Z",
				63632741,
				"https://github.com/thesignalhub/escrow-stellar/blob/3ef3aedacfea6b26d26732aeb18fe420ac6829c3/README.md#L11",
			],
		]);
		// links added by hand keep the file's own counts and order true
		const tally: Record<string, number> = {};
		for (const l of map.links)
			tally[`${l.kind} ${l.tier}`] = (tally[`${l.kind} ${l.tier}`] ?? 0) + 1;
		expect(map.counts.links).toBe(map.links.length);
		expect(map.counts.byKindAndTier).toEqual(tally);
		const key = (l: (typeof map.links)[number]) =>
			[l.slug, l.kind, l.address] as const;
		const sorted = [...map.links].sort((a, b) => {
			const [x, y] = [key(a), key(b)];
			return (
				x[0].localeCompare(y[0]) ||
				x[1].localeCompare(y[1]) ||
				x[2].localeCompare(y[2])
			);
		});
		expect(map.links.map((l) => l.address)).toEqual(
			sorted.map((l) => l.address),
		);
	});
});

describe("settledElsewhere: a row with no join key loses only what another row now holds", () => {
	it("removes the contracts a seed or the map gives to another row and keeps the rest", () => {
		const owner = new Map([
			[CAS3FL6, "blend"],
			[CDQMIKIH, "blnt"],
			[C1, "comet"],
		]);
		const stored = [
			{ address: CAS3FL6, label: null },
			{ address: CDQMIKIH, label: null },
			{ address: C1, label: "own" },
			{ address: C2, label: "nobody holds it" },
		];
		const { keep, gone } = settledElsewhere("comet", stored, owner);
		expect(keep.map((c) => c.address)).toEqual([C1, C2]);
		expect(gone.map((g) => [g.contract.address, g.to])).toEqual([
			[CAS3FL6, "blend"],
			[CDQMIKIH, "blnt"],
		]);
	});
	it("leaves a malformed stored entry where it is", () => {
		const { keep, gone } = settledElsewhere(
			"comet",
			[{ address: undefined }, {}],
			new Map([[C1, "blend"]]),
		);
		expect(keep).toHaveLength(2);
		expect(gone).toEqual([]);
	});
});

// The orphan pass removed a moved contract and nothing else, so an account
// the map moved to another row stayed on a row left with no join key, served
// by both.
describe("orphanLosses: what a row with no join key gives up", () => {
	const G2 = "GBUYYBXWCLT2MOSSHRFCKMEDFOVSCAXNIEW424GLN666OEXHAAWBDYMX";
	const G3 = "GAQRF3UGHBT6JYQZ7YSUYCIYWAF4T2SAA5237Q5LIQYJOHHFAWDXZ7NM";
	const account = (slug: string, address: string, family?: string[]) => ({
		slug,
		address,
		kind: "account" as const,
		...(family ? { sharedWithinFamily: family } : {}),
	});
	const owners = accountOwners([
		account("maker", G1),
		account("product", G2),
		// an issuer and its token share the issuer account: no single owner
		account("issuer", G3, ["issuer", "token"]),
		account("token", G3, ["issuer", "token"]),
		{ slug: "product", address: C1, kind: "contract" },
	]);

	it("names one owner for an account one row holds, none for a family's shared account or a contract", () => {
		expect([...owners]).toEqual([
			[G1, "maker"],
			[G2, "product"],
		]);
	});

	it("an account the map gives to another row leaves; its own, a shared one and an unknown one stay", () => {
		const { accounts, contracts, write } = orphanLosses(
			"maker",
			{
				contracts: [],
				accounts: [
					{ address: G2, label: "the product's" },
					{ address: G1 },
					{ address: G3 },
					{ address: "GUNKNOWN" },
				],
			},
			new Map(),
			owners,
		);
		expect(accounts.gone.map((g) => [g.contract.address, g.to])).toEqual([
			[G2, "product"],
		]);
		expect(contracts.gone).toEqual([]);
		// only the list that changed is written
		expect(write).toEqual({
			accounts: [{ address: G1 }, { address: G3 }, { address: "GUNKNOWN" }],
		});
	});

	it("a moved contract still leaves, and a row that stored no account list is not handed an empty one", () => {
		const { write } = orphanLosses(
			"comet",
			{ contracts: [{ address: CAS3FL6 }, { address: C2 }] },
			new Map([[CAS3FL6, "blend"]]),
			owners,
		);
		expect(write).toEqual({ contracts: [{ address: C2 }] });
	});

	it("plans no write when nothing leaves, or when the row holds no block", () => {
		expect(
			orphanLosses("maker", { accounts: [{ address: G1 }] }, new Map(), owners)
				.write,
		).toBeNull();
		expect(orphanLosses("maker", null, new Map(), owners).write).toBeNull();
	});
});

describe("endedAtOf: could-not-check never ends an address", () => {
	const now = "2026-11-24T06:00:00.000Z";
	it("ends an address read absent on the day it was first read so", () => {
		expect(endedAtOf(null, "absent", now)).toBe(now);
		expect(endedAtOf("2026-11-17T06:00:00.000Z", "absent", now)).toBe(
			"2026-11-17T06:00:00.000Z",
		);
	});
	it("keeps what the row holds when it could not check, and clears on present", () => {
		expect(endedAtOf(null, null, now)).toBeNull();
		expect(endedAtOf("2026-11-17T06:00:00.000Z", null, now)).toBe(
			"2026-11-17T06:00:00.000Z",
		);
		expect(endedAtOf("2026-11-17T06:00:00.000Z", "present", now)).toBeNull();
	});
});

describe("existence readers", () => {
	const rpc =
		(listed: (keys: string[]) => string[], ok = true): typeof fetch =>
		async (_url, init) => {
			const { params } = JSON.parse(String(init?.body));
			return new Response(
				JSON.stringify(
					ok
						? {
								result: {
									latestLedger: 1,
									entries: listed(params.keys).map((key) => ({ key, xdr: "" })),
								},
							}
						: { error: { code: -1 } },
				),
			);
		};
	it("reads a contract the RPC does not list as absent", async () => {
		const got = await contractPresence(
			[C1, C2],
			"http://rpc",
			rpc((keys) => keys.slice(0, 1)),
		);
		expect([...(got ?? [])]).toEqual([
			[C1, "present"],
			[C2, "absent"],
		]);
	});
	it("is could-not-check when the RPC fails or lists none of several (the instrument, not the chain)", async () => {
		expect(
			await contractPresence(
				[C1, C2],
				"http://rpc",
				rpc(() => [], false),
			),
		).toBeNull();
		expect(
			await contractPresence(
				[C1, C2],
				"http://rpc",
				rpc(() => []),
			),
		).toBeNull();
	});
	it("reads Horizon's 404 as absent and any other failure as could-not-check", async () => {
		const horizon =
			(status: number, body: unknown = {}): typeof fetch =>
			async () =>
				new Response(JSON.stringify(body), { status });
		expect(await accountPresence(G1, horizon(200, { account_id: G1 }))).toBe(
			"present",
		);
		expect(await accountPresence(G1, horizon(404))).toBe("absent");
		expect(await accountPresence(G1, horizon(503))).toBeNull();
		expect(
			await accountPresence(G1, horizon(200, { account_id: "G" })),
		).toBeNull();
	});
});

describe("/api/contracts serves the map's contracts through the project rows", () => {
	beforeEach(() => resetContractsRegistryCache());
	const mapped = (
		slug: string,
		address: string,
		extra: Record<string, unknown> = {},
	) => ({
		slug,
		name: slug.toUpperCase(),
		onchain: {
			asOf: "2026-11-24T06:00:00.000Z",
			contracts: [
				{
					address,
					label: null,
					tier: "strong",
					evidence: ["own-repo-interface"],
					sourceUrl: `https://github.com/${slug}/contracts`,
					createdAt: "2026-06-30T07:17:02.000Z",
					createdLedger: 63262178,
					dateBasis: "creation proved in the ledger",
					endedAt: null,
					...extra,
				},
			],
		},
	});
	// biome-ignore lint/suspicious/noExplicitAny: mock payload
	const payloadOf = (repos: any[], projects: any[]): any => ({
		find: async ({ collection }: { collection: string }) => {
			const docs =
				collection === "repos"
					? repos
					: collection === "projects"
						? projects
						: [];
			return { docs, totalDocs: docs.length };
		},
	});

	it("a contract two projects hold outside one family is never attributed", () => {
		const a = attributionsOf(
			[mapped("acta", C1), mapped("kindfi", C1)],
			"contracts",
		);
		expect(a.has(C1)).toBe(false);
		// Two rows that name different families do not make one family.
		const b = attributionsOf(
			[
				mapped("fxdao", C1, { sharedWithinFamily: ["fxdao", "usdx"] }),
				mapped("ondo", C1, { sharedWithinFamily: ["ondo", "usdy"] }),
			],
			"contracts",
		);
		expect(b.has(C1)).toBe(false);
	});

	it("lists a mapped contract no repo names as its own row, and a family contract once, under the issuer", async () => {
		const fam = { tier: "labelled", sharedWithinFamily: ["fxdao", "usdx"] };
		const { contracts, total } = await buildContractsRegistry(
			payloadOf(
				[],
				[
					mapped("acta", C2),
					mapped("usdx", C1, fam),
					mapped("fxdao", C1, fam),
					mapped("kindfi", G1.replace("G", "C")),
					mapped("other", G1.replace("G", "C")),
				],
			),
			{ limit: 10 },
		);
		expect(total).toBe(2);
		const acta = contracts.find((c) => c.contractId === C2);
		expect(acta?.contractBasis).toBe("onchain-map");
		expect(acta?.project?.slug).toBe("acta");
		expect(acta?.repo).toBeNull();
		expect(acta?.attribution).toMatchObject({
			tier: "strong",
			evidence: ["own-repo-interface"],
			createdLedger: 63262178,
			endedAt: null,
		});
		const fx = contracts.find((c) => c.contractId === C1);
		expect(fx?.project?.slug).toBe("fxdao");
		expect(fx?.attribution?.sharedWithinFamily).toEqual(["fxdao", "usdx"]);
	});

	it("a repo row whose contract the map holds keeps its row and gains the attribution", async () => {
		const { contracts, total } = await buildContractsRegistry(
			payloadOf(
				[
					{
						fullName: "acta-team/contracts",
						url: "https://github.com/acta-team/contracts",
						mainnetContractId: C2,
						mainnetContractBasis: "source-matched",
						projectSlug: "acta",
					},
				],
				[mapped("acta", C2)],
			),
		);
		expect(total).toBe(1);
		expect(contracts[0].contractBasis).toBe("source-matched");
		expect(contracts[0].repo?.fullName).toBe("acta-team/contracts");
		expect(contracts[0].attribution?.tier).toBe("strong");
	});
});
