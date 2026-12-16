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
	| { slug: string; store: "changelog"; source: string };

export const APP_RELEASES: AppRelease[] = [
	{
		// BOSS Money, the app Leaf Global's site says it became (seller IDT).
		slug: "boss-pay",
		store: "appstore",
		id: 1169518032,
		country: "us",
		source:
			"https://apps.apple.com/us/app/boss-money-transfer-send-cash/id1169518032",
	},
	{
		// The Coins app, linked from coins.ph; listed in the Philippine store.
		slug: "coins-ph",
		store: "appstore",
		id: 972324049,
		country: "ph",
		source: "https://www.coins.ph/",
	},
	{
		// Seller Crebit Pay; the store link is in crebitpay.com's own page code.
		slug: "crebit-pay",
		store: "appstore",
		id: 6755078024,
		country: "us",
		source:
			"https://apps.apple.com/us/app/crebit-fast-global-payments/id6755078024",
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
	{
		// Range's API changelog: Stellar is on its Data API coverage page and
		// its Risk API supported chains.
		slug: "range",
		store: "changelog",
		source: "https://docs.range.org/resources/changelog.md",
	},
];
