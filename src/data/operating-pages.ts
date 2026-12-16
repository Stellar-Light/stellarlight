/**
 * Companies whose Stellar product runs without public code or contracts of
 * their own (an exchange, a custodian, an app on top of others' contracts)
 * show it on their own pages. scripts/data/snapshot-project-status.ts reads
 * each page daily: a page that answers and still carries `match` dates the
 * project's activity to that day, or to `at` for an announcement, so an entry
 * stops counting by itself when the page goes or drops the product. Only a
 * page the company owns that offers the product, never a news story.
 */
export interface OperatingPage {
	slug: string;
	url: string;
	/** Text the page must still carry. */
	match: string;
	/** For an announcement: the day it was made, which is what counts. */
	at?: string;
	what: string;
}

export const OPERATING_PAGES: OperatingPage[] = [
	{
		slug: "bitso",
		url: "https://bitso.com/blog/usdc-stellar/",
		match: "USDC is Now Available on Stellar",
		what: "Bitso's own page: send, receive, deposit and withdraw USDC on the Stellar network (published 2026-06-11, updated 2026-07-24).",
	},
	{
		slug: "fireblocks",
		url: "https://www.fireblocks.com/supported-assets",
		match: "XLM",
		what: "Fireblocks' supported-assets page lists XLM as a native asset.",
	},
	{
		slug: "lumenswap",
		url: "https://lumenswap.io/swap",
		match: "Decentralized Exchange on Stellar",
		what: "Lumenswap's swap app answers on its own domain.",
	},
	{
		slug: "stable-sea",
		url: "https://www.stablesea.com/blog/stable-sea-terminal-adds-native-stellar-support-letting-institutions-move-from-usdc-to-tokenized-money-market-funds-onchain",
		match: "Stellar",
		at: "2026-12-15",
		what: "Stable Sea's announcement: Stable Sea Terminal supports Stellar, USDC into WisdomTree's tokenized funds and back.",
	},
	{
		slug: "xbull",
		url: "https://wallet.xbull.io/",
		match: "The Stellar Pro Wallet",
		what: "xBull's web wallet (v2, passkeys) answers on its own domain; its build is dated 2026-12-01.",
	},
];
