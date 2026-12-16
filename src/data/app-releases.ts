/**
 * Apps and packages whose newest release dates a project's activity, read
 * daily by scripts/data/snapshot-project-status.ts from the store's or
 * registry's own record: Apple's lookup API (by app id and storefront) and
 * the npm registry, or a project's own changelog page. A listing names the project's own app or package, found
 * from the project's site or the store page's seller, and checked by a second
 * reader (2026-12-15, find-active round 1).
 */
export type AppRelease =
	| {
			slug: string;
			store: "appstore";
			id: number;
			country: string;
			source: string;
	  }
	| { slug: string; store: "npm"; name: string; source: string }
	/** A changelog whose newest entry is its first "## vX.Y.Z: D Month YYYY"
	 * heading; source is the page read. */
	| { slug: string; store: "changelog"; source: string }
	/** A GitHub repo whose newest published release dates the project. */
	| { slug: string; store: "github"; repo: string; source: string };

export const APP_RELEASES: AppRelease[] = [
	{
		// The Coins app, linked from coins.ph; listed in the Philippine store.
		slug: "coins-ph",
		store: "appstore",
		id: 972324049,
		country: "ph",
		source: "https://www.coins.ph/",
	},
	{
		// Both store links are on coindisco.com.
		slug: "coindisco",
		store: "appstore",
		id: 6445888906,
		country: "us",
		source: "https://coindisco.com/",
	},
	{
		// Vottun's Stellar SDK; it depends on @stellar/stellar-sdk.
		slug: "vottun",
		store: "npm",
		name: "@vottun/stellar-sdk",
		source: "https://registry.npmjs.org/@vottun/stellar-sdk",
	},
	// 2026-12-16 find-active round 2: found from each row's own site, docs,
	// store listing or ledger, then reproduced by a second reader.
	{
		slug: "akuna",
		store: "appstore",
		id: 6748705575,
		country: "gh",
		source: "https://apps.apple.com/gh/app/akuna-wallet/id6748705575",
	},
	{
		slug: "arculus",
		store: "appstore",
		id: 1575425801,
		country: "us",
		source: "https://apps.apple.com/us/app/arculus-wallet/id1575425801",
	},
	{
		slug: "cinko",
		store: "appstore",
		id: 6449597118,
		country: "us",
		source: "https://cinkoapp.onelink.me/OQDe/5wcwsc4k",
	},
	{
		slug: "coca",
		store: "appstore",
		id: 1594165139,
		country: "us",
		source: "https://apps.apple.com/app/id1594165139",
	},
	{
		slug: "creit-tech",
		store: "npm",
		name: "@creit.tech/stellar-wallets-kit",
		source: "https://github.com/Creit-Tech/Stellar-Wallets-Kit",
	},
	{
		slug: "decaf",
		store: "appstore",
		id: 1616564038,
		country: "us",
		source: "https://apps.apple.com/us/app/decaf-wallet/id1616564038",
	},
	{
		slug: "digitpay-finance",
		store: "appstore",
		id: 6747904851,
		country: "ng",
		source: "https://digitpay.finance/",
	},
	{
		slug: "ebioro",
		store: "appstore",
		id: 1662259255,
		country: "us",
		source: "https://ebioro.com/",
	},
	{
		slug: "empowch",
		store: "appstore",
		id: 1601795189,
		country: "us",
		source: "https://apps.apple.com/us/app/shaheen-money/id1601795189",
	},
	{
		slug: "fastbuka",
		store: "appstore",
		id: 6761775761,
		country: "ng",
		source: "https://apps.apple.com/ng/app/choppaddi/id6761775761",
	},
	{
		slug: "figo",
		store: "appstore",
		id: 6761028040,
		country: "ng",
		source: "https://apps.apple.com/app/figo-global-dollar-card/id6761028040",
	},
	{
		slug: "freedom-pay-wallet",
		store: "appstore",
		id: 6448116005,
		country: "us",
		source: "https://freedompaywallet.com/",
	},
	{
		slug: "greeppay",
		store: "appstore",
		id: 6748326073,
		country: "us",
		source: "https://apps.apple.com/app/id6748326073",
	},
	{
		slug: "jetpad",
		store: "appstore",
		id: 6748644408,
		country: "ng",
		source: "https://jetpad.finance/",
	},
	{
		slug: "klever",
		store: "appstore",
		id: 1615064243,
		country: "br",
		source:
			"https://apps.apple.com/br/app/klever-wallet-bitcoin-cripto/id1615064243",
	},
	{
		slug: "lumexo",
		store: "appstore",
		id: 6805515504,
		country: "us",
		source: "https://lumexo.io/",
	},
	{
		slug: "metamask",
		store: "npm",
		name: "@metamask/connect-stellar",
		source: "https://github.com/MetaMask/connect-stellar",
	},
	{
		slug: "neftwerk",
		store: "appstore",
		id: 6789494437,
		country: "us",
		source: "https://www.neftwerk.com/",
	},
	{
		slug: "onekey",
		store: "appstore",
		id: 1609559473,
		country: "us",
		source: "https://apps.apple.com/app/id1609559473",
	},
	{
		slug: "palremit",
		store: "appstore",
		id: 6502370740,
		country: "ng",
		source:
			"https://apps.apple.com/ng/app/palremit-send-swap-cards/id6502370740",
	},
	{
		slug: "para",
		store: "npm",
		name: "@getpara/stellar-sdk-v14-integration",
		source:
			"https://github.com/getpara/examples-hub/blob/fbd1922ee7bb91bc627092112b1700b972cc02bd/web/with-react-nextjs/signer-stellar-sdk/package.json",
	},
	{
		slug: "payqin",
		store: "appstore",
		id: 1397872810,
		country: "us",
		source: "https://apps.apple.com/app/id1397872810",
	},
	{
		slug: "payrit",
		store: "appstore",
		id: 6463464675,
		country: "ng",
		source: "https://apps.apple.com/ng/app/id6463464675",
	},
	{
		slug: "reyts",
		store: "appstore",
		id: 6477858140,
		country: "ng",
		source: "https://reyts.com/",
	},
	{
		slug: "sorted",
		store: "appstore",
		id: 6802289348,
		country: "hk",
		source: "https://apps.apple.com/hk/app/sorted-wallet/id6802289348",
	},
	{
		slug: "surgepay",
		store: "appstore",
		id: 6748153951,
		country: "us",
		source: "https://surgepay.tech/",
	},
	{
		slug: "ultra-stellar",
		store: "appstore",
		id: 1404357892,
		country: "us",
		source: "https://apps.apple.com/app/id1404357892",
	},
	{
		slug: "ultra-stellar",
		store: "npm",
		name: "@lobstrco/signer-extension-api",
		source: "https://www.npmjs.com/package/@lobstrco/signer-extension-api",
	},
	{
		slug: "ultra-stellar",
		store: "appstore",
		id: 1452248529,
		country: "us",
		source: "https://apps.apple.com/app/id1452248529",
	},
	{
		slug: "utoken",
		store: "appstore",
		id: 6480348587,
		country: "us",
		source: "https://apps.apple.com/us/app/upesa/id6480348587",
	},
	{
		slug: "varial",
		store: "appstore",
		id: 6743947720,
		country: "us",
		source: "https://varialwallet.com/",
	},
	{
		slug: "vesseo",
		store: "appstore",
		id: 1514223107,
		country: "us",
		source: "https://apps.apple.com/app/id1514223107",
	},
	{
		slug: "yieldxyz",
		store: "npm",
		name: "@stakekit/widget",
		source: "https://www.npmjs.com/package/@stakekit/widget",
	},
	{
		slug: "zebec",
		store: "npm",
		name: "@zebec-network/stellar-payroll-sdk",
		source:
			"https://docs.zebec.io/developer-docs/sdks/streaming-sdk/stellar-streaming-sdk",
	},
	{
		slug: "stellar-qt-sdk",
		store: "github",
		repo: "bnogalm/stellarqtsdk",
		source: "https://github.com/bnogalm/stellarqtsdk/releases",
	},
	// find-active round 3, 2026-12-16.
	{
		slug: "lantern",
		store: "appstore",
		id: 6807381727,
		country: "us",
		source: "https://apps.apple.com/app/id6807381727",
	},
	{
		slug: "reapp",
		store: "npm",
		name: "@ackrate/core",
		source:
			"https://github.com/ackrate/ackrate-protocol-contracts/blob/e4a816603794e7e1bb360a118b8f285e47974238/contracts/mainnet-v2/README.md",
	},
	{
		slug: "scaffold-stellar",
		store: "npm",
		name: "stellar-scaffold-cli",
		source: "https://scaffoldstellar.org/",
	},
	{
		slug: "scaffold-stellar",
		store: "github",
		repo: "stellar-scaffold/cli",
		source:
			"https://github.com/stellar-scaffold/cli/blob/9edb742ad28da81addccd4cee4801b630fcaeeb6/crates/stellar-build/src/networks.rs",
	},
	{
		slug: "wisdomtree",
		store: "appstore",
		id: 1620597330,
		country: "us",
		source: "https://apps.apple.com/app/id1620597330",
	},
	// find-active round 4, 2026-12-16: read from each project's own repo,
	// site or store listing, reproduced by a second reader.
	{
		slug: "cryptomate",
		store: "npm",
		name: "@cryptomate/moneygram-stellar",
		source: "https://github.com/crypto-mate/moneygram-stellar",
	},
	{
		slug: "flashback",
		store: "npm",
		name: "@flashbacktech/flashbackclient",
		source: "https://www.npmjs.com/package/@flashbacktech/flashbackclient",
	},
	{
		slug: "policywright",
		store: "npm",
		name: "policywright",
		source: "https://github.com/NectarLabsio/policywright",
	},
	{
		slug: "pollar",
		store: "npm",
		name: "@pollar/core",
		source: "https://github.com/pollar-xyz/pollar",
	},
	{
		// Linked from getsava.app; listed in the Turkish store.
		slug: "sava",
		store: "appstore",
		id: 6836422065,
		country: "tr",
		source: "https://apps.apple.com/tr/app/sava-save-in-usdc/id6836422065",
	},
	{
		slug: "stellar-agent-wallet-skill",
		store: "github",
		repo: "mpprouter/stellar-agent-wallet-skill",
		source: "https://github.com/mpprouter/stellar-agent-wallet-skill/releases",
	},
	{
		slug: "stellar-memory",
		store: "npm",
		name: "soroban-memory",
		source: "https://github.com/duraznito16/stellar-memory",
	},
];
