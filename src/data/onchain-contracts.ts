/**
 * Hand-verified on-chain join keys for directory projects: mainnet Soroban
 * contract addresses and issued assets, seeded ONLY from each project's own
 * primary sources (deployment manifests, READMEs, canonical issuer accounts).
 * A wrong link here silently misattributes on-chain activity, so entries
 * require a source URL and never come from memory or third-party guesses.
 *
 * Consumed by scripts/data/enrich-onchain-projects.ts, which reads each
 * contract's newest event, ledgers with an event and TTL state and each
 * asset's holders, supply and newest movement (src/lib/onchain-sources.ts)
 * and writes projects.onchain.
 *
 * Growth levers (deliberate, verified-only):
 *  - repos' codeVerified.mainnetContractId (README-claimed + echo-verified)
 *    merges automatically at enrich time — no entry needed here.
 *  - new flagship entries land here with their manifest/README URL.
 */

export interface OnchainSeed {
	/** Directory project slug (must exist — enrich verifies before writing). */
	slug: string;
	contracts?: Array<{
		address: string;
		/** Human label from the project's own naming (manifest key, README). */
		label: string;
		/** Primary source for this address when it is not the seed's source. */
		source?: string;
		/** owner/name of the GitHub repo whose code this contract runs, for a
		 * contract whose WASM carries no build metadata (SEP-55 source_repo)
		 * and so has nothing for an attestation to check. Hand-verified like
		 * the address: say in a comment what names the repo, and when. A
		 * contract with build metadata needs none; the lane reads it. */
		sourceRepo?: string;
		/** A token contract: "sac" for a classic asset's Stellar Asset Contract,
		 * "sep41" for a Soroban token. Its events are mostly holders moving the
		 * token, which anyone can do, so they never show the project active;
		 * new supply does. A SAC's instance can be created by anyone, so its
		 * writes do not count either. */
		token?: "sac" | "sep41";
	}>;
	asset?: { code: string; issuer: string };
	/** Primary source the addresses were read from. */
	source: string;
}

/**
 * Contracts that a repo link would file under a row whose product they are
 * not. A repo is linked to a row by its organisation, an organisation can
 * have several products, and nothing mechanical tells them apart: each entry
 * is a curator's reading, with what settles it and the day it was read. The
 * on-chain lane holds the address back from that row and no other join of
 * the row. (A deployment retraction in DEPLOYMENT_VERIFIED does the same for
 * the address its note names.) Drop an entry once the repo is linked to the
 * row its product has.
 */
export const ONCHAIN_NOT_THIS_ROW: Array<{
	slug: string;
	address: string;
	repo: string;
	note: string;
	checkedAt: string;
}> = [
	{
		slug: "untangled",
		address: "CA7IBD266HIHFDUIBZLPIAITJUA3DVY4JAG6K3QMGBKLZCXXLP5E2F7A",
		repo: "untangledfinance/oz-policy-builder",
		note: "the OpenZeppelin smart-account policy builder (npm @crediolabs/policy-synth) is CredioLabs.AI's, which has its own row, crediolabs-ai, described there as by the Untangled team and a distinct product; that row lists no repo, so this one stayed linked to untangled, the lending and vault product",
		checkedAt: "2026-11-22",
	},
];

export const ONCHAIN_SEEDS: OnchainSeed[] = [
	{
		// Circle's CCTP contracts on Stellar mainnet (its own reference page,
		// read 2026-11-11; getLedgerEntries finds all three live). READMEs that
		// route USDC through CCTP cite them: lightsail-network's
		// crossmesh-ingress-contracts names the CctpForwarder, and a citation
		// is not a deployment of the citing project.
		slug: "circle-cctp-cross-chain-transfer-protocol",
		contracts: [
			{
				address: "CAE2G5Z77UP7GYPYGFOWFGW7C7J6I4YP2AFGSADRKQY62SYUFLPNFTXL",
				label: "TokenMessengerMinter",
			},
			{
				address: "CACMENFFJPJMSDAJQLX4R7K3SFZIW2LJSE3R2UMLGSWHFHS353FVXAZV",
				label: "MessageTransmitter",
			},
			{
				address: "CBZL2IH7F6BIDAA3WBNXYKIXSATJGMSW7K5P5MJ6STX5RXN47TZJDF5T",
				label: "CctpForwarder",
			},
		],
		source: "https://developers.circle.com/cctp/references/stellar-contracts",
	},
	{
		// kalepail/KALE-sc README "Network | MAINNET" table (verified 2026-09-05):
		// farm contract CDL74…, asset KALE:GBDVX4…, SAC CB23…. stellar.expert
		// shows the asset at 11,272 holders and 83M payments (domain kalepail.com);
		// the row (prominence 90) had an empty onchain block until this entry.
		slug: "kale",
		contracts: [
			{
				address: "CDL74RF5BLYR2YBLCCI7F5FB6TPSCLKEJUBSD2RSVWZ4YHF3VMFAIGWA",
				label: "KALE farm contract",
			},
			{
				address: "CB23WRDQWGSP6YPMY4UV5C4OW5CBTXKYN3XEATG7KJEZCXMJBYEHOUOV",
				label: "KALE token (SAC)",
				token: "sac",
			},
		],
		asset: {
			code: "KALE",
			issuer: "GBDVX4VELCDSQ54KQJYTNHXAHFLBCA77ZY2USQBM4CSHTTV7DME7KALE",
		},
		source: "https://github.com/kalepail/KALE-sc#readme",
	},
	{
		// blend-capital/blend-utils mainnet.contracts.json (verified 2026-07-20)
		// sourceRepo, both v1 contracts. Their WASM carries only rsver and
		// rssdkver (RPC read, 2026-11-22), so no attestation can name a repo;
		// the v2 pool below names its repo in its own build. What names
		// blend-capital/blend-contracts, checkable today: its releases
		// v1.0.0_pool-factory_v1.0.0.wasm (2,898 bytes) and
		// v1.0.0_backstop_v1.0.0.wasm (27,518 bytes), published 2024-05-01
		// the day before both contracts were created, are byte for byte the
		// length of the deployed code (WASM sha256 0287f4ad7350… and
		// 62f61b32fff9…; GitHub releases API and getLedgerEntries,
		// 2026-11-22). The release files' own sha256 was not compared. The
		// explorer's build validation named the same repo for both in the
		// lane's last reading before that API went paid (2026-11-03).
		slug: "blend",
		contracts: [
			{
				address: "CCZD6ESMOGMPWH2KRO4O7RGTAPGTUPFWFQBELQSS7ZUK63V3TZWETGAG",
				label: "pool factory",
				sourceRepo: "blend-capital/blend-contracts",
			},
			{
				address: "CAO3AGAMZVRMHITL36EJ2VZQWKYRPWMQAPDQD5YEOF3GIF7T44U4JAL3",
				label: "backstop",
				sourceRepo: "blend-capital/blend-contracts",
			},
			{
				address: "CAJJZSGMMM3PD7N33TAPHGBUGTB43OC73HVIK2L2G6BNGGGYOSSYBXBD",
				label: "Fixed V2 pool",
			},
			{
				address: "CD25MNVTZDL4Y3XBCPCJXGXATV5WUHHOWMYFF4YBEGU5FCPGMYTVG5JY",
				label: "BLND token (SAC)",
				token: "sac",
			},
			// 2026-11-24: the manifest's "comet" key, the BLND:USDC pool Blend's
			// v1 and v2 backstops hold as their backstop token (Blend's docs list
			// it under "Blend Adjacent Smart Contracts"). Blend's deployer
			// GDJEHTBE6ZHUXSWFI642DCGLUOECLHPF3KSXHPXTSTJ7E3JF6MQ5EZYY created it
			// through Comet's factory CA2LVIPU... (new_c_pool, tx 11a2fe3e...,
			// ledger 51499545, 2024-05-02). It sat on the comet row only because
			// Stellar Index's comet registry lists every pool running Comet's
			// code. Drained 2026-08-25 (incident comet-2026-08-backstop-drain).
			{
				address: "CAS3FL6TLZKDGGSISDBWGGPXT3NRR4DYTZD7YOD3HMYO6LTJUVGRVEAM",
				label: "comet (BLND:USDC backstop pool, v1 and v2)",
			},
			// Blend v2.1, listed by Blend's own docs (blend-capital/docs-v2
			// mainnet-deployments.md, "v2.1 Mainnet Smart Contract Addresses",
			// added 2026-10-07). All three were created on 2026-09-30 by
			// GCDCMUEJDUWPXXXKYN6CMUCFRTNYJJEHKZUYE6SRSIMN7BERASCHDREB, an account
			// opened that day and locked (master weight 0) on 2026-10-05; its last
			// contract runs zenith-protocols/pool-status-admin v0.1.0 (release
			// asset sha256 3dcd913e...). Each creation was found in its ledger's
			// metadata (archive RPC). The backstop and factory run Blend v2's
			// unchanged code (same WASM as CAQQR5SW... and CDSYOAVX...); the pool
			// runs Comet v1.1.0, made through the deployer's own Comet factory.
			{
				address: "CCS4AZ5ORM6VLLPJTJUFRNXWBMHOO3L5WHHRPL2ZMILE35ZDMQFHOQMJ",
				label: "v2.1 backstop",
				source:
					"https://github.com/blend-capital/docs-v2/blob/ef36127c56f24b97112d5aa7fd7f895bb51508dd/mainnet-deployments.md",
			},
			{
				address: "CACUXRNBUFV7BFPKUDLVJFQI6H7EHHNSJPOFJSCWJCYUUYMORM6C63AL",
				label: "v2.1 pool factory",
				source:
					"https://github.com/blend-capital/docs-v2/blob/ef36127c56f24b97112d5aa7fd7f895bb51508dd/mainnet-deployments.md",
			},
			{
				address: "CASYAKK3SHDN6S2E6IUOBVRXT3KKPVQCVQO4GNBDTVE6XZQQMW4UMIHE",
				label: "v2.1 Comet v1.1 BLND:USDC pool (backstop token)",
				source:
					"https://github.com/blend-capital/docs-v2/blob/ef36127c56f24b97112d5aa7fd7f895bb51508dd/mainnet-deployments.md",
			},
		],
		source:
			"https://github.com/blend-capital/blend-utils/blob/main/mainnet.contracts.json",
	},
	{
		// BLNT-Protocol/blnt-contracts-v3 at 771059f6 (read 2026-11-24): the
		// README's "Canonical mainnet addresses" table, backed by
		// deployments/mainnet-v3-{token,comet,core,fixed-pool,lockup-backfill}.json,
		// which name the deployer GDEA2WMOWYQ3T56A2PZH5QYYEQBAORW2AUUJYX4FFD5GDPESAICTFTAL
		// and every creation transaction; each creation was found in its
		// ledger's metadata (archive RPC). Labels are the table's. The WASM of
		// the emitter, pool factory, backstop and Fixed pool is byte for byte
		// BLNT's own v3.0.2 release files (sha256 of the release assets; the
		// emitter and pool hashes also carry GitHub attestations to that repo);
		// the backfill and lockup backfill match their own repos' releases; the
		// two Comet pools run CometDEX/comet-contracts-v1 v1.1.0. The issuer
		// GAP2ACGH... sets home_domain blnt.trade, whose toml lists it, and is
		// locked. Left out on purpose: the YieldBlent pool CAUTPSQD... (made
		// from BLNT's factory, but run by GDJSH2NU..., the manifest's
		// operator), two other pools made from the factory on 2026-11-18, and
		// the oracles the pools read (CCVTVW2C... dates from 2025, CDN7JD6S...
		// was created by the YieldBlent operator).
		slug: "blnt",
		contracts: [
			{
				address: "CCBNWP5L7ZSXA3DBWCMFAVKFVRW3ZHWO7B5J557W42O64DDZNPJP7VDS",
				label: "BLNT asset (SAC)",
				token: "sac",
			},
			{
				address: "CDSO6FQSBJ3U3AJHBNNLHHKSMKTTDDN3GLGF3KZTMXBFV7SVB43ZJERT",
				label: "Emitter",
			},
			{
				address: "CAKLFWAHB2RIYRBSPUL6EH43AIQ5ILBEM7HTMWYSJRL7PHZQ676KMCV5",
				label: "Pool factory",
			},
			{
				address: "CAHCUKBPTW5DR5RNXOHCTJD5U76A6EEZXYZAQFRQEEQRXQ3CRUZ6Z3MO",
				label: "Backstop",
			},
			{
				address: "CANIE64BDFKLHROLOIY2KTQVBWUZNUKZP75DLXC272QM7TIN5N3M4LVA",
				label: "BLNT backfill",
			},
			{
				address: "CBNRUFL5KYTT7TQMYKRMHQU5KY4LDQEUVXLI6ECKJU7OJGHC3OLGJFBV",
				label: "Supplemental lockup backfill",
			},
			{
				address: "CACSQWCMKG45TUHCQ3LXHOB7YEEJH4W376ZHQPXH2IZ3TE4NJHFZMCY7",
				label: "Fixed Pool V3",
			},
			{
				address: "CDQMIKIHKA5UY3FQJ2UDTLNX3GOPD3GPNZWSPTOBVOHEUMQJQXOPC7Y3",
				label: "BLNT:USDC Comet V1.1 LP",
			},
			{
				address: "CA5HX3D47PQZWC2E7VWXCKH4534P2NOJEOIXAWU47MI4QV2FQUYY3FLC",
				label: "BLNT:XLM Comet V1.1 LP",
			},
		],
		asset: {
			code: "BLNT",
			issuer: "GAP2ACGH3O6TRFAERGM4USJ6XWU3U2BFIK224JPV6NI3CUNEEEGTBTFB",
		},
		source:
			"https://github.com/BLNT-Protocol/blnt-contracts-v3/blob/771059f6dd232fd35ea29b7b2a987f0e13bb2372/README.md#canonical-mainnet-addresses",
	},
	{
		// Roles from the owner's own deployment manifests (Raven sls-085,
		// re-verified 2026-10-08): soroswap/core lists the AMM router under
		// ids.router, soroswap/aggregator lists the aggregator under
		// ids.aggregator. The router was labelled "aggregator router" from a
		// product description; a label comes from the manifest key, never prose.
		slug: "soroswap",
		contracts: [
			{
				address: "CAG5LRYQ5JVEUI5TEID72EYOVX44TTUJT5BQR2J6J77FH65PCCFAJDDH",
				label: "amm router",
			},
			{
				address: "CAYP3UWLJM7ZPTUKL6R6BFGTRWLZ46LRKOXTERI2K6BIJAWGYY62TXTO",
				label: "aggregator",
			},
		],
		source:
			"https://github.com/soroswap/core/blob/42483fc4c1fc65d1a64b4b460383a3d937cf45e7/public/mainnet.contracts.json + https://github.com/soroswap/aggregator/blob/82c15fd2483ed9a7ba7132fb2499147650a5286b/public/mainnet.contracts.json",
	},
	{
		// reflector-network/reflector-contract README (verified 2026-07-20)
		slug: "reflector",
		contracts: [
			{
				address: "CAFJZQWSED6YAWZU3GWRTOCNPPCGBN32L7QV43XX5LZLFTK6JLN34DLN",
				label: "price oracle",
			},
			{
				// A Stellar Asset Contract, not an oracle: getLedgerEntries
				// (2026-11-11) reads a stellar-asset executable whose metadata is
				// XRF:GCHI6I3X62ND5XUMWINNNKXS2HPYZWKFQBZZYBSMHJ4MIP2XJXSZTXRF, the
				// token the README's paid access burns (issuer home_domain
				// reflector.network).
				address: "CBLLEW7HD2RWATVSMLAGWM4G3WCHSHDJ25ALP4DI6LULV5TU35N2CIZA",
				label: "XRF token (SAC)",
				token: "sac",
			},
			// Reflector's two other public mainnet oracles (2026-11-11): its
			// orchestrator config (network pubnet) lists them as type oracle with
			// dataSource pubnet and forex, Stellar's oracle-providers page names
			// them Stellar Mainnet DEX and fiat exchange rates, and
			// getLedgerEntries finds both live, running the same wasm as
			// CAFJZQWS.
			{
				address: "CALI2BYU2JE6WVRUFYTS6MSBNEHGJ35P4AVCZYF3B6QOE3QKOB2PLE6M",
				label: "price oracle (Stellar DEX)",
				source: "https://orchestrator.reflector.network/config",
			},
			{
				address: "CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC",
				label: "price oracle (fiat FX rates)",
				source: "https://orchestrator.reflector.network/config",
			},
		],
		source:
			"https://github.com/reflector-network/reflector-contract/blob/master/README.md",
	},
	{
		// Canonical AQUA issuer (aqua.network stellar.toml; supply cross-checked
		// against the published 100B cap via stellar.expert, 2026-07-20)
		slug: "aquarius",
		asset: {
			code: "AQUA",
			issuer: "GBNZILSTVQZ4R7IKQDGHYGY2QXL5QOFJYQMXPKWRRM5PAV7Y4M67AQUA",
		},
		source: "https://aqua.network/.well-known/stellar.toml",
	},
	{
		// Circle's canonical Stellar USDC issuer (circle.com stellar.toml)
		slug: "circle",
		asset: {
			code: "USDC",
			issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
		},
		source: "https://www.circle.com/.well-known/stellar.toml",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "allbridge",
		contracts: [
			{
				address: "CBQ6GW7QCFFE252QEVENUNG45KYHHBRO4IZIWFJOXEFANHPQUXX5NFWV",
				label: "Main Bridge Contract (Stellar)",
			},
			{
				address: "CAOTMWRKNMV5GWSVOMWCTCM5ZZFEQFUSWNLCZXA2KAXD4YG5A4DIPNFT",
				label: "Liquidity Pool: USDC (Stellar)",
			},
		],
		source:
			"https://docs-core.allbridge.io/product/how-does-allbridge-core-work/allbridge-core-contracts.md",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "phoenix",
		contracts: [
			{
				address: "CB4SVAWJA6TSRNOJZ7W2AWFW46D5VR4ZMFZKDIKXEINZCZEGZCJZCKMI",
				label: "FACTORY_ADDRESS",
			},
			{
				address: "CCLZRD4E72T7JCZCN3P7KNPYNXFYKQCL64ECLX7WP5GNVYPYJGU2IO2G",
				label: "MULTIHOP_ADDRESS",
			},
			{
				address: "CDEGWCGEMNFZT3UUQD7B4TTPDHXZLGEDB6WIP4PWNTXOR5EZD34HJ64O",
				label: "VESTING_ADDRESS",
			},
			{
				address: "CD5XNKK3B6BEF2N7ULNHHGAMOKZ7P6456BFNIHRF4WNTEDKBRWAE7IAA",
				label: "PHO_USDC_POOL_ADDRESS",
			},
			{
				address: "CBCZGGNOEUZG4CAAE7TGTQQHETZMKUT4OIPFHHPKEUX46U4KXBBZ3GLH",
				label: "XLM_PHO_POOL_ADDRESS",
			},
			{
				address: "CBHCRSVX3ZZ7EGTSYMKPEFGZNWRVCSESQR3UABET4MIW52N4EVU6BIZX",
				label: "XLM_USDC_POOL_ADDRESS",
			},
			{
				address: "CBISULYO5ZGS32WTNCBMEFCNKNSLFXCQ4Z3XHVDP4X4FLPSEALGSY3PS",
				label: "XLM_EURC_POOL_ADDRESS",
			},
		],
		source:
			"https://raw.githubusercontent.com/Phoenix-Protocol-Group/phoenix-contracts/main/scripts/upgrade_mainnet.sh",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "defindex",
		contracts: [
			{
				address: "CDKFHFJIET3A73A2YN4KV7NSV32S6YGQMUFH3DNJXLBWL4SKEGVRNFKI",
				label: "defindex_factory",
			},
			{
				address: "CDB2WMKQQNVZMEBY7Q7GZ5C7E7IAFSNMZ7GGVD6WKTCEWK7XOIAVZSAP",
				label: "usdc_blend_autocompound_fixed_strategy",
			},
			{
				address: "CC5CE6MWISDXT3MLNQ7R3FVILFVFEIH3COWGH45GJKL6BD2ZHF7F7JVI",
				label: "eurc_blend_autocompound_fixed_strategy",
			},
			{
				address: "CDPWNUW7UMCSVO36VAJSQHQECISPJLCVPDASKHRC5SEROAAZDUQ5DG2Z",
				label: "xlm_blend_autocompound_fixed_strategy",
			},
			{
				address: "CCBTSHPUVNKCT5V675AAVYNANHXBU26PTZK2QLS7ZLFNYRJZT5HW3VL6",
				label: "usdc_blend_autocompound_etherfuse_strategy",
			},
			{
				address: "CAZ3LLLKPWEOVK6K4G5NCQ2VXWABLFIPKKNMN5GLKMZKEN7JSKTEMIKN",
				label: "cetes_blend_autocompound_etherfuse_strategy",
			},
			{
				address: "CA3SO5RRKOONAPWVR5XY6CMOYZGN4M4QKVIGX5DFRIIJUJW2SFSELBXL",
				label: "ustry_blend_autocompound_etherfuse_strategy",
			},
			{
				address: "CDSCVJHJWUZQMR64FVK3XMND5NKSN7Z23KPRCHKFHVGOEJBWPVH5B5XA",
				label: "tesouro_blend_autocompound_etherfuse_strategy",
			},
		],
		source:
			"https://raw.githubusercontent.com/paltalabs/defindex/main/public/mainnet.contracts.json",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "etherfuse",
		asset: {
			code: "CETES",
			issuer: "GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC",
		},
		source: "https://etherfuse.com/.well-known/stellar.toml",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "rozo",
		contracts: [
			{
				address: "CAC5SKP5FJT2ZZ7YLV4UCOM6Z5SQCCVPZWHLLLVQNQG2RWWOOSP3IYRL",
				label: "Rozo Intents V1 Contract (Stellar Mainnet)",
			},
		],
		source:
			"https://raw.githubusercontent.com/RozoAI/rozo-intents-contracts/main/README.md",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "velo",
		asset: {
			code: "VELO",
			issuer: "GDM4RQUQQUVSKQA7S6EM7XBZP3FCGH4Q7CL6TABQ7B2BEJ5ERARM2M5M",
		},
		source: "https://velo.org/.well-known/stellar.toml",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "huma",
		contracts: [
			{
				address: "CBQHYENQ7ANK5UEUOGEL5CMLZV3LUPS4IVR3EHXMMVYQTNMFOGPTLXBC",
				label: "ContractFactory",
			},
			{
				address: "CAXZGMU3EHOHGXGXDJWVPG5PIVC2DCZQ2JO2YI3RGSM4OQK7ZIQ46FV5",
				label: "HumaConfig",
			},
			{
				address: "CAADAYJOZF5HXPVZXBXA3PLCU7OSRW34OKVXG2676KAGZVZBI6EYQ73L",
				label: "PoolStorage",
			},
			{
				address: "CBFX4CMIWVOVFTJCRC5BYTBOXBZVJXNUI2D5UWM6WP4J2VBXRFYV4YQC",
				label: "PoolManager",
			},
			{
				address: "CDVJY4NLTSKNLHO2JIRKDERE366WYG3OSJY42VOLI7DBAX4X5Q2BY75O",
				label: "Pool",
			},
			{
				address: "CCXOG76F7A67FHR5OVJPGUVLHF55VOYJZADWEQDDMVLR66R3ODNRAIEP",
				label: "CreditStorage",
			},
			{
				address: "CBX7MQGXQN6DHGDDRARUH266PIIDTFB5H5HVFPFL365V2JJPX2OWZOZT",
				label: "CreditManager",
			},
			{
				address: "CC34OGI32WJDSGFES3HWSETSKPN5BQLDEYFHFTDVTUEL2HZLJG5M2UAJ",
				label: "Credit",
			},
			{
				address: "CDJ6AO57ZWBIDITDN32URXYQY6MTSFBNF6OFOCENRDE2MUB67UZKLKDP",
				label: "Junior/Senior Tranche (docs list one address for both)",
			},
		],
		source: "https://docs.huma.finance/ecosystem-resources/smart-contracts",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "untangled",
		contracts: [
			{
				address: "CBLC4NWJPBHWPXDL4TTXDZJLVZ2JFWMVZHQNI4MLZRNKYGIKGX6K4DMA",
				label: "USDyc Vault",
			},
		],
		source:
			"https://raw.githubusercontent.com/untangledfinance/untangled-docs/master/docs/Intro/03.Addresses.md",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "peridot-finance",
		contracts: [
			{
				address: "CCVUFGXKFVPAHWMMDDL6HXKUN2B2G73Z27VRM3WXZBBSQEUTNLI6YPEX",
				label: "Controller",
			},
			{
				address: "CCPJFBH5WSNZVMCUQCBM4X5334L6ZL3W4Q33XJAK45RCDHJ2JGJ5AP6A",
				label: "JRM Volatile (XLM)",
			},
			{
				address: "CCI5LBBNYOASPQ62GIRY54PDEYWWURJB75HNRAFOU4LTOU3XBC73IB5I",
				label: "JRM Stable (USDC + EURC)",
			},
			{
				address: "CDNJSOJKURHQUDBO7OHK7Z64R2CNMIAWXENHM24ALK7Y3H56EU6PUOKR",
				label: "PERI ($P) token",
				token: "sep41",
			},
			{
				address: "CBU4Y7CJFOUZZE3QBOXTKM54UTUYW3SDJWTNMDGJBNCR5HS5UCEKV3BE",
				label: "Vault XLM",
			},
			{
				address: "CBVUJJIJTRJNOORPPCVH72DP7YDCOMDHI6WYKP3WOFVEPSCVP3TBXHIN",
				label: "Vault USDC",
			},
			{
				address: "CD3WN3PLW63HFZXE56OTRLMBV46WG54TFPGRL4RDQ43HQTTWVB4RPO3G",
				label: "Vault EURC",
			},
			{
				address: "CBP2R5KYAWJCOCVDTSNTEVL3O6JBTWOOH7SZOX7DX5DLGVZCAMLBDZM3",
				label: "Peridot EURC Vault (DeFindex)",
			},
			{
				address: "CAB4JOLSCNELJVDQKZLVGHKWJCLXFDBZZMITJAFL4GBGTHIKWO47PYFH",
				label: "Peridot USDC Vault (DeFindex)",
			},
		],
		source:
			"https://raw.githubusercontent.com/PeridotFinance/Peridot-Soroban/main/peridot-contracts/addresses.md",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "bondhive",
		contracts: [
			{
				address: "CB5LRBLBP5ATWIADFWKBBEAHET5VHPBHNI645CYEWAGZ3FJFCUZ77JJC",
				label: "BTC (Mar-25) pool vault",
			},
			{
				address: "CBEBQCQ7S6INRNRPDMSJHXXFQ3PRYJN6DVS6KSPPV4RIP7MCD55WYOGY",
				label: "BTC (Mar-25) VST share token (shareId)",
				token: "sep41",
			},
			{
				address: "CATCQIV7C5QTCLMBXQ3LZ3U6BQFL5AMAFOKXNLSLDK6CLBFBJWO7CHVH",
				label: "ETH (Mar-25) pool vault",
			},
			{
				address: "CCZXWZIEUFSDHINYBS2NAVOOGG3U657EEXNGBUTIZAOMLFC2PYK6ZJDN",
				label: "ETH (Mar-25) VST share token (shareId)",
				token: "sep41",
			},
			{
				address: "CA47LEDIUMKJ7LSDI3OLNTZFHMX6RX4PC7KADOM3OMAZ4SI4FK254OGW",
				label: "BTC (Dec-24) pool vault",
			},
			{
				address: "CBO43XS6UOAOUUQDEE7JRCJ7SCSXUGTW2PNNSR3V5TQVL7MDXZL6XQ7X",
				label: "BTC (Dec-24) VST share token (shareId)",
				token: "sep41",
			},
			{
				address: "CBBB7U7R5DGPYRBZU4U7EN7SEXMA7GJZV53NDA6A5PPJQIBHBOVTT7HW",
				label: "ETH (Dec-24) pool vault",
			},
			{
				address: "CBBVLM6W5FEYKCKHRLNTTLITIHMYQ437LVY7I7HXCGTPXPW3P6O4ZYZD",
				label: "ETH (Dec-24) VST share token (shareId)",
				token: "sep41",
			},
		],
		source:
			"https://raw.githubusercontent.com/Bond-Hive/interface/main/app/constants/poolOptions.ts",
	},
	{
		// high-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "yieldblox",
		contracts: [
			{
				address: "CCCCIQSDILITHMM7PBSLVDT5MISSY7R26MNZXCX4H7J5JQ5FPIYOGYFS",
				label: "YieldBlox V2 Pool (Blend pool)",
			},
			{
				address: "CANSYFVMIP7JVYEZQ463Y2I2VLEVNLDJJ4QNZTDBGLOOGKURPTW4A6FQ",
				label: "Governance (Soroban Governor)",
			},
		],
		source: "https://yieldblox.finance/",
	},
	{
		// medium-confidence, verified live 2026-07-20 (fan-out batch); see source
		slug: "xoxno",
		contracts: [
			{
				address: "CDA3XS2HETVCW5GSRN3FH4X3YJ45IA6DNVSZTEOYDFGOCXQK4ZJG22JM",
				label: "xoxno_oracle_adapter",
			},
			{
				address: "CCVENFSVCBYDHVOACFZXMNNYVOZ3LKXPZYU5LUI4N7KTXOKRVYD7F3TR",
				label: "aggregator",
			},
		],
		source:
			"https://raw.githubusercontent.com/XOXNO/rs-lending-xlm/main/configs/networks.json",
	},
	{
		// 2026-09-26. Bridge + messenger from the operator's docs/DEPLOYMENT.md
		// (STELLAR_MAINNET_BRIDGE / _MESSENGER); the seven Principal Token
		// markets from the operator's own product API
		// (app.spectra.finance/api/v1/stellar/pools). All nine created on
		// mainnet by the same deployer account (stellar.expert, GCNC7GXV…).
		// PT labels carry the maturity the operator names; a matured PT is
		// still the operator's contract, never removed here.
		slug: "spectra-finance",
		contracts: [
			{
				address: "CACMUSAUMYFVDLWMGDQE7C5M3L4DVZLXY3U3FSVW3KQ4N747RI6I67YW",
				label: "EVM to Stellar PT bridge",
			},
			{
				address: "CCKTCZMLA2YQTJ7OU77BXHVJZTN7IQF4LARYFIDZTMAVBX6K5BMMJBEX",
				label: "bridge messenger",
			},
			{
				address: "CAAOR5F43GSQZYJESHIVLGZBMHMH3UVJMSBEHFKCUBKOUQSZMQC5UCMK",
				label: "PT sw-USDC (Blend USDC) 2026/11/01",
			},
			{
				address: "CA7KTCVDJXQBC7PB6CANFEBPKAQUGVG6SIZVHGFPQCDX3APPTSROJ6AS",
				label: "PT sw-EURC (Blend EURC) 2026/11/01",
			},
			{
				address: "CD5YZRFQCATFOFZPWE4XDYJZMXAZSW5ROTIAO4D65Q7KTMZIEWGB7H7W",
				label: "PT earnXLM 2026/11/03",
			},
			{
				address: "CCJ43PIDUBSVX4FAI3MJJTFWC3ZXLECARFNJUOUUTKHB5JP32Q75LVPN",
				label: "PT earnUSDC 2026/11/03",
			},
			{
				address: "CDRK5SWZ7DQJ4BZUAZQABPSP7MZS4NO4PPW7LW6CVD5THZDVE63MVLJJ",
				label: "PT sw-deJTRSY (Centrifuge) 2026/10/16",
			},
			{
				address: "CAAQJ6CN3KWJUG2CTUFUV27IL2BBWEIQKQA27HR7KFFZXROLHN6ELMBI",
				label: "PT sw-deJTRSY (Centrifuge) 2026/12/15",
			},
			{
				address: "CDHIBKKS53XQAMIDVL7SZLPM2DEHH3OCO7SU6IE3OW65LESYF5K5ABMU",
				label: "PT sw-deJTRSY (Centrifuge) 2027/03/15",
			},
		],
		source:
			"https://github.com/perspectivefi/spectra-stellar-bridge-public/blob/main/docs/DEPLOYMENT.md (bridge, messenger); https://app.spectra.finance/api/v1/stellar/pools (PT markets)",
	},
	{
		// curvefi/curve-frontend at e767ec35 (read 2026-12-16):
		// apps/stellar/src/lib/networks.ts names the mainnet StableSwap factory.
		// The factory's own registry (pool_count 4, then pool_registration 0 to
		// 3, Soroban RPC read 2026-12-16) gives the four pools, each on
		// implementation index 0, and each pool's factory() answers this
		// factory. Labels are each pool's own token name. Three pools were
		// opened through the factory by other accounts, but a pool has no admin
		// of its own: the factory's admin and fee receiver (GAZAA5GX..., which
		// also opened the USDT0 / USDC pool) govern all four. That is unlike the
		// operator-run pool left out of BLNT's seed.
		slug: "curve-finance",
		contracts: [
			{
				address: "CC2DWZ5RDSC5BZKEDQ5BABNUATX5EFJ4GCOENDXULEDVBHH2OKXFKYS5",
				label: "StableSwap factory",
			},
			{
				address: "CCCIPCJDDIGV7HAVUNAWHOLD3LGJ7N6OLS5RMGQXJFT2QBDNHMF2DKNI",
				label: "USDC / USDT0 / PYUSD pool",
			},
			{
				address: "CDBO7EYIJEORR5OFQ6S7CD53GLJXSQIKKABDIXDPGYRCINOXDHK35NJQ",
				label: "USDT0 / USDC pool",
			},
			{
				address: "CD3P4C5ALF5PCM4H26KQNDOF6OMVV4K4YKIKCHUW6J24KVWSN7ERV3GK",
				label: "USDT0 / USDC #2 pool",
			},
			{
				address: "CDGKGEF2XOJ7X7K4NL7N3WIMN72NRCZIL2G3T65EILX6MX44CR6VUOLG",
				label: "EURC/EURQ pool",
			},
		],
		source:
			"https://github.com/curvefi/curve-frontend/blob/e767ec351844e911fac83f3abff5e25cee9a6ce4/apps/stellar/src/lib/networks.ts",
	},
	{
		// PayPal USD on Stellar, issued by Paxos. Paxos's own PYUSD page names
		// this issuer (read 2026-12-15), the issuer account's home_domain is
		// token-metadata.paxos.com, and src/data/stablecoin-registry.ts holds the
		// same issuer. Its asset contract moved 20,000+ times across 272 accounts
		// in the 7 days to 2026-12-15 (Soroban RPC getEvents).
		slug: "pyusd",
		asset: {
			code: "PYUSD",
			issuer: "GDQE7IXJ4HUHV6RQHIUPRJSEZE4DRS5WY577O2FY6YQ5LVWZ7JZTU2V5",
		},
		source: "https://www.paxos.com/assets/pyusd",
	},
	{
		// Stronghold's SHX. The issuer account's home_domain is stronghold.co and
		// its stellar.toml (ORG_NAME Stronghold, read 2026-12-15) lists SHX with
		// this issuer. 20,000+ transfers across 350 accounts in the 7 days to
		// 2026-12-15.
		slug: "stronghold",
		contracts: [
			{
				// Named on Stronghold's own bridge page (read 2026-12-16).
				address: "CBQUIGZOIDHXLROQ5E4MYLGXU2EFQS4IXDUYP2CGZP4N7B5WKZROUUFT",
				label:
					"SHx cross-chain bridge contract (Stellar to Ethereum via Axelar)",
				source: "https://gateway.stronghold.co/bridge",
			},
		],
		asset: {
			code: "SHX",
			issuer: "GDSTRSHXHGJ7ZIVRBXEYE5Q74XUVCUSEKEBR7UCHEUUEK72N7I7KJ6JH",
		},
		source: "https://stronghold.co/.well-known/stellar.toml",
	},
	{
		// ARST, the Argentine peso token. The issuer account's home_domain is
		// pubnet-sep.latamex.com, whose stellar.toml (read 2026-12-15) lists ARST
		// with this issuer; src/data/stablecoin-registry.ts holds the same issuer.
		// 158 transfers across 11 accounts in the 7 days to 2026-12-15.
		slug: "arst",
		asset: {
			code: "ARST",
			issuer: "GCSAZVWXZKWS4XS223M5F54H2B6XPIIXZZGP7KEAIU6YSL5HDRGCI3DG",
		},
		source: "https://pubnet-sep.latamex.com/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// read 2026-12-15: 8408 authorized trustlines, supply 12,714,047.06.
		// Issuer's newest operation is a clawback on 2026-11-11 (ledger 65424493).
		// Issuer home_domain is engn.upesa.app.
		slug: "upesa",
		asset: {
			code: "eNGN",
			issuer: "GCDNWCWHLMROXHK4ELDALCADJRBNRINS4PRBAFXVCVDD3YNRSWIIOQQP",
		},
		source: "https://api.upesa.app/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// read 2026-12-15 (UTC): 6,577 holders, 83,047,620.99 NGNC supply, 712,040
		// NGNC in pools. Newest NGNC/XLM trade 2026-12-15T21:31:39Z, newest
		// NGNC/USDC trade 2026-12-15T18:10:02Z. Issuer paid 50,000 NGNC on
		// 2026-12-12.
		slug: "ngnc",
		asset: {
			code: "NGNC",
			issuer: "GASBV6W7GGED66MXEVC7YZHTWWYMSVYEY35USF2HJZBLABLYIFQGXZY6",
		},
		source: "https://ngnc.online/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Read
		// 2026-12-15 on Horizon. 2 authorized trustlines (2 more unauthorized),
		// 139,987.50 BRLP outstanding, no DEX trades.
		slug: "pagfinance",
		asset: {
			code: "BRLP",
			issuer: "GDD3ZAU3GHMI44VCMXED2JHJ6ZBO33GQGXAJPNMTASIC24ZMNSQYNPRF",
		},
		source: "https://brlp.money/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// read 2026-12-16: 3459 authorized holders, supply 28,624,903.84. Newest
		// issuer KES payment 2026-12-05T04:40:34Z.
		slug: "kes",
		asset: {
			code: "KES",
			issuer: "GA2MSSZKJOU6RNL3EJKH3S5TB5CDYTFQFWRYFGUJVIN5I6AOIRTLUHTO",
		},
		source:
			"https://web.archive.org/web/20250115113731id_/https://connect.clickpesa.com/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// read 2026-12-16: 5,957 holders, 1,266,627,900.57 supply, 17 liquidity
		// pools.
		slug: "tzs",
		asset: {
			code: "TZS",
			issuer: "GA2MSSZKJOU6RNL3EJKH3S5TB5CDYTFQFWRYFGUJVIN5I6AOIRTLUHTO",
		},
		source:
			"https://web.archive.org/web/20250506114716/https://connect.clickpesa.com/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// read 2026-12-16: 5,957 holders, 1,266,627,900.57 supply, 17 liquidity
		// pools. Newest TZS payment into the issuer 2026-12-05T04:51:54Z (5,089.46
		// TZS from a holder).
		slug: "clickspesa",
		asset: {
			code: "TZS",
			issuer: "GA2MSSZKJOU6RNL3EJKH3S5TB5CDYTFQFWRYFGUJVIN5I6AOIRTLUHTO",
		},
		source:
			"https://web.archive.org/web/20250506114716/https://connect.clickpesa.com/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Read
		// 2026-12-16 on Horizon. 664 authorized holders, 25,484 USDGLO in accounts,
		// 225,759 in contracts, 34 liquidity pools. Newest trade vs XLM
		// 2026-12-15T21:54:54Z, vs USDC 2026-12-15T21:51:24Z.
		slug: "glo-dollar",
		asset: {
			code: "USDGLO",
			issuer: "GBBS25EGYQPGEZCGCFBKG4OAGFXU6DSOQBGTHELLJT3HZXZJ34HWS6XV",
		},
		source: "https://glodollar.org/articles/smart-contract-addresses",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// read 2026-12-16: 16 holders, 2,309,558.44 supply. SAC
		// CBDSGEJI6O7FIBLF5ZFLRQ5VUHRVQUCMIE5RV5Z6N5Y7ME7FHND7MIKE had 0 events in
		// the RPC window (about 7 days).
		slug: "rivool-finance",
		asset: {
			code: "SBRL",
			issuer: "GCHCHABG57ZC6RMWQK34Q7XPMXDHMTD6G22T5HDXOOIRGOBCAKHS3VMC",
		},
		source: "https://rivool.finance/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// /assets read 2026-12-16: 26 authorized holders, 25,382,248.94 supply.
		// Issuer home_domain is mgusd.moneygram.com. Real movement shows in its
		// asset contract events (next item). The issuer's own newest Horizon
		// payments are 0.
		slug: "moneygram",
		asset: {
			code: "MGUSD",
			issuer: "GAIUGZZZSL47BKH27SUDZESZELFJDPE2UM52RACOSFJ7BIVBGKUEJSUZ",
		},
		source: "https://mgusd.moneygram.com/.well-known/stellar.toml",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// read 2026-12-15 (UTC): 5 trustline holders, 201.99 starUSD on trustlines
		// plus 800.40 in contracts. SAC transfer events on 2026-12-10. No DEX
		// trades. Soroban RPC read 2026-12-15 (UTC) (retention back to ledger
		// 65895176, about 2026-12-08): newest event ledger 66006616 at
		// 2026-12-15T08:46:19Z (topic trove). Instance live, last modified ledger
		// 66006616, live until 68638075.
		slug: "lucent",
		contracts: [
			{
				address: "CBHYCGXGOVXCPOBPCRBVUHIWUCRQEBXW2E6QJNWW7D6JZBMEGY2OIHOC",
				label: "Lucent trove_manager (mainnet)",
			},
			{
				address: "CDKPODSNXXP67GAEUQOFN2NUN6IB4TFONSZHWK4IZFETYRQRIOCCRJ7O",
				label: "Lucent borrower_operations (mainnet)",
			},
			{
				address: "CA3ZVHLKVA4BPNY3NJ7XGCRZN732FKBWDOU6U2NHMXP6P2I3K7V3CFJH",
				label: "Lucent stability_pool (mainnet)",
			},
		],
		asset: {
			code: "starUSD",
			issuer: "GB4LPUA66I2OZYGIXLZT2AMQZF3NA53PCU6QMXFS7XSPQ5DC2PXYT2D2",
		},
		source: "https://app.starusd.xyz/assets/index-B9Z3gCNE.js",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Read
		// 2026-12-15 on Horizon. 19,399 trustlines, 620,065,843.94 LSP held, 235
		// liquidity pools. Newest LSP/XLM trade 2026-12-15T22:01:14Z. Newest issuer
		// payments are 0.0000001 XLM dust, not issuance.
		slug: "lumenswap",
		asset: {
			code: "LSP",
			issuer: "GAB7STHVD5BDH3EEYXPI3OM7PCS4V443PYB5FNT6CFGJVPDLMKDM24WK",
		},
		source: "https://lumenswap.io/assets/index-BiaPPSbd.js",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Read
		// 2026-12-15 on Soroban RPC. Instance found, last written at ledger 65455907
		// (2026-11-13). getEvents from ledger 65916120 (RPC oldest 65895161, about 7
		// days) returned 0 events.
		slug: "lend",
		contracts: [
			{
				address: "CBMN2E3MPKNKIJL67JU46ZZBAAQMZEUIR7WTKZ76UC5MTXWLZZK5QMTR",
				label: "Lend op_token (the Stellar entry in Lend's app data)",
				token: "sep41",
			},
		],
		source: "https://app.lend.xyz/",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Read
		// 2026-12-15 on Soroban RPC. Instance found, last written at ledger 65699233
		// (2026-11-27). getEvents from ledger 65916184 (RPC oldest 65895225, about 7
		// days) returned 0 events.
		slug: "stbl",
		contracts: [
			{
				address: "CBZ4DCE7PYMUTOAKKUTRSUPT3FJFVOWCSKWUM5A72D6SAVMUJE5JN2PJ",
				label: "STBL USST",
			},
			{
				address: "CA7AG25C72ZNHBKYJEGZ4GDZJO3A5OH4CT7ICBN6SE3HS43W4E4S4AGO",
				label: "STBL YLD",
			},
			{
				address: "CD2HWOVQFUABQEMEI3X4AT2GJUWRRYYBT76O3NWJY5BHCJ3MOLZA35VC",
				label: "STBL USDY issuer",
			},
			{
				address: "CATOPAHXKSGLQ4RL37AP2I5SNPCAQ6Q5XMTHD5WQF27CUDHRYGBQV6FD",
				label: "STBL USDY yield distributor",
			},
			{
				address: "CBFFLSKTIQIHFJTVEFZ2NF2ZNF2IPXUDOPUGLC4PUPMRUAFPABTSBRAJ",
				label: "STBL register",
			},
			{
				address: "CBPPOZ56UGLPIF6TGJZUA6LM7OEWQUVMX2SGAV3ZT5EOXRGSXR3CKQM7",
				label: "STBL core",
			},
		],
		source: "https://docs.stbl.com/llms-full.txt",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Soroban
		// RPC read 2026-12-15 (UTC) (retention back to ledger 65895197, about
		// 2026-12-08): newest event ledger 66013099 at 2026-12-15T17:46:37Z
		// (WITHDRAW). Instance live until 68087637.
		slug: "sentora",
		contracts: [
			{
				address: "CA54LVHMAY7HGLMVPN4W72XJB4OGKVZBZX26FWN6JD4P3HJFWQUQEHJO",
				label: "Sentora XLM vault (Stellar DeFi Hub, provider sentora)",
			},
			{
				address: "CAHEWHOPPDBQYFMAOLDOXXGUX2BCR7EXP4CWYCRY3NEAJB35YPZMMJFF",
				label: "Sentora USDC vault (Stellar DeFi Hub, provider sentora)",
			},
			{
				address: "CAQRAXBU6G4AAX4BZ7R4WLB62TSVAQFS5ZXJDVXRLAU2NZ2ZTGU5QOYB",
				label: "Sentora PYUSD vault (Stellar DeFi Hub, provider sentora)",
			},
		],
		source: "https://stellardefihub.com/assets/index-DqOYP1vN.js",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Soroban
		// RPC read 2026-12-15 (UTC) (retention back to ledger 65895223, about
		// 2026-12-08): newest event ledger 65958558 at 2026-12-12T14:01:10Z
		// (key_proposed). Instance live until 68082544.
		slug: "zarf",
		contracts: [
			{
				address: "CBKLFPGJMA4WYEFMR33ZHXNE3VDSRUVN6T2UNHVSOA2VWW4HM7ZQC26U",
				label: "Zarf JWK Registry (mainnet)",
			},
			{
				address: "CACUAS4VS54R4YK637DN6VMEFZJNDZ3MZX5JSU3ZZFL6XZCIFH5K2W3C",
				label: "Zarf Factory (mainnet)",
			},
			{
				address: "CBE3F6LQL5PTGAJT6O2BTITCSOKLZFCPTN52LJ364ELYWAQ5EY7CGFFI",
				label: "Zarf Verifier (mainnet)",
			},
		],
		source: "https://docs.zarf.to/resources/deployed-contracts/",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Soroban
		// RPC read 2026-12-16: instance present, last modified at ledger 63674127 on
		// 2026-07-27T15:37:34Z. 0 events from ledger 65916160 (about 5.8 days, RPC
		// oldest 65895212).
		slug: "trustswap",
		contracts: [
			{
				address: "CCZP4CJT7SBGIRGX5G5EQO5LPZS7JTXPC7NXQN2SWKJ4WXDAJYGLF7LP",
				label: "Team Finance Stellar staking contract",
			},
		],
		source:
			"https://stellar.team.finance/_next/static/chunks/6391-98a8200767962b09.js",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Read
		// 2026-12-16 via Soroban RPC. Contract instance last modified at ledger
		// 65889069 (2026-12-08T13:29:50Z). Instance holds name AllUnity EUR, symbol
		// EURAU, 6 decimals, TotalSupply 17,201 EURAU, so the supply changed that
		// day.
		slug: "eurau",
		contracts: [
			{
				address: "CB44W727WSLHPXJ47A6DHF5D34RKWSOZAMEDXO3CF5TEEEQ2ZX4V3VRI",
				label: "EURAU token (SEP-41)",
				token: "sep41",
			},
		],
		source: "https://allunity.com/eurau",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Read
		// 2026-12-15 on Soroban RPC. Instance found, instance last written at ledger
		// 64654225 (2026-09-28). Its USDC SAC balance entry was last changed at
		// ledger 65146093 (2026-10-26).
		slug: "alula",
		contracts: [
			{
				address: "CBP76I2FRMUKYKIYYBKN3DH7TSWMFAJF2WTDC7Q2OHQFBIVWP7CAAI5Q",
				label: "Alula market",
			},
			{
				address: "CCEXBV3VX3RW7UW66VOSVXL7KEMSFC2DMLCFT264ZBY3MDHEMDXFOMOY",
				label: "Alula Soroswap provider",
			},
			{
				address: "CBAEVZTBCNZOB3FCLRAORTGK6MOTG6SU6PREG6JFWR24WTYXOXERWHB2",
				label: "Alula Aquarius provider",
			},
		],
		source:
			"https://github.com/pointgroup-labs/alula/blob/19acb433fb3ba668f7159ce0cd3f28a3b24f8c40/packages/client-sdk/src/constants.ts",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Read
		// 2026-12-15 on Soroban RPC. getEvents from ledger 65895187 (2026-12-08, the
		// RPC keeps about 7 days) to the tip found 9 events, newest 2026-12-11
		// ledger 65945353. Instance live, last modified 2026-11-06.
		slug: "balanced-network",
		contracts: [
			{
				address: "CCT4ZYIYZ3TUO2AWQFEOFGBZ6HQP3GW5TA37CK7CRZVFRDXYTHTYX7KP",
				label: "bnUSD (Stellar)",
			},
			{
				address: "CAGP34E2VHGO7Y3NEJHCMVFMTTTIYCGBWUH7FTCMHMVYAMQBIILX5GXH",
				label: "assetManager (Stellar)",
			},
		],
		source:
			"https://github.com/balancednetwork/balanced-network-interface/blob/c8bf2ed00012ddee2bf00c2e2116f004b4f95d7e/packages/xwagmi/src/constants/xChains.ts",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Soroban
		// RPC read 2026-12-16: instance present, last modified at ledger 63567834 on
		// 2026-07-20T17:42:37Z. 0 events from ledger 65916291 (about 5.8 days, RPC
		// oldest 65895332).
		slug: "humantech",
		contracts: [
			{
				address: "CCNTHEVSWNDOQAMXXHFOLQIXWUINUPTJIM6AXFSKODNVXWA4N7XV3AI5",
				label: "human_id_sbt (Human ID soulbound token, mainnet)",
			},
		],
		source:
			"https://github.com/holonym-foundation/id-hub-contracts/blob/48f19336369fb288323af69fc99c5d20fae8f8a1/contracts/stellar/human-id/deployments.md",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Instance
		// found, last modified ledger 65188292 (2026-10-28T22:40:43Z). 0 events in
		// the RPC window back to ledger 65895116 (about 7 days).
		slug: "prism",
		contracts: [
			{
				address: "CCGPKYGAZWCQVMYRAROHKOACRVNIDWLAZPF3LFYJJMGZJUZ3MJP7FZQL",
				label: "Prism USTRY DeFindex vault",
			},
			{
				address: "CAWOR3R7CCTVTJE3DFLONZETA6GO7DKAOVVWWGHLXU6GCQU56WNH3JPJ",
				label: "Prism USTRY hodl strategy",
			},
		],
		source:
			"https://github.com/HeylmStoned/ustry-hodl-strategy/blob/7c6ea9df85b584ed8ae03e5800c4dc9b690c6335/DEPLOYED.md",
	},
	{
		// Found 2026-12-15 (find-active round 1, second reader confirmed). Horizon
		// /assets read 2026-12-16: 26 authorized holders, 25,382,248.94 supply.
		// Issuer home_domain is mgusd.moneygram.com. Real movement shows in its
		// asset contract events (next item). The issuer's own newest Horizon
		// payments are 0.
		slug: "mgusd",
		asset: {
			code: "MGUSD",
			issuer: "GAIUGZZZSL47BKH27SUDZESZELFJDPE2UM52RACOSFJ7BIVBGKUEJSUZ",
		},
		source: "https://mgusd.moneygram.com/.well-known/stellar.toml",
	},
	{
		// Franklin Templeton's gBENJI. www.franklintempleton.com's stellar.toml
		// (read 2026-12-15) lists gBENJI with this issuer, beside BENJI, which
		// the benji row holds. 7 mints across 8 accounts in the 7 days to
		// 2026-12-15.
		slug: "franklin-templeton",
		asset: {
			code: "gBENJI",
			issuer: "GD5J73EKK5IYL5XS3FBTHHX7CZIYRP7QXDL57XFWGC2WVYWT326OBXRP",
		},
		source: "https://www.franklintempleton.com/.well-known/stellar.toml",
	},
	{
		// WisdomTree's USD. stellar.wisdomtree.com's stellar.toml (ORG_NAME
		// WisdomTree, Inc., read 2026-12-15) lists USD with this issuer. 3 mints,
		// 1 burn and 3 transfers across 6 accounts in the 7 days to 2026-12-15.
		slug: "wisdomtree",
		asset: {
			code: "USD",
			issuer: "GC2ATEL4K2O5BJO7Z76MYSV6TKHCROKV5GXEOU7NO2TUEOOMFDDIPWID",
		},
		source: "https://stellar.wisdomtree.com/.well-known/stellar.toml",
	},
	{
		// Owner, 2026-12-16: LayerZero is live on Stellar. Its deployments
		// metadata (chainKey stellar, eid 30600, read 2026-12-16) names its
		// mainnet EndpointV2 and Executor; USDT0 and USDe cross through them.
		slug: "layerzero",
		contracts: [
			{
				address: "CCQLLRE5JBAWYCW3KTWOIWLMFDUOKROQVZNSALQMGOSXNW3ERUOWTZGK",
				label: "LayerZero EndpointV2 (Stellar mainnet)",
			},
			{
				address: "CCEGV7LM6X736RQBPUD4F34HBUUR7OANXLPYUEDQWTPTYX36KSPSAJYM",
				label: "LayerZero Executor (Stellar mainnet)",
			},
		],
		source: "https://metadata.layerzero-api.com/v1/metadata/deployments",
	},
	{
		// Owner, 2026-12-16: Ethena is live on Stellar. USDE from this issuer is
		// Ethena's USDe bridged as a LayerZero OFT (the stablecoin registry's
		// entry gives the identity chain); DefiLlama's adapter counts the same
		// asset for Ethena on Stellar (read 2026-12-16).
		slug: "ethena",
		asset: {
			code: "USDE",
			issuer: "GDJ5BNU5NN6NQ54D7OX6NQTUYNBZ42CAT33QGM5BIQ2QIYADAC5ICH47",
		},
		source:
			"https://github.com/DefiLlama/peggedassets-server/blob/master/src/adapters/peggedAssets/ethena-usde/index.ts",
	},
	// 2026-12-16 find-active round 2: found from each row's own site, docs,
	// store listing or ledger, then reproduced by a second reader.
	{
		slug: "agentsmith",
		contracts: [
			{
				address: "CCV4RALFBEE2QLKPK6H5ZX24CYMKIFN3723J5J4TMDEFWAFLELGYODNI",
				label: "AgentSmith upto-settlement-kernel on pubnet (status active)",
			},
		],
		source:
			"https://github.com/57blocks/agentsmith-contracts/blob/d92dc868ba2b03e534beacfbdd04ddb4332ae978/deployments/stellar-pubnet.json",
	},
	{
		slug: "alloy",
		contracts: [
			{
				address: "CDV2FJ4J2IIFSUREC5VAHINVCSVZGOMIMXJHA32XD7H2CMY6DNXD6KDM",
				label: "Alloy Platform contract",
			},
			{
				address: "CCBONNERPF2UQGMRTOJELOSA574VDY6XFRNKLLVBZNLLEULZ65UYPWJJ",
				label: "aRAIL fund token (Issuer Rails Demo)",
				token: "sep41",
			},
		],
		source:
			"https://github.com/0xDanomite/alloy-stellar/blob/4ed8639e8e624d2b9674ac7edb665bbd5dcfa5da/README.md",
	},

	{
		slug: "archax",
		contracts: [
			{
				address: "CCQE5XH3HCDQKFIMHPJDRL4OCFLKN6CAZGZDMZKXI474633KCCGPNKHD",
				label: "$GOVY (GOVY by Archax) Soroban token on Stellar",
				token: "sep41",
			},
		],
		source: "https://govy.finance/",
	},
	{
		slug: "ars",
		asset: {
			code: "ARS",
			issuer: "GCYE7C77EB5AWAA25R5XMWNI2EDOKTTFTTPZKM2SR5DI4B4WFD52DARS",
		},
		source: "https://api.anclap.com/.well-known/stellar.toml",
	},
	{
		slug: "audd",
		asset: {
			code: "AUDD",
			issuer: "GDC7X2MXTYSAKUUGAIQ7J7RPEIM7GXSAIWFYWWH4GLNFECQVJJLB2EEU",
		},
		source: "https://audd.digital/.well-known/stellar.toml",
	},
	{
		slug: "cyphras",
		contracts: [
			{
				address: "CDE6MIQAS4P3YXAH6SFFYUP5XPPVPXXAVCTO5ATEUUTJW376KUTKQK7Z",
				label: "Cyphras XLM private-payments vault (mainnet)",
			},
		],
		source:
			"https://github.com/cyphras/cyphras-contracts/blob/2565cc476aab8413cd03c2c8b99c6b2d7454e9a9/deployments/mainnet.json",
	},
	{
		slug: "dogstar",
		asset: {
			code: "XTAR",
			issuer: "GAORYJ3KBDGIM7FFSKVUJHJ5NEFWIRDIAGGBJBJS7TY6ECZS53257IG4",
		},
		source: "https://dogstarcoin.com/.well-known/stellar.toml",
	},
	{
		slug: "eurckobo",
		asset: {
			code: "EURC",
			issuer: "GAQRF3UGHBT6JYQZ7YSUYCIYWAF4T2SAA5237Q5LIQYJOHHFAWDXZ7NM",
		},
		source: "https://mykobo.co/.well-known/stellar.toml",
	},
	{
		slug: "eurs",
		asset: {
			code: "EURS",
			issuer: "GC5FGCDEOGOGSNWCCNKS3OMEVDHTE3Q5A5FEQWQKV3AXA7N6KDQ2CUZJ",
		},
		source: "https://stasis.net/.well-known/stellar.toml",
	},

	{
		slug: "hot-protocol",
		contracts: [
			{
				address: "CCLWL5NYSV2WJQ3VBU44AMDHEVKEPA45N2QP2LL62O3JVKPGWWAQUVAG",
				label:
					"HOT Bridge Stellar contract (default in omni-sdk bridge-stellar)",
			},
		],
		source:
			"https://github.com/hot-dao/omni-sdk/blob/ead5c13236a03a911f77a6c7b383482872b88ce7/src/bridge-stellar/index.ts",
	},
	{
		slug: "janus-henderson",
		contracts: [
			{
				address: "CBHOEKLWTB6HR2A3IXHIIMQG5FOXWXS6EG4Q5YJDRPMXPCX7M24CYR2O",
				label: "JTRSY, Janus Henderson Anemoy Treasury Fund token on Stellar",
				token: "sep41",
			},
			{
				address: "CDV6U7OEVY6KUEJ4WNS63AYB6RFU3BAE7AZJOQ7LPH447C6NWUXEZZSO",
				label: "JAAA, Janus Henderson Anemoy AAA CLO Fund token on Stellar",
				token: "sep41",
			},
		],
		source: "https://docs.centrifuge.io/llms-full.txt",
	},
	{
		slug: "k2-lend",
		contracts: [
			{
				address: "CCTUJZLYFAW7ZNQD2SXMUZIHBUUJJICYRKWLZJ6SK6TGNAWNXOJIV6J7",
				label: "K2 kinetic_router",
			},
			{
				address: "CDWPVHKB2O4D2SX42EQMX7YFHZHOART4LZUNNE5XZE72L7BUKTPF6TZE",
				label: "K2 Earn Market router",
				source:
					"https://docs.k2lend.com/third-party-markets/contract-addresses.md",
			},
			{
				address: "CDHRPTO3NLGQ2CV75LFV6NF6ZMXIPGPID5GTAZTEICBYLMLKJICOMFZK",
				label: "K2 USDC aToken",
				token: "sep41",
			},
			{
				address: "CCQ4J5VLQHM2ORP4K7GBVAJJPK5SGG23DH4RD7QEHAZDHTN7JNESNXKZ",
				label: "K2 treasury",
			},
		],
		source: "https://docs.k2lend.com/contracts.md",
	},
	{
		slug: "kaiko",
		contracts: [
			{
				address: "CB7CCXIAPEJVZ6CWJIUAFC2GC5XMTEXZO6HQE5JLMEJP3JDJ5TVAM3OL",
				label: "Kaiko Reference Rates oracle on Stellar (Data On-Ramp)",
			},
		],
		source: "https://onchain.kaiko.com/api/stellar/data",
	},
	{
		slug: "loop",
		contracts: [
			{
				address: "CCMSIXASOCYJZDZQKSWYLPTW2GG6ONBWNL4NG4P6T6RYLUZXQIH4BIBF",
				label: "Loop GBPLOOP vault",
			},
			{
				address: "CCU2SGN67UX2TI4KTZGGY457LBYBEPTWO5PMFTWELVUQLU5OEJEWSVNO",
				label:
					"GBPLOOP token (SAC, issuer GDJKNYU6XPT2LMKLO54A4WJWT4OTYTTCHB7PNKCA4M5V2B6IBYEJXQNL)",
				token: "sac",
			},
			{
				address: "CCBDANQFVTH3AX3IN7KOWPHAGS44MRWBM6JTPEP3MJFY4MATSD4M2G5S",
				label: "Loop passkey wallet factory",
			},
		],
		source:
			"https://loopfinance.io/_expo/static/js/web/__common-914c179cd19e7c5863d5c262f3fe9f56.js",
	},
	{
		slug: "lumexo",
		asset: {
			code: "LMX",
			issuer: "GCJF4534PAFBOQ6R7QLVMRKUQV2AMNGEXGGDDN2ISYAIN5XPKTLUMEXO",
		},
		source: "https://lumexo.io/.well-known/stellar.toml",
	},
	{
		slug: "manatee-wallet",
		contracts: [
			{
				address: "CDRZZ3Y5QBMIQ73FBYW6KDWDNDR2LHBGFHTGSEVH5LT4GG4EG4GFMRHS",
				label: "Manatee deployer contract (mainnet)",
			},
		],
		source:
			"https://github.com/lightsail-network/manatee-wallet/blob/d0c21e3f6f7a286551bcb6e1cbb873303cc723c5/contracts/deployments/mainnet.json",
	},
	{
		slug: "pen",
		asset: {
			code: "PEN",
			issuer: "GA4TDPNUCZPTOHB3TKUYMDCRVATXKEADH7ZEYEBWJKQKE2UBFCYNBPEN",
		},
		source: "https://api.anclap.com/.well-known/stellar.toml",
	},
	{
		slug: "principal",
		contracts: [
			{
				address: "CCKXG4HSVH57AQTYJDNNXHQBCGNH6KRFNMCMATTMYFUX2TDQ7GD5K7IT",
				label: "Principal oracle (mainnet shared.oracle)",
			},
			{
				address: "CBTW7CU46PMCPKZQ3VX6OBELOEC7HHQXJSAX535VW3EK34MVS7UWPFR7",
				label: "Principal market contract (mainnet createdLedgers)",
			},
		],
		source:
			"https://github.com/principal-protocol-org/dapp/blob/d063ccc09d9c7a42af1c04c2594884697af39d0e/config/manifests/mainnet.json",
	},
	{
		slug: "pyth",
		contracts: [
			{
				address: "CACZ3GBAKUPIAFRILUFO27J5RUH5GJ2VSJ46LP6GJYSKGDRTQ5MS3HCH",
				label: "Pyth Pro contract, Stellar mainnet",
			},
		],
		source: "https://docs.pyth.network/pro/contract-addresses.mdx",
	},
	{
		slug: "reyts",
		contracts: [
			{
				address: "CAZ6RFIEFJOZTW45WPRDD6RLDMDYEEU256ATBCZTBPKXHHFZ3COW724V",
				label: "RCAD token contract (named in toml)",
				token: "sep41",
			},
		],
		asset: {
			code: "RCAD",
			issuer: "GBENR77GICO2Y3TOD5V6BQSVXMS7TKVP3CWLLBDQYU2OVQM6RWZGPNKQ",
		},
		source: "https://reyts.com/.well-known/stellar.toml",
	},
	{
		slug: "seidar",
		contracts: [
			{
				address: "CB2XUBNX5WI77MAPZ76X67CUPWGOGDFBK7TIBQ2UTFAVGTIPFTTQCOMZ",
				label: "seidar-leverage (Blend one-transaction leverage) on mainnet",
			},
		],
		source:
			"https://github.com/seidar-hq/seidar/blob/1cd602dc65ee3567611b7be7da2aba740ccef7f9/services/api/wrangler.toml",
	},
	{
		slug: "soroban-domains",
		contracts: [
			{
				address: "CC75Z72OCE667WVPQOROIWDAGBOXFNJ4VQONQEURL74EYIDLWA4F7FEN",
				label:
					"Soroban Domains contract (app constant next to the Domain and SubDomain types)",
			},
			{
				address: "CADCRH6BW3MIZBBE7JOVKROR2GBEG64TJDT5Y3EX3OOIWRDZOOT5XUHD",
				label: "Soroban Domains contract (app constant)",
			},
		],
		source: "https://app.sorobandomains.org/chunk-2GV6BX2U.js",
	},
	{
		slug: "stellar-defi-hub",
		contracts: [
			{
				address: "CCZSNGVMEHRKMMMQGVDHAXT3KSWIMPEPRRTUE2GU3F6TW4XA2Y6EMHN3",
				label:
					"Stellar DeFi Hub rewards escrow (EscrowContractId in front-end config)",
			},
			{
				address: "CDDGPUBNAFY275EMGRJWH3GTSHCJHJEKIUYT4DYF7JKHNO5QKM7E36JH",
				label:
					"Stellar DeFi Hub batcher (BATCHER_CONTRACT in front-end config)",
			},
		],
		source: "https://stellardefihub.com/assets/index-DqOYP1vN.js",
	},
	{
		slug: "sub-rosa",
		contracts: [
			{
				address: "CDQOFNCJE5Z4ZZL76DU5652FOUKJVEIZWHFGCZVWH63UYBGPSZIPC325",
				label: "Sub Rosa Core v2 on Stellar Mainnet",
			},
		],
		source:
			"https://github.com/karagozemin/Sub-Rosa/blob/705e282c9246cd6547fdc413ccee35420899c220/README.md",
	},
	{
		slug: "tinkazo",
		contracts: [
			{
				address: "CANQLUVTYYZWHT2L75VDW27CWU2LKWB6EBK2AHSMHGIDRC5XSF2EVL3K",
				label: "Tinkazo raffle contract (mainnet)",
			},
		],
		source:
			"https://github.com/nema1502/tinkazo/blob/10b1917a26c08aa311fd8203bf2dba6359b3278f/src/stellar/deployments.json",
	},
	{
		slug: "tokeshare",
		contracts: [
			{
				address: "CC2MTI3REEQUMDJYOLQHK4D6GPGSTGPZOWH3G75SECSOTOH7L7GGLG5O",
				label: "TFW_001 token (Tokeshare forwill001)",
				token: "sep41",
			},
			{
				address: "CAFYUWC2U7GX4DNG6JRZLPYDNXDOLJNHP5RWVAMOTOA5QO75N4B56X45",
				label: "TFW_001 sale contract",
			},
		],
		source: "https://tokeshare.co/stellar/metrics",
	},
	{
		slug: "tradable",
		contracts: [
			{
				address: "CASROBRQ2YBICCT5SARQJTLWVV7RUYPMKJHDBS7N2E43FV5RA2FPRXHI",
				label: "Tradable Deal Factory (Stellar mainnet)",
			},
			{
				address: "CC7CVKHDNLYOFWFKDELW5CURYVM5TB2AF4LUVZHJMOMHEPWKGFGBMWYW",
				label: "Tradable Deal Registry (Stellar mainnet)",
			},
			{
				address: "CADADJWERBHK44U5N5IXI3G4YPME5AF4SQV3EXGIPBYYZTMNZAWISICK",
				label: "Tradable Deal Price Engine (Stellar mainnet)",
			},
		],
		source: "https://doc.tradable.xyz/product-docs/smart-contract-addresses",
	},
	{
		slug: "usdm1",
		asset: {
			code: "USDM1",
			issuer: "GDM5QWWXCMDTQMZAKMYTCI52LA7FWBHAZMU5NJLMIFHDJISJRP2ZWPKC",
		},
		source: "https://usdm1.com/.well-known/stellar.toml",
	},
	{
		slug: "usdy",
		asset: {
			code: "USDY",
			issuer: "GAJMPX5NBOG6TQFPQGRABJEEB2YE7RFRLUKJDZAZGAD5GFX4J7TADAZ6",
		},
		source: "https://ondo.finance/.well-known/stellar.toml",
	},
	{
		slug: "vnx",
		asset: {
			code: "VCHF",
			issuer: "GDXLSLCOPPHTWOQXLLKSVN4VN3G67WD2ENU7UMVAROEYVJLSPSEWXIZN",
		},
		source: "https://vnx.io/transparency",
	},
	{
		slug: "whalehub",
		contracts: [
			{
				address: "CC72BEVVKHQ57PB5FCKAZYRXCSR6DOQSTN46QR7RZMMM64YWNRPDS24S",
				label: "WhaleHub Staking Contract (staking, vaults, rewards, ICE)",
			},
		],
		source:
			"https://whalehub-1.gitbook.io/whalehub/technical/chain-information",
	},
	{
		slug: "wirex-pay",
		contracts: [
			{
				address: "CCRZBVBWNMDYOOQNJKB6TGMTSE5HE57RWQUGTN3AWBHMDHO45UCABJRE",
				label: "Wirex BaaS ContractRegistry, Stellar production",
			},
			{
				address: "CDUSZXUYVM64ASLGRMI5VO4VA6WQ7UCVI35K5DFW3ZKOKVXAXA4GQSJD",
				label: "Wirex FundsManagement, resolved from the registry",
				source: "https://docs.wirexapp.com/docs/retail-credentials.md",
			},
			{
				address: "CDOQ3QYS3BVOGS2UC4GDTBETNJFN2B3SBZ6KAYTCHT5NVQMARKXWMAIQ",
				label: "Wirex TokensRegistry, resolved from the registry",
				source: "https://docs.wirexapp.com/docs/retail-credentials.md",
			},
			{
				address: "CDLOQ4LHDOJHYVT3UUAZLS73LFVWPQDG2DFUKH4BXYI4VSHXITOSV7WK",
				label: "Wirex Accounts, resolved from the registry",
				source: "https://docs.wirexapp.com/docs/retail-credentials.md",
			},
		],
		source: "https://docs.wirexapp.com/docs/retail-environments.md",
	},
	{
		slug: "wowmax",
		contracts: [
			{
				address: "CBMPYAEOGQUJ3LVMFXPN3X4GVNPPEI6FVG6YC7HYBYSN26KODOLUSNPF",
				label:
					"WOWMAX executor (wowmax-stellar-router), from README and public/mainnet.contracts.json",
			},
		],
		source:
			"https://github.com/wowmax-exchange/wowmax-stellar-contracts/blob/57a4942f0d7ca79f33c789ac0ee704b9651ac6b1/public/mainnet.contracts.json",
	},
	{
		slug: "xbid-ai",
		contracts: [
			{
				address: "CCFPIXHDA3IYFHCBJMR27H6FBLSEFDO2TPB73FJT4SAVCFHSQKBB72ZU",
				label: "XBID escrow contract (mainnet)",
			},
		],
		source:
			"https://github.com/xbid-ai/xbid-ai-escrow/blob/cd1c5ad89fe498cccb2e330ee5f9b290770262d9/README.md",
	},
	{
		slug: "ylds",
		asset: {
			code: "YLDS",
			issuer: "GAC7MOPTQLQUM3KC24AW4GHS3RLF72LPEZO54AH7EZ6TSMGRB5SOAVH3",
		},
		source: "https://www.ylds.com/.well-known/stellar.toml",
	},
	{
		slug: "zenith-protocols",
		contracts: [
			{
				address: "CCFAGINF6GMNNPIHXDIUM6KOSDMTKIU5J67O5Y75MGOJAYVOVHYUP5ZB",
				label: "Zenex XLM-USD market contract",
			},
		],
		source:
			"https://github.com/zenith-protocols/zenex-docs/blob/f7c5d50c19b404b375c2104036e7f7ff3bfee97f/docs/deployments.md",
	},
	{
		// find-active round 3, 2026-12-16, reproduced by a second reader.
		slug: "fermah-pay",
		contracts: [
			{
				address: "CBRO7DJAORRXIQN2UG4NU57DK2SVIEQAFXC2G5MVX7HYSMMDUAOP3FVX",
				label: "Fermah Pay prepaid ledger contract (mainnet)",
				source: "https://docs.fermah.xyz/fermah-pay",
			},
			{
				address: "CDMZYBBUTXSH6PCT42HATBFXDY3YIN5YKIZU4ELR3GLE5ZCUKRLPCFEE",
				label: "Fermah Pay vault (mainnet)",
				source: "https://docs.fermah.xyz/fermah-pay",
			},
		],
		source: "https://docs.fermah.xyz/fermah-pay",
	},
	{
		// find-active round 3, 2026-12-16, reproduced by a second reader.
		slug: "reapp",
		contracts: [
			{
				address: "CCLZEBJXG4YVJEPBCR5F27N733BCK5HQJWZZGB3K54JVODY3VAGP4HWR",
				label: "Mainnet v2 MandateRegistry 0.4.1",
				source:
					"https://github.com/ackrate/ackrate-protocol-contracts/blob/e4a816603794e7e1bb360a118b8f285e47974238/contracts/mainnet-v2/README.md",
			},
		],
		source:
			"https://github.com/ackrate/ackrate-protocol-contracts/blob/e4a816603794e7e1bb360a118b8f285e47974238/contracts/mainnet-v2/README.md",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "axis",
		contracts: [
			{
				address: "CDEXKHTLZ24O7OIKNCUMA6I4KFINHOQQAHZ3RNYUH3THVKAFDLOGAXIS",
				label: "mainnet contract its own source names",
			},
		],
		source: "https://axis.markets/docs/developers/networks/",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "backyard",
		contracts: [
			{
				address: "CAX6V7IDH3QRUFAXOER32EUVHECNJEICZPC6BZO6KK2LKYOL7XSRCPTU",
				label: "mainnet contract its own source names",
			},
			{
				address: "CA7Z4KUVURE5WQJVXPXEXCYJA6WPXTJUC23I45CKEAJSLVZRHGRYTQJZ",
				label: "mainnet contract its own source names",
			},
		],
		source: "https://stellar.backyard.finance/assets/globals-Bt6meJe3.js",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "ctx",
		contracts: [
			{
				address: "CBEOYUVIRUCXT7YGY5VFPR7ZV4LRTDWZAGUXTU4BNRP4GV72GN33AVPJ",
				label: "mainnet contract its own source names",
			},
		],
		source: "https://api.cards402.com/v1/.well-known/mpp",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "flashback",
		contracts: [
			{
				address: "CBU6CIN7FXFXPHE33DHSEROODJUVXXZI7OR6DESE5ZFX2NACFHNGDA5C",
				label: "mainnet contract its own source names",
			},
		],
		source:
			"https://github.com/flashbacknetwork/FlashOnStellar/blob/04f2845e46aafd01b1ff03850fb854c388a75dd7/scripts/upgrade_mainnet.sh",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "meridian-yield",
		contracts: [
			{
				address: "CBRAD5MD7CCXNXRLRGTRKG4NNZKR3N643VUEBNJGWB2L6KLZDLFWMXHQ",
				label: "mainnet contract its own source names",
			},
			{
				address: "CBNKERYAG7VZNBH2V3TF5JBXLD3MXLVQW5GG4AO445EUDCPKP4D2DDP2",
				label: "mainnet contract its own source names",
			},
		],
		source:
			"https://github.com/drydocs/meridian/blob/e72698ba/apps/docs/operations/mainnet-deployment.md",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "micopay",
		contracts: [
			{
				address: "CCM4E3DA6QKAQOJYHH5UQ3AFXIUVYDDTBWTPLKAHYJK6ASATVVZZP3KO",
				label: "mainnet contract its own source names",
			},
			{
				address: "CBEGY3H4JXQZV5ROWMD2BKT2F2FQPBCBTO6SLICHIOUPH2XTGRTNDPZL",
				label: "mainnet contract its own source names",
			},
		],
		source:
			"https://github.com/Micopay/micopay-protocol/blob/dad46fe18064cb7a9ff184b2546e0a61fa0e3208/README.md",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "noether",
		contracts: [
			{
				address: "CBC2XPFPI2DI7CVGRHDLVIHENIPFJJOGSUPAHLWZ43UTHK5TFJVIHJTC",
				label: "mainnet contract its own source names",
			},
			{
				address: "CCKLYRVPC7V3N46C22MOPGLPWFLMCBTEZXLFH6USLMOUI34M2TIGBJZG",
				label: "mainnet contract its own source names",
			},
		],
		source: "https://github.com/NoetherDEX/noether-contracts",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "ohloss",
		contracts: [
			{
				address: "CBOM2KGQDK4TMTIULH2UJWNLWEIXG47IM2RND4UDGM7KK5EQUQDFOVAY",
				label: "mainnet contract its own source names",
			},
			{
				address: "CBBY53VYJSMAWCBZZ7BHJZ5XSZNJUS4ZE6Q4RN7TKZGHPYHMEE467W7Y",
				label: "mainnet contract its own source names",
			},
		],
		source: "https://ohloss.com/assets/index-B6baPp7h.js",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "policywright",
		contracts: [
			{
				address: "CBWOI25DAC7NBM6VAEXTRW5HBXKFKGN6JAV6YYYKPU53XW64FEVWFIXU",
				label: "mainnet contract its own source names",
			},
		],
		source:
			"https://github.com/NectarLabsio/policywright/blob/01d5b64e628a07648c5124b2b126c7bcb2712658/examples/live/2026-12-10/mainnet/README.md",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "principal-protocol",
		contracts: [
			{
				address: "CCM4QQUKTD2CUTRSNNI6OO4JHYEF7MHKBMKSM5JYJNFLKSTAZBQD7QF5",
				label: "mainnet contract its own source names",
			},
		],
		source:
			"https://github.com/principal-protocol-org/principal/blob/15b1ec5354a722b227085d1211e7120a14ae20e3/deployments/mainnet-dapp-manifest.json",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "siborg",
		contracts: [
			{
				address: "CAIFM7W2WMSIIDBPIACGG5FNXZ44DEPEYF7TDKIQ4BRNRT5E6VI33NWR",
				label: "mainnet contract its own source names",
			},
			{
				address: "CDH3FBNCCBXJXVBME2CF4QZYS27RJFSUVXKRHD5DYVKCKQDCAK6UZBN3",
				label: "mainnet contract its own source names",
			},
			{
				address: "CCPJBIVAAXV2N3XNUO4IKILPPP3NDMFBBT7TABY2DO6ABOKSDRMKZJDM",
				label: "mainnet contract its own source names",
			},
		],
		source:
			"https://github.com/siborg-ads/stellar-contracts/blob/9de1da88/Makefile",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "spield",
		contracts: [
			{
				address: "CC6JYHXTKPH6K4NO2RG7DDQHGHJ5HTNXUFGA2X2T6SI5T3F5ABKJHEIO",
				label: "mainnet contract its own source names",
			},
			{
				address: "CD5PCNVOWJPXHDCCV5EG2YUUMGQW5QCQNASHPX5SVUPJJ6GQNVKCW3P2",
				label: "mainnet contract its own source names",
			},
			{
				address: "CBJJJMYDUXH7V6CNJ5VDNSCZO4TLCRDKLRKAZMKC4YOCZZU47NARVCQU",
				label: "mainnet contract its own source names",
			},
		],
		source:
			"https://github.com/Suryashish/spield_protocol/blob/ac1efad4/contract/spield/MAINNETCONTRACTADDRESSES.md",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "warren",
		contracts: [
			{
				address: "CATLK4VHPL5BCYDMVEBDNKMVX2RRBFY3ET3UEWVMUHYWQE2VY7FTKYQU",
				label: "mainnet contract its own source names",
			},
			{
				address: "CBXXXSC6AZJEILPEVPP6NPVLJAMR3FIIRYS257AQ6YF24I3FKWVA4KOY",
				label: "mainnet contract its own source names",
			},
			{
				address: "CB7R2RMTDXJBZUNI55ISXCRBFRP77IJMO7UKQIYBSJH5KNTDQT6HWSLG",
				label: "mainnet contract its own source names",
			},
			{
				address: "CDZEIGSIY3ZSV3HWHOJNX4DACLUTCIE56C537MCLNCSFVZRFZLN5WLGF",
				label: "mainnet contract its own source names",
			},
		],
		source: "https://stellar.tezoro.io/assets/index-C-TfC7VL.js",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "nila",
		contracts: [
			{
				address: "CAJ2JJLZJ3QDV3BFYP5IH2SO3GYTIW7NLK2MK5YFUNXFDQ6T3ZOCQGZJ",
				label: "mainnet contract its own source names",
			},
			{
				address: "CDTG4XSKBFJQCSPXEAYXEOUW5HE7BMIHYIXT4X5HJMHGDEJC5ZPT34XM",
				label: "mainnet contract its own source names",
			},
		],
		asset: {
			code: "nIN",
			issuer: "GABG43CGVHEJBZ24ABEULUCY6SZCETNKC6YNFXQNDFN5H4SKEXG6IG5A",
		},
		source: "https://nila.land/audit/facts.txt",
	},
	{
		// find-active round 4, 2026-12-16: named on mainnet in the project's
		// own source, instance read on mainnet RPC by a second reader.
		slug: "lumenjoule",
		contracts: [
			{
				address: "CBVWPBYEDJ7GYIUHL2HITMEEWM75WAMFINIQCR4ZAFZ62ISDFBVERQCX",
				label: "LumenJoule token (SAC)",
				token: "sac",
			},
			{
				address: "CA476VH55QI4BADDLNVZ3UWHUHOIM26ZRS2VMDL5BIMI4XNEDSCQLJDG",
				label: "mainnet contract its own site names",
			},
		],
		asset: {
			code: "LumenJoule",
			issuer: "GBQG67XV2VEKRYZBGT5LZSBOHVVVX7CLTCO7WCGQAA4R2SV2BCJW2VP2",
		},
		source: "https://lumenbro.com/.well-known/stellar.toml",
	},
];
