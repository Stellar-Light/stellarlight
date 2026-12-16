/**
 * Accounts a project names as its own (its stellar.toml ACCOUNTS or
 * SIGNING_KEY, or its app's production config) whose operations show the
 * project acting: payouts, account creation for users, anchoring records.
 * scripts/data/snapshot-project-status.ts reads the operations each account
 * SENDS, with the accounts the on-chain map already holds. A payment into an
 * account says nothing; anyone can send one. One account, one project: the
 * row of the company that names it. Read and reproduced by a second reader in
 * find-active rounds 2 and 3 (2026-12-15 and 2026-12-16).
 */
export interface OwnAccount {
	slug: string;
	address: string;
	label: string;
	/** The project's own page or file naming the account. */
	source: string;
}

export const OWN_ACCOUNTS: OwnAccount[] = [
	{
		slug: "amero",
		address: "GBLXCP4W4ULNSZ4OP5CUDWRGC2WJFEU6UYVN5GIOWNCWX2TIUCVLLPR3",
		label: "Amero withdrawal account in its web app's production bundle",
		source: "https://app.amero.exchange/main.dart.js",
	},
	{
		slug: "anclap",
		address: "GARDJZ33FTTLVKGABXDS22SYNTP4VCLYARIEWKMZKYHX3RRLPMNR3HOT",
		label: "Anclap account in its stellar.toml ACCOUNTS",
		source: "https://api.anclap.com/.well-known/stellar.toml",
	},
	{
		slug: "arst",
		address: "GAJAK322FT4KP4WXQOYMUNMFE2XL4P5A35XYOLZLGPC62DZWFPMMG5XH",
		label: "Latamex payout account in the toml that lists ARST",
		source: "https://pubnet-sep.latamex.com/.well-known/stellar.toml",
	},
	{
		slug: "clickspesa",
		address: "GA6WRVV7W2XJTIGBOHR37HZM2X3AAINJ76UNRTWBBXUBWNMJCKWTMID3",
		label: "ClickPesa SIGNING_KEY account (its toml, archived copy)",
		source:
			"http://web.archive.org/web/20250506114716/https://connect.clickpesa.com/.well-known/stellar.toml",
	},
	{
		slug: "honey-coin",
		address: "GBKG4BCHBCV7BS3ZMZB4SUTWGQ757SWUBFRWVSRY6UP52UEG4ZZ2REXM",
		label: "HoneyCoin stellar.toml ACCOUNTS and SIGNING_KEY",
		source: "https://crypto.honeycoin.app/.well-known/stellar.toml",
	},
	{
		slug: "juntta",
		address: "GBLPYWKV2ICSBFJAZYJ4VYA2VRNK3TAHHXGYSEQU3767IOKIBOTCXUAS",
		label: "Juntta donation anchoring account its impact page links",
		source: "https://juntta.org/impact",
	},
	{
		slug: "linq",
		address: "GDLCCO6N3A4T6EAYMBDBVHVFQDYSFQ3Y4VGNWZ7EPN576TSRM5R3FHG6",
		label: "Linq stellar.toml ACCOUNTS (account sponsor)",
		source:
			"https://linq-stellar-uselinq-4c0e2a4f.koyeb.app/.well-known/stellar.toml",
	},
	{
		slug: "linq",
		address: "GCA5ORK5QNPRONLZXZLKFC5IAMF3DGLUR4A2X565ZWCDCJCMA3TGRMKN",
		label: "Linq stellar.toml ACCOUNTS (payout account)",
		source:
			"https://linq-stellar-uselinq-4c0e2a4f.koyeb.app/.well-known/stellar.toml",
	},
	{
		slug: "mykobo",
		address: "GCY37QZUH2P24CMCTGT2XNMRFSHVQF2DKL4N5VCY22TQ52DFUNEUTKBD",
		label: "MYKOBO payout account in its stellar.toml ACCOUNTS",
		source: "https://mykobo.co/.well-known/stellar.toml",
	},
	{
		slug: "velo",
		address: "GDC6UKBNH5KOYYYDYEJV5NASIS5SFW7LCAOQSC4RLBUMQ7PSKOYKTR3Q",
		label: "Warp bridge Stellar account in warp.velo.org's production bundle",
		source: "https://warp.velo.org/static/js/main.9209d2bb.chunk.js",
	},
	// find-active round 4, 2026-12-16.
	{
		slug: "asgcard",
		address: "GAHYHA55RTD2J4LAVJILTNHWMF2H2YVK5QXLQT3CHCJSVET3VRWPOCW6",
		label: "x402 payTo account its docs name",
		source: "https://asgcard.dev/docs",
	},
	{
		slug: "catlog",
		address: "GBOCW6AA2PAHAZJN6DTCMQTKWM3B5W6HM32SRATY5UUOB2IHGJJ6LCFH",
		label: "USDC settlement account its checkout evidence names",
		source: "https://github.com/catlog-shop/catlog-transaction-tests",
	},
	{
		slug: "ctx",
		address: "GC6L6FNPKQWAZOURRLQBMANZS2EPPC7PYDEBZFUYUIKWTA7Q4EMSQY7D",
		label: "Cards402 treasury named in its discovery file",
		source: "https://api.cards402.com/v1/.well-known/mpp",
	},
	{
		slug: "nulucre-agents",
		address: "GCRUBFDANV52JP3URUJ7EZGPZKFEESBTW7T3FV2SJXZZGB6HDNRBWV24",
		label: "x402 payTo account in its manifest",
		source: "https://nulucre.com/.well-known/x402.json",
	},
	{
		slug: "sendana",
		address: "GCGOWY6XZ6PLNP47SNJO2TCTQKNICG2AFV4CQ7VTX4VSI72QWZZZLUK4",
		label: "sponsor account named in its app bundle",
		source: "https://app.usesendana.com/",
	},
];
