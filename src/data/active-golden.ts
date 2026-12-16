/**
 * Projects whose answer to "active now?" is known. Every change to the
 * observed-active rule (src/lib/lifecycle-metrics.ts) is read against this
 * list before a number goes out: the snapshot lane prints how many agree and
 * each miss. A miss means the rule or our links are wrong, never the case.
 * Add a case whenever a call is corrected, with who decided it and on what.
 */
export interface ActiveGoldenCase {
	slug: string;
	active: boolean;
	why: string;
}

export const ACTIVE_GOLDEN: ActiveGoldenCase[] = [
	// A live company's asset is active even when it moves little.
	{
		slug: "franklin-templeton",
		active: true,
		why: "Franklin Templeton runs its fund tokens on Stellar; a fund token can sit still for weeks (owner, 2026-12-15).",
	},
	{
		slug: "benji",
		active: true,
		why: "Franklin Templeton's fund token; its issuer sent operations in Dec 2026 (Horizon).",
	},
	{
		slug: "wisdomtree",
		active: true,
		why: "WisdomTree issues its USD token on Stellar (owner, 2026-12-15).",
	},
	{
		slug: "rivool-finance",
		active: true,
		why: "RWA issuer whose account minted USDC through Circle CCTP into Dec 2026 (Horizon; owner, 2026-12-15).",
	},
	{
		slug: "usdc",
		active: true,
		why: "USDC supply on Stellar rose at every weekly reading from 24 Nov to 8 Dec 2026.",
	},
	{
		slug: "circle",
		active: true,
		why: "Issues USDC, whose supply on Stellar rose every week in Nov and Dec 2026.",
	},
	{
		slug: "pyusd",
		active: true,
		why: "PYUSD supply on Stellar rose from about $40M to $68M in Dec 2026 (ledger reads).",
	},
	{
		slug: "moneygram",
		active: true,
		why: "MGUSD issued to new accounts in Dec 2026, and its SEP-24 service answers.",
	},
	{
		slug: "curve-finance",
		active: true,
		why: "About $1.5M locked on Stellar per DefiLlama (owner: live on Stellar, 2026-12-16).",
	},
	{
		slug: "aquarius",
		active: true,
		why: "Its contracts emit events every week (on-chain reading).",
	},
	{
		slug: "blend",
		active: true,
		why: "Its contracts emit events every week (on-chain reading).",
	},
	{
		slug: "soroswap",
		active: true,
		why: "Its contracts emit events every week (on-chain reading).",
	},
	// Anyone can move a token: holders moving a dead project's coin is not the
	// project acting.
	{
		slug: "brl",
		active: false,
		why: "nTokens' own site says the BRL token is discontinued, with no redemption for reais after 1 Jan 2026; holders still move it.",
	},
	{
		slug: "fxdao",
		active: false,
		why: "USDx, EURx and GBPx still move between holders; the project is not operating (owner, 2026-12-15).",
	},
	{
		slug: "dappradar",
		active: false,
		why: "No current Stellar activity known (owner review, 2026-12-15).",
	},
	{
		slug: "spacewalk",
		active: false,
		why: "No current Stellar activity known (owner review, 2026-12-15).",
	},
	{
		slug: "rosen",
		active: false,
		why: "No current Stellar activity known (owner review, 2026-12-15).",
	},
	// Marked Inactive by a person: a signal never overrides that.
	{
		slug: "skyhitz",
		active: false,
		why: "Marked Inactive after a check; a contract event later does not reverse that.",
	},
	{
		slug: "orbitcdp",
		active: false,
		why: "Marked Inactive after a check; a repo commit later does not reverse that.",
	},
];
