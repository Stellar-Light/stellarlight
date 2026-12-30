/** Shared curated-data maps — the single source of truth for owner-reviewed
 * status flips, website corrections and directory seeds.
 *
 * Extracted verbatim from scripts/data/curate-projects.ts (which applies them)
 * so that scripts/data/backfill-status-provenance.ts can DERIVE status
 * provenance (statusBasis/statusAsOf/statusSourceUrl, sls-024) from the same
 * evidence without importing a script whose module body runs main().
 * No data changed in the move; edit rows HERE and both consumers see them.
 */
const ASOF_SEED = "2026-08-31";

// Re-exported from the ONE vocabulary (src/lib/project-status.ts) rather than
// re-listed. This file had its own copy and it went stale the moment
// package-release landed: every curated entry using the new tier failed to
// typecheck against a union that predated it. That is the sixth copy of this
// list found on 2026-09-08 — the type as well as the value.
import {
	isStrongStatusBasis,
	type StatusBasis,
} from "../../src/lib/project-status";
import type {
	AVAILABILITY_PLATFORMS,
	AVAILABILITY_STATES,
	PRODUCT_KINDS,
	PROJECT_CATEGORIES,
	VENUE_ROLES,
} from "../../src/lib/project-types";
import type { AvailabilityCheck } from "../../src/lib/wallet-coverage";
export type { StatusBasis };

/** The third-party host class (audit 2026-11-12): a status that rested on a
 * page on somebody else's host, such as a GitHub repository, a Linktree,
 * GitBook docs, a YouTube channel or the SCF project page. What that page
 * answers describes the host, so the basis is withdrawn to unverified, dated,
 * and the status kept: missing evidence is never a verdict. unverified means
 * no citable source, so STATUS_SOURCE_RETRACT nulls the stored one; the entry
 * carries no sourceUrl, and curate neither rewrites nor fetches it.
 * `withdraw` only where the stored basis is strong (lumenshade's
 * product-integration). */
function hostBasisWithdrawn(
	status: "Live" | "Development",
	read: string,
	withdraw?: true,
) {
	return {
		from: status,
		to: status,
		basis: "unverified" as const,
		asOf: "2026-11-12",
		...(withdraw ? { withdraw } : {}),
		note: `Basis withdrawn 2026-11-12: this status rested on ${read}, a page on a host the project does not own, and what that page answers describes the host, not the product, so it is no longer cited as the status source. The status stands until evidence about the product itself arrives; this is no finding that it stopped.`,
	};
}

/** Launch-status corrections (boxy 2026-07-09: "some are in process of
 * launching while allbridge has launched"). Each row is grounded in the
 * project's OWN current materials — never a staleness heuristic:
 *  - helix: helixlabs.org homepage — "Helix is not live on any chain other
 *    than Canton"; Stellar listed under "Next rails — roadmap targets, not
 *    live" (docs plan Soroban TESTNET in phase 1).
 *  - warpdrive: warp-drive.xyz has no app/mainnet claim; GitHub milestone
 *    language ("Preparation for bringing WarpDrive to Stellar — Milestone 1").
 * Writes only when the stored status matches the WRONG value, so a later
 * manual correction is never clobbered; rows retire once applied. */
export const STATUS_FIX: Record<
	string,
	{
		from: string;
		to: string;
		note?: string;
		/** sls-024: optional label provenance, written alongside the status flip. */
		asOf?: string;
		sourceUrl?: string;
		basis?: StatusBasis;
		/** A deliberate retraction of a wrong strong stamp: lets a weak basis
		 *  overwrite a strong one when the status is unchanged (the precedence
		 *  rule otherwise keeps the stored strong provenance). */
		withdraw?: boolean;
		/** A stamp's note normally only fills an empty one. Set when the stored
		 *  note states something that is no longer true (a redirect that has
		 *  since reversed): this entry's note then replaces it. */
		replaceNote?: boolean;
		/** lifecycle.wasLive as this entry's verdict, when the default rule
		 *  (statusFixWasLive) would get it wrong: false for a row retired from
		 *  a Live label its product never earned, true for a product that
		 *  really launched and returned to development. */
		wasLive?: boolean;
	}
> = {
	// 2026-12-16 find-active round 4 (owner-approved): each call re-checked by a
	// second reader. Round 4 overturns round 3 where it found the mainnet
	// product round 3 missed.
	"aku-fintech": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://aku.africa/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Nigerian digital bank. Its own terms say Aku does not deal in crypto currencies, and the homepage carries no Stellar, USDC or stablecoin text.",
	},
	artizen: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://artizen.fund/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Creator funding platform. The live 3.8 MB bundle index-ChFjlFgs.js handles chainType ethereum and solana only; stellar appears once, inside a word list. No Stellar passphrase, host or address in any own source.",
	},
	asgcard: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://asgcard.dev/docs",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Card API paid by x402 USDC on Stellar mainnet. Its docs name the payTo account, which exists and itself sent USDC on 2026-09-19; the OpenAPI page carries the match text and the API health answered today. npm packages are from 2026-04-08, outside the window.",
	},
	autify: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://autifynetwork.com/",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Supply chain app. autifynetwork.com now sells battery and e-waste EPR compliance software for India with no Stellar, Soroban or blockchain text, stellar.toml is 404, and the autifynetwork GitHub account's newest push is autify-docs on 2025-07-23. The company lives but the Stellar product is gone.",
	},
	axis: {
		from: "Pre-Release",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://axis.markets/docs/developers/networks/",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Orderbook DEX. The contract its docs name exists on mainnet (instance written 2026-11-18) with 9,738 events in the last 15,000 ledgers up to 2026-12-16T19:20Z; home page carries Mainnet Live; js-client commit 2026-12-05.",
	},
	backyard: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://stellar.backyard.finance/assets/globals-Bt6meJe3.js",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Yield vault app. Bundle globals-Bt6meJe3.js names the mainnet passphrase, mainnet.sorobanrpc.com and both contract ids; both exist on mainnet (written 2026-10-16). Keeper GB4QE6HI sends invoke_host_function every 6 hours, newest 2026-12-16T14:12:34Z, and strategy CASVUJKT has events to 2026-12-11.",
	},
	balance: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://balance.ca/",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Custodian. Its homepage today lists Stellar and Stellar Assets among what clients custody, and its press page dates the SCF Integration Track award 2026-09-24. No named account, so nothing on chain was read.",
	},
	"bes-metaverse": {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/besmetaverse",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Prototype game. besmetaverse.com redirects to a HugeDomains sale page, besmetaverse.io is NXDOMAIN, and every branch of the org's repos stops in 2023.",
	},
	"boss-revolution": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://leafglobalfintech.com/",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Consumer wallet. leafglobalfintech.com says Leaf's app is now BOSS Money, and bossmoney.com has no Stellar, stablecoin, USDC or Leaf text. bossrevolution.com serves no stellar.toml (HTML answer). The Stellar wallet no longer exists as a product.",
	},
	calimero: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/calimero-network/core/pull/1480",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Dead for Stellar only. calimero-network/core PR 1480 'deprecate stellar' merged 2025-09-09 and code search in the org returns 0 for soroban and stellar. The company itself is active on other work.",
	},
	catlog: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/catlog-shop/catlog-transaction-tests/blob/main/RECONCILIATION_REPORT.md",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Commerce app with stablecoin checkout. Its own repo records two storefront checkout payments settled into Stellar USDC on mainnet, and Horizon confirms both landed. They landed in GBOCW6AA..., not in the wallet the finder named, and that account still sent USDC on 2026-12-14. Volumes are small and the evidence comes from a test repo, so treat as launched at low volume.",
	},
	"chainlink-oracles-relayer": {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/relinkservices",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Oracle relayer. Newest commit 2024-02-05 and relink.services has no A or NS records today.",
	},
	changera: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://changera.co/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Money transfer app. Its site bundle lists USDC, cUSD, cEUR and USDT on TRC-20 and ERC-20 only, the App Store id returns nothing and the Android app was last updated 2025-02-27. Parent Bitmama's site lists Stellar for trading, but that is a different product.",
	},
	cryptomate: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/crypto-mate/moneygram-stellar/blob/9f36c2968e/README.md",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Fintech infrastructure. npm 1.0.0 was published 2026-10-13 from crypto-mate/moneygram-stellar, whose README says the integration has been live in production since September 2026, and the production portal bundle carries MoneyGram cash in and out screens in USDC. No named mainnet account, and cryptomate.me does not link the GitHub org.",
	},
	dropzey: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://dropzey.com/",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Airdrop dapp. dropzey.com answers 404, the repo zainh332/dropzey returns 404 and the account lists no public repos.",
	},
	feeprime: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://feeprime.com/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): SME business software. The site's only Stellar hit is the founder's Interstellar bio and stellar.toml is 404, so no Stellar product is shown.",
	},
	fijicoin: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://mai.money/",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Fijian dollar stablecoin initiative. mai.money is on afternic name servers and serves a redirect to a sale lander, and Horizon has no FJD, FIJI or MAI asset with more than 8 holders.",
	},
	findtruman: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/trumanstellar/story-creation",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Story platform. Single commit on 2024-07-12; the one contract id the repo names exists on neither mainnet nor testnet. No mainnet contract was ever named, so it may be not-launched rather than dead; not active either way.",
	},
	handlpay: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://app.handlpay.com/",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Payments app. app.handlpay.com loads and its bundle index-Ut4u9ig1.js (Last-Modified 2026-12-08) sets HORIZON_URL to horizon.stellar.org, links stellar.expert/explorer/public, lists Stellar as a wallet provider and reads its USDC balance. The testnet strings in the bundle belong to Solana, Polygon and Canton. No HandlPay Stellar account is named, so there is no on-chain date.",
	},
	icanproveit: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/tuvalusoftware",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Consumer app. icanproveit.com redirects to a GoDaddy for-sale page. app.icanproveit.com does resolve, but only to the same parking stub. The tuvalusoftware account has no newer related repo.",
	},
	"interstellar-exchange": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://interstellar.exchange/",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Wallet and DEX front end. HTTPS times out, its proxy host serves the default nginx page, the GitHub org has 0 public repos, and the parent site promotes its own Stargate ledger with no Stellar text.",
	},
	lenme: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://lenme.com/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Lending app. Home page has no Stellar or XLM text today and stellar.toml is 404. No Stellar product found.",
	},
	loam: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/loambuild/loam",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Soroban developer tooling. loam.build now serves an unrelated product (a business problem finder) with no Stellar text; newest commit on any branch is 2025-06-03 and the crates were last updated 2025-01-22. The crates still sit on crates.io, so live-quiet is the other reading, but either way it is not active.",
	},
	lumenjoule: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://lumenbro.com/.well-known/stellar.toml",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Asset token. lumenbro.com stellar.toml marks LumenJoule live, Horizon shows 3 holders and 51,310 units, and the SAC instance exists on mainnet (last write 2026-09-01). The issuer last sent operations on 2026-07-18 (three contract calls and a 35.24 USDC payment, not LumenJoule as the finder wrote); RebalancerAdmin reads as archived, so it is close to going quiet.",
	},
	"lunar-finance": {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://lunarfinance.io/",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Swap aggregator whose live app has the Stellar path on mainnet: the bundle sets the Horizon URL to horizon.stellar.org, STELLAR_MEDIATOR true, links stellar.expert/explorer/public and ships Stellar wallet modules. The production build files were last modified 2026-12-15 and 2026-12-16.",
	},
	"meridian-yield": {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/drydocs/meridian/blob/e72698ba/apps/docs/operations/mainnet-deployment.md",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Savings app and vault. Vault and blend-adapter exist on mainnet RPC (vault written 2026-09-07, adapter 2026-11-22), both named in the repo's mainnet-deployment.md as 'live as of 2026-09-07'. The app bundle names the mainnet vault and mainnet.sorobanrpc.com. Repo commit 2026-12-16. Unaudited, no vault events in the last 100k ledgers.",
	},
	micopay: {
		from: "Pre-Release",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/Micopay/micopay-protocol/blob/dad46fe18064cb7a9ff184b2546e0a61fa0e3208/README.md",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Cash app with a Soroban escrow. README says live on mainnet since 2026-11-27; the escrow exists on mainnet, the lock transaction in its validation doc succeeded on Horizon at 2026-11-27T21:01:43Z, and the app bundle names the mainnet passphrase and escrow. main was committed 2026-12-10. The public landing page still says coming soon and steers testers to Testnet.",
	},
	nila: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://nila.land/audit/facts.txt",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Agricultural credit protocol. nila.land/audit/facts.txt lists fund_core, fx_pool and the nIN asset contract as deployed on Stellar mainnet on 2026-11-06. Both instances were written on 2026-12-14 and 2026-12-15, with events on 2026-12-11, and the repo's newest commit is 2026-12-14.",
	},
	noether: {
		from: "Pre-Release",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/NoetherDEX/noether-contracts",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Perpetuals DEX. The README's Mainnet deployment table names market and vault; both instances exist on mainnet (written 2026-10-03 and 2026-10-05) and the app bundle carries the mainnet passphrase, mainnet.sorobanrpc.com and the market id. No contract events in the last 100,000 ledgers; newest repo commit 2026-11-12.",
	},
	"nulucre-agents": {
		from: "Pre-Release",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://nulucre.com/.well-known/x402.json",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Paid agent API. nulucre.com's x402 manifest names a stellar:pubnet payTo account that exists and itself created accounts on 2026-10-24; the Stellar score endpoint answers 402 today; repo commit 2026-12-15. That commit says Stellar payment is no longer accepted, so Stellar is now a scored chain only.",
	},
	ohloss: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://ohloss.com/assets/index-B6baPp7h.js",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): On-chain game. The ohloss.com bundle names only the mainnet passphrase and rpc.lightsail.network plus its contract ids; mainnet RPC shows the game contract instance written 2026-12-02 and the fee vault 2026-07-27. No events in the last 100,000 ledgers.",
	},
	okhi: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://okhi.com/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Address verification company. okhi.com has no Stellar text and a code search of the OkHi org for stellar returns 0. No Stellar product it names.",
	},
	"one-click": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.oneclick.fi/",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Stellar DeFi aggregator app. stellar.oneclick.fi returns an empty 404 on /, /index.html and /app, though the studio homepage still links it. defi.oneclick.fi has no Stellar text.",
	},
	paid: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://p-aid.world/",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Payroll app. p-aid.world and www still fail the TLS handshake at Webflow's addresses, App Store searches in three countries list no P'aid app and baseflow.com does not mention it.",
	},
	pakananet: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://staging.pakana.net/Guide",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Construction payments app. pakana.net redirects to staging, which says 'In testing' and that it does not handle real money, and the Guide says Stellar TestNet. Guide videos are dated 2026-12-08, so it is being built but is not on mainnet.",
	},
	paysapp: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/kuyawa/paysapp",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Chat-bot payments. paysapp.net and paysapp.io are NXDOMAIN and the repo's own code stops 2020-06-02 (the 2023 push is a dependabot branch).",
	},
	policywright: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.npmjs.com/package/policywright",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Smart account policy tool. npm policywright 1.0.0 published 2026-12-10, own repo newest commit 2026-12-10, and the demo smart account exists on mainnet (instance written 2026-12-10). The run README shortens the id; the full id is in 01-account-create.json in the same folder.",
	},
	pollar: {
		from: "Pre-Release",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/pollar-xyz/pollar/blob/a4c0b71309a942c3a7f5a23cd8790d1451617143/packages/core/package.json",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Wallet and payments SDK. @pollar/core 0.12.0 is on npm and its build names the mainnet passphrase and horizon.stellar.org; rc.38 was published 2026-12-16. Its API health answers and the homepage says apps in production. No mainnet account of its own is named.",
	},
	"principal-protocol": {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/principal-protocol-org/principal/blob/15b1ec5354a722b227085d1211e7120a14ae20e3/deployments/mainnet-dapp-manifest.json",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Soroban yield protocol. Its pinned mainnet manifest names router, oracle and factory, all exist on mainnet, and the site says Live on Stellar Mainnet and Testnet. A paged event read shows 17 oracle events in the last 100000 ledgers, newest 2026-12-16 (the finder's 3 was an unpaged read). All five mainnet markets use MOCK underlyings, so no real RWA market yet.",
	},
	ripe: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://ripe.money/",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Payment app. ripe.money and www resolve to Webflow but the TLS handshake fails, app.ripe.money does not resolve, docs.ripe.money answers 401. The site is not served today.",
	},
	sava: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://getsava.app/",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Consumer savings app. App Store lookup shows Sava: Save in USDC version 1.0 by Toban Systems LLC released 2026-12-16, with a listing that says USDC sits on Stellar in a Blend v2 pool. The Play page loads, updated Dec 6, 2026, and getsava.app links both stores. Repo newest commit 2026-11-18.",
	},
	shiga: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://shiga.io/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Wallet and stablecoin payments API. Its site, docs and quickstart repo name Bitcoin, Tron and EVM chains but never Stellar. No stellar.toml on either host.",
	},
	siborg: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/siborg-ads/stellar-contracts/blob/9de1da88/Makefile",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Ad space protocol. The finder missed that the repo Makefile (commit 2025-11-09 'mainnet deployment') sets NETWORK = mainnet and names factory, admin and market contracts that exist on mainnet RPC, deployed 2025-11-09. They are quiet: no instance write since, 0 events in the last 100000 ledgers, README still says mainnet pending and the apps do not answer.",
	},
	skopa: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://skopa.io/",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Money transfer app. The App Store link in skopa.io's own bundle returns 404, iTunes lookup for id6446782114 returns 0 results and Google Play com.skopa.app returns 404, so the app is pulled. The marketing site still loads and names USDC, GLOUSD and USDT but never Stellar.",
	},
	spield: {
		from: "Pre-Release",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/Suryashish/spield_protocol/blob/ac1efad4/contract/spield/MAINNETCONTRACTADDRESSES.md",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Fixed-income protocol. Series 4 SR, market and vault exist on mainnet RPC. SR and market were last written 2026-12-11 with events that day. They are named in the repo's MAINNETCONTRACTADDRESSES.md and in the signed list at spield.live/sdk/mainnet-series.json with the mainnet passphrase. Capped trial (50 USDC per series) and unaudited.",
	},
	spinach: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://spinach.fi/stellar",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Liquidity competition platform. Its own history page shows a Stellar competition with a USDGLO reward tracking Blend's mainnet pool, the Stellar page shows data as of 2026-12-15, and lib/stellar.ts pays out on the mainnet passphrase. Thin: 0 projects and no rewards now.",
	},
	"stellar-agent-wallet-skill": {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/mpprouter/stellar-agent-wallet-skill/blob/52544518ac641445969c1708a268d33345adcbad/README.md",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Agent wallet tool. The repo's marketplace.json and version.json read 1.8.18, README sets the default network to pubnet, and main was last committed 2026-12-03. Note it is a Claude plugin from the repo, not an npm package: the npm name stellar-agent-wallet belongs to someone else.",
	},
	"stellar-memory": {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/duraznito16/stellar-memory/blob/bfb485cb53/README.md",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Developer CLI for Soroban repos. npm soroban-memory 0.2.6 was published 2026-08-06, 8 versions, repository field points at duraznito16/stellar-memory, whose newest commit bfb485cb53 is the same day. A published usable package means Development is wrong; quiet since but inside 180 days.",
	},
	stride: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://stride.social/",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Fitness rewards app. stride.social serves an expired and parked domain page today.",
	},
	tap4change: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tap4change.org/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Card donation site for Australian charities. The home page has no Stellar, USDC, crypto or blockchain text and no app is in the App Store.",
	},
	tauvlo: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tauvlo.com/",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Tokenized real estate marketplace. tauvlo.com fails TLS today and tokenway.io carries no Tauvlo or Stellar text. The product is gone.",
	},
	tumbl: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tumbl.xyz/",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): tumbl.xyz serves a redirect to /lander, which goes to a GoDaddy for-sale page. No repo found under the name.",
	},
	usher: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/usherlabs",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Anchor data verification on Soroban. stellar-transparency newest commit 2024-04-13 with a testnet deploy script and no contract id. It is the only usherlabs repo with Soroban code and usher.so has 0 Stellar mentions.",
	},
	venerez: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://venerez.com/",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Pre-launch spend cards. www.venerez.com fails TLS, the app and other domains do not connect, and the GitHub user's newest repo is a 2025-03-22 starter template.",
	},
	"wallet-guru": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://walletguru.com/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Streaming payments wallet. The site names Stellar only in a link to the 2022 SCF 11 winners post. The org repos stopped 2025-04-20 and hold no Stellar paths per the finder.",
	},
	warren: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://stellar.tezoro.io/assets/index-C-TfC7VL.js",
		wasLive: true,
		replaceNote: true,
		note: "Shipped on mainnet (find-active round 4, read 2026-12-16, owner-approved): Tezoro's Stellar yield aggregator. Its own app at stellar.tezoro.io has a mainnet switch naming a vault and strategy that exist on mainnet, last written 2026-06-03 and 2026-06-04 and archived since. Quiet for 196 days, and these may be the same contracts as the tezoro row.",
	},
	"web3-antivirus": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://web3antivirus.io/",
		wasLive: false,
		replaceNote: true,
		note: "No mainnet product on Stellar shipped (find-active round 4, read 2026-12-16, owner-approved): Browser extension. The Chrome listing (0.18.0, updated May 2, 2025) and the site name no Stellar, and the linked GitHub repo is gone. No Stellar support is shown to have shipped.",
	},
	wellspring: {
		from: "Development",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://wellspring.money/",
		wasLive: false,
		replaceNote: true,
		note: "Shut down (find-active round 4, read 2026-12-16, owner-approved): Treasury platform. wellspring.money, www and app all return SERVFAIL, and code search in trustek-io for stellar and soroban returns 0. No repo found under another name.",
	},
	// 2026-12-16 false-positive audit (owner-approved): Live rows counted
	// active whose evidence failed. Never shipped on mainnet moves to
	// Development; shut down moves to Inactive.
	agama: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/agamafinance/agama-soroban",
		wasLive: false,
		replaceNote: true,
		note: "Only ever ran on testnet (false-positive audit, read 2026-12-16, owner-approved): agamafinance/agama-stellar-vaults has only testnet deployment files and a testnet deploy script. agama-soroban's README says Live on Testnet and its deploy scripts set NET=testnet. No mainnet deployment record in either repo. agama.finance still returns 429, so the site could not be read.",
	},
	alternun: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/alternun-development/alternunV2-Stellar-POC",
		wasLive: false,
		replaceNote: true,
		note: "Only ever ran on testnet (false-positive audit, read 2026-12-16, owner-approved): Reproduced. In alternun-development/alternun the word stellar appears only in 6 docs FAQ files, no code. The org's only Stellar repo is alternunV2-Stellar-POC: main last commit 2025-11-21 marked paused, demo branch commit 2026-11-09 says 'redeploy on testnet', README says all 7 contracts are on Stellar testnet. No stellar.toml on alternun.io. The V2 base repo targets Celo.",
	},
	axal: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/getaxal",
		wasLive: false,
		replaceNote: true,
		note: "Only ever ran on testnet (false-positive audit, read 2026-12-16, owner-approved): Reproduced. getaxal org has three repos and none has a Stellar or Soroban path. verified-signer's newest work is a Solana branch merged 2026-12-07. axal-docs supported chains lists Ethereum, Base, Monad, Arbitrum, Polygon, and the live docs page says the same. The axal.com app bundle (2.9 MB) has no stellar or soroban string.",
	},
	cara7: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/CARA7org/Cara7-on-Stellar",
		wasLive: false,
		replaceNote: true,
		note: "Only ever ran on testnet (false-positive audit, read 2026-12-16, owner-approved): Reproduced. CARA7org/Cara7-on-Stellar has real commits on 2026-11-26, but its README says the contracts all run on testnet and the evidence folder is testnet runs. The org's two other repos stopped in early 2025. cara7.org did not answer. No mainnet evidence found.",
	},
	clixpesa: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/clixpesa/soroban-rosca",
		wasLive: false,
		replaceNote: true,
		note: "Only ever ran on testnet (false-positive audit, read 2026-12-16, owner-approved): Reproduced. clixpesa/soroban-rosca README says public Testnet deployment is pending and Mainnet is not enabled. Commits by kachdekan run to 2026-11-26, so the work is real but unshipped. Looked again: mint-contracts is Solidity on Celo Alfajores, analytics-proxy is logging code, and the live Play app com.clixpesa.pasha (updated Dec 12, 2026) names Celo and never Stellar.",
	},
	astrograph: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/astroband/astrograph",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (false-positive audit, read 2026-12-16, owner-approved): Reproduced. astrograph.io and its stellar.toml return 404 Site Not Found. The newest commit on the astroband/astrograph default branch is 2021-02-12. The repo pushed dates in 2026 are snyk and dependabot branches only. The astrograph.io site repo last changed 2024-06-06. No account of its own is named.",
	},
	boundless: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/boundless-xyz/boundless",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (false-positive audit, read 2026-12-16, owner-approved): Reproduced. boundless-xyz/boundless is archived and its README says the protocol has been retired and proving is paused indefinitely. Newest commits (2026-11-30, 11-12) retire indexers and sunset services. boundless-xyz/stellar-risc0-verifier returns 404.",
	},
	"token-tails": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tokentails.com/feed/news/stellar-community-fund-grant",
		wasLive: true,
		replaceNote: true,
		note: "Shut down (false-positive audit, read 2026-12-16, owner-approved): It can be checked from the project's own site, and the answer is that the Stellar product closed. tokentails.com/feed/news/stellar-community-fund-grant (updated 19 Oct 2026) says: Token Tails closed its Stellar cat packs on 9 October 2026, and its games now pay a shelter through /shelter-payouts, which runs on Arc. Reproduced the counted repo 404.",
	},
	// 2026-12-16 find-active round 3 (owner-approved): Live rows checked for a
	// mainnet product. Never launched moves to Development; shut down moves to Inactive.
	jia: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://jia.xyz/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): jia.xyz home, how-it-works and its Medium feed (newest post 2025-06-26) carry no Stellar text. /blog returned 403. No Jia source names a Stellar product.",
	},
	pontoro: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://pontoro.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): pontoro.com presents the ALP as a concept. Stellar appears only as investor SDF and the Meridian meeting invite. GitHub org has 0 public repos.",
	},
	accelar: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://accelar.io/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): accelar.io shows Stellar only as a Soroban logo link and the app bundles carry no Stellar passphrase. The repo IDE lists a Mainnet option but its Soroban deployer is fixed to testnet, and Stellar repos went quiet in February 2026.",
	},
	bitgifty: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://bitgifty.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): app.bitgifty.com loads but none of its JS files carry Stellar, Soroban or Horizon strings. The Soroban demo at bigiftyxsoroban.vercel.app returns 404. No own source names a mainnet contract.",
	},
	escala: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://escalahq.com/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The only Stellar code is collective-investment-contracts, and its linked Swagger docs describe a proof of concept on Stellar Testnet. No mainnet contract or account is named. The 2026-12-08 commits are README edits.",
	},
	"loto-punto": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://lotopunto.co/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): lotopunto.co has no Stellar text and its stellar.toml path returns 404. No own source offers a Stellar product.",
	},
	paycashless: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://paycashless.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): paycashless.com is a small SPA shell with no Stellar text. The org's only active repo is qpi.js, which is not Stellar code.",
	},
	rift: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://riftfi.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): riftfi.com has no Stellar text and the org's active repos are EVM code. A GitHub code search of rift-fi for Stellar returned no code.",
	},
	borderlessxyz: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://borderless.xyz/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Home, network page, 152-URL sitemap and the 447 KB docs file carry no mention of Stellar. Docs asset ids cover Base, Ethereum, Polygon and Solana only.",
	},
	"diameter-pay": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://diameterpay.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The home page marks stablecoin on and off ramps as coming soon. The toml is 404.",
	},
	remi: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://remi.ae/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): remi.ae toml declares the testnet passphrase and lists no currencies. app.remi.ae has no DNS record.",
	},
	trilobyte: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://trilobyte.finance/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): Its docs say it is in development on Stellar Testnet and not yet deployed on mainnet. app.trilobyte.finance has no DNS record.",
	},
	bevor: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://bevor.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): bevor.io is a research preview behind a waitlist, app.bevor.io redirects to a login, and its README lists Soroban Rust as Experimental. No npm package or tagged release.",
	},
	"stellar-unity-developer-kit": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/towa-hi/StellarUnityDevToolkit",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Held back: the rule needs a package or tagged release and there is none. The code exists and was last pushed 2026-09-17; it becomes live-active if the owner accepts git URL installs for Unity packages.",
	},
	perun: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://polycry.pt/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The backend README says it is customized to run on a local standalone Stellar network. Newest commit d4f1eb0e52 is 2026-01-20 and no mainnet contract is named.",
	},
	stellot: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://soroban-testnet.stellar.org",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): stellot.com bundles use soroban-testnet.stellar.org and the testnet passphrase. The mainnet passphrase appears once, in SDK constants, with no mainnet host.",
	},
	yativo: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://yativo.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The Yativo home page and the 1 MB docs file carry no Stellar or XLM text today. Nothing shows a Stellar product.",
	},
	proofbridge: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/Explore-Beyond-Innovations/proofbridge-contracts/tree/8a092e3f/stellar",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The own docs say both environments run on Stellar Testnet and that mainnet is not live yet. The repo is active (commit 2026-12-15) and stellar/deployments holds only .gitkeep.",
	},
	talwex: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://talwex.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The site loads with no Stellar text and the stellar.toml path is absent. Nothing shows a Stellar product.",
	},
	anchainai: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/anchainai/anchain-stellar-contracts/tree/b3e65949",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The only Stellar work is one commit of contract templates on 2024-06-26 with no deployment. The home page and sitemap carry no Stellar text and catalog.anchain.ai does not resolve.",
	},
	investar: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://app.investarbd.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The named mainnet account has never sent a transaction and the app flows default to testnet. The bundle changed today (index-B3B72e-t.js), so the site is being worked on, but it is still a demo.",
	},
	lendoor: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://lendoor.xyz/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The repo DEPLOYMENTS.md lists testnet contracts only and says under Stellar Mainnet: Not deployed yet. Newest commit 2026-12-07. lendoor.xyz did not answer.",
	},
	"frost-implementation": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/fiono11/threshold_stellar",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): fiono11/threshold_stellar is a prototype with no release or package. Newest commit 2025-12-11.",
	},
	mica: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://mica.rent/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): micatechnology/escrow_api is a bootcamp Go bridge, newest commit 2023-04-29. mica.rent loads as a rental site. The code search for the testnet client was not re-run, so that detail rests on the first reader.",
	},
	securx: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://securxtech.wixsite.com/securx",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The Wix page loads as a pitch with no Stellar, app store or network text.",
	},
	"dex-tools": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://dextools.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The dextools-io/chart-widget README (pushed 2026-11-30) carries the supported chain list and has no Stellar or Soroban entry. No other DEXTools repo or name shows Stellar support.",
	},
	autoaction: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/57blocks/stellar-autoaction/releases",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The repo has one release, v0.0.1 on 2024-10-18, and its newest commit is 2024-10-23. It is a self-hosted framework with no hosted service and no package on a registry, and no mainnet deployment is named.",
	},
	alfred: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://alfredpay.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The dashboard.alfredpay.io bundle says Solana settles today and that EVM and Stellar can be registered for upcoming payouts. The homepage and API docs do not mention Stellar and no stellar.toml is served on alfredpay.io or api.alfredpay.io. If an earlier Alfred anchor once ran on Stellar this would be dead instead; No own source for one was found.",
	},
	bloccpay: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://bloccpay.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): bloccpay.com loads and Stellar appears only as a logo in a marquee of company logos. No Stellar product is offered on the pages read.",
	},
	"meria-defi": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://meria.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): meria.com/en loads and has no mention of Stellar or XLM. No Meria surface offers the DeFi platform this row describes.",
	},
	openxswitch: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://openxswitch.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): docs.openxswitch.com supported-blockchains and the homepage read today: no Stellar or XLM anywhere, while Bitcoin and Tron are listed. No Stellar product in its own docs.",
	},
	"smart-deploy": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/tenk-dao/smart-deploy/blob/64ff4397f5714fa63cec33c061cdc5645af4e2d4/contract_id.txt",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The contract id in the repo, CC2FLEJRHB2Q5JOAJNPFZU25ZAY6IFYXJL7UQ5GF36F3G5QZ4CQILUID, has no instance on mainnet today, and the newest commit is 2024-05-21. smartdeploy.dev is a marketing page only.",
	},
	"stellar-razor-and-blazor-suite": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/lockb0x-llc/pakana-stellar-razor-components",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): NuGet holds 0.0.1 to 0.0.7 and the newest commit is 2026-05-18, but wwwroot/Scripts/HorizonServer.js hardcodes horizon-testnet.stellar.org and code search finds no mainnet Horizon host in the repo. Testnet only.",
	},
	spydra: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/spydra-tech/onchainid/blob/785e4b9c63f66663c36c82d87e0f89f09f8927ce/src/contracts/config.js",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): spydra.app homepage read today has no Stellar, and its only Soroban repo stopped on 2025-03-18 with testnet config. Stellar work never left testnet.",
	},
	pipeops: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://pipeops.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): GitHub code search over org pipeops-dev returns 0 hits for stellar and 0 for soroban, and a repo search for pipeops stellar found nothing. No Stellar product was found under another name.",
	},
	airswift: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://pelagotech.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Org airswiftio's SCF repo was last pushed 2025-02-27 and the newest push (earnwallet-sdk-go, 2026-11-04) is not Stellar code. pelagotech.com and neodapptech.com (where airswift.io redirects) carry no Stellar or Soroban text today.",
	},
	remittease: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://remittease.xyz/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): Finder missed the repo Web3WizardZ/Remittease-Dapp, which holds the Stellar code. It sets Networks.TESTNET and uses Friendbot, and its newest commit is 2024-09-14. That confirms testnet only. remittease.xyz is blocked from this network and www.remittease.com returns 525, so the main domain is still unread.",
	},
	"block-time-financial": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://blocktimefinancial.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The option repo was last pushed 2023-10-06, stellar.toml at the domain returns 404, and blocktimefinancial.com carries no Stellar text today. The docs repo describes SEP support but names no domain or account.",
	},
	"governance-modules-library": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://block.science/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The three BlockScience repos each hold one commit pushed 2026-05-15 and no releases. It is a spec and simulation library, so nothing runs on mainnet. It could also be filed as content.",
	},
	puntored: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://puntored.co/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The only Stellar page is the 2025-05-18 post about the SDF investment, which says the two are seeking easier cross-border payments. No toml (404), no product page. developers.puntored.co still answers 503.",
	},
	microvault: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/shamba-records-limited/microvault/blob/113b1bf48d33e01e26c1f66cb634bbba95072e6d/soroban/README.md",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The live site initialises its wallet kit with TESTNET, and both contract ids in the repo return 0 entries on mainnet. Repo is active (2026-12-15) and has a mainnet deploy script, so recheck soon.",
	},
	securitize: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://securitize.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Read the press page in a browser. Dated 2026-10-28, it says Securitize announced plans to integrate with Stellar and that supported assets will be announced later. No token, account or product on Stellar yet.",
	},
	"js-capacitor-passkey-kit": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/Argo-Navis-Dev/capacitor-passkey-plugin/blob/bc17564303abc6b0ee7221a56265cdb3d1309ae7/package.json",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The npm package capacitor-passkey-plugin is a generic WebAuthn plugin: its repo has 0 code hits for stellar and its README never names Stellar. The only Stellar piece is the demo, which runs on testnet. No Stellar kit package exists on npm under the names tried. Nothing newer than 2026-02-19 either way.",
	},
	"ai-transparency-token": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/Falparis/AITT-on/blob/main/CLIENT-REPORT.md",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The canonical contract is absent on mainnet (getLedgerEntries returns nothing). Falparis/AITT-on last commit 2026-10-15, Falparis/AITT is 404. No mainnet deployment found.",
	},
	amber: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://ambergroup.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): ambergroup.io today is an incubator and investor page with no Stellar text. No Stellar product, address or page found. Not-a-project also fits.",
	},
	arcane: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://arcane.finance/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The bundle falls back to the testnet passphrase and soroban-testnet, and no passphrase env is baked in. The pool contract it names is absent from mainnet and present on testnet.",
	},
	reblue: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.reblue.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The home page carries only 'Join our Pilot or Request a Demo' and never names Stellar. stellar.toml is 404. No product, code or address.",
	},
	slimepay: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://slimepay.com/.well-known/stellar.toml",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The toml carries the testnet passphrase, horizon-testnet, Circle's testnet USDC issuer and status test. The anchor repo (commit 2026-12-10) says it runs on testnet during the SCF tranches. Current work, not on mainnet yet.",
	},
	yieldbackcash: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.yieldback.cash/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The home page says 'Live on Testnet' and 'The live markets are on Stellar Testnet'. Newest ybc-contracts commit 30ca38b514 on 2026-11-04.",
	},
	basilic: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://getbasilic.com/en/ai-info",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The facts page says 'Stablecoins operate on Polygon' and has no mention of Stellar. stellar.toml is 404. No Stellar product named.",
	},
	nouns: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/buildeross/builder-stellar/blob/097b9e9118cfde3692d4a3905fe6ff5db4e4fdc2/apps/docs/content/reference/contract-addresses.mdx",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The repo's contract addresses doc says Tribe Builder runs on Stellar testnet and there is no mainnet deployment yet. The Manager id is absent from mainnet RPC and present on testnet. Newest commit 097b9e9118 on 2026-12-12.",
	},
	qstn: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://qstn.us/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The qstn.us bundle has no Stellar passphrase, host or the word Stellar. No qstn-us repo is named for Stellar or Soroban; newest push 2026-04-09.",
	},
	verseprop: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/the-brookes-project/soroban-sc/tree/fbd19d9f553255a607795a7f831be902bc39ee01",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The contract its README names has no entry on mainnet RPC (and none on testnet today either). verseprop.com shows Stellar only as a logo. Newest soroban-sc commit fbd19d9f55 on 2025-12-05.",
	},
	"soroban-timelock-contract": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/57blocks/stellar-timelock-contract",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Repo 57blocks/stellar-timelock-contract has 0 releases and 0 tags; newest commit 2025-01-16. No package and no named mainnet address, so it never shipped as a usable tool.",
	},
	credible: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://credible.finance/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): credible.finance home today names Stellar only as a Stellar Community Fund backer logo. No Stellar product is offered on its own pages.",
	},
	katagames: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/pyved-solution/pyved-engine",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): kata.games home has no Stellar, Freighter or XLM text today. pyved-engine newest commit 2025-08-30 and is a Python game engine, not Stellar code.",
	},
	derisk: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/CarmineOptions/derisk-stellar-events",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The CarmineOptions org holds only two Stellar repos, both last pushed in November 2023 and Futurenet only. The newer DeRisk repos are for Starknet and Solana.",
	},
	legasi: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.legasi.io/en/defi",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): legasi.io/en/defi offers early access only and names no chain. The org's Stellar repos are testnet demos, including one the finder missed whose deployment guide deploys to testnet only.",
	},
	rails: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://rails.xyz/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): rails.xyz says trading opens after regulatory review and asks for the waitlist. Across 73 scripts the only Stellar text is a founder's past job at StellarX. Docs, app and blog hosts carry no Stellar text and name no contract.",
	},
	"thaw-digital": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.thawdigital.com/vaults",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The Thaw vaults page says built on Solana with Solana Token Extensions, and the site has no Stellar or Soroban text. No stellar.toml and no Thaw Soroban repo found under another name.",
	},
	tokenway: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tokenway.io/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): tokenway.io says the product is being built and never mentions Stellar. The org's only Stellar repo is a testnet proof of concept last pushed 2024-04-18.",
	},
	chaincerts: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://chaincerts.co/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): chaincerts.co and app.chaincerts.co reset the connection and www does not resolve. The repo main is from 2024-05-08 and holds no mainnet passphrase or contract id.",
	},
	"kotlin-stellar-sdk": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/rahimklaber/stellar_kt",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The SDK was never published: no GitHub release or tag, no Maven Central artifact, and the README gives no install step. Development is active (commit 2026-11-25), so recheck when a release is tagged.",
	},
	saw: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tools.galois.com/saw",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): GaloisInc/formal-verso is an early proof of concept, last commit 2025-05-15, with no release or tag. No published Soroban tool exists.",
	},
	transfuse: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/transfuselabs",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): Own repos are testnet only by their README and stopped on 2025-03-07. transfuse.xyz answers with an empty page that does not mention Stellar.",
	},
	hedgepay: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://hedgepay.app/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The site is a beta signup with no store link. Its stellar.toml uses the testnet passphrase and its signing key does not exist on mainnet.",
	},
	"legacy-suite": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://legacysuite.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The site's crypto page says its contracts run on Sepolia and Polygon Amoy, not mainnet. No page mentions Stellar and the repo is Solidity, so there is no Stellar product.",
	},
	quilltip: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://quilltip.me/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The repo's .env.example sets TESTNET and says mainnet is refused. Development is busy (commit 2026-12-16) but nothing runs on mainnet.",
	},
	"for-yield": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://for-yield.com/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): Confirmed: the site says it is awaiting its AMF licence and that the services are not yet offered, and the vault README says the deployments are testnet only.",
	},
	kutana: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://kutanapay.com/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): Confirmed: the contracts repo README deploys to testnet only and points to docs/TESTNET.md; the org's other repos are not Stellar contracts. No mainnet Stellar product found.",
	},
	"hito-wallet": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://hito.xyz/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): hito.xyz loads with no Stellar or XLM text. hito-firmware-stellar has only README commits from 2025-04-14, and an App Store search finds no Hito app.",
	},
	blade: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://bladelabs.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): bladelabs.io has no Stellar or Soroban text, and code search for stellar and soroban in the Blade-Labs org returns 0. Our row lists only Hedera SDK repos, so no Stellar product was ever shown.",
	},
	"hatom-protocol": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://hatom.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): hatom.com titles itself the first liquidity protocol on MultiversX, its sitemap has no Stellar page, and GitHub searches for hatom with stellar or soroban return nothing. docs.hatom.com still returns 403, so a Stellar launch announced only there would be missed.",
	},
	zentra: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tide-soroban-contract-frontend.vercel.app/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The Tide front-end bundle holds only a testnet contract, and neither id has a mainnet instance. Under another name, the project own org the-zentra (zentra-contracts, zentra-utils) carries only futurenet and testnet contract files, last pushed 2024-10-30, and thezentra.com serves an empty page.",
	},
	chainless: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://chainless.finance/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): chainless.finance has no Stellar, XLM or Soroban text today. Notus Labs, its maker, has a public indexer library (notuslabs/YAIL, last commit 2026-10-30) with Stellar source code, but it never names Chainless or a Stellar product, so it is not proof. Re-check when the integration is announced.",
	},
	oinc: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://useoinc.com.br/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): useoinc.com.br names Stellar only as a backer through Techstars Payments. No Stellar feature is offered. It may fit not-a-project on Stellar as well.",
	},
	wagent: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://wagent.app/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): pay.wagent.app bundle hard-codes network TESTNET with the testnet passphrase, Horizon and RPC hosts. The luanlabs repos are active this week (2026-12-15) but no mainnet contract or config is named.",
	},
	"soroban-polygon-interop": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://entethalliance.github.io/crosschain-interoperability/draft_dlt-interop_techspec.html",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The only source is an Enterprise Ethereum Alliance draft spec section. No contract, repo or deployment is named. It could also be filed as not-a-project.",
	},
	"via-labs": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://vialabs.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): GitHub code search in vialabs-io finds 0 hits for stellar and 0 for soroban, and the newest push is 2025-10-08. No mainnet contract the project names was found.",
	},
	clear: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/borderless-payments/clear-liquidity-pool-contract",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): borderlesspayments.xyz/clear now returns the 2 KB shell of the Borderless payments API site with no Clear product. No mainnet contract was ever named.",
	},
	indentura: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://thawdigital.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): thawdigital.com/vaults mentions Solana 4 times and Stellar never. The home page has no Stellar or Soroban text.",
	},
	logistech: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://logistechglobal.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): logistechglobal.com has no Stellar or Soroban text. The beans-bv GitHub link belongs to Beans, not Logistech.",
	},
	"tip-me": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tip-me.org/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): tip-me.org loads and names Stellar, but only as a funder. No Stellar payout rail is offered.",
	},
	grantpicks: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.potlock.org/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): The production front end only defines a testnet Soroban RPC and its wallet kit picks TESTNET or FUTURENET. The three contract ids it names are not on mainnet. Repo newest commit 2025-07-28, testnet contracts only.",
	},
	neftwerk: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/Neftwerk/mpg-web.neftwerk/commit/62f564ce1b",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The backend the live app calls returns network testnet, soroban-testnet RPC and the testnet passphrase today. Its factory contract is not on mainnet. The App Store listing is real (1.0, 2026-10-29) but it is a client of the same testnet service.",
	},
	assay: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://assay.wtf/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): Assay's own page says its contracts run on Stellar testnet, are not audited, and are 'Testnet only for now'. The board is a weekly census file computed from mainnet data about other issuers' assets, with no mainnet wiring of its own, so it does not make the product live.",
	},
	"nirvana-labs": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://nirvanalabs.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): nirvanalabs.io sells cloud storage and compute and shows Stellar only as a partner logo. No Stellar RPC or other Stellar product is offered, and its bundles never mention Soroban.",
	},
	payala: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://payala.com/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The impala repo sets live_enabled to false by default for the pubnet cluster and its deployments folder holds only testnet. payala.com never mentions Stellar. The repo is busy (newest commit 2026-12-12) but nothing is on mainnet.",
	},
	"splyce-finance": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://splyce.finance/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): splyce.finance lists 'Stellar Coming soon' beside the Launch app button and says it is 'being built' and will launch first on Stellar. app.splyce.finance does not resolve.",
	},
	zkella: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/zkella-org/zkella",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The README says 'Scope. Testnet only' and carries a 'Roadmap to mainnet' section. No mainnet deployment is named.",
	},
	"stellar-oracle-shield": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://sunzulab.com/",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The README lists only a Stellar Testnet instance with a testnet notice, and says mainnet comes after testnet.",
	},
	bexo: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://bexo.app/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Bexo is a live wallet (App Store 23.2.0 on 2026-11-16, Google Play updated 2026-11-09), but its site, bundles and both listings never name Stellar or XLM. No Stellar feature has shipped that its own pages show.",
	},
	outbounder: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://outbounder.xyz/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): outbounder.xyz/login still says the team is 'putting the finishing touches' on the platform. The site bundles carry no Stellar network markers and the anchor-go repo last moved 2025-11-29 with no release.",
	},
	sollpay: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://sollpay.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): sollpay.com describes a 'ZK Wallet on Solana' and its bundles and Google Play listing never name Stellar or XLM. The Stellar version has not shipped.",
	},
	zilt: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://zilt.vercel.app/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Reproduced: the /ramp bundle builds the wallet kit with network TESTNET and signs with Networks.TESTNET. Repo newest commit 2024-10-13, 'End of hackathon deploy'.",
	},
	sentinel: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/sentinelfi/sentinel_soroban_v3",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): Reproduced: README says the six contracts are on Stellar testnet, deployments holds testnet.json only, and the repo keeps a 'before mainnet' fix list. Landing page bundles carry no Stellar network strings. Newest commit 2026-12-09.",
	},
	"lumen-later": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.lumenlater.org/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Reproduced: the app config sets STELLAR_NETWORK testnet with testnet RPC and Horizon, and the BNPL core contract is missing on mainnet. Repo newest commit 2026-02-13.",
	},
	dashx: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://dashx.xyz/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): DashX's own blog post of 2026-11-04 says it receives only on Polygon, Base, Arbitrum and Solana and that any other network is not supported. The only Stellar trace is an SCF link in its JSON-LD. The dashboard is behind a bot challenge, so a Stellar payout rail behind login is not ruled out.",
	},
	btq: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/btq-ag",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): Reproduced: code search finds no stellar or soroban in any btq-ag repo, and btq.com does not mention Stellar. The active repos are BTQ's own chain.",
	},
	pipeline: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://app.pipeline.one/__env.js",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): app.pipeline.one is wired to mainnet and the contracts exist (deposit manager last written 2026-12-09), but pipeline.one still shows a waitlist ('Be the first to know when we open deposits') and the repo docs say addresses are to be published. Not open to users yet; recheck soon.",
	},
	chats: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/ConvexityTeam/chats-api/blob/main/src/services/BantuService.js",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): chats.cash never mentions Stellar. The org's only Stellar SDK code is BantuService.js in chats-api (last commit 2024-01-09), which targets the Bantu network, not Stellar mainnet.",
	},
	rehoboth: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/rehoboth-finance/easy-escrow",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 3, read 2026-12-16, owner-approved): rehobothfinance.com says 'Coming soon' and 'Join our beta testing'. The EasyEscrow README says contracts are on testnet only and mainnet is planned; release v0.1.2 is dated 2026-04-30.",
	},
	"tilt-pay": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/e2liotp/tiltpayappstellar/commit/b76530d952",
		wasLive: false,
		note: "Only ever ran on testnet (find-active round 3, read 2026-12-16, owner-approved): The repo calls itself a poc, marks every Stellar integration 'In progress', uses a testnet account, and lists mainnet as the last grant tranche. Newest commit 2026-11-29.",
	},
	"clickpesa-debt-fund": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/clickpesa",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): clickpesadebtfund.com does not resolve and the fund's own org went quiet on 2024-11-08. No own source names a pool, and Horizon has no CPYT asset (the UI's default collateral code) on mainnet, so it may never have reached mainnet. The parent ClickPesa org's commits are not this row's.",
	},
	"infinity-wallet": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://infinitywallet.io/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): infinitywallet.io redirects to the GitHub repo, whose README is headed Infinity Wallet Deprecated and says the software is no longer supported. Last push 2025-09-25.",
	},
	tzs: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://clickpesa.com/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): connect.clickpesa.com has no DNS record, clickpesa.com toml is 404, and the site, docs and sitemap never mention Stellar. Last issuer mint 2026-04-17. stellar.clickpesa.com still loads but is an old generic wallet tool called Stellar Army with no TZS in it.",
	},
	freelii: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/freelii",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): freelii.app and www have no DNS record. Newest commit in freelii/freelii-core is 2025-07-28 and the only other repo is a passkey-kit fork. An App Store search finds no Freelii app.",
	},
	tribal: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://tribal.credit/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): tribal.credit and www have no DNS record and tribalcredit.com redirects to a domain seller. An App Store search finds no Tribal Credit app.",
	},
	orally: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/orally-network/soroban-oracle/blob/e99f5975/.env.example",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The finder missed that Orally's docs name a mainnet Soroban contract, so it did launch. That contract was last written around June 2024 and its instance is now archived, and the repo stopped on 2024-06-17, so the Stellar product is gone.",
	},
	okashi: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/okashi-dev/soroban-compatibility/tree/6d0ccbca",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The hosted playground does not answer and the two repos stopped in 2023 and January 2024.",
	},
	blocknify: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/blocknify",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): blocknify.com and www redirect to asociacionllar.org, an unrelated site. No code since 2021.",
	},
	coinsender: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://coinsender.io/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): coinsender.io and www have no address record. app.coinsender.io now resolves to 34.227.98.199 but does not answer on http or https. No proof it ever ran on Stellar.",
	},
	trak: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://trak.id/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): trak.id still describes tracking on the Stellar public blockchain, but both store links it carries return 404 and an iTunes search finds no Ayadee app.",
	},
	"soroban-explorer": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.sorobanexp.com/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The static shell still loads, with a bundle last modified 2024-05-07. Its data backend djg2u2tkg3pza.cloudfront.net/prod/ answered 504 after 30 seconds and pubnet-socket.sorobanexp.com does not resolve, so the explorer cannot load data. If the backend returns it would be live-quiet.",
	},
	flux: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://iflux.app/",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): iflux.app loads and links App Store id 1534426282 and Google Play com.fluxpayment. iTunes lookup returns nothing in NG and US, Google Play answers 404, and an App Store search for flux pay in Nigeria finds no Flux app. The site never mentions Stellar.",
	},
	"city-states": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://store.steampowered.com/app/4066390",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The finder's 'no Stellar product ever shown' is wrong: the project issued HEX on mainnet with home_domain citystatesm.com. That domain no longer resolves and the 2026 Steam game has no Stellar feature, so the Stellar product once ran and is gone.",
	},
	wirecash: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/wirecash",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): wirecash.com does not resolve today; its last archived copy (2026-06-09) was a 'Connect with us' marketing page for stablecoin infrastructure that never named Stellar. The site is gone, and it may never have shipped a Stellar product at all, so not-launched would also fit.",
	},
	copperx: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://copperx.io/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): copperx.io today is a single notice titled Copperx Checkout Is Shutting Down, saying the company is winding down. Code search over org copperxhq finds one Stellar mention, in a blog file, and no Stellar code.",
	},
	gameduk: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://gameduk.com/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): gameduk.com returns no DNS answer from 1.1.1.1 and whois reports No match for domain GAMEDUK.COM. Nothing else is on record to look under.",
	},
	"storehouse-gold": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://storehouse.gold/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): storehouse.gold answers plain HTTP with 409 from Cloudflare (host not configured) and HTTPS fails the handshake. No other name, repo or toml was found.",
	},
	trustedplastic: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://recyclable.credit",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): recyclable.credit returns no DNS answer from 1.1.1.1. No other own source names a Stellar account or asset.",
	},
	brz: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://transfero.com/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Transfero's BRZ page lists its chains and contract addresses with no Stellar (0 hits in the page). The old issuer GABMA6FP... still exists with home_domain stellar.brztoken.io, but that toml answers 530 and the issuer sent none of its last 122 operations (back to 2025-11-05). If the owner counts the on-chain issue alone it would be live-quiet.",
	},
	deb: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "http://www.drivedeb.com",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): http://www.drivedeb.com answers with a parking page and HTTPS fails. No app, repo or Stellar address was found under the name.",
	},
	uils: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://x.com/somosuils",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): uils.la now redirects to diariodelagro.cl, an unrelated blog, and Google Play com.uils.app is 404. No Stellar account or repo was ever named.",
	},
	"boss-money": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://www.idt.net/leaf-wallet-app-rebranded-to-boss-money-as-part-of-expansion-across-africa/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The Leaf wallet Play listing is 404, bossmoney.com has no Stellar or stablecoin text (wallet there means mobile money delivery), and the US BOSS Money apps do not mention Stellar.",
	},
	getpaid: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): getpaid.africa has Cloudflare name servers but no A record, for the bare domain or www. No app found. If it never shipped on Stellar, not-launched fits as well.",
	},
	plutope: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://plutope.com/",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): plutopemerchant.com has no A or NS record and plutope.com has no Stellar or XLM text. No merchant app found. If it never reached mainnet, not-launched fits.",
	},
	sentit: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://sentit.io/",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): sentit.io is now a waitlist for tokenized Nigerian debt with no Stellar text, and no Sentit wallet is in the App Store. Nothing shows the old wallet ever ran on mainnet.",
	},
	kwickbit: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/kwickbit/mercury-indexer-asset-price-estimator/blob/a20c8a926ba495ac493498c4b2725a38b3974402/README.md",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The documented mainnet Mercury endpoint answers 404 and the newest Stellar code in the kwickbit org is 2025-02-12; 2026 pushes are Polkadot pallets. The dashboard bundle has no Stellar network config, and kwickbit.com shows Stellar only as a 'Supported by' logo.",
	},
	taskio: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://task.io/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): task.io answers 302 to atom.com/name/task.io, a domain sale page. The taskdotio org's newest push is 2024-01-12.",
	},
	stellargpt: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/richafltr/stellargpt",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The page loads but POST /api/vector-search returned HTTP 500 with its error JSON again today. Repo newest commit 2023-10-16. The one feature does not work.",
	},
	qcad: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://horizon.stellar.org/assets?asset_code=QCAD&asset_issuer=GBRSN6AURJN4R7RT5EDLO3SPFEZBS5FWE3W2R7RTMCYDIJH3ISSF5MKJ",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The QCAD asset still sits on mainnet (3,501.85 across 58 trustlines, issuer home domain stablecorp.ca) but stablecorp.ca has no stellar.toml and its QCAD page names only Ethereum, Base and Arc. Horizon history back to 2026-05-17 shows no operation sent by the issuer, only dust into it.",
	},
	ortege: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/Ortege-xyz",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): ortege.ai and ortege.io fail the TLS handshake, the studio and API hosts do not answer, and ortege.xyz is a parked lander. The newest push in the Ortege-xyz org is 2024-12-20. Only the old GitBook docs still load.",
	},
	keizai: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/keizai-tools",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Confirmed: keizai.dev and app.keizai.dev serve a 'Coming Soon' parked page over HTTP, HTTPS does not connect, and the keizai-tools repos were last pushed in April 2025.",
	},
	bando: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://bando.cool/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Confirmed: bando.cool fails over HTTPS and its nameservers are the parity.domains lander. Looked under another name: GitHub org bandohq points at bando.cool, describes an onchain spending protocol with EVM repos, and was last pushed 2026-07-21.",
	},
	puenta: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://kometpay.com/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Confirmed: kometpay.com answers 302 to a domain sale listing, the puenta domains tried do not connect, and App Store searches for Puenta and KometPay return no such app.",
	},
	smilepay: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://smilepay.app/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Confirmed: the App Store lookup returns 0 results and Play returns 404 for the two store links the site carries, and store searches under the name find only an unrelated Korean app. The site is still up and says it supports USDC and PYUSD on Stellar, so recheck the store links.",
	},
	rehive: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://rehive.com/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): rehive.com has no Stellar text today, and the mainnet hosts stellar.services.rehive.com and stellar-hooks.services.rehive.com do not resolve. The Stellar extension once ran, so dead.",
	},
	elroy: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://elroy.app/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): elroy.app redirects to bossmoney.com, another company product with no Elroy or Stellar text. An App Store search for Elroy banking finds no such app.",
	},
	tezoro: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://stellar.tezoro.io/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The mainnet vault, strategy and rewards contracts all return liveUntilLedgerSeq 0, so they are archived and cannot be called without a restore, with no write since 2026-06-04. tezoro.io now redirects to warren.co. The Stellar front-end still loads with both mainnet and testnet configs. A mainnet product did run in June 2026, so dead, not not-launched.",
	},
	"interstellar-lightyear": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): interstellar.com redirects to a suspended page, lightyear.io fails over HTTPS and gives 404 over HTTP. The company merged into Velo, which is a separate project.",
	},
	silicore: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://silicore.io/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): silicore.io still serves a shell with no Stellar text, and its backend api.silicore.io points to a DigitalOcean app name that no longer resolves. app.silicore.io does not resolve either.",
	},
	decentrio: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/decentrio/sorobook",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): sorobook-api.decentrio.ventures and sorobook.decentrio.ventures do not resolve, and decentrio.ventures has no Stellar or Soroban text. Recent org work is on other chains.",
	},
	chronospay: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://chronospay.io/",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): chronospay.io redirects by script to /lander and fails TLS. www and app.chronospay.io return '404 - Unknown site', and chronospay.com is the same parked lander. No App Store or Google Play result for the name.",
	},
	spatium: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://x.com/spatium_news",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): spatium.net and spatium.io do not resolve, spatium.capital is a parked /lander redirect, spatium.app and wallet.spatium.net do not resolve, and an App Store search returns no Spatium wallet.",
	},
	quasar: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/equilibriumco/quasar/tree/0dcbb6ae7afe1ad6f9dd6e69b35ecb4151e4a0af",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Our row points at Eiger and Equilibrium's Quasar. equilibriumco/quasar is archived, newest commit 2024-08-10. Looked under other names: salazarsebas/Quasar is an unrelated DSL and Lightsail's Quasar is its own row. No price oracle named Quasar was found.",
	},
	unalivio: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://unalivio.com/",
		wasLive: false,
		note: "Gone, and never shown live on Stellar (find-active round 3, read 2026-12-16, owner-approved): The landing page loads but every action link points to /# and it has no Stellar, USDC wallet or app code. No app, store or WhatsApp entry point is linked. Only a shell page is left.",
	},
	securrency: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://dtcc.com/digital-assets",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): securrency.com does not answer on either host today. The brand was absorbed by DTCC. No primary source proves a past Stellar mainnet product, so not-launched is the other possible reading.",
	},
	bondhive: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/bond-hive/soroban_contracts/blob/8c512e950185471344ce877ed6f4d80beeeb53ec/README.md",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The README lists mainnet contracts and the instance exists, but it was last written at ledger 54675338 and its TTL has lapsed. bondhive.xyz is now a consulting firm page with no Stellar text, app.bondhive.xyz has no DNS record, and the contracts repo last moved 2024-10-25.",
	},
	rampmedaddy: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://rampmedaddy.com/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): rampmedaddy.com does not resolve, the Vercel front end returns 402, and the repo's newest commit is 2024-08-06. No primary source proves it ever ran on mainnet, so not-launched is the other possible reading.",
	},
	adamik: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/adamikhq/adamik-api",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Reproduced: adamik.io returns 404, api.adamik.io and dashboard.adamik.io fail on an expired certificate. Docs still load. The repo has Stellar code but no tagged release, so it is not a published tool.",
	},
	stellarmint: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://stellarmint.io/",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Reproduced: the open account page, last modified 2025-10-16, says Stellarmint is no longer issuing new tokens. Old token tomls on xmint.io still serve with the mainnet passphrase, but the issuing product is closed. Note the home page still shows 'Create Your Token'. A reviewer could argue live-quiet for the toml hosting.",
	},
	"planet-pay": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/opensource-observer/oss-directory/blob/main/data/projects/p/planet-pay.yaml",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Reproduced: planetpay.io redirects to livebongda.io, flow.planetpay.io does not resolve, and scalemote/flow and the scalemote account return 404. A repo search under the name found nothing.",
	},
	"art-club": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/grmarkkes/artcc",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): Changed from live-quiet. The crowdfund contract is named in the repo with the mainnet passphrase and still exists, but its last write is at ledger 53549940, about 2024. No front end is known, the image server no longer resolves, and the repo stopped on 2024-06-03. A stored contract with no way to use it is not a product that works today.",
	},
	hiyield: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://docs.hiyield.xyz/technical/contract-addresses",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The docs still name the Stellar vault, but its instance on mainnet shows liveUntilLedgerSeq 0 and was last written at ledger 52,817,340. Today's app bundle (15 chunks, 1.75 MB) has no Stellar host, passphrase or contract id, only Avalanche.",
	},
	stablecorp: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://horizon.stellar.org/accounts/GBOQSKLEZ3ETTGQEFAUZJL7RSJNG26RPYPFENRJVYG6L74MCIISXGWUG",
		wasLive: true,
		note: "Shut down (find-active round 3, read 2026-12-16, owner-approved): The homepage says QCAD is live on three networks, Ethereum, Base and Arc, and never mentions Stellar. The VCAD issuer with home_domain stablecorp.ca exists (598 holders, 50,000 supply) but sent nothing in the history Horizon keeps, and stablecorp.ca has no stellar.toml (404).",
	},
	// 2026-12-16 find-active round 2: marked Live, never shipped on mainnet.
	"ballast-re": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/chrisc999/ballast-re/blob/e7f475ff86/README.md",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Development is recent, but no mainnet product has shipped. If the directory counts testnet builds with fresh commits as active, this row flips to active on the repo item.",
	},
	bluechip: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://bluechip.org/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Bluechip rates stablecoins in general, but its Stellar product (Stellar stablecoin ratings, wallet rating tool) exists only as an SCF award. SCF money is not activity.",
	},
	"bullring-finance": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://bullring.finance/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): The trade payments business is live, but none of its own readable pages name Stellar. The Anchor Platform and USDC-on-Stellar claim in the listing is not backed by anything Bullring publishes today. The blog could not be read.",
	},
	domipago: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/melomar10/domipago",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): The fiat remittance service runs, but its Stellar product was only ever a pitch in a README. No Stellar code or Stellar feature shipped that we can see.",
	},
	forestio: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://forestio.ai/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Our description says it plans to tokenize forestry data. Nothing on its site shows a Stellar product.",
	},
	gladius: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/gladiusclub/gladius-contracts",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Gladius only ever deployed to testnet: the mainnet deployment ids are empty, the site offers sandbox demos and a waitlist, and code stopped in July 2024.",
	},
	koul: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://koul.me/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Koul runs on Stellar testnet only. No mainnet product has shipped. Development looks recent.",
	},
	latch: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/3K1-Labs/latch-web",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Heavy development, but the product has not shipped. The site FAQ says 'We are preparing Latch for mainnet' and asks visitors to join the waitlist. Repos are active (commits this week), so it is building, not Live.",
	},
	metafyed: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://www.metafyed.com/announcement/g3nvb37oag5ppj2txd0lscfd0hy9kv",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Metafyed runs RWA deals elsewhere, but its Stellar product was announced as in development in Oct 2025 and no own source shows it shipped. Marketplace could not be read (502).",
	},
	metrik: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://metrik-demo-b.vercel.app/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Only link is a Vercel demo whose bundle points at Stellar testnet only; no mainnet contract or public repo found.",
	},
	movantis: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.movantis.com/news",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Movantis is a working payments company, but its Stellar rail is announced as planned (2026-10-28), not shown live. If an integration announcement inside 180 days is enough, this flips to active; recheck in early 2027 for a live US to El Salvador USDC corridor.",
	},
	muney: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://muney.app/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Muney's live product runs on Polygon; its own page says the Stellar corridor is not live yet. Ibis's front-end names MUNEY as a provider, but that is Ibis's code.",
	},
	nebulavrf: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/nebulavrf",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Testnet only, no mainnet deployment named, and no commit in the last 10 months.",
	},
	"nuvant-technologies": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://nuvante.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Developer docs exist and a sandbox (sandbox.nuvante.io) is offered, but the Stellar side is testnet only. The Stellar setup guide (client-rendered at nuvante.io/developers/docs/guides/chains/stellar) says the sandbox runs on Stellar Testnet and the custody.",
	},
	paystreme: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.paystreme.com/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Paystreme is an unreleased product of MyWalletGuru LLC (same company as the wallet-guru row).",
	},
	paywit: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://docs.paywit.xyz/sdks/javascript",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Its own docs say today: Paywit is on sandbox, on the Stellar testnet with test USDC, and mainnet is coming. No mainnet product has shipped, so the Live label does not hold yet.",
	},
	satellite: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://getsatellite.io/",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Still a beta waitlist with no live app found and no Stellar product named.",
	},
	sorostarter: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/SoroStarter/ido-protocol-soroban",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Only test-network builds were ever published: the dapp and contracts point at Futurenet and name no mainnet contract. Work stopped in April 2025 and every domain is down, so no product appears to have shipped on mainnet.",
	},
	tracee: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://traceegroup.com/tokenized-lab/regulated-tokens-on-stellar",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): A consulting firm. Its only Stellar product is a testnet build its own page calls not in production. No mainnet product found. The firm itself is operating and the testnet work is recent.",
	},
	ziriz: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/ZirizApp/ziriz-contract-nft-series",
		wasLive: false,
		note: "No mainnet product on Stellar shipped (find-active round 2, read 2026-12-16, owner-approved): Only an alpha on Stellar testnet has ever been offered (backend api-ziriz-testnet-v2.paras.id). No mainnet contract or product is named anywhere, and contract work stopped in August 2024.",
	},
	// 2026-09-23: seeded as a new record from the i³ intake before noticing the
	// directory already held it as fastbuka (site choppaddi.com, "FKA FastBuka",
	// alias). A duplicate is hidden, never dead: Draft + canonicalSlug →
	// fastbuka (CANONICAL_SET), so a lookup of either name folds to one row.
	// ── sls-116 decisions (owner-approved 2026-11-23, sls116-decisions.md):
	// Draft rows that carry an SCF award, published with the status the sheet
	// proposed from what was read that day. ──
	"the-hub": {
		from: "Draft",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://github.com/thehubdao",
		note: "SCF #29 ($46,500). The org's repos were pushed through 2025-11-02 (portal-contracts 2025-10-26), read 2026-11-23.",
	},
	octo: {
		from: "Draft",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://github.com/octoplace",
		note: "SCF #28 ($40,500). The org's last push was 2024-08-20 (octoplace-ui), read 2026-11-23.",
	},
	multiclique: {
		from: "Draft",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://github.com/deep-ink-ventures/multiclique-protocol",
		note: "SCF #19 ($97,500). The protocol repo was last pushed 2023-11-20, read 2026-11-23.",
	},
	"elio-dao": {
		from: "Draft",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://communityfund.stellar.org/project/elio-dao-8ut",
		note: "SCF #15 ($148,200). Its GitHub org, deep-ink-ventures, answers not found (read 2026-11-23).",
	},
	styx: {
		from: "Draft",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://github.com/jj7302/styx-bridge",
		note: "SCF #23 ($43,000). The bridge repo was last pushed 2024-02-19, read 2026-11-23.",
	},
	lumosdao: {
		from: "Draft",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://github.com/naveed-siddiqi/lumos-dao",
		note: "SCF #21 ($54,000) as LumosCore. The Stellar DAO repo was last pushed 2024-11-29 (read 2026-11-23); lumoscore.com now presents a multichain platform.",
	},
	instantdao: {
		from: "Draft",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://communityfund.stellar.org/project/instantdao-zce",
		note: "SCF #8 ($50,000, 2021). No repository is linked; the SCF page links a demo video only.",
	},
	choppaddi: {
		from: "Live",
		to: "Draft",
		asOf: "2026-09-23",
		basis: "human-verified",
		note: "Duplicate of fastbuka, created 2026-09-23 by a nominee seed that misread a hit under the old name as an absence.",
	},
	"smart-treasury": {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2026-09-04",
		sourceUrl: "https://registry.npmjs.org/sta-sdk",
		note: "sta-sdk@0.1.1 on npm, published 2026-09-04 (4d before the 2026-09-08 sweep). The registry names Smart-Treasury-Account-STA/sdk as the package source (npm repository.url), a backlink that cannot be produced without controlling both the repo and the namespace. Basis moved off site-liveness, which only ever meant a page answered. Held back on the 2026-09-08 dry run by a pre-launch scan that fired on the word TESTNET in the SDK's own usage example — a false positive; that scan no longer reads registry documents.",
	},
	acta: {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2026-08-22",
		sourceUrl: "https://registry.npmjs.org/@acta-team/credentials",
		note: "@acta-team/credentials@1.1.10 on npm, published 2026-08-22 (17d before the 2026-09-08 sweep). The registry names ACTA-Team/acta-credentials as the package source (npm repository.url), a backlink that cannot be produced without controlling both the repo and the namespace. Basis moved off site-liveness, which only ever meant a page answered. Held back on the 2026-09-08 dry run by a pre-launch scan that fired on the word TESTNET in the SDK's own usage example — a false positive; that scan no longer reads registry documents.",
	},
	fundable: {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2026-07-26",
		sourceUrl: "https://registry.npmjs.org/@fundable/sdk",
		note: "@fundable/sdk@0.1.0 on npm, published 2026-07-26 (44d before the 2026-09-08 sweep). The registry names Fundable-Protocol/fundable-sdk as the package source (npm repository.url), a backlink that cannot be produced without controlling both the repo and the namespace. Basis moved off site-liveness, which only ever meant a page answered. Held back on the 2026-09-08 dry run by a pre-launch scan that fired on the word TESTNET in the SDK's own usage example — a false positive; that scan no longer reads registry documents.",
	},
	// -- P4 lever, 2026-09-08: registry-verified package releases --
	// Basis only; every status stays Live. These rows sat on site-liveness,
	// which means only that a page answered — a parked domain and a dead
	// product's marketing site both pass it.
	//
	// The evidence is a versioned artifact on a public registry whose OWN
	// metadata names this project's repo as the source (npm repository.url,
	// jsr.io githubRepository). That backlink cannot be produced without
	// controlling both the repo and the namespace, which is what makes it
	// harder to fake than a page that returns 200.
	//
	// Recency-gated, and the gate did real work: of 16 weak-basis Live rows
	// whose repo publishes a verified package, SIX last published more than a
	// year ago — solar-wallet's in 2021, 1,907 days — and a 2021 artifact is
	// not evidence a product is live now. Those six are deliberately absent.
	//
	// SEVEN absent. The curate guard REFUSED moonlight on the first dry run:
	// jsr.io/@moonlight/moonlight-sdk carries the pre-launch marker "testnet",
	// and a 200 is not a business. A testnet-only product holding a Live status
	// is a question for the owner, not something to stamp around — left for a
	// human read rather than dropped quietly.
	//
	// sourceUrl is the registry API, never the human page: www.npmjs.com returns
	// 403 to the guard's fetch (nine "could not verify" WARNs on that same dry
	// run) while registry.npmjs.org returns the JSON that actually carries
	// `repository.url`. The backlink IS the evidence, so the evidence URL should
	// be the thing a reader — or a guard — can fetch and check.
	//
	// And switching to the API did more than make the fetch succeed. The 403 had
	// been MASKING the guard: nine silent "could not verify" WARNs became six
	// passes and THREE refusals, each on the package's own README —
	//   smart-treasury  sta-sdk                 "TESTNET"
	//   acta            @acta-team/credentials  "testnet only"
	//   fundable        @fundable/sdk           "testnet"
	// all three held back, same as moonlight. A row whose own artifact says
	// testnet while the row says Live is a question for the owner, not a basis
	// to upgrade. Six entries remain; the four held rows keep the status and
	// basis they already had — nothing was downgraded here.
	"unstoppable-wallet": {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2026-09-07",
		sourceUrl: "https://registry.npmjs.org/stellar-web-sdk",
		note: "stellar-web-sdk@0.2.0 on npm, published 2026-09-07 (1d before the 2026-09-08 sweep). The registry names horizontalsystems/stellar-web-sdk as the package source (npm repository.url), a backlink that cannot be produced without controlling both the repo and the namespace. Basis moved off site-liveness, which only ever meant a page answered.",
	},
	blockaid: {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2026-08-25",
		sourceUrl: "https://registry.npmjs.org/@blockaid/client",
		note: "@blockaid/client@1.8.0 on npm, published 2026-08-25 (14d before the 2026-09-08 sweep). The registry names blockaid-official/blockaid-client-node as the package source (npm repository.url), a backlink that cannot be produced without controlling both the repo and the namespace. Basis moved off site-liveness, which only ever meant a page answered.",
	},
	defarm: {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2026-08-22",
		sourceUrl: "https://registry.npmjs.org/@defarm/mcp",
		note: "@defarm/mcp@0.1.0 on npm, published 2026-08-22 (17d before the 2026-09-08 sweep). The registry names defarm-repo/defarm-mcp as the package source (npm repository.url), a backlink that cannot be produced without controlling both the repo and the namespace. Basis moved off site-liveness, which only ever meant a page answered.",
	},
	// Rewritten in place 2026-11-07 (sls-113, #1905): this was a
	// package-release Live stamp from @axis-markets/json-storage on npm. A
	// helper package shipping says nothing about where the venue runs, and the
	// operator's docs say it is not on mainnet.
	// Rewritten in place 2026-11-11 (sls-033), as axis was above: this was a
	// package-release Live stamp from @cypherhq/agent-pay on npm. The operator
	// has since announced the shutdown itself, and a package published in April
	// says nothing about a platform its owner says is gone.
	// 2026-11-12, owner call (wasLive left as stored): its termination notice
	// says the app and card ran until 2026-09-06, and cypherhq.io (Wayback
	// 2025-02-12) linked App Store and Play Store apps. It launched; no Stellar
	// tie was found.
	cypher: {
		from: "Live",
		to: "Inactive",
		basis: "operator-announcement",
		asOf: "2026-11-11",
		sourceUrl: "https://cypherhq.io/notice-of-termination",
		note: "Cypher's notice of termination, dated 2026-07-08, gives 2026-09-06 as the Service End Date: \"After this date, the Cypher mobile application and the Cypher Card will no longer be operational.\" Its home page timeline adds that the dApp and business platform end the same day, after Cypher's acquisition by Nium. Read 2026-11-11; the store listings are still up.",
	},
	drips: {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2025-11-17",
		sourceUrl: "https://registry.npmjs.org/@drips-network/sdk",
		note: "@drips-network/sdk@0.1.0-alpha.15 on npm, published 2025-11-17 (295d before the 2026-09-08 sweep). The registry names drips-network/sdk as the package source (npm repository.url), a backlink that cannot be produced without controlling both the repo and the namespace. Basis moved off site-liveness, which only ever meant a page answered.",
	},

	// -- Next-100 packets 2026-09-06 (three agents, chunks a/b/c; drafts improvements/drafts/
	// 2026-09-06-verification-packets-next100-*.md): the Live rows whose product state the
	// coordinator re-probed with its own instrument the same night (iTunes lookups, Play
	// pages rendered, APIs, rendered apps). Held for the owner: cartwey and fastbuka (the
	// shipped app names no Stellar), horizon-as-a-service / hot-protocol / k3-labs (docs-only
	// evidence the agent itself flagged low). Status moves are presented, not applied.
	// Owner-directed removal 2026-09-06: "RAMM is not related to stellar".
	// Recorded rather than erased, because the row was not empty: SCF #22
	// awarded $38,500 to "RAMM: Global Retail Commerce" (SCF #36 prescreen
	// failed), and jamiels/ramm.ai does carry Soroban contracts
	// (soroban/factory, soroban/pool) with a @stellar/stellar-sdk UI. All of it
	// targets FUTURENET, the last commit is 2024-04-16, and ramm.ai today sells
	// Popupz.ai, an AI marketspace with no Stellar anywhere. A funded prototype
	// that never left a test network, from a company now doing something else,
	// is not a Stellar project for directory purposes — the owner's call.
	ramm: {
		from: "Live",
		to: "Draft",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://ramm.ai/",
		note: "owner-directed removal 2026-09-06: not a Stellar project. SCF #22 awarded $38,500 and the repo holds Futurenet-only Soroban contracts last touched 2024-04-16; ramm.ai now sells an unrelated AI marketspace (Popupz.ai, waitlist). Evidence kept on the row; the directory entry is withdrawn.",
	},
	// Found by the product-integration lane's own PARKED branch (2026-09-07):
	// it probes for a Stellar integration and reports a domain that answers but
	// is not a product. Verified in a browser before proposing.
	// 2026-11-12, owner call (wasLive left as stored): triiyo.com (Wayback
	// 2019-10-14 to 2025-10-15) shows a launched HR transitions app ('Try for
	// free', 2024-08-11), but nothing shows the cross-border well-being
	// payments SCF #22 funded. A product launched, but not the Stellar one.
	triiyo: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-07",
		sourceUrl: "https://triiyo.com/",
		note: 'Weak-basis sweep 2026-09-07: triiyo.com redirects to HugeDomains — "Triiyo.com … This domain is for sale: $10,795", rendered read plus a receipt matching "for sale" in the served text. SCF #22, $50,303 — the award stands, the product does not.',
	},
	// -- Weak-basis sweep 2026-11-22, the first run with the domain check
	// (Actions run 45053394104, and the same reading from a second network).
	// A host that two public resolvers both answer NXDOMAIN for does not
	// exist; each row below was also checked for another live home (repo
	// homepage, the project's other links) and has none. Owner-approved
	// 2026-11-23. komet was flagged by the same run and is NOT here: its
	// subdomain is gone but its repository was active in August, so that is
	// a link fix (WEBSITE_FIXES), not a product that ended.
	walletban: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://walletban.xyz/",
		note: "Weak-basis sweep 2026-11-22: walletban.xyz does not exist (NXDOMAIN from two public resolvers), and it is the only home the project and its repository give. Newest commit 2023-09-18. SCF #20, $20,000: the award stands, the product does not.",
	},
	subs: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://stellar.subsprotocol.com/",
		note: "Weak-basis sweep 2026-11-22: stellar.subsprotocol.com and subsprotocol.com do not exist (NXDOMAIN from two public resolvers). Newest commit across its repositories 2025-11-11. SCF #30, $139,480: the award stands, the product does not.",
	},
	devtrak: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://devtrak.build/",
		note: "Weak-basis sweep 2026-11-22: devtrak.build does not exist (NXDOMAIN from two public resolvers). The organisation's repositories carry other products; none is DevTrak's home. SCF #25, $14,000: the award stands, the product does not.",
	},
	"expand-network": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://expand.network/",
		note: "Weak-basis sweep 2026-11-22: expand.network does not exist (NXDOMAIN from two public resolvers). Newest commit across its repositories 2025-12-09. SCF #24 and #26, $137,000: the awards stand, the product does not.",
	},
	"command-robotics": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-23",
		sourceUrl: "https://adaptive-goal-management.herokuapp.com/",
		note: 'Weak-basis sweep 2026-11-22: the only home the project gives answers HTTP 404 with the hosting platform\'s "No such app" page. Newest commit 2025-02-28. SCF #9, $5,000: the award stands, the product does not.',
	},
	// -- Weak-basis dormant sweep, tranche 2 (2026-09-06): rows re-probed at
	// their own surfaces after the first tranche. A default page TITLE is not a
	// verdict — zilt's title is the unedited "Create Next App" while the page
	// itself sells USDC over M-Pesa on Stellar, and reading the title alone
	// would have retired a live product.
	"stellar-token-launchpad": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://tokenlaunchpad.eu/",
		note: "Weak-basis sweep 2026-09-06: tokenlaunchpad.eu (and www) now redirect to cryptix.ag, the parent company's venture-building site, which carries no launchpad product — the product has no state of its own left to read. Newest linked repo commit is over a year old. SCF #24, $40,000 — the award stands, the product does not.",
	},
	paychant: {
		from: "Live",
		to: "Live",
		basis: "site-liveness",
		asOf: "2026-09-06",
		sourceUrl: "https://paychant.com/",
		note: 'Weak-basis sweep 2026-09-06: probed alive at its own site ("Fiat On and Off Ramp Solution for Stablecoins"). Basis was source-inherited — a claim we had never checked; now it is one we have. Not stronger than site-liveness: the site loading is all the evidence this product offers.',
	},
	// ── Store evidence 2026-09-07 (P4). A weak "the site loaded" basis is
	// replaced by the product's OWN dated artifact: a store listing the
	// operator publishes on their own site, carrying a build shipped inside 90
	// days. Basis operator-announcement — the operator is the one saying this,
	// via a listing they published and a build they shipped. Deliberately NOT
	// human-verified: no human read these, and a machine chain must never
	// impersonate one. Deliberately NOT product-integration: a fresh build
	// proves the product ships, not that it touches Stellar.

	akuna: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-08-31",
		sourceUrl: "https://apps.apple.com/us/app/akuna-wallet/id6748705575?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://akunawallet.com/) links ios listing "Akuna Wallet" v3.1.0, released 2026-08-31 (Apple lookup API by id).',
	},
	bousol: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-08-26",
		sourceUrl:
			"https://apps.apple.com/us/app/bousol-wallet-paon-bleu-inc/id6503965498?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://bousolapp.com/) links ios listing "Bousol Wallet - Paon Bleu Inc." v4.2.0, released 2026-08-26 (Apple lookup API by id).',
	},
	dollarize: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-08-10",
		sourceUrl:
			"https://apps.apple.com/us/app/dollarize-usd-account/id1627818185?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://dollarize.me/) links ios listing "Dollarize: USD Account" v1.1.41, released 2026-08-10 (Apple lookup API by id).',
	},
	ebioro: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-09-06",
		sourceUrl: "https://apps.apple.com/us/app/ebioro/id1662259255?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://ebioro.com/) links ios listing "ebioro" v8.9.4, released 2026-09-06 (Apple lookup API by id).',
	},
	fastbuka: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-08-03",
		sourceUrl: "https://apps.apple.com/us/app/choppaddi/id6761775761?uo=4",
		note: "Store evidence 2026-09-07: the project's own site (https://choppaddi.com/) links ios listing \"Choppaddi\" v1.0, released 2026-08-03 (Apple lookup API by id). The app ships under a different product name; the link is on the operator's own site, which is what ties them.",
	},
	fewticket: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-09-02",
		sourceUrl: "https://apps.apple.com/us/app/fewticket/id6743091510?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://fewticket.com/) links ios listing "Fewticket" v1.0.6, released 2026-09-02 (Apple lookup API by id).',
	},
	"freedom-pay-wallet": {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-07-16",
		sourceUrl:
			"https://apps.apple.com/us/app/freedom-pay-wallet/id6448116005?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://freedompaywallet.com/) links ios listing "Freedom Pay Wallet" v2.4, released 2026-07-16 (Apple lookup API by id).',
	},
	meru: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-09-06",
		sourceUrl:
			"https://apps.apple.com/us/app/meru-cuenta-en-d%C3%B3lares/id1636697895?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://getmeru.com/) links ios listing "Meru | Cuenta en dólares" v4.29.3, released 2026-09-06 (Apple lookup API by id).',
	},
	"providencia-onchain": {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-08-31",
		sourceUrl: "https://apps.apple.com/us/app/viio/id6452803312?uo=4",
		note: "Store evidence 2026-09-07: the project's own site (https://viio.me/) links ios listing \"VIIO\" v3.2.27, released 2026-08-31 (Apple lookup API by id). The app ships under a different product name; the link is on the operator's own site, which is what ties them.",
	},
	scopex: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-08-28",
		sourceUrl: "https://apps.apple.com/us/app/scopex/id6456889025?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://scopex.money/) links ios listing "Scopex" v4.1.3, released 2026-08-28 (Apple lookup API by id).',
	},
	seevcash: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-09-06",
		sourceUrl:
			"https://apps.apple.com/us/app/seevcash-send-money-anywhere/id6444502519?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://seevcash.com/) links ios listing "Seevcash: Send Money Anywhere" v11.5, released 2026-09-06 (Apple lookup API by id).',
	},
	utoken: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-08-19",
		sourceUrl: "https://apps.apple.com/us/app/upesa/id6480348587?uo=4",
		note: "Store evidence 2026-09-07: the project's own site (https://upesa.app/) links ios listing \"Upesa\" v1.3.0, released 2026-08-19 (Apple lookup API by id). The app ships under a different product name; the link is on the operator's own site, which is what ties them.",
	},
	yolat: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-09-04",
		sourceUrl: "https://apps.apple.com/us/app/yolat/id6742225873?uo=4",
		note: 'Store evidence 2026-09-07: the project\'s own site (https://yolat.com/) links ios listing "Yolat" v1.0.57, released 2026-09-04 (Apple lookup API by id).',
	},
	// Found 2026-09-07 by teaching the packet guard to read a Chrome Web Store
	// title: the row was Live on the strength of a listing that no longer
	// exists, and the guard had reported could-not-check on it every week
	// because the store renders client-side.
	// 2026-11-12, launch on record (wasLive kept): the Chrome Web Store listed
	// Stellar Tip with 11 users (Wayback 2021-01-24).
	"stellar-tip": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-07",
		sourceUrl:
			"https://chromewebstore.google.com/detail/stellar-tip/nofpjgocmncmlacjfnniilnckjbhmgdh",
		note: 'Retired 2026-09-07: the Chrome Web Store listing is gone — it renders "This item is not available" and its server-rendered title is the bare "Chrome Web Store" with no extension name. Checked against a control the same minute: Freighter\'s listing renders in full and titles itself "Freighter - Chrome Web Store", so this is about the item, not a sign-in wall. The only linked repo (MichaelxhJiang/stellar-tip) last committed 2020-05-07. SCF #4 — the award stands, the product does not.',
	},
	// ── The two the broken-link split surfaced 2026-09-07. Both were Live with
	// a dead site, which is the case the old model buried: a broken link on a
	// LIVE row is either our wrong citation or an undetected death, and these
	// are the second kind.
	assetdesk: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: AssetDesk/Smart-Contracts calls
		// assetdesk.xyz a 'Front-end application working with the deployed testnet
		// smart contract', the domain-wide sweep finds no other host, and no
		// mainnet contract was found. Its Stellar product is testnet-only and it
		// has no other launched product.
		wasLive: false,
		basis: "human-verified",
		asOf: "2026-09-07",
		sourceUrl: "http://assetdesk.xyz/",
		note: 'Retired 2026-09-07: assetdesk.xyz serves Namecheap\'s "Domain registration has expired" notice over http and refuses https entirely; the domain lapsed. The GitHub org github.com/assetdesk still exists with 3 repos, last touched 2023-09-08. SCF #19, $77,000 — the award stands, the product does not. Found because a broken link on a LIVE row is a defect, not corroboration.',
	},
	// 2026-11-12, launch on record (wasLive kept): kunst21.app (Wayback
	// 2022-08-11) served an exchange for artwork shares priced in EURK on the
	// public network, and Horizon lists its EURK, BILD, PWM, SMP and WWM tokens
	// (issuer GBFTB66Y..., toml on kunst21.app).
	kunst21: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-07",
		sourceUrl: "https://kunst21.com/",
		note: "Retired 2026-09-07: kunst21.com resolves and answers 200, but the domain has been taken over — it now serves a Chinese corporate/betting site (\"365英国上市公司(集团)官方网站\"), nothing to do with the SCF #9 art project. The row's Live status rested on site-liveness earned FROM that hijacked page, which is why a page answering is a weak basis. Same class as the-blue-marble's casino redirect.",
	},
	// -- Weak-basis dormant sweep 2026-09-06 (draft improvements/drafts/
	// 2026-09-06-weak-basis-dormant.md): Live rows resting on site-liveness or
	// source-inherited whose newest linked repo commit is over a year old. Each
	// was re-probed at the product's OWN surfaces. Only affirmative deaths are
	// below — a domain for sale, a domain that no longer resolves, a 404. Rows
	// that merely could not be read are NOT here; eleven more that a first pass
	// called dead were false deaths from a probe that did not follow 308
	// redirects (eiger.co, hatom.com, wombat.exchange among them).
	sorosplits: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: sorosplits.xyz served a wallet UI
		// (Wayback 2024-04-19) and docs.sorosplits.xyz its docs (2024-09-12), but
		// findolor/sorosplits sdk/config.ts defines only a testnet deployment, its
		// README says the code is not ready for production, and
		// www.pay.sorosplits.xyz is a parking page (2025-02-05).
		wasLive: false,
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://sorosplits.xyz/",
		note: 'Weak-basis sweep 2026-09-06: sorosplits.xyz now renders GoDaddy\'s "is for sale" page ($399); a plain fetch sees only the client-side redirect to /lander, so this was read in a browser. Own repos (findolor) last pushed 2024. SCF #19 + #23, $153,700 — the award stands, the product does not.',
	},
	sorodrop: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: sorodrop.xyz linked an app (Wayback
		// 2024-11-19 to 2025-03-30; no other host captured), but findolor/sorodrop
		// references testnet and never the public network.
		wasLive: false,
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://sorodrop.xyz/",
		note: 'Weak-basis sweep 2026-09-06: sorodrop.xyz renders GoDaddy\'s "is for sale" page ($599, or lease-to-own); the raw markup carries only the /lander redirect. Rendered read confirmed the sale page.',
	},
	"soroban-pulse": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://sorobanpulse.app/",
		note: 'Weak-basis sweep 2026-09-06: sorobanpulse.app "has expired and is parked free, courtesy of GoDaddy.com" — the domain lapsed. Rendered read; the raw markup carries only the /lander redirect.',
	},
	// 2026-11-12, launch on record (wasLive kept): Google Play listed 'Qolaq -
	// Mutual Aid Platform' with 50+ downloads (Wayback 2025-07-17).
	qolaq: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://qolaq.com/",
		note: "Weak-basis sweep 2026-09-06: qolaq.org and www.qolaq.org both 404, and qolaq.com serves a two-line document that redirects to a parked /lander. The GitHub org survives with one repo and still links the dead qolaq.org. SCF #13, $150,000 — the award stands, the product does not.",
	},
	stellarpay: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://stellarpay.io/",
		note: "Weak-basis sweep 2026-09-06: stellarpay.io no longer resolves (NXDOMAIN, checked from two paths). Newest linked repo commit 2019-10-07. Its SCF record (communityfund.stellar.org/project/stellarpay-dy1, read 2026-11-12) shows SCF #2 Awarded and SCF #30 Not Awarded.",
	},
	"0xauth": {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: 0xauth.co read 'Coming Soon', a site
		// 'designated for our partner's demo purposes' (Wayback 2024-12-08,
		// 2025-01-20); its other hosts are partner demos and sandboxes (franklin,
		// franklin-dev and wisdom, 2024-05-15; abn-amro-sandbox and amr-sandbox,
		// 2025-02) and docs, and authentication-labs/0xauth-stellar deploys to
		// testnet only. No launched product of any kind found.
		wasLive: false,
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://0xauth.co/",
		note: "Weak-basis sweep 2026-09-06: 0xauth.co no longer resolves (NXDOMAIN).",
	},
	// 2026-11-12, launch on record (wasLive kept): www.ide.digicus.dev served
	// the Digicus IDE (Wayback 2025-01-22: main.3f59307a.js names 'Digicus IDE'
	// and calls api.digicus.dev), built from
	// spaced-out-thoughts-dev-foundation/digicus, digicus_web_frontend and
	// digicus_web_backend. The row's links.github points elsewhere.
	digicus: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://digicus.dev/",
		note: "Weak-basis sweep 2026-09-06: digicus.dev returns HTTP 404 after following redirects. Newest linked repo commit 2021-11-23.",
	},
	"soroban-optimistic-oracle": {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: stackman27/SOO deploys to testnet
		// only: its .stellar/contract-ids record names only the Test SDF Network
		// and its README deploys with --network testnet.
		wasLive: false,
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://github.com/stackman27/soroban-opt-oracle",
		note: "Weak-basis sweep 2026-09-06: the row's only URL is its GitHub repo, and that repo returns 404 — deleted or made private. Nothing else to probe.",
	},
	cobo: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://manuals.cobo.com/en/portal/supported-tokens-and-chains",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet 2026-09-06 (high): Cobo Portal manual lists Stellar in the supported-chains table (and XLM in transfers/fee-model pages), observed 2026-09-06; Cobo Guard iOS v2.1.8 released 2026-07-08; CoboGlobal SDK repos pushed 2026-09-02 (org repos).",
	},
	blaze: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://docs.blaze.money/overview.md",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet 2026-09-06 (medium): product docs list 'USDC on Stellar, Ethereum, and Polygon' (observed 2026-09-06); status.blaze.money 'All services are online' 2026-09-06; iOS 'Blaze - Global payments' v2.0 released 2026-01-26 (outside 90 d); app.blaze.money NXDOMAIN; org blaze-xyz pushes 2026-08-28 (org repos).",
	},
	chainpatrol: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://chainpatrol.com/docs/external-api/overview",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet 2026-09-06 (medium): product API docs (9,751 chars) observed 2026-09-06; blog posts dated 2026-09-05/04; dashboard app.chainpatrol.io behind sign-in; org chainpatrol/docs pushed 2026-09-03 (org repo). Stellar appears only as an SDF testimonial plus SCF #40.",
	},
	mercuryo: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl:
			"https://api.mercuryo.io/v1.6/public/convert?from=USD&to=XLM&type=buy&amount=100&network=STELLAR",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (medium) \u2014 Mercuryo's own quote API prices XLM on network STELLAR (535.93 XLM per $100); iOS build 2026-05-07 and own repo outside 90 d",
	},
	palremit: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-04",
		sourceUrl: "https://itunes.apple.com/lookup?id=6502370740&country=ng",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (high) \u2014 iOS v20 released 2026-09-04; Play com.fintech.palremit updated Sep 4, 2026 (NG storefront)",
	},
	payrit: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-07-19",
		sourceUrl: "https://itunes.apple.com/lookup?id=6463464675&country=ng",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (high) \u2014 iOS v3.0.136 released 2026-07-19; Play com.payrit.app updated Jul 12, 2026; rendered page names Stellar among 7 networks",
	},
	pretium: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-25",
		sourceUrl:
			"https://play.google.com/store/apps/details?id=app.pretium.finance",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (high) \u2014 Play updated Aug 25, 2026 (10K+); own repo derrickbundi/pretium-mcp pushed 2026-08-13 lists Stellar",
	},
	quarkslab: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-01",
		sourceUrl: "https://blog.quarkslab.com/",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (medium) \u2014 firm operating: blog post 2026-09-01, org repos pushed 2026-09-03; Stellar-specific artefact is a 2024-08-27 audit post",
	},
	rahat: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://github.com/rahataid/rahat-project-aa",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (high) \u2014 own Stellar Soroban repo pushed 2026-09-05; docs.rahat.io AA module documents Stellar as primary chain",
	},
	rosen: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://itunes.apple.com/lookup?id=6444627514&country=ng",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (medium) \u2014 iOS ROSEN v2.4.7 released 2026-09-06 (NG storefront); rosen-stellar repo 2026-03-17 outside 90 d",
	},
	rubic: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://api-v2.rubic.exchange/api/info/chains",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (high) \u2014 aggregator's own chain list serves STELLAR; Cryptorubic/rubic-app pushed 2026-09-04",
	},
	"soroban-governor": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-01",
		sourceUrl:
			"https://mainnet.governance.script3.io/CANSYFVMIP7JVYEZQ463Y2I2VLEVNLDJJ4QNZTDBGLOOGKURPTW4A6FQ/proposals/",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (medium) \u2014 mainnet YieldBlox DAO proposal executed with 157.35k votes, ended ~2026-09-01; UI/backend repos 2026-05-17 outside 90 d",
	},
	"stellar-defi-dune-dashboards": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-21",
		sourceUrl: "https://dune.com/paltalabs",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (medium) \u2014 15 dashboards / 287 queries; DeFindex dashboard and Soroswap queries updated ~2026-08-21; 'Soroban AMMs on Stellar' dashboard 2 years stale",
	},
	swiftex: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-24",
		sourceUrl: "https://itunes.apple.com/lookup?id=6759080930&country=us",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: verification packet 2026-09-06 (high) \u2014 iOS v1.0.8 released 2026-08-24; Play updated Aug 17, 2026; SwiftExWallet/SwiftEx pushed 2026-08-31 (Stellar DEX)",
	},
	codelnpay: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-24",
		sourceUrl:
			"https://play.google.com/store/apps/details?id=com.codeln.codelnpay",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: Play Store CodeLnPay 'Updated on Aug 24, 2026', 1K+ downloads; own repo CodelnGhana/codelnpay-project pushed 2026-08-10; pay.codeln.com renders a payroll marketing page in a browser (raw fetch is a shell); no iOS app (high).",
	},
	coindisco: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://itunes.apple.com/lookup?id=6445888906&country=us",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: App Store Coindisco v0.3.98 currentVersionReleaseDate 2026-09-05; Play updated 2026-09-04 (5K+); coindisco.com lists Stellar among DEX-purchase networks; linked repo coindisco/galaxy-ramp is 404 and the org has no public repos (high).",
	},
	coinspect: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-05",
		sourceUrl: "https://www.coinspect.com/blog",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: own blog post 'Ill Bloom' dated 2026-08-05; own repo coinspect/wallet-security-ranking pushed 2026-09-04. No Stellar surface on the site, blog or repos \u2014 relevance, not liveness, is the open question (medium).",
	},
	comunitaria: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl:
			"https://api.stellar.expert/explorer/public/asset/ILLA-GCHNDY2LTV5VZYE3FRTRFN2GMENYBUNNP3IUY6TQKOIJSO2YLKCH5END/stats-history",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: ILLA social currency (issuer GCHNDY2L\u2026H5END, created 2025-11-12, 116 trustlines) shows payments on 2026-09-05, 09-01, 08-12, 08-07\u2026; own repos comunitaria-stellar-wallet / -dashboard pushed 2026-06-24; site blog post 2026-08-28 (high).",
	},
	crossmint: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://docs.crossmint.com/introduction/supported-chains",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: docs Supported Chains lists Stellar (stellar / stellar-testnet) with wallets + checkout ticks, observed 2026-09-06; own repo Crossmint/crossmint-stellar-wallets-demo pushed 2026-08-31 (reference Stellar wallet app on staging) (high).",
	},
	extractor: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://docs.extractor.live/supported-networks",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: Extractor docs Supported Networks lists Stellar under Non-EVM (observed 2026-09-06); own docs repo haas-labs/ext-mintlify pushed 2026-08-25; extractor.live names Stellar among monitored chains; product is login-gated. Linked repo haas-labs/extractor idle since 2024-05 (high).",
	},
	goldsky: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://docs.goldsky.com/chains/supported-networks",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: docs state 'Stellar datasets are no longer available through Mirror. Use Turbo pipelines for Stellar data' and list Stellar under Turbo's non-EVM sources (observed 2026-09-06); own docs repo goldsky-io/mintlify-docs pushed 2026-09-04; org pushes daily. Linked repo indexed-xyz/docs is the older property (2025-04) (high).",
	},
	irl: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://www.irl.energy/api/locations",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: the app's own API returns live locations with points values (observed 2026-09-06); own repo hurley87/refraction pushed 2026-09-03 (README: Stellar/Soroban contracts, mainnet in production, addresses via env); www.irl.energy renders the city-guide app. Stellar usage not externally visible (high).",
	},
	jetpad: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-27",
		sourceUrl: "https://itunes.apple.com/lookup?id=6748644408&country=ng",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: App Store 'JetPad: Buy & Sell Crypto' v1.0.6 currentVersionReleaseDate 2026-08-27; Play com.jetpadwallet.app updated 2026-09-03, listing names Stellar 10\u00d7; linked repo jetpad-digital-limited/jetpad-wallet is 404 (high).",
	},
	komunitin: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://komunitin.org/groups",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet next100-b 2026-09-06: the app lists 15+ live exchange communities (El Poblet, Ecoxarxa del Bages, Greencoin, TimeInWest \u2026) in a browser (observed 2026-09-06; raw fetch is a shell); docs carry a 'Stellar model' accounting page; own repo community-exchange-network/komunitin pushed 2026-09-03 (high).",
	},
	// ── Deep verification 2026-09-06 downgrades, owner-approved.
	// mystic: moved Live to Development on 2026-09-06 citing
	// mystic-finance/Stellar-RFQ, whose README is "Octarine Settlement" and
	// whose milestone form is Octarine's SCF #44 Build tranche: the evidence
	// was Octarine's, a separate product with its own row (octarine.finance,
	// "powered by Mystic"). Mystic's own SCF #29 product is an RWA lending
	// market. Identity lane 2026-11-12: the status stays, the borrowed basis
	// and source go (STATUS_SOURCE_RETRACT), and the note that read
	// Octarine's tranche as Mystic's is replaced.
	mystic: {
		from: "Development",
		to: "Development",
		basis: "unverified",
		asOf: "2026-11-12",
		withdraw: true,
		replaceNote: true,
		note: "Basis withdrawn 2026-11-12: this status rested on the milestone form in mystic-finance/Stellar-RFQ, which is Octarine's repository (its README is Octarine Settlement, and the form is Octarine's SCF #44 Build tranche). Octarine is a separate product of the same company with its own row. Mystic's own SCF #29 product is an RWA lending market; the status stands until evidence about it arrives, and this is no finding that it stopped.",
	},
	// ── Deep verification 2026-09-06: rows the packet tiers could not decide, re-verified
	// by two agents under the product-state rule and hand-checked by the coordinator.
	getblock: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://docs.getblock.io/api-reference/stellar-xlm",
		note: "Deep verification 2026-09-06 (product-state rule, two agents + coordinator hand-check): Deep verify 2026-09-06: GetBlock's own Stellar (XLM) API reference (getHealth/getLatestLedger/getEvents\u2026 with endpoint template) and nodes catalog (Stellar Mainnet, shared+dedicated) observed today; SDF RPC providers page lists GetBlock; status page company-wide with no Stellar component. Medium: no keyed call made.",
	},
	// ── Owner verdicts 2026-09-06 ("tellus is live, litemint is live"): the two medium-tier
	// Live rows held back on 09-05 (a 111-day-old store build; a blog as the product). The
	// owner knows both products; the packet evidence is kept in the note for the record.
	litemint: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl:
			"https://play.google.com/store/apps/details?id=com.litemint.cyberbrawl",
		note: "Owner verdict 2026-09-06: live. Packet evidence: Re-graded 2026-09-05 under the product-state rule: Google Play lists Cyber Brawl 'Updated on May 17, 2026' (111 days \u2014 outside the 90-day window; weakest Live in the tier); own repo litemint/litemint pushed 2026-01-25; s",
	},
	"tellus-cooperative": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl:
			"https://blog.telluscoop.com/p/hackers-usan-ia-para-explotar-defi",
		note: "Owner verdict 2026-09-06: live. Packet evidence: Re-graded 2026-09-05 under the product-state rule: the blog is the product; latest post datePublished 2026-07-21, front page 9,160 chars with newsletter and course banner. No row repo.",
	},
	// ── Owner approval 2026-09-06 ("apply the medium development ones too"), with one
	// override: the owner says Stellar Passport is live, so the packet's Development
	// re-grade for it is NOT applied — it is stamped Live on the owner's verdict instead.
	neovestor: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://neovestor.com/",
		note: "Re-graded 2026-09-05 under the product-state rule: page says 'Join waitlist \u00b7 2026 Early access' with 'Yield 0.0 % est.'; app.neovestor.com is a Privy sign-in shell. Waitlist product, nothing live. Receipt improvements/receipts/neovestor-2026-09-06.json (markers: waitlist, Early access, 0.0).",
	},
	"stellar-passport": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://stellarpassport.xyz/",
		note: "Owner verdict 2026-09-06: Stellar Passport is live. The 2026-09-05 medium-tier re-grade read the demo app's 'Beta · Testnet' label as a product state and proposed Development; the owner overrode it. SCF R40; events with live countdowns and passkey sign-in on the app.",
	},
	// ── Owner approval 2026-09-05 ("apply the medium inactive ones too"): the medium tier's
	// five Inactive re-grades under the product-state rule (#1361), each a parked / for-sale
	// / disabled-deployment page or a removed sole repository, each receipted in
	// improvements/receipts/<slug>-2026-09-06.json (captured after the UTC rollover)
	// and hand-checked before this write.
	// 2026-11-12, owner call (wasLive left as stored): Jet Protocol's lending
	// app ran on Solana (jetprotocol.io, 'LAUNCH APP', Wayback 2021-04-26 to
	// 2022-12-06), but nothing names a Stellar deployment and jet-lab/polaris
	// is gone. A product launched, but not the Stellar one.
	"polaris-lend": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://jetprotocol.io/lander",
		note: "Re-graded 2026-09-05 under the product-state rule: jetprotocol.io redirects to a GoDaddy parking lander rendering 'jetprotocol.io is parked free, courtesy of GoDaddy.com'; own repo jet-lab/polaris 404. Parked page marker is client-rendered \u2014 see receipt caveat. Rendered 2026-09-05 in a browser: 'jetprotocol.io is parked free, courtesy of GoDaddy.com' \u2014 the raw HTML is GoDaddy's parking-lander shell with no text nodes, so the receipt (improvements/receipts/polaris-lend-2026-09-06.json) cites the markup markers ap:\"parking\" and /parking-lander/ — where: markup.",
	},
	// 2026-11-12, owner call (wasLive left as stored): every.finance served an
	// early-access deposit app ('Every Beta launch campaign is NOW LIVE',
	// Wayback 2024-04-13 to 2025-04-24) before its Stellar repos existed, and
	// those publish testnet contracts only. A product launched, but not the
	// Stellar one.
	"every-finance": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://every.finance/lander",
		note: "Re-graded 2026-09-05 under the product-state rule: every.finance redirects to forsale.godaddy.com ('The domain name every.finance is for sale!'); own repo Frihat-dev/every_finance idle since 2024-08-29. Org repos EveryFinance/smart-contracts-Stellar (2026-07-13) and onchain-manager-dapp (2026-05-15) are not row repos \u2014 owner may prefer Development plus a repo fix.",
	},
	// 2026-11-12, launch on record (wasLive kept): its SCF #35 submission says
	// the MUWP DApp runs on Stellar mainnet (37 swaps in a month), and
	// muwpay.com linked 'Launch Dapp' (Wayback 2024-03-03 to 2025-06-19).
	// Self-reported.
	muwp: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://muwpay.com/",
		note: "Re-graded 2026-09-05 under the product-state rule: muwpay.com answers 451 DEPLOYMENT_DISABLED ('This deployment is unavailable') and muwp.xyz 402 'Deployment Paused'; own repo muwpay-uniswapper/muwp-stellar 404. Org repo Muwpay-uniswapper/MUWP pushed 2026-08-18 is not a row repo \u2014 owner may prefer Development.",
	},
	// 2026-11-12, could not check (wasLive left as stored):
	// Mavennet/did-stellar-resolver tagged releases 0.1 to 0.3 in 2023; whether
	// a public resolver ran could not be read.
	didstellar: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://api.github.com/repos/mavennet/stellar-did",
		note: "Re-graded 2026-09-05 under the product-state rule: the product's only page, repo mavennet/stellar-did, is removed (GitHub 'Not Found'); the row website mavennet.com is the vendor's corporate site with no DID:STELLAR mention.",
	},
	transfermole: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://api.github.com/repos/ivandzen/transfermole",
		note: "Re-graded 2026-09-05 under the product-state rule: no website in row; the only artefact, repo ivandzen/transfermole, is removed (GitHub 'Not Found'); the user's live repos are unrelated.",
	},
	// ── Owner approval 2026-09-05 ("apply the low tier that are live") of the low tier
	// re-graded under the product-state rule (#1369): 12 Live rows, each re-probed the same
	// evening with its own instrument (getHealth at the live ledger for the RPCs, the three
	// Public Node archives within a minute of the network ledger, iTunes lookups for the five
	// store apps, rendered pages for WalletConnect / RedSwan / QuickNode status). Held for
	// the owner: getblock, kotani-pay, plutope (the tier's flagged weakest) and mystic (live
	// on Flare; its Stellar side is a four-day-old repo). from-guarded; status unchanged.
	"lightsail-network-quasar": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://rpc.lightsail.network/",
		note: "Re-graded 2026-09-05 under the product-state rule: rpc.lightsail.network getHealth answers status healthy, latestLedger 64291981 (closed 2026-09-05); quasar.lightsail.network 1,052 chars listing the endpoints. No row repo.",
	},
	ankr: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://rpc.ankr.com/stellar_soroban",
		note: "Re-graded 2026-09-05 under the product-state rule: rpc.ankr.com/stellar_soroban getHealth answers status healthy, latestLedger 64291981 without a key; /stellar_horizon said 'No nodes available' at fetch time. Chainlist page is JS (168 chars in curl). No row repo.",
	},
	alchemy: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://stellar-mainnet.g.alchemy.com/v2/docs-demo",
		note: "Re-graded 2026-09-05 under the product-state rule: stellar-mainnet.g.alchemy.com/v2/docs-demo getHealth (with Origin https://www.alchemy.com) answers healthy, latestLedger 64292013; status.alchemy.com lists Stellar Operational; changelog 2026-08-06 'Stellar Mainnet: stellar-rpc 27.1.1-198'. No row repo.",
	},
	quicknode: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://status.quicknode.com/",
		note: "Re-graded 2026-09-05 under the product-state rule: status.quicknode.com lists 'Stellar \u2014 Operational' for Mainnet REST API and Mainnet JSON-RPC API with a resolved Aug 21 Stellar Mainnet JSON-RPC incident; docs page 3,853 chars. No public endpoint (keyed). No row repo.",
	},
	walletconnect: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://walletconnect.network/",
		note: "Re-graded 2026-09-05 under the product-state rule: the page renders 'Daily Network Volume $1,184,573,698' in a dynamic ticker (same daily figure on two fetches 40 min apart); 2,126 chars. Stellar not named on the page. No row repo.",
	},
	"public-node": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl:
			"https://bootes-history.publicnode.org/.well-known/stellar-history.json",
		note: "Re-graded 2026-09-05 under the product-state rule: the three validators in publicnode.org's stellar.toml (Bo\u00f6tes, Hercules, Lyra) publish history archives at currentLedger 64292031, the live ledger at fetch; the website's newest content is 2024-10-01. Org publicnode has 0 public repos.",
	},
	afriex: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl:
			"https://apps.apple.com/us/app/afriex-money-transfer/id1492022568",
		note: "Re-graded 2026-09-05 under the product-state rule: App Store lists Afriex - Money transfer v11.111.54 released 2026-09-02 (iTunes lookup); site 9,171 chars. No row repo; Stellar not visible on the page.",
	},
	wave: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://apps.apple.com/us/app/wave-mobile-money/id1523884528",
		note: "Re-graded 2026-09-05 under the product-state rule: App Store lists Wave - Mobile Money v26.8.26 released 2026-08-26 \u2014 the app id wave.com links; site 808 chars. No row repo.",
	},
	"wirex-pay": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://apps.apple.com/us/app/wirex-one/id6762381032",
		note: "Re-graded 2026-09-05 under the product-state rule: App Store lists Wirex One v8.0 released 2026-08-10 (Wirex: All-In-One Trading App v4.11.75 2026-01-23); site 5,592 chars. Wirex Pay (the SCF R35 chain) not visible on the page. No row repo.",
	},
	"felix-pago": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl:
			"https://apps.apple.com/us/app/f%C3%A9lix-pago-env%C3%ADos-de-dinero/id6756128226",
		note: "Re-graded 2026-09-05 under the product-state rule: App Store lists F\u00e9lix Pago - Env\u00edos de dinero v1.1 released 2026-08-24 (Felix Technologies Inc.); site 20,593 chars with the send-money calculator. No row repo.",
	},
	lemon: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl:
			"https://apps.apple.com/ar/app/lemon-billetera-virtual/id1499421511",
		note: "Re-graded 2026-09-05 under the product-state rule: Argentina App Store lists Lemon - Billetera virtual v3.0.15 released 2026-09-01 (Lemon Cash Inc); site 7,714 chars, its '+4M usuarios' claims ignored as chrome. No row repo.",
	},
	redswan: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://app.redswan.io/",
		note: "Re-graded 2026-09-05 under the product-state rule: app.redswan.io renders the Properties marketplace with 8+ offerings carrying target IRR / cash yield / minimum invest (LDV at Maidstone 8.0% / 5.7% / $25,000 \u2026); redswan.io itself answers HTTP 500 with a full 7,305-char body \u2014 consider pointing the row at the app. No row repo.",
	},
	// ── Owner approval 2026-09-05 ("apply the medium packets that are live") of the
	// medium tier re-graded under the product-state rule (#1361): the 8 Live rows whose
	// deciding URL was independently re-probed the same evening (App Store lookup for
	// Chipper, rendered pages for alterscope / one-click / Fonbnk, page metrics for the
	// rest). litemint (111-day-old store build) and tellus-cooperative (a blog as the
	// product) were held back for the owner. from-guarded; status unchanged on all 8.
	kale: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl:
			"https://api.stellar.expert/explorer/public/asset/KALE-GBDVX4VELCDSQ54KQJYTNHXAHFLBCA77ZY2USQBM4CSHTTV7DME7KALE/stats-history",
		note: "Re-graded 2026-09-05 under the product-state rule: KALE asset shows 532,475 payments on 2026-09-05 (stellar.expert stats-history), kalefarm.xyz renders the farm app, own repo kalepail/KALE-sc pushed 2026-03-06.",
	},
	// Rewritten in place 2026-11-07 (sls-113, #1905): the 2026-09-05 Live
	// re-grade read ICHI's EVM vaults and already found no Stellar surface.
	ichi: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://docs.ichi.org/home/contract-addresses",
		// 2026-11-12: the Live label this entry retired was read off ICHI's
		// EVM vaults; the Stellar port never shipped, so it never launched here.
		wasLive: false,
		note: "ICHI's site and docs are EVM only: its contract addresses page lists Ethereum, Polygon, Arbitrum, Base and other EVM deployments and nothing on Stellar (read 2026-11-07). The Stellar port its SCF #26 award funded never shipped; ichi.org's TVL is its EVM vaults.",
	},
	alterscope: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://app.alterscope.org/",
		note: "Re-graded 2026-09-05 under the product-state rule: app.alterscope.org serves a live market-signals feed timestamped '2m ago' (overview tiles are sign-in gated dashes, not counted); landing 6,808 chars. No row repo.",
	},
	chipper: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://apps.apple.com/us/app/chipper-cash/id1353631552",
		note: "Re-graded 2026-09-05 under the product-state rule: App Store lists Chipper Cash v1.158.0 released 2026-08-28 (iTunes lookup); site 6,443 chars. No row repo; Stellar usage not visible on the page.",
	},
	fonbnk: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://pay.fonbnk.com/",
		note: "Re-graded 2026-09-05 under the product-state rule: pay.fonbnk.com renders the working Buy/Sell USDT widget (NGN bank transfer, fee, next step) before any login; dashboard.fonbnk.com is the merchant login; site 4,022 chars. No row repo.",
	},
	// ── Owner approval 2026-09-05 ("apply the high confidence packets") of the
	// high-confidence tier (38 rows) of improvements/drafts/2026-09-05-verification-
	// packets-top100.md: two independent live signals inside 90 days, or a parked /
	// retired / removed-site page. 34 rows keep their status and gain evidence
	// (basis human-verified, dated, sourced); 4 Live rows retire on a receipted
	// dead page (improvements/receipts/<slug>-2026-09-05.json); orbitcdp returns to
	// Live (site "Live on Stellar", org pushed 2026-08-27). from-guarded.
	allbridge: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://allbridge.io/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Cross Chain Bridge Crypto - Transfer Coins Between"; repo allbridge-io/allbridge-core-js-sdk pushed 2026-09-04 (high confidence).',
	},
	// Owner call 2026-12-07: the 2026-09-05 packet read DIA's site and a
	// feeder repo, not a Stellar deployment. DIA's Stellar guide lists one
	// oracle contract, on Testnet, and its docs index names no other Stellar
	// page: never deployed on mainnet, so Development (no launch recorded).
	dia: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-07",
		withdraw: true,
		sourceUrl:
			"https://www.diadata.org/docs/guides/chain-specific-guide/stellar",
		note: "DIA's Stellar guide lists one oracle contract, on Testnet (CAEDPEZDRCEJCF73ASC5JGNKCIJDV2QJQSW6DJ6B74MYALBNKCJ5IFP4), and no mainnet deployment. Read 2026-12-07.",
	},
	spacewalk: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://www.pendulumchain.org/spacewalk",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Spacewalk"; repo pendulum-chain/vortex pushed 2026-09-02 (high confidence).',
	},
	// 2026-11-12, launch on record (wasLive kept): orbitcdp.finance (Wayback
	// 2026-05-08, 2026-06-14) linked its Blend pool CAE7QVOM... on mainnet,
	// which exists (Soroban RPC, 2026-11-12).
	orbitcdp: {
		// Owner verdict 2026-09-05: dead. The packet took the page's marketing
		// banner "Live on Stellar" as evidence while the protocol stats on the
		// same page are empty dashes (oUSD Minted —, Collateral Locked —,
		// Borrow APY —); receipt improvements/receipts/orbitcdp-2026-09-05.json.
		// A banner is not a product state. Reverts the packet write of #1345.
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://orbitcdp.finance/",
		note: "Owner verdict 2026-09-05: dead — the page's protocol stats are empty (oUSD Minted —, Collateral Locked —, Borrow APY —); the 'Live on Stellar' banner is marketing copy, not a product state. Corrects the 2026-09-05 packet.",
	},
	"hot-wallet": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-07-09",
		sourceUrl:
			"https://chromewebstore.google.com/detail/hot-wallet/mpeengabcnhhjjgleiodimegnkpcenbk",
		note: "Deep verification 2026-09-06 (product-state rule, two agents + coordinator hand-check): Deep verify 2026-09-06: Chrome Web Store HOT Wallet v1.0.142 updated 2026-07-09, listing names Stellar transfers/swaps/gas-free txs; iOS v1.0.3 2026-01-15 (Soroswap notes); Play updated 2025-06-15; hot-dao/omni-sdk (Stellar) pushed 2026-04-30. Medium: one in-window release.",
	},
	flutterwave: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://flutterwave.com/us/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Endless possibilities for every business - Flutterwave"; repo Flutterwave/Woocommerce-v2 pushed 2026-09-03 (high confidence).',
	},
	onekey: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://onekey.so/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "OneKey: Hardware Wallet & Crypto DeFi Wallet |"; repo OneKeyHQ/hardware-js-sdk pushed 2026-09-05 (high confidence).',
	},
	zebec: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl:
			"https://horizon.stellar.org/transactions/5797fe8a7bd572efbcf19ca80f1ff402aa59c5426adbe2acdd3757a5806cbcaf",
		note: "Deep verification 2026-09-06 (product-state rule, two agents + coordinator hand-check): Deep verify 2026-09-06: Stellar mainnet payroll contract CBGU4YF7RZR2JRYQ6YXYJCROX47FJ3GFRWQSJJEEF5NAWU2OO3NUSZIW (the `mainnet` address in @zebec-network/stellar-payroll-sdk 3.2.4, published 2026-08-17) invoked 2026-09-05 08:53 UTC, 1,725 events since 2026-06-25; docs list Stellar mainnet; SuperApp iOS v0.08.26 released 2026-08-28, Play updated 2026-08-27 (high).",
	},
	ripio: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://www.ripio.com/es",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Liderando cripto en LATAM desde 2013 | Crypto"; repo ripio/agents-toolkit pushed 2026-08-24 (high confidence).',
	},
	tala: {
		// Stamp WITHDRAWN 2026-09-05 evening (cross-vendor audit + the packet's own text): the second signal is inventure/docker-play-seeder, not this product.
		// human-verified needs the product's own state; status stays Live on the
		// page that answered. No sourceUrl here on purpose: the row keeps the
		// packet's page URL and the pre-launch scan does not re-run.
		from: "Live",
		to: "Live",
		basis: "site-liveness",
		asOf: "2026-09-05",
		note: "Verification packet 2026-09-05: human-verified stamp withdrawn the same evening — the second signal is inventure/docker-play-seeder, not this product. Status unchanged; owner verdict pending.",
	},
	rozo: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://rozo.ai/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "ROZO - Visa Layer for Stablecoins. Spend crypto,"; repo RozoAI/intent-pay pushed 2026-09-05 (high confidence).',
	},
	normal: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-02",
		sourceUrl:
			"https://horizon.stellar.org/transactions/46e4f3075bea41c472302556831e6317dec8661fa69109ff96035a9b0fe809e3",
		note: "Deep verification 2026-09-06 (product-state rule, two agents + coordinator hand-check): Deep verify 2026-09-06: Normal's own USDC savings vault nUSDC (DeFindex-Vault-NormalUSDC) CAWM7NKSYG2ITJW2MYYJWJ5ULGCJLDB6MXZIWPL3VPRG5TDVLJ66IMWR invoked by users \u2014 withdraw 2026-09-02 11:39 UTC, 10,050 USDC withdraw 2026-09-01, 130,345 USDC deposit 2026-08-26 (stellar.expert contract activity); interface repo normalfinance/normal-v1-interface pushed 2026-09-02. Site savings page is a wallet sign-in gate; $24M TVL claim unverified (high).",
	},
	abroad: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://abroad.finance/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Abroad | Real time payments infrastructure for Wallets"; repo abroad-finance/abroad pushed 2026-08-13 (high confidence).',
	},
	basement: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://basement.dev/",
		note: 'Verification packet 2026-09-05, owner-approved: Framer "Site Not Found" \u2014 no site configured (high confidence).',
	},
	blindpay: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://blindpay.com/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "BlindPay | Stablecoin API for global payments"; repo blindpaylabs/skills pushed 2026-09-04 (high confidence).',
	},
	// 2026-11-12, owner call (wasLive left as stored): chainsatlas.com (Wayback
	// 2022-08-08 to 2026-04-15) offers a multi-chain SDK with sign-up at
	// app.chainsatlas.com, but nothing shows the Soroban virtualization unit
	// SCF #20 funded deployed on any network. A product launched, but not the
	// Stellar one.
	chainsatlas: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://chainsatlas.com/",
		note: 'Verification packet 2026-09-05, owner-approved: Wix "ConnectYourDomain Error" \u2014 site removed (high confidence).',
	},
	// 2026-11-12, launch on record (wasLive kept): it ran Soroban audit
	// contests: code-423n4/2025-02-blend and 2025-10-reflector are linked on
	// the row.
	code4rena: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://code4rena.com/",
		note: "Verification packet 2026-09-05, owner-approved: Audit contest platform, page announces closing (high confidence).",
	},
	fairblock: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl:
			"https://communityfund.stellar.org/project/confidential-transfers-and-balances-hdt",
		note: "Owner-approved 2026-09-06 (\"apply the downgrades\") from the deep verification (#1384/#1385): Deep verify 2026-09-06: SCF #40 Build $150K 'Private & Compliant Payments On Stellar' (own submission: confidential stablecoins, primary focus on Stellar) observed today; only shipped artifact Fairblock/stabletrust-sdk (pushed 2026-09-03) is an ethers.js SDK with EVM testnet addresses; docs and org have no Stellar/Soroban code; landing page renders marketing only, no app or metrics.",
	},
	giveth: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://giveth.io/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Giveth: Future of Giving with Zero-Fee Crypto Donation"; repo Giveth/impact-graph pushed 2026-09-04 (high confidence).',
	},
	inference: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-07-27",
		sourceUrl: "https://github.com/Inferara/inference/releases/tag/v0.0.5",
		note: "Deep verification 2026-09-06 (product-state rule, two agents + coordinator hand-check): Deep verify 2026-09-06: compiler release v0.0.5 with binaries 2026-07-27, VS Code extension 0.0.5 same day, inference-lang.org renders 'v0.0.5 is available' + install.sh; own repo Inferara/inference pushed 2026-09-05. 'Coming soon / waitlist' is Inference Studio, a separate product. Book calls the language pre-stable \u2014 Development if the owner holds a pre-1.0 line (medium).",
	},
	keystone: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://keyst.one/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Keystone Wallet | Secure Open Source Crypto Solution"; repo KeystoneHQ/k-cms pushed 2026-08-28 (high confidence).',
	},
	ottersec: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://osec.io/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "OtterSec"; repo otter-sec/anchor pushed 2026-09-05 (high confidence).',
	},
	rango: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://rango.exchange/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Rango Exchange | Swap Anything Anywhere"; repo rango-exchange/rango-client pushed 2026-09-05 (high confidence).',
	},
	rarible: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://rarible.com/all",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Rarible \u2013 fastest multichain NFT Marketplace with Rewards"; repo rarible/protocol-contracts pushed 2026-08-27 (high confidence).',
	},
	"runtime-verification": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://runtimeverification.com/",
		note: 'Verification packet 2026-09-05, owner-approved: site 200 "Runtime Verification - Software Assurance for the AI"; repo runtimeverification/stellar-debugger pushed 2026-09-04 (high confidence).',
	},
	// 2026-11-12, launch on record (wasLive kept): its HITZ contract
	// CBAPZAZN... exists on mainnet (Soroban RPC, 2026-11-12), and skyhitz.io
	// served the 'Gravity HITZ Mainnet' app (Wayback 2026-04-29) and a music
	// app from 2018.
	skyhitz: {
		// Owner verdict 2026-09-05: dead. The packet read the page title
		// "Skyhitz - Gravity. Mainnet" and a same-day repo push as a live
		// product; the page's own stats are zero (Total Mass 0.00 HITZ,
		// Event Horizon 0.0000, Balance —); receipt
		// improvements/receipts/skyhitz-2026-09-05.json. Corrects #1345.
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://skyhitz.io/",
		note: "Owner verdict 2026-09-05: dead — the page's protocol stats are zero (Total Mass 0.00 HITZ, Event Horizon 0.0000, Balance —); a title and a repo push are not a product state. Corrects the 2026-09-05 packet.",
	},
	// 2026-11-12, owner call (wasLive left as stored): a standalone verifier is
	// on mainnet (CA5RY3BU..., in live state on 2026-11-12;
	// SoundnessLabs/stellar-pq lists it as 'Deployed (mainnet)'), but the
	// README advises against production reliance and smart-account mainnet use,
	// and the wallet flow ran on testnet only. Whether a deployed component
	// counts as a launch is the owner's call, as for lobster.
	soundness: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://soundness.xyz/",
		note: "Verification packet 2026-09-05, owner-approved: Post-quantum project notice: winding down, services offline (high confidence).",
	},
	splito: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://app.splito.io/",
		note: "Deep verification 2026-09-06 (product-state rule, two agents + coordinator hand-check): Deep verify 2026-09-06: app renders a no-account request builder settling in USDC/XLM on Stellar ('No account needed \u2014 fill this in and you get a link to send'); backend server.splito.io/api answers 401 Missing session (deployed, session-enforced); repo Splitoio/web-app pushed 2026-08-28. Form not submitted, so no request link minted (medium).",
	},
	"the-give-hub": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://app.thegivehub.com/api.php/campaigns",
		note: "Owner-approved 2026-09-06 (\"apply the downgrades\") from the deep verification (#1384/#1385): Deep verify 2026-09-06: the app's own API returns [] for campaigns, active campaigns, the featured campaign id and donations; app shell 'Unable to Load Content'; documented api.thegivehub.com has no DNS; app repo thegivehub/app pushed 2026-06-03 (the packet's www repo is the marketing site). Empty metrics veto Live; no parked/retired page (high). Receipt improvements/receipts/the-give-hub-2026-09-06.json.",
	},
	untangled: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://stellar.untangled.finance/",
		note: "Deep verification 2026-09-06 (product-state rule, two agents + coordinator hand-check): Deep verify 2026-09-06: Stellar app renders 4 vaults with TVL (USDyc II $151.5K at 10.76%, AGUSD, DENT1, AGXLM); USDyc II vault CDDDLSQAR6EVIBFU6KMHA6WLIZJ5PDPXKJCEADD6YJ3HJ3S775XHVEE4 (mainnet, created 2026-01-09) instance last modified 2026-08-18; own Soroban repos pushed 2026-09-01. Row contract CBLC4N\u2026 is the older USDyc I (0 events in 7 days) \u2014 attach USDyc II.",
	},
	"vanna-finance": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://docs.vanna.finance/developers/deployed-contracts.md",
		note: "Owner-approved 2026-09-06 (\"apply the downgrades\") from the deep verification (#1384/#1385): Deep verify 2026-09-06: docs state 'All contracts are deployed on Stellar Testnet. Mainnet addresses will be published at launch.'; Launch App \u2192 test.stellar.vanna.finance (testnet AMM API); app.vanna.finance has no DNS; linked repo protocol_v1_soroban 404; org backend Vercel 402 disabled (high). Receipt improvements/receipts/vanna-finance-2026-09-06.json.",
	},
	// 2026-11-12, owner call (wasLive left as stored): the App Store listed
	// WageLink at 4.8 stars from 54 ratings (Wayback 2025-07-15). It launched;
	// no Stellar tie was found for its wage payouts.
	wagelink: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-06",
		sourceUrl: "https://itunes.apple.com/lookup?id=6461461372&country=us",
		note: "Owner-approved 2026-09-06 (\"apply the downgrades\") from the deep verification (#1384/#1385): Deep verify 2026-09-06: wagelink.io's own bundle links App Store id 6461461372 and the page's setup step 1 is 'Download the WageLink App from the Apple App Store'; that listing 404s and the iTunes lookup returns resultCount 0 in 10 storefronts; no Android app, no API host, no app subdomain, no WageLink repo; Zebec site/docs do not mention it. Receipt improvements/receipts/wagelink-2026-09-06.json. Medium: marketing page still 200. Receipt improvements/receipts/wagelink-2026-09-06.json.",
	},
	// ── Owner approval 2026-09-02 ("all 27") of verification packet
	// improvements/quality/verification-packets-2026-09-02.md: app-only weak
	// rows whose evidence bundle (site 200 naming the product + a commit,
	// release or dated corpus mention inside the window) the owner confirmed.
	// from === to: the status does not move; the EVIDENCE does — basis becomes
	// human-verified with the site as source and the packet reason as note.
	// Idempotent (from-guarded on Live; a later manual change is never
	// clobbered).
	moneygram: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'moneygram'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://moneygram.com/",
		basis: "human-verified",
	},
	hubble: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'hubble'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://developers.stellar.org/docs/data/analytics/hubble",
		basis: "human-verified",
	},
	idos: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'idos'; commit 44d ago, release 314d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://idos.network/",
		basis: "human-verified",
	},
	"python-stellar-sdk": {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'python'; commit 1d ago, release 6d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://github.com/stellarcn/py-stellar-base",
		basis: "human-verified",
	},
	bitso: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'bitso'; corpus mention 84d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://bitso.com/",
		basis: "human-verified",
	},
	"validation-cloud": {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'validation cloud'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://validationcloud.io/stellar",
		basis: "human-verified",
	},
	nodies: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'nodies'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://nodies.app/",
		basis: "human-verified",
	},
	albedo: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'albedo'; commit 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://albedo.link/",
		basis: "human-verified",
	},
	dfns: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'dfns'; commit 6d ago, release 19d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://dfns.co/",
		basis: "human-verified",
	},
	obsrvr: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'obsrvr'; commit 9d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://withobsrvr.com/",
		basis: "human-verified",
	},
	rabet: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'rabet'; release 253d ago, corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://rabet.io/",
		basis: "human-verified",
	},
	"stellar-quickstart": {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'quickstart'; commit 1d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://github.com/stellar/quickstart",
		basis: "human-verified",
	},
	nownodes: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'nownodes'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://nownodes.io/",
		basis: "human-verified",
	},
	"java-stellar-sdk": {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'java stellar sdk'; commit 1d ago, release 1d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://github.com/lightsail-network/java-stellar-sdk",
		basis: "human-verified",
	},
	gatewayfm: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'gateway.fm'; commit 1d ago, release 6d ago, corpus mention 81d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://gateway.fm/",
		basis: "human-verified",
	},
	stellarbroker: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'stellarbroker'; commit 38d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://stellar.broker/",
		basis: "human-verified",
	},
	"stellar-disbursement-platform-sdp": {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'disbursement'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://stellar.org/products-and-tools/disbursement-platform",
		basis: "human-verified",
	},
	streamingfast: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'streamingfast'; commit 5d ago, release 5d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://streamingfast.io/",
		basis: "human-verified",
	},
	beans: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'beans'; commit 1d ago, release 1d ago, corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://beansapp.com/",
		basis: "human-verified",
	},
	"typescript-wallet-sdk": {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'typescript wallet sdk'; commit 13d ago, release 13d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://github.com/stellar/typescript-wallet-sdk",
		basis: "human-verified",
	},
	ledger: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'ledger'; commit 2d ago, release 9d ago, corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://ledger.com/",
		basis: "human-verified",
	},
	onfinality: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'onfinality'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://onfinality.io/en/networks/stellar",
		basis: "human-verified",
	},
	trezor: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'trezor'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://trezor.io/",
		basis: "human-verified",
	},
	"bitget-wallet": {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'bitget wallet'; corpus mention 174d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://web3.bitget.com/",
		basis: "human-verified",
	},
	fordefi: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'fordefi'; corpus mention 92d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://fordefi.com/",
		basis: "human-verified",
	},
	klever: {
		from: "Live",
		to: "Live",
		note: "Verification packet 2026-09-02, owner-approved: site 200 names 'klever'; corpus mention 2d ago.",
		asOf: "2026-09-02",
		sourceUrl: "https://klever.io/",
		basis: "human-verified",
	},
	// ── Owner call 2026-09-02 ("fix those"): dead-domain and takeover rows.
	// Flipped only with TWO independent signals (a dead or taken-over domain
	// PLUS no linked code or code dead for 18+ months) and never for an
	// SCF-funded project (bebop, haciendo-stellar, onboarding-club and
	// trustedplastic are funded — their dead links are removed above, status
	// left for a human). Live rows with a dead domain but ACTIVE code
	// (clickpesa-debt-fund, freelii, keizai, stellar-ai-agent-kit, transfuse)
	// keep their status: the product may have moved. from-guarded, retires
	// once applied.
	// 2026-11-12, owner call (wasLive left as stored): somosaurapay.com
	// (Wayback 2023-09-29 to 2025-03-02) served a remittance service from Spain
	// to Latin America with client sign-in. It launched; no Stellar tie was
	// found.
	aurapay: {
		from: "Live",
		to: "Inactive",
		note: "somosaurapay.com is NXDOMAIN on two public resolvers and the row links no code at all (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	// 2026-11-12, launch on record (wasLive kept): lettucepay.io (Wayback
	// 2020-09-30) served its point of sale app, wired to api.lettucepay.io and
	// the AnchorUSD API, telling payers it accepts wallets integrated with
	// Stellar.
	lettuce: {
		from: "Live",
		to: "Inactive",
		note: "lettucepay.io is NXDOMAIN on two public resolvers and the row links no code at all (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	// 2026-11-12, launch on record (wasLive kept): nicetrade.co served its
	// Stellar DEX and web wallet (Wayback 2020-09-26 to 2022-01-19), a bundle
	// wired to horizon.stellar.org and the public network passphrase.
	nicetrade: {
		from: "Live",
		to: "Inactive",
		note: "nicetrade.co is NXDOMAIN on two public resolvers and the row links no code at all (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	prophe: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: prophe.xyz read 'Join our waitlist',
		// then 'Currently on beta testing' with 'Get early access' (Wayback
		// 2024-07-19 to 2024-11-12), and beta.prophe.xyz (2024-09-30) served an
		// unbranded app shell on a development sign-in instance.
		wasLive: false,
		note: "prophe.xyz is NXDOMAIN on two public resolvers and the row links no code at all (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	"sgf-solutions": {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: sgfsolutions.io read 'Coming soon'
		// for its USDC to ARS service (Wayback 2024-07-30 to 2024-10-05, no other
		// host), and no repository was found.
		wasLive: false,
		note: "sgfsolutions.io is NXDOMAIN on two public resolvers and the row links no code at all (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	// 2026-11-12, launch on record (wasLive kept): sorobix.xyz served the
	// Sorobix web IDE (Wayback 2023-07-22 to 2024-03-05); its README describes
	// deploying contracts to Futurenet from the browser.
	sorobix: {
		from: "Live",
		to: "Inactive",
		note: "sorobix.xyz is NXDOMAIN on two public resolvers and the last commit across its 5 repos is 2023-11-28 (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	techfiesta: {
		from: "Live",
		to: "Inactive",
		note: "techfiesta.dev is NXDOMAIN on two public resolvers and the last commit across its 5 repos is 2024-03-13 (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	// 2026-11-12, launch on record (wasLive kept): stellarbattle.com (Wayback
	// 2020-03-05 to 2021-05-18) ran community battles with rankings, winning
	// submissions and accounts.
	"stellar-battle": {
		from: "Live",
		to: "Inactive",
		note: "stellarbattle.com redirects to a HugeDomains sale page; no linked code (checked 2026-09-02).",
		asOf: "2026-09-02",
		sourceUrl:
			"https://www.hugedomains.com/domain_profile.cfm?d=stellarbattle.com",
		basis: "human-verified",
	},
	// 2026-11-12, owner call (wasLive left as stored): stockencapital.com
	// (Wayback 2023-05-07) served its share tokenization platform with account
	// access and pricing. It launched; no Stellar tie was found.
	"stocken-capital": {
		from: "Live",
		to: "Inactive",
		note: "stockencapital.com now serves gambling spam ('Login Bandar Togel'); the product is gone (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	// 2026-11-12, launch on record (wasLive kept): stellarauth.com (Wayback
	// 2020-08-07 to 2023-01-30) offered the SDK's docs, a demo and a download.
	stellarauth: {
		from: "Live",
		to: "Inactive",
		note: "stellarauth.com is a parked domain page; no linked code (checked 2026-09-02).",
		asOf: "2026-09-02",
		basis: "human-verified",
	},
	soracle: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: posted.app read 'Join Early Access'
		// in every capture (Wayback 2024-10-13 to 2026-05-15; icp.posted.app is an
		// Internet Computer page), and no Soracle repository was found.
		wasLive: false,
		note: "its recorded site posted.app is listed for sale at Porkbun; no linked code (checked 2026-09-02).",
		asOf: "2026-09-02",
		sourceUrl: "https://posted.app/",
		basis: "human-verified",
	},
	// 2026-11-12, launch on record (wasLive kept): tolgayayci/sora (homepage
	// thesora.app) published desktop releases v0.1.0 (2024-02-14) to v0.2.2
	// (2024-09-19) for macOS and Linux, downloaded hundreds of times. The row's
	// website and repo point elsewhere.
	// sls-116 decisions 2026-11-23: the 2026-09-02 evidence was Posted's
	// site, another project's; re-stamped on SORA's own repo (GITHUB_LINK_FIX).
	sora: {
		from: "Inactive",
		to: "Inactive",
		note: "SCF #21 and #25 as Soroban CLI Cross Platform GUI. Its repo, tolgayayci/sora, last released v0.2.2 on 2024-09-19 and was last pushed 2024-11-24 (read 2026-11-23). The earlier note read Posted's site, another project's.",
		replaceNote: true,
		asOf: "2026-11-23",
		sourceUrl: "https://github.com/tolgayayci/sora",
		basis: "human-verified",
	},
	// Owner call 2026-08-29 ("remove this? why is this even added?"): a
	// name-only husk from the March lumenloop bulk seed — NO links, empty
	// description, category/types incoherent, serving Live on an unverified
	// seed label. The only row of its shape among all 152 source-inherited
	// Live rows (probed in-session). Draft = out of the served population,
	// reversible, and sync no longer reverts curation (#730).
	// ── 2026-08-31 SCF absence review: two REAL projects sitting as hidden
	// Draft rows, blocking their own seeds ("exists, skip" while the public
	// API serves neither — the diagnostic added the same day proved the
	// status). Both were verified in the review; un-drafting is what the
	// approved "create" verdict means for a row that already exists.
	// Third instance of the hidden-Draft trap in one day: the communidao seed
	// skipped on an existing Draft row, exactly like fxdao and enerdao before
	// it. Un-draft to the seed's own verdict — Inactive with history.
	communidao: {
		from: "Draft",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-08-31",
		sourceUrl: "https://communityfund.stellar.org/project/communidao-9pm",
		note: "Wound down: site 502 everywhere, GitHub org has zero public repos, last award 2023. Served as an Inactive row so the funded history is answerable.",
	},
	// 2026-08-31 this entry un-hid the row (Draft → Live on site-liveness: the
	// review had called it "genuinely absent" when it was merely hidden).
	// 2026-09-05 owner verdict: FxDAO is a dead protocol — the contracts repo
	// (FxDAO/fxdao-sc) last pushed 2025-06-16 and fxdao.io answers 200 with a
	// generic page titled "connected world", not the protocol app. Inactive
	// drops it from the live lists and down-ranks it in search; the SCF award
	// stays on the row so the funded history is answerable.
	// 2026-11-12, launch on record (wasLive kept): DefiLlama lists FxDAO on
	// Stellar from 2024-10-07; its first Stellar TVL point (2024-10-17 00:00
	// UTC) is $1.36M, and its peak $29M.
	fxdao: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-09-05",
		sourceUrl: "https://github.com/FxDAO/fxdao-sc",
		note: "Owner verdict 2026-09-05: dead protocol — contracts repo last pushed 2025-06-16, site serves a generic page.",
	},
	enerdao: {
		from: "Draft",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-08-31",
		sourceUrl: "https://communityfund.stellar.org/project/enerdao-r84",
		note: "Tokenized renewable-energy debt on Soroban; site 200 but repo silent — the review's own verdict was shaky, so Development, not Live.",
	},
	"free-voting-platform": {
		from: "Live",
		to: "Draft",
		basis: "human-verified",
		asOf: "2026-08-29",
		note: "owner-directed removal: contentless seed husk, nothing to verify",
	},
	// Weakest-queue triage 2026-08-28: chainsatlas.com serves 404 (probed
	// in-session); the Inactive verdict was already right, it just had no
	// recorded evidence.
	chainatlas: {
		from: "Inactive",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-08-28",
		sourceUrl: "https://chainsatlas.com/",
		note: "site 404s on root; Inactive stands, provenance filled",
	},
	// ── Sourced-queue pass 2026-08-28: the prominent source-inherited Live
	// rows get real provenance (from==to entries move nothing; they fix the
	// evidence, the zenex precedent). Each probed in-session; flipside is the
	// one genuine status event found.
	benji: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-28",
		sourceUrl: "https://benjiinvestments.com/",
		note: "FT digital-assets platform live (BENJI); the page's 'coming soon' is a portfolio footer, not a product gate",
	},
	friendbot: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-28",
		sourceUrl: "https://friendbot.stellar.org/",
		note: "service operating: responds with structured 400 asking for ?addr= — an API answering correctly, not a dead page",
	},
	warmancer: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/towa-hi/warmancer-docs/blob/82a8fac0ec003c25e8a4e48e495bdcaa335c4eeb/devlog.md",
		wasLive: false,
		note: "Warmancer has shut down (owner, 2026-12-16). Its Stellar side was only ever shown on testnet; the web game played off-chain, so it never launched on Stellar (find-active round 2).",
	},

	wisdomtree: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-28",
		sourceUrl: "https://wisdomtreeprime.com/",
		note: "WisdomTree Prime app live ('Get the app', funded-account promo). Status only — deployment stays unknown per the 2026-08-28 fake-issuer finding",
	},
	"stellar-laboratory": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-28",
		sourceUrl: "https://laboratory.stellar.org/",
		note: "SDF's Stellar Lab serving normally",
	},
	// sls-100 (#1911): the 2026-08-28 note said hanawallet.io 308s to
	// hana.money. On 2026-11-02 the redirect ran the other way: hana.money
	// answered 307 to wendmoney.com.au, a different remittance product, while
	// hanawallet.io 308s to www.hanawallet.io, the Hana wallet. Read
	// 2026-11-04: www.hanawallet.io ("Hana | Non-Custodial Multi-Chain Crypto
	// Wallet", og:url www.hanawallet.io) lists Stellar among the chains live in
	// its Chrome extension, and the Chrome Web Store listing it links (Hana
	// Wallet, version 5.14.0, updated October 4, 2026) names a Stellar wallet.
	// replaceNote: the stored note is the old redirect claim.
	hana: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-11-04",
		sourceUrl: "https://www.hanawallet.io/",
		note: "live wallet: www.hanawallet.io lists Stellar among the chains live in the Hana Chrome extension (Chrome Web Store v5.14.0, updated 2026-10-04); hanawallet.io 308s to www.hanawallet.io. The old hana.money domain no longer serves Hana (sls-100).",
		replaceNote: true,
	},
	liquify: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-08-28",
		sourceUrl: "https://liquify.com/",
		note: "infrastructure provider site serving normally",
	},
	// The one genuine status event in the queue: BOTH flipsidecrypto.xyz and
	// flipsidecrypto.com redirect to edisyl.com ("the knowledge layer for
	// enterprise AI") — the crypto-analytics product this row exists for is
	// gone; the company pivoted. Receipt:
	// improvements/receipts/flipside-2026-08-28.json.
	// 2026-11-12, launch on record (wasLive kept): Flipside's docs publish
	// Stellar core and DeFi tables
	// (docs.flipsidecrypto.xyz/blockchain-data/stellar), and flipsidecrypto.xyz
	// served its data studio (Wayback 2024-03-02).
	flipside: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-08-28",
		sourceUrl: "https://flipsidecrypto.xyz/",
		note: "company pivoted to edisyl (enterprise AI); both flipside domains redirect there — the analytics product is gone",
	},
	// sls-079 (2026-08-28): Live rested on site-liveness while the operator's
	// own bundle shows a testnet-only deployment (mainnet config empty). By the
	// hoops precedent, a testnet-only product is Pre-Release. Evidence receipt:
	// improvements/receipts/stellars-finance-2026-08-28.json.
	"stellars-finance": {
		from: "Live",
		to: "Pre-Release",
		basis: "human-verified",
		asOf: "2026-08-28",
		sourceUrl: "https://stellars.finance/assets/index-3HEaNhUX.js",
		note: "testnet contracts populated; mainnet addresses empty in the operator bundle",
	},
	// sls-073 (2026-08-25): Zenex's STATUS is already right (Pre-Release) — this
	// entry does not move it. What it fixes is the PROVENANCE: it was resting on
	// `site-liveness`, so the next sweep could have churned it off a mere 200.
	// Verified today at docs.zenex.trade/deployments/contract-addresses — the
	// page still lists contract addresses as TBD, i.e. nothing is deployed for
	// users yet. from === to, so the from-guard makes this a no-op on status
	// and writes only the dated evidence.
	// User report 2026-08-27 ("laina is not live, testnet"): confirmed against
	// the code itself — src/lib/horizon.ts hardcodes horizon-testnet.stellar.org
	// and Networks.TESTNET; the only other branch is localhost. No mainnet path
	// exists. The row's Live rested on site-liveness (a 200 from laina-de.fi's
	// Astro landing page — a page is not a protocol). Repo laina-defi/laina
	// last pushed 2026-08-11, so the project is alive as a PROJECT, just not
	// launched: Pre-Release, not Inactive.
	// User report 2026-08-29 ("hoops is not live, testnet") — and a lesson
	// re-learned the same week it was written: the previous entry here
	// stamped Live evidence off a 200 WITHOUT reading the page. The page
	// itself says it: products are labelled TESTNET ("Incentivized liquidity
	// pools ... TESTNET", "Hoops Vaults ... TESTNET") and the hero says
	// "JOIN THE WAITLIST". Testnet products + waitlist = the noether class:
	// a real, active project that has NOT launched. Pre-Release, not Live,
	// not Inactive.
	// User report 2026-08-29 ("pluto loans is dead"), verified: plutoloans.com
	// does not resolve at all (connection failure, zero bytes — not a 404 page,
	// not a parked page) and the plutodao org's newest repository push is
	// 2023-07-20 with governance last touched 2022. Domain gone plus two years
	// of silence is the Inactive bar; status was resting on source-inherited,
	// the weakest basis we serve.
	// 2026-11-12, launch on record (wasLive kept): www.plutoloans.com served
	// the Pluto Loans site from 2022-10-02 (/en/plutoloans_en/), and its 'Test
	// it!' link went to loans.plutodao.finance, which served 'PlutoDAO - Loans'
	// from 2022-10-05 to 2024-10-08 (Wayback). PlutoDAO/loans-sdk targets a
	// 'public' network server (src/config.ts) and went to npm as
	// plutodao-loans-sdk 1.0.0 on 2023-01-19, and Horizon shows pUSD from
	// GAVZO7CL... (home domain www.plutodao.finance) with 14 trustlines and
	// 497.94 outstanding (2026-11-12).
	"pluto-loans": {
		from: "Live",
		to: "Inactive",
		note: "Lending protocol on Stellar; site plutoloans.com no longer resolves and the plutodao repositories have been silent since July 2023.",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/plutodao/loans-sdk",
		basis: "human-verified",
	},
	// receipt: improvements/receipts/ping-2026-08-28.json
	// User report 2026-08-28 ("i think they shutdown"), verified same day:
	// letsping.com and www serve Framer's "Site Not Found" unpublished-site
	// page (HTTP 404, ~6.9KB shell) and app.letsping.com does not resolve at
	// all (HTTP 000, zero bytes). Every product surface is gone. YC's company
	// directory still reads "Active", but that status is founder-reported and
	// lags; it does not outweigh the product's own hosts. Status rested on
	// source-inherited, the weakest basis we serve.
	// 2026-11-12, owner call (wasLive left as stored): letsping.com (Wayback
	// 2023-01-17 to 2025-12-01) served sign-in, registration and an iOS app
	// (App Store id1628123761). It launched; no Stellar tie was found.
	ping: {
		from: "Live",
		to: "Inactive",
		note: "Neo-bank for Latin American freelancers (letsping.com); the site is unpublished (Framer 'Site Not Found') and the app host no longer resolves.",
		asOf: "2026-08-28",
		sourceUrl: "https://letsping.com/",
		basis: "human-verified",
	},
	// receipt: improvements/receipts/hoops-2026-08-28.json
	hoops: {
		from: "Live",
		to: "Pre-Release",
		note: "DeFi savings/pools platform for Stellar; site is live but its products are labelled TESTNET and the hero is a waitlist — pre-launch.",
		asOf: "2026-08-29",
		sourceUrl: "https://hoops.finance/",
		basis: "human-verified",
	},
	// receipt: improvements/receipts/laina-2026-08-28.json
	laina: {
		from: "Live",
		to: "Pre-Release",
		note: "Single-token lending pools on Soroban; app targets TESTNET only (horizon.ts pins horizon-testnet + Networks.TESTNET; no mainnet branch).",
		asOf: "2026-08-27",
		sourceUrl:
			"https://github.com/laina-defi/laina/blob/main/src/lib/horizon.ts",
		basis: "human-verified",
	},
	// receipt: improvements/receipts/zenex-2026-08-28.json (pre-launch, every
	// address TBD). Launched since: owner report 2026-10-03 "zenex is live on
	// mainnet", verified the same day. The deployments page now lists "the
	// live Zenex deployment on Stellar mainnet", written from the chain at
	// ledger 64,737,253 (2026-10-02): factory CDFEZPO7…, an active XLM-USD
	// market CAOZCITW…. On the public network the market contract was created
	// 2026-09-29 and shows 317 invocations (stellar.expert). receipt:
	// improvements/receipts/zenex-2026-10-03.json
	zenex: {
		from: "Pre-Release",
		to: "Live",
		note: "Perpetual (leveraged) trading exchange on Stellar/Soroban, formerly Hermes. Live on Stellar mainnet since 2026-09-29: its deployments page lists the mainnet factory and an active XLM-USD market, and the market contract shows 317 invocations on the public network.",
		asOf: "2026-10-03",
		sourceUrl: "https://docs.zenex.trade/deployments/contract-addresses",
		basis: "human-verified",
	},
	// sls-073 (2026-08-25): Noether was Live on `site-liveness` — the weakest
	// basis we have, and the same "a 200 is not a business" class as kulipa
	// below. Its own site says the opposite of Live: "funds are not real",
	// "Trade on testnet -> Join the mainnet waitlist", and "Noether's mainnet
	// contracts are being audited. Mainnet opens when the audit completes."
	// Repo shape agrees — NoetherDEX/noether is 3 stars, last commit
	// 2026-07-11, alongside a Discord webhook and a scratch repo. SCF-funded
	// and genuinely being built, so this is Pre-Release, NOT Inactive: the
	// product is coming, it just is not tradeable with real funds yet.
	// Flip back to Live when the mainnet contracts are published.
	// receipt: improvements/receipts/noether-2026-08-28.json
	// Raven #39 (elizabethli-sdf, 2026-08-21): Raven recommended Kulipa FIRST
	// for "what card services can I integrate on Stellar". Kulipa shut down on
	// 2026-07-29 (insolvency) — ~20 wallet partners lost card service and
	// ~120,000 cards were disabled overnight. Six independent reports
	// (coinalertnews 07-31, btctiming 08-02, bydfi, guavy, startupfortune,
	// bleap). kulipa.xyz still answers 200 with a "Kulipa is changing home /
	// join our waitlist" placeholder, which is why site-liveness kept it Live:
	// a 200 is not a business. SCF-funded; the record stays, the label moves.
	kulipa: {
		from: "Live",
		to: "Inactive",
		note: "Stablecoin card-issuing infrastructure (settlement on Stellar) that shut down on 2026-07-29 citing insolvency; ~20 wallet partners and ~120,000 cards went dark. The domain serves a 'changing home' placeholder.",
		asOf: "2026-08-21",
		sourceUrl:
			"https://coinalertnews.com/news/2026/07/31/kulipa-shuts-down-after-funding",
		basis: "human-verified",
	},
	// Raven #39: GetBlockCard was Ternio's BlockCard, which became Unbanked
	// (ternio.io 301s → unbanked.com; Republic: "Unbanked, formerly Ternio
	// BlockCard"). Unbanked wound down in 2023 (Cointelegraph: "exhausted all
	// options", citing the US regulatory environment). The recorded domain
	// getblockcard.com has since lapsed and now serves an Indonesian lottery-
	// spam page — which answers HTTP 200, so site-liveness called it Live. The
	// boss-pay class (lapsed apex re-registered by strangers), except here the
	// product is gone too, so this is Inactive rather than a website fix.
	// 2026-11-12, launch on record (wasLive kept): getblockcard.com (Wayback
	// 2020-08-03) served BlockCard sign-up and login, 'Currently available in
	// the United States', for spending BTC, ETH, XLM and TERN.
	getblockcard: {
		from: "Live",
		to: "Inactive",
		note: "Ternio's BlockCard crypto card platform, rebranded Unbanked, which wound down in 2023. The recorded domain getblockcard.com has lapsed and now serves unrelated lottery-spam content.",
		asOf: "2026-08-21",
		sourceUrl:
			"https://cointelegraph.com/news/unbanked-to-wind-down-citing-regulatory-enviroment",
		basis: "human-verified",
	},
	// Provenance REFRESH (Live → Live), not a flip: the Raven cold-agent runs
	// (2026-07-20) flagged blend serving statusAsOf 2025-12-17
	// source-inherited while its TVL refreshed same-day — status freshness
	// lagged fact freshness on the most-consumed DeFi row. Verified live:
	// mainnet.blend.capital serves the functional app (200, IPFS-backed).
	blend: {
		from: "Live",
		to: "Live",
		asOf: "2026-07-20",
		sourceUrl: "https://mainnet.blend.capital/",
		basis: "site-liveness",
	},
	// Same refresh class, found 2026-07-23 by sweeping SCF-awarded projects for
	// "Live but no commit in 500+ days". All three came back as quiet repos, NOT
	// dead products — which is the whole reason we never mark defunct on repo
	// staleness. Each site checked directly and serving real content; the labels
	// were right, the provenance was source-inherited from the 2025-12-17 seed
	// and had never been verified by anyone.
	//
	// Worth noting WHY the repo signal misleads on these: lumenswap/swap-contract,
	// decafteam/.github and wombat-exchange/v1-core are the only repos we have
	// linked, and a contract repo or a .github profile repo goes quiet precisely
	// BECAUSE the thing shipped and stabilised.
	lumenswap: {
		from: "Live",
		to: "Live",
		asOf: "2026-07-23",
		sourceUrl: "https://lumenswap.io/",
		basis: "site-liveness",
		note: "Site serves the DEX (title: 'Lumenswap | Decentralized Exchange on Stellar'); linked repo last touched 2024, product is not.",
	},
	decaf: {
		from: "Live",
		to: "Live",
		asOf: "2026-07-23",
		sourceUrl: "https://decaf.so/",
		basis: "site-liveness",
		note: "decaf.so serves the live app; our only linked repo is decafteam/.github, a profile repo, so repo recency says nothing about the product.",
	},
	// Rewritten in place 2026-11-07 (sls-113, #1905): this was a site-liveness
	// Live stamp. wombat.exchange answers for Wombat's EVM product; Stellar is
	// still an open item on its roadmap.
	wombat: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://docs.wombat.exchange/roadmap.md",
		// 2026-11-12: the Live label was a page answering for the EVM product;
		// Stellar is still an unchecked roadmap item, so it never launched here.
		wasLive: false,
		note: 'Wombat\'s own roadmap lists "Stellar?" as an unchecked item, and its docs and app serve EVM chains only (read 2026-11-07): the Stellar exchange its SCF #18 entry described is not live. wombat.exchange answering is the EVM product.',
	},
	// Same refresh class: vesseo's row asserted basis source-inherited with
	// no sourceUrl. vesseoapp.com verified live 2026-07-20 (product landing,
	// app links, AR/MX/BR/US pages).
	vesseo: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-02",
		sourceUrl: "https://itunes.apple.com/lookup?id=1514223107&country=us",
		note: "Next-100 packet 2026-09-06 (product-state rule), coordinator re-probed: Packet 2026-09-06 (high): App Store 'Vesseo: Your Global Wallet' v113.0 released 2026-09-02 (Sunship, Inc); Play io.sunship.app updated 2026-09-01, 1M+ downloads. Store text names USDC, not Stellar. Add Play id to availability.",
	},
	// boxy 2026-07-20 (evidence reviewed, approved flip): up-but-abandoned.
	// eascrow.xyz serves 200 but the bundle froze 2025-03-06 (Last-Modified);
	// dapp.eascrow.xyz froze 2025-06-25 — the EXACT day of the org's last
	// GitHub commit (Eascrow/Eascrow, its only repo). Zero product mentions
	// anywhere in 2025-26. SCF-funded ~$147,950; the note keeps the history.
	// 2026-11-12, could not check (wasLive left as stored): commit f2066c11 in
	// eascrow/eascrow (2025-05-30) switched the dapp to Networks.PUBLIC with
	// contract CAYGT4GM..., which is not in live state today (Soroban RPC,
	// 2026-11-12); an archived or evicted entry cannot be told apart from one
	// that never existed.
	eascrow: {
		from: "Live",
		to: "Inactive",
		note: "Was a Soroban escrow dapp (SCF-funded ~$148K). Every mutable surface froze in H1 2025 — site bundle 2025-03-06, dapp bundle and last GitHub commit both 2025-06-25 — with no public signal since; the pages still serve but are abandoned static exports.",
		asOf: "2026-07-20",
		sourceUrl: "https://eascrow.xyz/",
		basis: "human-verified",
	},
	// SCOPE removal, NOT a defunct call (boxy 2026-07-15). lobster (the
	// LP-optimizer / on-chain-market-making-as-a-service for DEXs — distinct
	// from the lobstr wallet) is an SCF #36 grantee ($109K,
	// communityfund.stellar.org/project/lobster-vzw) with an active
	// `stellar-integrations` repo, so it is NOT defunct. But its product is
	// EVM-primary (Solidity `contracts` + EVM AMM/calldata bot toolbox; the
	// Stellar repos are side integrations) and the owner scoped it out of the
	// Stellar projects directory. Inactive is used only as the hide-from-
	// directory lever here; the note keeps the data honest ("active, scoped
	// out" — not "dead").
	// 2026-11-12, launch on record (wasLive kept): its Soroban factory
	// CAFGQVKF... and XLM/USDC vault CBEWCQWM..., listed in
	// Lobster-Protocol/stellar-integrations, exist on mainnet (Soroban RPC,
	// 2026-11-12).
	lobster: {
		from: "Live",
		to: "Inactive",
		asOf: "2026-07-15",
		basis: "human-verified",
		sourceUrl: "https://github.com/lobster-protocol",
		note: "Scoped out of the Stellar directory 2026-07-15 (owner curation) — NOT defunct. Lobster is a multichain on-chain-market-making / LP-optimization service for DEXs (SCF #36 grantee, $109K; active stellar-integrations repo) whose product is EVM-primary; removed from the Stellar projects directory as out of scope. Distinct from the lobstr wallet.",
	},
	// Dead-project pass (boxy 2026-07-15). Each verified defunct by adversarial
	// web-check (dead/parked domain + no moved site + no recent activity + no
	// product presence) — NOT a staleness heuristic. High-confidence only; the
	// medium/uncertain candidates were held for human review.
	// 2026-11-12, launch on record (wasLive kept): swplug.com (Wayback
	// 2018-02-25 to 2020-11-09) offered the plugin download (v1.1.0) and a demo
	// store accepting XLM, SLT, RMT and MOBI.
	swplug: {
		from: "Live",
		to: "Inactive",
		asOf: "2026-07-15",
		basis: "human-verified",
		note: "Defunct: swplug.com dead (ECONNREFUSED, dead IBM Cloud IP); no WordPress.org plugin listing, no repo; all content 2019-2021. Supported tokens (MOBI/SLT/RMT) are themselves defunct.",
	},
	// (The sls-033 wallet-verification workflow (2026-07-15) also flagged mxlet
	// and equilibre as dead-domain "wallets" — both were already retired in the
	// 2026-07-10 liveness triage below, so no new STATUS_FIX rows are needed.)
	// 2026-11-12, could not check (wasLive left as stored): dev.plutus.rentals
	// served a borrowing app listing USDC leases (Wayback 2024-10-03), but its
	// bundle is not archived, so its network could not be read; arbach/stelien
	// targets Futurenet.
	plutus: {
		from: "Live",
		to: "Inactive",
		asOf: "2026-07-15",
		basis: "human-verified",
		sourceUrl: "https://expireddomains.com/domain/plutus.rentals",
		note: "Defunct: plutus.rentals 301s to an expired-domain/for-sale marketplace; the plutus.property rebrand domain is NXDOMAIN. No live product or repo.",
	},
	// 2026-11-12, launch on record (wasLive kept): sorobanlearn.com served its
	// public learning app ('Try Now', marked a testing ground) on 2023-11-28
	// and 2024-05-23, and forum.sorobanlearn.com served from 2024-06 to 2025-04
	// (Wayback). The note's 'never shipped a live site' is wrong.
	"soroban-learn": {
		from: "Live",
		to: "Inactive",
		asOf: "2026-07-15",
		basis: "human-verified",
		sourceUrl: "https://github.com/Soroban-Learn/soroban-learn",
		// 2026-11-12: the note had said the course never shipped a live site;
		// the Wayback Machine shows it did.
		note: "Defunct: sorobanlearn.com is down (ECONNREFUSED) and its sole GitHub repo was archived in 2023-11 (last commit 2023-06). Before that it served a public learning app, marked a testing ground where the database resets often, with a 'Try Now' button (Wayback 2023-11-28 and 2024-05-23), and forum.sorobanlearn.com served from 2024-06 to 2025-04 (read 2026-11-12).",
	},
	localcoin: {
		from: "Live",
		to: "Inactive",
		asOf: "2026-07-15",
		basis: "human-verified",
		note: "Defunct: builder UrbanChange Foundation formally announced shutdown ('UrbanChange Foundation and App Closing', May 5 2024 — their last post ever); urbanchange.com now parked (HugeDomains); localcoin.us serves only an empty Loading SPA shell.",
	},
	// 2026-11-12, could not check (wasLive left as stored): app.stex.xycloo.com
	// served an app shell (Home, Marketplace, Publish, Search; Wayback
	// 2024-03-23) and docs.stex.xycloo.com documented its API (2024-03-26);
	// whether it served users, and on which network, could not be read.
	stex: {
		from: "Live",
		to: "Inactive",
		asOf: "2026-07-15",
		basis: "human-verified",
		sourceUrl: "https://github.com/xycloo",
		note: "Defunct: stex.xycloo.com DNS gone. Builder Xycloo Labs is alive but fully pivoted to Soroban DeFi/infra (Mercury/Zephyr) — no sTeX repo or mention in years; the 2021 LaTeX-editor product is abandoned.",
	},
	// 2026-11-12, launch on record (wasLive kept): blueorion.cc (Wayback
	// 2019-04-28 to 2021-12-09) served a Stellar wallet, then a tokenization
	// platform, each with sign-in.
	"blue-orion": {
		from: "Live",
		to: "Inactive",
		asOf: "2026-07-15",
		basis: "human-verified",
		sourceUrl: "https://github.com/blueorionblockchain",
		note: "Defunct: blueorion.cc dead (all variants fail). GitHub org last push 2020-02-08; repo still advertises a Feb-2020 meetup. SCF participation was 2019. No activity in 5+ years.",
	},
	// Directory-quality engine verify pass (2026-07-15).
	// 2026-11-12, launch on record (wasLive kept): nebula.eiger.co served the
	// Nebula contract wizard and tools (Wayback 2025-03-16, 2025-10-12).
	nebula: {
		from: "Live",
		to: "Inactive",
		asOf: "2026-07-15",
		basis: "human-verified",
		sourceUrl: "https://github.com/eigerco/nebula",
		note: "Defunct: Eiger merged into Equilibrium Labs — eiger.co 308-redirects to equilibrium.co; the nebula.eiger.co frontend 404s; eigerco/nebula last release v0.2.0 (Nov 2023), README says 'production usage is discouraged'. No moved Stellar product. (Also mistagged — retyped SDK; it's a Soroban contract library, not an oracle.)",
	},
	// sls-023 (the DTCC class: entity Live ≠ Stellar product deployed).
	// DTCC's own announcement — mirrored by SDF's case study — says the DTC
	// tokenization service's Stellar connection is EXPECTED H1 2027 (SEC
	// no-action letter Dec 2025; announced 2026-05-27). Our record's own
	// description says "availability expected in H1 2027", so a Live label
	// let consumers turn a live organization into a false claim of a
	// currently live Stellar-issued RWA. Development = announced/building,
	// not deployed. Provenance rides the flip via the sls-024 fields.
	dtcc: {
		from: "Live",
		to: "Development",
		asOf: "2026-07-11",
		sourceUrl: "https://stellar.org/case-studies/dtcc",
		basis: "operator-announcement",
	},
	// 2026-07-11 audit DATA-TRUTH cell: venalabs.com now serves a crypto
	// airdrop-farming product; zero mentions of Stellar/Soroban/courses on
	// the live page. The described Stellar-education product no longer
	// exists at the listed URL.
	// boxy-confirmed dead 2026-07-11 (surfaced by the #414 bridge-corridor
	// tail: Bridge-typed, empty networks, product gone).
	// 2026-11-12, launch on record (wasLive kept): apay.io's stellar.toml
	// (Wayback, 2020) lists its BTC, LTC and ETH anchor tokens as status live,
	// and Horizon counts 16,994 trustlines to its BTC (GAUTUYY2...) on
	// 2026-11-12.
	apay: {
		from: "Live",
		to: "Inactive",
		note: "Product dead (human-confirmed 2026-07-11).",
	},
	// sls-028: domains REPURPOSED to unrelated gambling content (dual-lane
	// verified 2026-07-10) — a Live row pointing there is unsafe navigation.
	// 2026-11-12, launch on record (wasLive kept): thebluemarble.io (Wayback
	// 2022-03-13 to 2025-03-04) served login, account creation and live
	// campaigns (Biochar.Life), later a Shopify app.
	"the-blue-marble": {
		// Flip Live→Inactive applied 2026-07-10 (wasLive is on the row);
		// rewritten from==to as a source fill (gap-matrix sourced pool
		// 2026-09-14, see comet). The retracted https://thebluemarble.io/ is
		// deliberately not the source: it is the hijacked casino redirect.
		from: "Inactive",
		to: "Inactive",
		asOf: "2026-09-14",
		sourceUrl:
			"https://rdap.identitydigital.services/rdap/domain/thebluemarble.io",
		basis: "human-verified",
		note: "Re-read 2026-09-14: thebluemarble.io 301s to diviandecor.com and on to sexygames666.com (a betting site); the .io registry's RDAP record shows the domain re-registered 2026-04-28 via Sav.com, LLC, so Taskdotio Ltd (GitHub org 'The Blue Marble (Taskdotio Ltd)', last push 2024-01-12) no longer holds it. Last Wayback capture of the product 2025-03-04 ('Craft a community of brand superfans'). Do not follow the historical link.",
	},
	octoplace: {
		from: "Live",
		to: "Inactive",
		note: "Domain repurposed to unrelated content (verified 2026-07-10) — the recorded NFT product is gone; do not follow the historical link.",
	},
	// sls-030: standalone venue stale; implementation lives on embedded as
	// Blend's 80/20 BLND:USDC backstop pool. Historical funded project.
	comet: {
		// Flip Live→Inactive applied 2026-07-10; rewritten from==to as a source
		// fill (gap-matrix sourced pool 2026-08-29) — apply matches on current
		// status, so the old `from: Live` skipped forever.
		from: "Inactive",
		to: "Inactive",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/CometDEX/comet-contracts-v1",
		basis: "human-verified",
		note: "Standalone Comet venue is no longer maintained (only org repo last pushed 2024-05-02); its weighted-pool implementation runs embedded as Blend's 80/20 BLND:USDC backstop (verified on mainnet 2026-07-10).",
	},
	// venalabs history: July 2026 flip to Inactive was a human-verified PIVOT
	// verdict ("no Stellar/Soroban/course content remains"). Re-verified
	// 2026-09-01 during the retracted-receipts triage: the live page now
	// carries Stellar again ("networks with a strong identity such as
	// Stellar or XRPL … dedicated courses", 21 mentions) — the pivot verdict
	// no longer describes the site, and the owner called the flip back.
	venalabs: {
		from: "Inactive",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-09-01",
		sourceUrl: "https://venalabs.com/en/landing",
	},
	helix: { from: "Live", to: "Development" },
	warpdrive: { from: "Live", to: "Development" },
	// boxy 2026-07-09 (human-confirmed dead) + hard evidence: DefiLlama TVL
	// $93 (a LENDING protocol), repo eq-lab/slender last push 2025-10-03.
	// Site still resolves — zombie, not offline; status is the honest signal.
	// 2026-11-12, launch on record (wasLive kept): DefiLlama lists Slender on
	// Stellar from 2026-05-06 (TVL up to $116), and slender.fi linked 'Enter
	// App' from 2024-04-13 (Wayback).
	slender: { from: "Live", to: "Inactive" },
	// ── Liveness wave (boxy-approved 2026-07-10, improvements/liveness-
	// triage-2026-07-10.md): 38 confirmed-dead flips. Each verdict required
	// POSITIVE evidence (shutdown notice, parked/unregistered domain, or a
	// fully abandoned footprint) from the per-project research pass; the
	// per-row note becomes lifecycle.note so the record is ecosystem memory
	// ("X WAS a live Y that shut down"), not silence. From-guarded: a later
	// manual correction is never clobbered; rows retire once applied. ──
	aerochain: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: aerochain.wingleet.com has no capture
		// on any host (a domain-wide sweep of wingleet.com finds only the parent's
		// pages for an unrelated aircraft redelivery product, 2025-07 on), and
		// SebWingleet/Aerochain-Stellar deploys to testnet only. Its Stellar
		// product is testnet-only and it has no other launched product of its own.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): Parent company site wingleet.com is live (\u00a9 2026) but pivoted to aircraft redelivery/compliance intelligence with zero mention of Aerochain, blockchain, or Stellar; aerochain.wingleet.com no longer\u2026",
	},
	// 2026-11-12, launch on record (wasLive kept): arcturus-gpt.com (Wayback
	// 2024-02-29, 2024-09-13) linked two published ChatGPT GPTs, Arcturus
	// Stellar and Arcturus Soroban.
	arcturus: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): The GPT backend domain arcturus-gpt.com is unresolvable and github.com/Soneso/Arcturus was last pushed 2024-03; the ChatGPT plugin platform it targeted was discontinued and Soneso's otherwise-activ\u2026",
	},
	b4b: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): Primary brand domain parked for sale ('b4b.world for sale | Spaceship.com'), b4b.app serves invalid TLS only, newest footprint is 2022-23 hackathon submissions.",
	},
	benkiko: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): benkiko.xyz has no DNS record, GitHub org benkikodao has zero public repos, newest footprint is 2021 press + passive SCF/LinkedIn listings.",
	},
	// 2026-11-12, launch on record (wasLive kept): app.blip.watch served its
	// sign-in (Wayback 2024-09-18), and blip.watch linked 'Open app' through
	// 2025-09-04.
	blip: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): Owner deliberately archived all four repos in the blipmonitor GitHub org (last push 2024-12, all archived=true) and blip.watch is unregistered; no relaunch found.",
	},
	borderdollar: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): borderdollar.co 404, borderdollar.com parked lander, founder's GitHub pushes only unrelated personal repos, Tracxn profile reports the company no longer active.",
	},
	// 2026-11-12, launch on record (wasLive kept): the BRL token (GDVKY2GU...)
	// holds 6,982 trustlines and 2.24M trades on mainnet (row onchain,
	// 2026-11-03), and nTokens' own notice discontinues it.
	brl: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): nTokens' own live site announces the BRL-on-Stellar anchor service was discontinued during 2024 ('Servi\u00e7o de Real Virtual \u2026 ser\u00e1 descontinuado ao longo de 2024') with fiat withdrawals not guarantee\u2026",
	},
	canfy: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: canfy.net's captures as Canfy
		// (Wayback 2023-12-09, 2024-03-23) pitch a general LLM platform with no
		// app, sign-in or download link and never name Stellar or Soroban; its
		// earlier captures are an unrelated shop. No launched product of any kind
		// found.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): canfy.net NXDOMAIN with no Wayback snapshot, no GitHub org, zero product mentions via search \u2014 entire footprint gone.",
	},
	chaincred: {
		// Flip Live→Inactive applied 2026-07-10;
		// rewritten from==to as a source fill (gap-matrix sourced pool
		// 2026-09-14, see comet). Two facts in the July note were wrong: the
		// landing page 200s at its real (mixed-case) path and the author still
		// has the repos. The verdict stands on the repos' dates instead.
		from: "Inactive",
		to: "Inactive",
		// 2026-11-12: no record of a launch: its only product surface is a
		// hackathon landing page (repos pushed 2024-07-23/24, this entry's note;
		// the only capture on its host, 2025-07-10, is that page), and no app or
		// deployment was found. The row's links.github names a different project,
		// Chaincerts.
		wasLive: false,
		asOf: "2026-09-14",
		sourceUrl: "https://github.com/Prince29chouhan/ChainCred",
		basis: "human-verified",
		note: "Re-read 2026-09-14: the author's ChainCred, ChainCred_landing, ChainCredLanding and ChaiCredLandingPage repos were all last pushed 2024-07-23/24 (one hackathon weekend) and nothing since; prince29chouhan.github.io/ChainCred_landing serves a JS shell titled 'ChainCred' (the July 404 was the lowercased path). Hackathon-grade project with no later footprint.",
	},
	// 2026-11-12, launch on record (wasLive kept): cosmic.link (Wayback
	// 2019-07-20 to 2023-03-28) served its Stellar transaction signer, with a
	// public network option.
	cosmiclink: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): cosmic.link is NXDOMAIN, sibling cosmic.plus redirects to an expired-domain sale listing, and the cosmic-plus GitHub org's last real push was 2023-09.",
	},
	// 2026-11-12, launch on record (wasLive kept): cosmic.vote (Wayback
	// 2020-09-21 to 2023-11-29) served its voting app, a stellar-sdk build
	// naming the public network passphrase (capture 2022-12-04).
	cosmicvote: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): cosmic.vote NXDOMAIN (last Wayback Nov 2023), parent cosmic.plus expired \u2192 domain-sale redirect, GitHub untouched since 2023-09 \u2014 footprint abandoned ~3 years.",
	},
	cryptocannoneer: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): blockshangerous.com unregistered (last indexed blog post 2021-04), GitHub org last push 2022-11; no newer footprint found.",
	},
	// 2026-11-12, owner call (wasLive left as stored): eakazi.com served a jobs
	// board in Rwanda (Wayback 2017-06-05 to 2019-02-13), and BIoT Labs' EA
	// KAZI repos target the Internet Computer; no Stellar deployment found. A
	// product under the name launched, but not the Stellar one.
	"ea-kazi": {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): biotlabs.africa NXDOMAIN (last archived 2024-08), org stale since 2023-03, eakazi.com broken TLS, .io/.org NXDOMAIN; last sign of life is a ~2023/24 pivot post to ICP with no working product since.",
	},
	// 2026-11-12, launch on record (wasLive kept): equilibre.io (Wayback
	// 2021-03-05 to 2024-09-11) served its portfolio balancer, with login by
	// Stellar address.
	equilibre: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): equilibre.io unresolvable, cosmic-plus GitHub org idle since 2023-09, parent domain cosmic.plus now serves a domain-sales/parking page \u2014 entire footprint abandoned.",
	},
	forge: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: forgerpc.com read 'Coming soon' in
		// every capture (Wayback 2024-02-29 to 2024-12-06; no other host), and no
		// repository was found.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): forgerpc.com is unresolvable, no GitHub org, and no footprint found via searches for 'Forge forgerpc Stellar Horizon Soroban RPC node deployment' \u2014 no mention of the product or a relaunch anywhere.",
	},
	// 2026-11-12, owner call (wasLive left as stored): a GeckoFuzz repository
	// survives at tonyke-bot/geckofuzz (homepage gecko.security), an on-chain
	// EVM auditing tool, and no Soroban release was found. A product launched,
	// but not the Stellar one.
	"gecko-fuzz": {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): Recorded website github.com/jjjutla/geckofuzz returns 404 \u2014 repo deleted (absent from the author's repo list) \u2014 and searches for 'geckofuzz' find no relaunch or other footprint.",
	},
	// 2026-11-12, launch on record (wasLive kept): pool.lumenaut.net served the
	// inflation pool, with its inflation destination and join steps (Wayback
	// 2020-01-09), until Protocol 12 removed inflation.
	lumenaut: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): The pool's sole function was eliminated when Stellar removed protocol inflation (Protocol 12, Oct 2019 \u2014 coinmetrics: 'the end of inflation also means the end of the Lumenaut inflation pool'); lume\u2026",
	},
	"lumens-for-charity": {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: no host of lumensforcharity.tech or
		// .org was ever captured (the .com is a 2022 parking page), no repository
		// was found, and the only footprint is SCF Round 3 material from 2020-01.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): lumensforcharity.tech unregistered; only footprint is SCF Round 3 material from January 2020 (galactictalk.org); no activity since.",
	},
	mimoto: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: its only footprint,
		// github.com/nkoorty/mimoto, is deleted, and no site, release or listing
		// was found (the other GitHub repos named mimoto are unrelated).
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): Only recorded footprint github.com/nkoorty/mimoto returns 404 and is absent from the owner's repo list; search found no footprint anywhere else.",
	},
	mxlet: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: xlet.io's one capture (Wayback
		// 2020-10-28) says 'We are building open source software' for the wallet,
		// its other host is a parking page, and MattPearce/xlet stopped in
		// 2020-06.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): xlet.io no longer resolves and the wallet repo github.com/MattPearce/xlet last pushed 2020-06; the author's 2026 GitHub activity is entirely unrelated projects.",
	},
	opensolar: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: MIT DCI's project page shows a 1kW
		// array built in Aibonito with payments only simulated on a test network,
		// and openx.solar's other hosts are docs, a demo, a dev site and builds
		// (Wayback 2020-08 to 2025-07). No investor funds moved on Stellar.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): openx.solar NXDOMAIN, YaleOpenLab repos untouched since Jan 2023, Yale OpenLab's own page frames the effort as concluded/absorbed into Open Earth Foundation \u2014 the Stellar crowdfunding platform no l\u2026",
	},
	pactta: {
		// Flip Live→Inactive applied 2026-07-10;
		// rewritten from==to as a source fill (gap-matrix sourced pool
		// 2026-09-14, see comet). https://pactta.com/ is retracted (and now a
		// stranger's parking stub), so the registry record is the source.
		from: "Inactive",
		to: "Inactive",
		// 2026-11-12: no record of a launch: pactta.com's only capture on any host
		// (Wayback 2024-08-30) is a Sedo parking page, the SCF listing describes
		// an API still planned, and no repository, live API or partner was found.
		wasLive: false,
		asOf: "2026-09-14",
		sourceUrl: "https://rdap.verisign.com/com/v1/domain/pactta.com",
		basis: "human-verified",
		note: "Re-read 2026-09-14: pactta.com is no longer unregistered — Verisign RDAP shows it re-registered 2026-08-11 through West263 International Limited (hkdns.hk) on Afternic parking nameservers, serving a 'Loading...' stub with a Chinese ICP-filing link; the last Wayback capture before the lapse (2024-08-30) was already a Sedo parking page. The operator's domain lapsed and was drop-caught; no product.",
	},
	"paygo-crypto": {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): paygocrypto.io unregistered (no NS/A records); no current footprint found via searches \u2014 only unrelated or archival results.",
	},
	// 2026-11-12, owner call (wasLive left as stored): quidroo.com (Wayback
	// 2021-12-22 to 2025-02-18) offered invoice payouts within 72 hours, with
	// sign-up at web.quidroo.com. It launched; no Stellar tie was found.
	quidroo: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): quidroo.com unresolvable; only stale directory entries (communityfund.stellar.org/projects/quidroo, F6S, Crunchbase); no product activity since ~2021 DFS Lab/Stellar cohort coverage.",
	},
	rigel: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): rigel.link has no DNS record; only footprint is the ~2019 SCF #5 listing/forum thread; recent 'Rigel' hits are an unrelated affiliate tool.",
	},
	// 2026-11-12, launch on record (wasLive kept): the public sheet served
	// 2,700 flagged domains, with entries dated through 2023-12-22 (this
	// entry's note, read 2026-09-14).
	"scam-flagging-system": {
		// Flip Live→Inactive applied 2026-07-10 (wasLive is on the row);
		// rewritten from==to as a source fill (gap-matrix sourced pool
		// 2026-09-14, see comet). The July 404 was a case-mangled sheet id
		// (retracted); the real sheet IS the product, so it is the source.
		from: "Inactive",
		to: "Inactive",
		asOf: "2026-09-14",
		sourceUrl:
			"https://docs.google.com/spreadsheets/d/1JCkWZ3X1h6kJKM6ZCZThDshK_whhNiTyGTV8R24Anho/edit",
		basis: "human-verified",
		note: "Re-read 2026-09-14: the product is a public Google Sheet, 'Very extensive list of very questionable token domains' (2,700 rows), still served. Its own 'Date last modified' column ends 2023-12-22 and its 'Date first entered' column has a single entry after 2024-01-14 (2025-02-05); no repo, no other footprint beyond the SCF #11 listing ($10k Legacy v3.0 award). Unmaintained for 19 months.",
	},
	skeeper: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): skeeper.xyz has no DNS records; only footprint is the SCF-23 recap and a stale search-index entry \u2014 no GitHub org or newer activity anywhere.",
	},
	snnac: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: snnac.me's one capture on any host
		// (Wayback 2023-03-29) is a project outline that still reads 'Add More
		// Content Here', and no device or app was found.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): snnac.me unregistered, BlockShangerous GitHub org last push 2022-11, only 2022-era SCF#11 material found; no relaunch.",
	},
	// 2026-11-12, launch on record (wasLive kept):
	// soroban-assistant.herokuapp.com served its Soroban chatbot (Wayback
	// 2024-05-28, 2025-03-24).
	"soroban-assistant": {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): Heroku app gone (404), no GitHub org, no footprint via search \u2014 hackathon-grade project with zero remaining presence.",
	},
	sorobanide: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: no host of sorobanide.com was ever
		// captured, omeganetwork-tech/sorobanide is deleted, and no other
		// repository was found.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): sorobanide.com unresolvable and the only traced repo (omeganetwork-tech/sorobanide) also deleted (GitHub API 404); no other footprint via search.",
	},
	sorobuilder: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): sorobuilder.com returns 404, no footprint via search, author's related repo github.com/luisao8/Soroban-code-AIssistant untouched since 2024-06 (his 2026 pushes are unrelated AI projects).",
	},
	sorosorcerer: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: sorosorcerer.com's only captures
		// (Wayback 2025-05-31, no other host) are a parking page, and no
		// repository was found.
		wasLive: false,
		note: "Confirmed defunct 2026-07-10 (liveness triage): sorosorcerer.com NXDOMAIN, org has no sorosorcerer repo (recent pushes unrelated), only dated footprint is a 2023 SDF community-tooling blog mention; no relaunch.",
	},
	// 2026-11-12, could not check (wasLive left as stored): docs.sorscan.org
	// (Wayback 2024-06-19) lists a Pubnet UI at sorscan.org with API, analytics
	// and node hosts, but every host captured from 2024-09 on is a parking
	// page.
	sorscan: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): sorscan.org/.com/.io all unresolvable, no GitHub presence, nothing newer than the SCF #20 (2023) listing at communityfund.stellar.org/project/sorscan-svd.",
	},
	// 2026-11-12, launch on record (wasLive kept): stellarupdate.com published
	// Stellar news from 2020-07 to 2022-10 (Wayback).
	"stellar-update": {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): Domain taken over by an unrelated party \u2014 stellarupdate.com now serves a Chinese admin system ('\u667a\u7acb\u65b9\u7ba1\u7406\u7cfb\u7edf', verified via curl) \u2014 and no trace of the Stellar blog operating elsewhere.",
	},
	// 2026-11-12, could not check (wasLive left as stored): stellarstrides.xyz
	// only read 'Under construction' (Wayback 2024-06-18), but a marketing
	// agency of a near-identical name, StellarStride (stellarstride.net, repo
	// created 2024-09), may be the same team.
	stellarstrides: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): stellarstrides.xyz has no DNS record; only footprint is the SCF #22 recap on medium.com/stellar-community \u2014 no site, socials, or repos anywhere newer.",
	},
	// 2026-11-12, owner call (wasLive left as stored): typiqo.it (Wayback
	// 2022-04-23) served a live food delivery shop. It launched; no Stellar tie
	// was found.
	typiqo: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): typiqo.it has no DNS record, typiqo.com redirects to a domain-for-sale listing (brandbucket), newest footprint is 2021 press.",
	},
	vitreous: {
		// Flip applied 2026-07-10; from==to source fill 2026-08-29 (see comet).
		from: "Inactive",
		to: "Inactive",
		asOf: "2026-08-29",
		sourceUrl: "http://web.archive.org/web/20240511015520/https://vitreous.co/",
		basis: "human-verified",
		note: "Confirmed defunct 2026-07-10 (liveness triage): vitreous.co unregistered (NXDOMAIN re-confirmed 2026-08-29; last live Wayback capture 2024-05-11); only footprint is a years-old SCF profile piece on stellar.org/blog.",
	},
	// 2026-11-12, launch on record (wasLive kept): coinqvest.com served its
	// payment processor with API docs, SDKs and store plugins (Wayback
	// 2020-11-01, 2022-07-24), and whalestack.com its successor (2023-12-02).
	whalestack: {
		from: "Live",
		to: "Inactive",
		note: "Confirmed defunct 2026-07-10 (liveness triage): whalestack.com has 303-redirected to btcpayserver.org since at least 2025-09 (Wayback CDX), site now refuses connections, coinqvest.com broken TLS, the WordPress coinqvest plugin delisted, GitHub s\u2026",
	},
	// sls-024 recurrence (#533 batch): the Live label was source-inherited
	// (never verified) while every checkable surface is dead \u2014 live-verified
	// 2026-07-13.
	centaurus: {
		from: "Live",
		to: "Inactive",
		// 2026-11-12: no record of a launch: centaurus-project released v0.0.1 and
		// v0.0.2 binaries (2020-12-02) of the layer-two software, but no public
		// constellation, site or operator was found; the 2014 Android wallet of
		// the same name (TbLtzk/Centaurus) is a different project.
		wasLive: false,
		asOf: "2026-07-13",
		sourceUrl: "https://github.com/centaurus-project/centaurus",
		basis: "human-verified",
		note: "Confirmed inactive 2026-07-13 (sls-024 recheck): the centaurus-project repos have had no activity since January 2022 (centaurus last push 2022-01-05; centaurus-ban-extension 2020-05-18), the recorded website is the GitHub org itself (no product surface exists), and no current deployment evidence was located. The previous Live label was source-inherited, never verified.",
	},
	// Keybase: owner-confirmed 2026-08-17 ("shouldn't be there, not really
	// active"). Acquired by Zoom in 2020; the Stellar wallet integration is
	// legacy and unmaintained while keybase/client itself still gets chat-client
	// commits and holds 9k+ stars, which is exactly how it rode to #1 on the
	// homepage Top Repositories. It was on mark-inactive-projects.ts's curated
	// list (marked Jul 2 + Jul 5) but that script writes status without
	// registering ownership here, so the nightly lumenloop sync flipped it back
	// to Live every time. This row makes `status` curated-owned for the slug.
	// 2026-11-12, launch on record (wasLive kept): Keybase's built-in Stellar
	// wallet received SDF's 2019 spacedrop to Keybase users
	// (stellar.org/blog/keybase-stellar-lumens-spacedrop).
	keybase: {
		from: "Live",
		to: "Inactive",
		asOf: "2026-08-17",
		sourceUrl: "https://github.com/keybase/client",
		basis: "human-verified",
		note: "Keybase was a Stellar wallet integration (2018-2020). Zoom acquired Keybase in May 2020; the Stellar features are legacy and unmaintained. The keybase/client repo remains active for the chat client only. Marked Inactive on owner review 2026-08-17.",
	},
	// ── 2026-08-29 gap-matrix pass: strongBasis pool, 6 of the 8 top-prominence
	// examples upgraded from site-liveness with a dated operator artifact each
	// (from==to = provenance fill, the zenex pattern). Honest skips: xbull
	// (site is an unreadable JS shell, wallet repo last commit 2025-08-13 —
	// no current-operation artifact located) and moneygram (homepage evidences
	// MoneyGram the company, not the Stellar Ramps product; the ramps page is
	// an unreadable JS shell). Never stamp human-verified off an unread page.
	"soroban-rust-sdk": {
		from: "Live",
		to: "Live",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/stellar/rs-soroban-sdk/releases",
		basis: "human-verified",
		note: "v27.0.6 released 2026-08-13 — actively shipped by stellar org.",
	},
	"javascript-stellar-sdk": {
		from: "Live",
		to: "Live",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/stellar/js-stellar-sdk/releases",
		basis: "human-verified",
		note: "v17.0.1 released 2026-08-25 — actively shipped by stellar org.",
	},
	"stellar-cli": {
		from: "Live",
		to: "Live",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/stellar/stellar-cli/releases",
		basis: "human-verified",
		note: "v28.0.0 released 2026-08-26 — actively shipped by stellar org.",
	},
	freighter: {
		from: "Live",
		to: "Live",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/stellar/freighter/releases",
		basis: "human-verified",
		note: "5.46.0 released 2026-08-26 — the extension ships continuously.",
	},
	lobstr: {
		from: "Live",
		to: "Live",
		asOf: "2026-08-29",
		sourceUrl: "https://lobstr.co/",
		basis: "human-verified",
		note: "Operator page verified 2026-08-29: shipping iOS + Android wallet apps (receipt improvements/receipts/lobstr-2026-08-29.json).",
	},
	// Owner correction 2026-08-29: "xbull is not stale." My earlier skip keyed
	// on ONE dormant repo (xBull-Wallet, last commit 2025-08) and an
	// unreadable Framer shell — the wrong signals. The operator (Creit-Tech)
	// is actively shipping: Stellar-Wallets-Kit pushed 2026-08-28, three more
	// Stellar SDKs pushed this month; the Chrome Web Store listing is live
	// (receipt improvements/receipts/xbull-2026-08-29.json). A working wallet
	// needs no repo churn — judge the operator, not one repo.
	xbull: {
		from: "Live",
		to: "Live",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/Creit-Tech",
		basis: "human-verified",
		note: "Owner-affirmed live; operator Creit-Tech actively shipping (Stellar-Wallets-Kit pushed 2026-08-28); Chrome Web Store listing live (receipt xbull-2026-08-29.json).",
	},
	circle: {
		from: "Live",
		to: "Live",
		asOf: "2026-08-29",
		sourceUrl:
			"https://developers.circle.com/cctp/references/stellar-contracts",
		basis: "human-verified",
		note: "Circle's own reference lists live Stellar MAINNET CCTP contracts (receipt improvements/receipts/circle-2026-08-29.json); USDC issuance on Stellar is Circle-operated.",
	},
	// ── 2026-08-29 gap-matrix pass: sourced pool (12 example rows — statuses
	// with no re-checkable source). Research chain per row ran read-only
	// against operator artifacts (repos/releases/npm/own blogs); every claim
	// below carries its dated artifact. comet + vitreous rewritten in place
	// above (same pass).
	cards402: {
		from: "Development",
		to: "Development",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/CTX-com/Cards402",
		basis: "human-verified",
		note: "Operator repo (pushed 2026-07-26): Rust contract + backend watcher, fulfillment engine private — working codebase, not an operating product.",
	},
	talos: {
		from: "Development",
		to: "Development",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/enliven17/talos-stellar",
		basis: "human-verified",
		note: "Operator README (repo pushed 2026-08-28): registry contract and agent flows 'all on Stellar testnet' — explicitly testnet-stage.",
	},
	"ai-net": {
		from: "Development",
		to: "Development",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/Epta-Node/ai-net",
		basis: "human-verified",
		note: "Operator repo (pushed 2026-08-29): testnet-only deploy tooling and prerequisites — actively developed, testnet-stage.",
	},
	"pulsar-mcp": {
		from: "Development",
		to: "Development",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/benelabs/pulsar",
		basis: "human-verified",
		note: "Repo pushed 2026-05-03; README says npx works 'once the package is published' — unpublished dev tool, ~4 months quiet, watch for drift.",
	},
	"lusty-finance": {
		// The pool's one real correction: stored Live, operator says testnet.
		from: "Live",
		to: "Development",
		asOf: "2026-08-29",
		sourceUrl: "https://github.com/utkurock/Lusty",
		basis: "human-verified",
		note: "Operator README (repo pushed 2026-08-29) states 'Network: Stellar Testnet'; positions settled end-to-end on testnet; LUSD distributor backs the testnet faucet only. A testnet venue is not Live. Development, not Inactive — work is current.",
	},
	// sls-113 review, 2026-11-07: lusty is the same product as lusty-finance
	// above (same site, same repo). This row read Live on product-integration
	// while the product still runs on testnet only. Owner go 2026-11-12:
	// lusty-finance folds into this row (DUPE_MERGES in curate-projects.ts),
	// which keeps this newer verdict and takes the SCF #44 award.
	lusty: {
		from: "Live",
		to: "Pre-Release",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl:
			"https://stellar.expert/explorer/testnet/contract/CBJZGTCF2PJVHX2BNFTFZ2L2LX6DWD5JMTLHNCVYTSOD3BLVSXZRUCJZ",
		note: 'Lusty runs on testnet only: its README (pushed 2026-11-06) says "Network: Stellar Testnet" and that an audit is "still to come before mainnet", and the vault its live app calls, CBJZGTCF2PJVHX2BNFTFZ2L2LX6DWD5JMTLHNCVYTSOD3BLVSXZRUCJZ, exists on testnet and not on mainnet (getLedgerEntries, read 2026-11-07).',
	},
	mydatacoin: {
		// Keep the label, admit the basis: no artifact evidences the described
		// Stellar product. mydatacoin.io is a dead Azure 404 with broken TLS;
		// the org's active repos are the EVM Atria RWA suite (zero
		// stellar/soroban refs); Stellar-era repos last pushed 2023–2024-11.
		// Candidate for a human Inactive-on-Stellar review — no operator
		// statement exists, so never-accuse holds the label.
		// Source filled 2026-09-14 (gap-matrix sourced pool): the org's repo
		// list, whose pushed_at dates are the whole claim above.
		from: "Development",
		to: "Development",
		asOf: "2026-09-14",
		sourceUrl:
			"https://api.github.com/orgs/MyDataCoin/repos?sort=pushed&per_page=100",
		basis: "unverified",
		note: "Re-read 2026-09-14: mydatacoin.io answers HTTP 404 'Site Not Found' (Azure), last Wayback 200 2025-12-05; the org's five atria-* repos (Solidity/C#/JS, EVM) were pushed 2026-09-03..07 while go-mydatacoin, the newest Stellar-era repo, was last pushed 2024-11-23. No artifact evidences the described Stellar ZK-lending/KYC product; basis stays unverified, flagged for human review.",
	},
	// ── 2026-09-14 gap-matrix pass: sourced pool (the last row without a
	// re-checkable source; the other five are rewritten in place above).
	// Same shape as mydatacoin: keep the label, admit the basis. A Live row
	// on source-inherited whose site does not answer cannot earn
	// site-liveness, and a timeout is no verdict either way — so the basis
	// drops to unverified and the source is the newest dated thing actually
	// observed (a Wayback capture), never the label's own claim.
	// 2026-12-16, owner-approved: read again, still no answer on either port.
	// The 2026-09-14 reading: the host resolved (143.198.244.116) but ports 80
	// and 443 timed out; the newest Wayback 200 was 2025-10-13.
	"stellar-pulse": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://stellarpulse.app/",
		note: "stellarpulse.app answers neither https nor http, as on 2026-09-14; the newest archived copy is from 2025-10-13. Read 2026-12-16, owner-approved.",
	},
	"webacy-inc": {
		from: "Live",
		to: "Live",
		asOf: "2026-08-29",
		sourceUrl: "https://www.webacy.com/blog/webacy-is-now-soc-2",
		basis: "human-verified",
		note: "Operator announcement 2026-08-17 (SOC 2) + operating product app; dd.xyz now redirects to dapp.webacy.com (product consolidation).",
	},
	// ── Row-facts pass 2026-09-05 (quality residuals: served rows carrying a
	// status with no statusSourceUrl). from === to again: the status does not
	// move, the EVIDENCE does — every URL below was fetched 2026-09-05 and
	// supports the CURRENT value. Machine bases only (an agent does not
	// self-assign human-verified); the curator gate scans each Live source
	// for pre-launch markers at apply time.
	mbrl: {
		from: "Live",
		to: "Live",
		note: "Row-facts 2026-09-05: MBRL is live on the public network — issuer GDLS4RCNECY46KKA4OGU2MMJILUK3I372CUFISWM4HKCV7265RY2NJ4Z carries home_domain mbrl.com.br (Horizon), which 301s to www.mercadobitcoin.com.br/mbrl (the operator page itself is Cloudflare-gated to non-browsers); stellar.expert: created 2022-10-27, 19 trustlines, 2.05M supply, 24,935 trades; issuer operations as recent as 2026-05-31.",
		asOf: "2026-09-05",
		sourceUrl:
			"https://stellar.expert/explorer/public/asset/MBRL-GDLS4RCNECY46KKA4OGU2MMJILUK3I372CUFISWM4HKCV7265RY2NJ4Z",
		basis: "onchain-activity",
	},
	"raum-network": {
		from: "Development",
		to: "Development",
		note: "Row-facts 2026-09-05: RaumFi V3 (CLMM DEX for Soroban) is in active development — Raum-Network/raum-raumfi-v3 ('CLMM implementation of RaumFi DEX') pushed 2026-05-30, and raum.network names 'RaumFi V3 for Stellar Soroban concentrated liquidity' as current product work; the recorded dex.raum.network has no DNS record (link removed 2026-09-02).",
		asOf: "2026-05-30", // the repo's last push — the evidence date, not the day we looked,
		sourceUrl: "https://github.com/Raum-Network/raum-raumfi-v3",
		basis: "repo-activity",
	},
	// The .md variant of Dune's page is cited on purpose: the HTML variant's
	// chain sidebar lists "Monad Testnet", which the curator gate's word-match
	// reads as a pre-launch marker and refuses; the content is identical
	// (Mintlify serves both). Gate false-positive class noted in the PR.
	dune: {
		from: "Live",
		to: "Live",
		note: "Row-facts 2026-09-05: Dune's own data catalog serves Stellar mainnet tables (accounts, contract_data, trust_lines, liquidity_pools, ttl, history_ledgers/operations/trades/transactions/effects/contract_events) — 'Stellar blockchain data on Dune'.",
		asOf: "2026-09-05",
		sourceUrl: "https://docs.dune.com/data-catalog/stellar/overview.md",
		basis: "site-liveness",
	},
	// Owner 2026-09-26: "spectra is now live". Row-facts: Spectra's own product
	// API serves seven Stellar Principal Token markets
	// (app.spectra.finance/api/v1/stellar/pools, chainId 1500000000): PTs on
	// Blend-wrapped USDC and EURC, earnUSDC, earnXLM and Centrifuge deJTRSY,
	// $750k TVL across the three deJTRSY maturities; DefiLlama lists Stellar
	// among Spectra V2's chains with the same $750k slice; stellar.expert shows
	// the first PT contracts created 2026-08-03/05 and the deJTRSY PTs
	// 2026-09-16, all by deployer GCNC7GXV…, the EVM<->Stellar bridge and
	// messenger created 2026-05-27. Launch coverage 2026-08-30 (Blockonomi).
	"spectra-finance": {
		from: "Development",
		to: "Live",
		asOf: "2026-08-03", // first Stellar PT market contract created (stellar.expert), the evidence date
		sourceUrl: "https://app.spectra.finance/api/v1/stellar/pools",
		basis: "onchain-activity",
		note: "Live on Stellar mainnet: seven PT markets served by the operator's own API with on-chain contracts and $750k TVL; the row's earlier text said the Stellar bridge was in development.",
	},
	// ── sls-113 (#1905), 2026-11-07: Live DEX rows that are no live venue ──
	// Every Live DEX row with no venueRole was read against its operator's own
	// material. Rows that trade got a role (VENUE_ROLE) and rows that are not
	// spot venues left DEX (TYPES_SET); these leave Live. Testnet-only products
	// are Pre-Release, funded builds with no product yet are Development, and
	// products with no live Stellar surface are Inactive. axis, wombat and ichi
	// are rewritten in place above.
	tinyamm: {
		from: "Live",
		to: "Pre-Release",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://testnet.tinyamm.com/",
		note: "TinyAmm runs on testnet only: the testnet.tinyamm.com app bundle carries an empty mainnet token list, and tinyamm.com answers HTTP 522 (read 2026-11-07).",
	},
	switchly: {
		from: "Live",
		to: "Pre-Release",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://github.com/SwitchlyProtocol/node-launcher",
		note: 'Switchly\'s node launcher says "the stagenet id is a placeholder pending the network launch", and switchly.com bridges Sepolia USDC to Stellar Testnet USDC (read 2026-11-07): its network has not launched.',
	},
	xccy: {
		from: "Live",
		to: "Pre-Release",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://docs.xccy.finance/developers/smart-contracts",
		note: 'XCCY\'s smart contracts page says "There is no Stellar mainnet deployment." (read 2026-11-07): its interest-rate swap markets run on testnet.',
	},
	octarine: {
		from: "Live",
		to: "Pre-Release",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl:
			"https://github.com/mystic-finance/Stellar-RFQ/blob/main/docs/DEPLOYMENTS.md",
		note: 'Octarine\'s deployments file lists its testnet contracts and, under Mainnet, "Not deployed." (read 2026-11-07).',
	},
	stabble: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://communityfund.stellar.org/project/stabble-u9u",
		note: "Stabble holds an SCF #43 build award, but its only Stellar code is a testnet landing page, and stabble.org now serves a casino page (read 2026-11-07): funded, with no product on Stellar yet.",
	},
	starloom: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://starloom.io/",
		note: "starloom.io offers only a waitlist form, and its app, launchpad and docs subdomains do not resolve (read 2026-11-07): the launchpad is not live.",
	},
	clob: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://github.com/dCLOB",
		note: "dclob.com, the site its SCF #29 build named, has no DNS record and is unregistered (Verisign RDAP 404), and the dCLOB GitHub organisation its SCF page links holds no public repository (read 2026-11-07).",
	},
	"fx-swap": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://hedgeeffective.com/hedgehog",
		note: 'The Hedgehog page on hedgeeffective.com answers HTTP 404, "We couldn\'t find the page you were looking for.", and the site offers no FX swap product (read 2026-11-07).',
	},
	grip: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://trygrip.co/",
		note: "trygrip.co redirects to unrelated sites (persadaposnews.id on 2026-11-07), and Grip's iOS app is delisted: no product of its own answers.",
	},
	// 2026-11-12, launch on record (wasLive kept): Horizon counts 1,192
	// trustlines to TRUMP (GAP4Z7QQ..., home domain xlmeme.com, 2026-11-12),
	// and xlmeme.com sold its MEME token on Stellar (Wayback 2024-05-09).
	xlmeme: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://xlmeme.com/",
		note: "xlmeme.com redirects to xl.fun, which is unregistered (the .fun registry lists it as available, 2026-11-07): the memepad answers nowhere.",
	},
	zkcross: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl:
			"https://docs.zkcross.network/ecosystem-validation/ecosystem-deployments-and-grants",
		note: 'zkCross\'s docs describe its Stellar work in the past tense ("On Stellar, zkCross delivered cross-chain liquidity routing"), its app subdomains do not resolve, and its Soroban repository is gone (read 2026-11-07).',
	},
	cables: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://docs.cables.finance/support/faq",
		// 2026-11-12: Cables launches on Ethereum first and holds no asset on
		// Stellar; the Live label it was retired from never meant a launch.
		wasLive: false,
		note: "Cables' FAQ says \"Cables will launch on Ethereum mainnet to start.\", and Horizon holds no asset from Cables Finance (its one CABLES asset is an unrelated issuer's; read 2026-11-07): the Soroban DEX its audits page lists is not live on Stellar.",
	},
	// 2026-11-12, launch on record (wasLive kept): Horizon counts 8,526
	// trustlines to its BTC token and 1,944 to its DOGE (issuer GCNSGHUC...,
	// 2026-11-12), and interstellar.exchange served the wallet and DEX from
	// 2018-03 (Wayback).
	interstellar: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-07",
		sourceUrl: "https://interstellar.exchange/",
		note: "Every interstellar.exchange path times out, its Google Play page answers 404 and its iOS app is delisted, and the account that issues its BTC, BCH and DOGE tokens, GCNSGHUCG5VMGLT5RIYYZSO7VQULQKAJ62QA33DBC5PPBSO57LFWVV6P, has signed nothing in Horizon's history since 2025-09-23 (read 2026-11-07).",
	},
	// -- sls-107, 2026-11-11: issuers that discontinued the product, in their
	// own words. Onchain-activity kept these rows Live because the tokens
	// still move; the issuer's statement outranks a probe. The same facts
	// retire them from the stablecoin registry and mark their RWA rows
	// discontinued (src/data/rwa-registry.ts).
	// 2026-11-12, launch on record (wasLive kept): the GYEN token (GDF6VOEG...)
	// holds 544 holders and 1.78M trades on mainnet (row onchain, 2026-11-03).
	gyen: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-11",
		sourceUrl: "https://stablecoin.z.com/.well-known/stellar.toml",
		note: "GMO-Z.com Trust Company's stellar.toml (read 2026-11-11) says issuance of GYEN has been wound down, with the initial 1:1 redemption period with GMO Trust running from 15 May to 11 November 2026.",
	},
	// 2026-11-12, launch on record (wasLive kept): the ZUSD token (GDF6VOEG...)
	// holds 242 holders and 1.66M trades on mainnet (row onchain, 2026-11-03).
	zusd: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-11",
		sourceUrl: "https://stablecoin.z.com/.well-known/stellar.toml",
		note: "GMO-Z.com Trust Company's stellar.toml (read 2026-11-11) says issuance of ZUSD has been wound down, with the initial 1:1 redemption period with GMO Trust running from 15 May to 11 November 2026.",
	},
	// 2026-11-12, launch on record (wasLive kept): the VEUR token (GDXLSLCO...)
	// holds 13 holders and 727 trades on mainnet (row onchain, 2026-11-03), and
	// VNX ran exchange services for it until 2026-05-22.
	veur: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-11-11",
		sourceUrl: "https://vnx.li/blog",
		note: "VNX no longer offers exchange services for VEUR and no longer lists it among its stablecoins: VNX Commodities AG's notice of 2026-04-22 said its exchange services of VEUR 'will be fully discontinued', with holders to settle by 22 May 2026, and VNX's stablecoins page (read 2026-11-11) lists only VCHF and VGBP.",
	},
	// 2026-11-12, the third-party host class: each status below rested on a
	// page on somebody else's host (hostBasisWithdrawn). Swept over the public
	// API's seven categories that day; the status of each row is kept.
	// Owner call 2026-12-07: each Live row of the class was read again. A row
	// whose repository, release, upload feed or own site said something about
	// the product carries that evidence (human-verified, sourced to it); a row
	// with no evidence either way keeps the withdrawn stamp. wasLive is false
	// where no launch was on record (no package, release or upload read).
	"5x-crypto": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://www.youtube.com/@5x.crypto",
		wasLive: false,
		note: "The channel's address answers 404 (read 2026-12-07).",
	},
	"assemblyscript-soroban-sdk": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl:
			"https://github.com/Soneso/as-soroban-sdk/commit/24594b7494f11392cc709e74b94506774243bc54",
		note: 'Its last commit, on 2026-12-03, reads "Mark the project as no longer maintained", and the repository is archived; as-soroban-sdk 1.2.0 (npm, 2025-07-20) is marked deprecated on npm. Read 2026-12-07.',
	},
	astrocore: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/astroband/astrocore/commits/master",
		wasLive: false,
		note: "Its repository (astroband/astrocore) was last committed 2019-09-20, and its README calls it a work in progress. Read 2026-12-07.",
	},
	// 2026-12-16, owner-approved: Live on an unverified basis with no product behind it.
	sorosan: {
		from: "Live",
		to: "Inactive",
		wasLive: false,
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://sorosan-dapp.vercel.app/",
		note: "sorosan-dapp.vercel.app serves the Next.js starter page, and the Sorosan organization's repositories were last pushed 2024-02-23. Read 2026-12-16, owner-approved.",
	},
	"posted-app": {
		from: "Live",
		to: "Inactive",
		wasLive: false,
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "http://posted.app/",
		note: "posted.app serves a parked page that shows only its own name. Read 2026-12-16, owner-approved.",
	},
	// 2026-12-16, owner-approved: its basis was withdrawn on 2026-11-12 but the
	// status stayed Live; no app has shipped and the team is still building.
	"ben-wallet": {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://myben.gitbook.io/ben-platform/releases.md",
		note: "No wallet release is published: the docs say early Android builds ship as APKs under GitHub Releases, and none is there; myben.xyz is a pre-launch waitlist. The org's repos were pushed through 2026-12-10, read 2026-12-16.",
		wasLive: false,
	},
	constellation: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/constellation-protocol/fe/commits/master",
		wasLive: false,
		note: "The newest commit across the constellation-protocol organization is from 2024-09-13, in its fe repository. Read 2026-12-07.",
	},
	"cross-platform-soroban-rpc-sdk": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl:
			"https://github.com/FrankSzendzielarz/SorobanRPCSDK/commits/main",
		note: "Its newest release, v0.0.3, is from 2025-03-21, and its repository was last committed 2025-04-10. Read 2026-12-07.",
	},
	dobprotocol: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://www.dobprotocol.com/",
		replaceNote: true,
		note: "Its own site, dobprotocol.com, lists assets live on Stellar mainnet that pay out in USDC. Read 2026-12-07.",
	},
	"hi-fifo": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.youtube.com/@hififo/about",
		replaceNote: true,
		note: "Education content (a YouTube channel), not a project: listed under Content, which no project count reads (owner, 2026-12-16).",
	},

	"ios-mac-stellar-sdk": hostBasisWithdrawn(
		"Live",
		"its GitHub repository page (github.com) answering",
	),
	"js-worker-sdk": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl:
			"https://github.com/Cloudouble/stellar-js-worker-sdk/commits/main",
		note: "Its newest release, 0.9.4, is from 2024-05-14, and its repository was last committed 2024-05-17. Read 2026-12-07.",
	},
	"kmac-state-machine-template": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/huitemagico/kmac/commits/main",
		wasLive: false,
		note: "Its repository was last committed 2025-01-11. Read 2026-12-07.",
	},
	"kyc-token": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/tigerblocks/BBF/commits/main",
		wasLive: false,
		note: "Its repository was last committed 2024-04-18. Read 2026-12-07.",
	},
	lumenshade: {
		from: "Live",
		to: "Development",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/amonprivacy",
		wasLive: false,
		note: "Its website on record is its SCF page and its GitHub organization has no public repositories: no product has shipped. Read 2026-12-16, owner-approved.",
	},
	"luminary-s-archive": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl:
			"https://www.youtube.com/feeds/videos.xml?channel_id=UCDE_l-fEtKKHfinYKyA67qw",
		note: "The channel's newest upload is from 2024-06-15 (its YouTube feed, read 2026-12-07).",
	},
	// Owner call 2026-12-16: live. The 2026-12-07 read found only the testnet
	// dashboard; the mainnet contracts were already in the on-chain map.
	moonlight: {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/moonlight-protocol/soroban-core/blob/HEAD/audits/README.md",
		wasLive: true,
		replaceNote: true,
		note: "Live on mainnet (owner call 2026-12-16): its own audits README names the deployed contracts, and four of them were created on mainnet in July 2026 (the on-chain map holds them). Its public network dashboard still points at testnet.",
	},
	"net-sdk": hostBasisWithdrawn(
		"Live",
		"its GitHub repository page (github.com) answering",
	),
	"open-gamefi-sdk": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl:
			"https://github.com/yanis7774/Stellar-GameFi-integration/commits/main",
		wasLive: false,
		note: "Its repository was last committed 2025-03-21. Read 2026-12-07.",
	},
	"roberto-sanz": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.youtube.com/@RobertoSanzCriptomonedas/about",
		replaceNote: true,
		note: "Education content (a YouTube playlist), not a project: listed under Content, which no project count reads (owner, 2026-12-16).",
	},

	"roberto-sanz-criptomonedas": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://www.youtube.com/@RobertoSanzCriptomonedas/about",
		replaceNote: true,
		note: "Education content (a YouTube channel), not a project: listed under Content, which no project count reads (owner, 2026-12-16).",
	},

	sanctum: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/zkbricks/lib-sanctum/commits/main",
		note: "Its repository (zkbricks/lib-sanctum) was last committed 2024-05-09, and its only release, v0.1.0, is from 2024-05-12. Read 2026-12-07.",
	},
	sendin: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/SendIN-Org/sendIN/commits/main",
		wasLive: false,
		note: "Its repository was last committed 2024-07-19, and its README is the create-next-app template. Read 2026-12-07.",
	},
	"simple-signer": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/fsodano/simple-stellar-signer/commits/main",
		wasLive: false,
		note: "Its repository was last committed 2025-03-14. Read 2026-12-07.",
	},
	solarkraft: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/freespek/solarkraft/commits/main",
		wasLive: false,
		note: "Its repository (freespek/solarkraft) was last committed 2025-02-25, and no solarkraft package is on npm. Read 2026-12-07.",
	},
	"soroban-copilot": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/mootz12/soroban-copilot/commits/main",
		note: "Its repository was last committed 2023-12-11, the day its fixed-point-math crate 0.1.0 was published. Read 2026-12-07.",
	},
	"soroban-decompiler": hostBasisWithdrawn(
		"Development",
		"its GitHub repository page (github.com) answering",
	),
	"soroban-pre-order-contract": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/aolieman/soroban-pre-order/commits/main",
		wasLive: false,
		note: "Its repository was last committed 2023-02-06. Read 2026-12-07.",
	},
	"soroban-react": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/paltalabs/soroban-react/commits/main",
		note: "The repository paltalabs/soroban-react is archived and was last committed 2025-02-27; its packages were last published to npm on 2024-09-29 (@soroban-react/core 9.3.0). Read 2026-12-07.",
	},
	sorobanmath: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/rahul-soshte/soroban-math/commits/main",
		note: "Its repository was last committed 2025-07-10, and the soroban-math crate's newest release, 0.2.8, was published 2024-10-21. Read 2026-12-07.",
	},
	sstream: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/rahimklaber/SStream/commits/master",
		wasLive: false,
		note: "Its repository was last committed 2024-07-24, and its app at s-stream.vercel.app answers 404. Read 2026-12-07.",
	},
	"stellar-c-sdk": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://github.com/lightsail-network/libstellar/commits/main",
		wasLive: false,
		note: "Its repository (lightsail-network/libstellar) was last committed 2024-07-12. Read 2026-12-07.",
	},
	"stellar-command-insights": hostBasisWithdrawn(
		"Development",
		"its GitHub repository page (github.com) answering",
	),
	// stellar-qt-sdk's website is a thread on galactictalk.org, a forum the
	// galactictalk row runs, so the host list cannot carry it: fixed per row.
	"stellar-qt-sdk": {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://github.com/bnogalm/stellarqtsdk/releases",
		replaceNote: true,
		note: "An open-source C++ and Qt library for Stellar that ships: releases 1.0.5 (2026-10-26) and 1.1.0 (2026-11-03) on its own GitHub releases page, read 2026-12-16.",
	},
	"stellar-nest": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl:
			"https://github.com/Alkeops/It-s-not-another-package/commits/main",
		wasLive: false,
		note: "Its repository was last committed 2025-04-11. Read 2026-12-07.",
	},
	teken: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl:
			"https://github.com/MoonBite-GmbH/soroban-multisig-contracts/tree/9c38d1bd5a",
		replaceNote: true,
		note: "Live on mainnet (find-active round 3, read 2026-12-16): the repo's upgrade script targets mainnet multisig CCGDOYLH..., a test file calls it the mainnet deployment holding 10M PHO, and the instance exists on mainnet, last written 2026-06-30. Replaces the 2026-12-16 move to Development, made before this deployment was found.",
	},
	web3dev: {
		from: "Live",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-12-16",
		sourceUrl: "https://discord.com/api/v10/invites/web3dev",
		replaceNote: true,
		note: "Education content (a Discord study group), not a project: listed under Community, which no project count reads (owner, 2026-12-16).",
	},

	// Owner call 2026-12-07: two Live rows whose status rested on a site that
	// no longer answers. stellarscam.report has timed out on 109 runs of the
	// daily link check; its last archived page (2020-11-01) called itself a
	// prototype, so no launch is recorded. stellartools.xyz served its tool
	// (wallet connect, assets, contracts, transactions) in archived captures
	// from 2024-07-20 to 2026-07-19, so wasLive is kept.
	stellarscamreport: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://stellarscam.report/",
		wasLive: false,
		note: "stellarscam.report does not answer: it timed out on 2026-12-07, as it has on every daily link check for 109 runs. Its last archived page, from 2020-11-01, called the site a prototype. Read 2026-12-07.",
	},
	"stellar-tools": {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl: "https://stellartools.xyz/",
		note: "stellartools.xyz answers HTTP 402 (deployment disabled), and its Live status rested on that page answering. Archived captures show the tool served from 2024-07-20 to 2026-07-19; its repository was last committed 2025-07-31. Read 2026-12-07.",
	},
	// Owner call 2026-12-09: Bebop reads as shut down on its own domain and
	// handle. The other nine rows of that call landed with find-active round 3.
	bebop: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-09",
		sourceUrl: "https://bebop.cash/",
		wasLive: false,
		note: "bebop.cash redirects to an expired-domain listing; x.com/bebopcash does not exist (2026-11-11); its escrow contract repository was last pushed 2024-11-14 and links no app. Read 2026-12-09.",
	},
	// Two rows of the class with their own answering site, where the evidence
	// on the third-party page supports a basis of its own (2026-11-12).
	// sentora: the stored source is Sentora's launch post in its own Medium
	// publication (medium.com/sentora, whose feed names Sentora as its author),
	// read 2026-07-15 when the row was seeded. A team's own launch post
	// describes the product, so the basis is operator-announcement; the entry
	// keeps the stored source rather than restating it, so curate does not
	// fetch Medium for its pre-launch scan.
	sentora: {
		from: "Live",
		to: "Live",
		basis: "operator-announcement",
		asOf: "2026-07-15",
		note: "Basis corrected 2026-11-12: this Live status rests on Sentora's own launch post in its Medium publication (medium.com/sentora), read 2026-07-15, which announces its curated vaults on the Stellar network. That is the team's own statement about the product, an operator announcement; it had been filed as site-liveness, which would mean a page answering.",
	},
	// x402: its stored source was the npm page for @x402/stellar, a page on a
	// host x402 does not own. The registry document behind it is evidence of a
	// different kind: 2.30.0 published 2026-11-04, and npm's repository field
	// names github.com/x402-foundation/x402, this row's own repository.
	x402: {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2026-11-04",
		sourceUrl: "https://registry.npmjs.org/@x402/stellar",
		note: "Basis corrected 2026-11-12: @x402/stellar 2.30.0 was published to npm on 2026-11-04, and the registry names github.com/x402-foundation/x402, this project's own repository, as the package source. The status had rested on the npm web page answering, filed as site-liveness.",
	},
	// Identity lane 2026-11-12: a status that rested on another product's
	// evidence. Estrela is Allbridge's Soroban stablecoin AMM (allbridge.io:
	// "Estrela, an AMM built on Soroban"; SCF estrela-mrf), a separate product
	// from the Allbridge Core bridge, and its repo-activity came from commits
	// to the bridge's JS SDK (GITHUB_LINK_FIX moves the link to the AMM's own
	// repo, last commit 2025-07-24). STATUS_SOURCE_RETRACT nulls the source.
	// Owner call 2026-12-07: retired on the AMM's own evidence. An audit is
	// not a launch, and no Estrela app was found, so no launch is recorded.
	estrela: {
		from: "Live",
		to: "Inactive",
		basis: "human-verified",
		asOf: "2026-12-07",
		sourceUrl:
			"https://github.com/allbridge-io/dex-soroban-contracts/commits/main",
		wasLive: false,
		note: "Estrela's own repository, allbridge-io/dex-soroban-contracts, was last committed 2025-07-24, and allbridge.io links Estrela's audit but no Estrela app. Read 2026-12-07.",
	},
	// Identity lane 2026-11-12: stellar-vrf (Live) folds into vrf-soroban
	// (Development), and the merge must not hide a running product. Read
	// that day: contract CAW6KECQ...EUPRX holds its instance on mainnet
	// (Soroban RPC getLedgerEntries, absent on testnet); Horizon shows the
	// six transactions the repo README lists, all successful and from the
	// oracle account, including its deploy (CreateContractV2, 2026-09-24) and
	// a request whose target decodes to the contract; and the oracle account
	// has kept calling fulfill on it, most recently 2026-10-18 (the source).
	"vrf-soroban": {
		from: "Development",
		to: "Live",
		basis: "human-verified",
		asOf: "2026-11-12",
		sourceUrl:
			"https://horizon.stellar.org/transactions/5f1f72ba18ec312ab3a033905a2687ec2b56d33606b008f2499c92928bc82f51",
		note: "Live on Stellar mainnet, read 2026-11-12: the VRF contract CAW6KECQMHRTX2GS3JVHWBMOB5JNNOHNOCE635RQS4SWJ72YF56EUPRX exists on mainnet, was deployed by its oracle account on 2026-09-24, and has served requests since; the oracle's latest fulfill call is dated 2026-10-18. The SCF frontend (soroban-vrf-frontend.onrender.com) is suspended; the product is the on-chain oracle.",
	},
	// soroban-ret (slug inferera) was Live on site-liveness from inferara.com,
	// the maker's site. crates.io lists soroban-ret 0.0.4, published
	// 2026-07-26 (0.0.1 on 2026-04-29), and its repository field names
	// github.com/Inferara/soroban-ret, the row's own repo: package-release.
	inferera: {
		from: "Live",
		to: "Live",
		basis: "package-release",
		asOf: "2026-07-26",
		sourceUrl: "https://crates.io/api/v1/crates/soroban-ret",
		note: "soroban-ret 0.0.4 (with soroban-ret-cli 0.0.4) was published to crates.io on 2026-07-26, and the registry names github.com/Inferara/soroban-ret, this project's own repository, as its source. The README calls the tool early development. The status had rested on inferara.com, the maker's site, answering.",
	},
};

/** Website corrections (liveness triage 2026-07-10, boxy-approved): the
 * PRODUCT is verifiably alive but the recorded URL is dead (lapsed apex,
 * rebrand, or move). Overwrites links.website; equality no-ops keep reruns
 * clean. Status stays Live — these were false positives on the death list. */
// ── Moved from scripts/data/curate-projects.ts (2026-10-03) ─────────────
// As local maps these OWNED nothing: curatedFieldsFor could not see them,
// so the daily feed sync wrote tricorn's old name and stellar-registry's old
// GitHub link back the morning after every weekly curate run.

/** links.twitter corrections, equality-guarded like GITHUB_LINK_FIX below:
 * the X account a project's own site links. */
export const TWITTER_LINK_FIX: Record<string, string> = {
	// 2026-11-07: the row carried x.com/rmd_wallet, the account rampmedaddy.com
	// links (RampMeDaddy, a sister product of the same company). Wellspring's
	// own site, wellspring.money, links x.com/WellspringApp.
	wellspring: "https://x.com/WellspringApp",
	// 2026-11-12: lusty, the row lusty-finance folds into, stored a bare
	// "https://x.com/". lusty.finance links x.com/Lustyfinance.
	lusty: "https://x.com/Lustyfinance",
	// Seeded 2026-11-24: blnt.trade's stellar.toml (ORG_TWITTER) and the
	// site's own link both name x.com/BlntProtocol.
	blnt: "https://x.com/BlntProtocol",
};

/** links.github corrections — equality-guarded overwrites for records whose
 * repo link points at the WRONG place (org renames, project splits). */
export const GITHUB_LINK_FIX: Record<string, string> = {
	// sls-116 decisions 2026-11-23: SORA's repo, the one its SCF page links
	sora: "https://github.com/tolgayayci/sora",
	// org renamed AquaToken→AquariusDeFi (old page is an empty shell)
	aquarius: "https://github.com/AquariusDeFi",
	// registry split out of scaffold-stellar into its own org 2026-05-19;
	// the old link now literally shows a different product's code
	"stellar-registry": "https://github.com/stellar-registry/contracts",
	// Row-facts 2026-09-05: SCF-seeded row (SCF #44 Build) with no links. The
	// SCF project page links the author (github.com/NibrasD); the author's
	// Stellar-VRF repo (BLS12-381 VRF + drand for Soroban, pushed 2026-08-21)
	// is the row's own subject ("ECVRF plus Drand verifiable randomness for
	// Soroban contracts"). The SCF-linked frontend
	// (soroban-vrf-frontend.onrender.com) answers 503 "Service Suspended".
	"vrf-soroban": "https://github.com/NibrasD/Stellar-VRF",
	// check-links 2026-09-07: normalfinance/normal-v1 404s. Of seven fuzzy
	// name matches across the dead-link queue this was the only one with
	// corroborating evidence — the successor repo's homepage IS the project's
	// own site (normalfinance.io). The other six were rejected: a docs repo, an
	// org placeholder, a widget, all name-similar and evidence-free.
	normal: "https://github.com/normalfinance/normal-index-v1",
	// 2026-10-23 (GitHub API, read-only): paltalabs/defindex is archived
	// (last push 2026-07-01); defindex-io/stellar-contracts is its fork, not
	// archived, homepage defindex.io (the row's own site), pushed 2026-10-14.
	// The repo index already stamps it as the old repo's successorRepo from
	// the curated relations map; the row's link still named the archived repo.
	defindex: "https://github.com/defindex-io/stellar-contracts",
	// 2026-10-23 (GitHub API, read-only): the row lists stellar/freighter
	// ("Stellar browser extension") and stellar/freighter-mobile ("Freighter's
	// mobile wallet") in github.repos, but links.github named the mobile repo;
	// the extension is the wallet's main repo, the one its release notes come
	// from (STATUS_FIX freighter sources github.com/stellar/freighter/releases).
	freighter: "https://github.com/stellar/freighter",
	// ── 2026-11-12 repo-link sweep (GitHub API and github.com, read-only).
	// The stored link names a repo GitHub now redirects (301) to another
	// owner. enrich-repos already indexes the repo under the new path, so the
	// row's links.github and the repo it cites named two different owners.
	// Each value below except paykit's is GitHub's own redirect target for the
	// stored link, which proves it is the same repository; the comment beside
	// each names the tie between the new owner and the row. paykit is a
	// relink, not a redirect: its old link, the usepaykit org, still answers
	// 200. Not relinked: planet-pay, whose link redirects to an account whose
	// repo has no README and a description that does not name the row.
	// techlibs (a 13-repo dev studio) moved it to BWB's org; README: "Soroban
	// contracts and Stellar integration code for BWB Digital Assets".
	bwb: "https://github.com/BWB-Labs/bwb-stellar",
	// moved from an individual's account to the wallet's org, which holds ten
	// swift-ex repos; README: "SwiftEx Wallet".
	swiftex: "https://github.com/SwiftExWallet/SwiftEx",
	// the row's own site (equilibrium.co) links github.com/equilibriumco.
	quasar: "https://github.com/equilibriumco/quasar",
	// the row's own site (sodax.com) links this exact repo.
	sodax: "https://github.com/gosodax/sodax-sdks",
	// the new org is "Hyperledger Solang, an LF Decentralized Trust lab".
	solang: "https://github.com/hyperledger-solang/solang",
	// moved out of gaudiatech ("Kata Games"); the README's logo is served
	// from kata.games.
	katagames: "https://github.com/pyved-solution/pyved-engine",
	// grants-projects is "Grant Projects by BIoT Labs"; same company's org.
	"ea-kazi": "https://github.com/BIoTLabs/EA_KAZI_backend_ic",
	// moved from an individual's account. No page names the new owner: the
	// tie is the redirect plus the repo's own README, "Stellar Conditional
	// Ownership and Rental Smart Contract" (the row is plutus.rentals).
	plutus: "https://github.com/MavenArchive/stelien",
	// the old owner's account answers 404. No page names the new owner: the
	// tie is the redirect plus the repo's own description (it has no
	// README), "Woocommerce plugin for Swplug".
	swplug: "https://github.com/flarcos/swplug-plugin",
	// the old owner's account answers 404 (renamed) and the repo redirects;
	// the row's own site (stellartools.xyz) still links the old path, so this
	// is the same repository. Its README is create-next-app boilerplate.
	"stellar-tools": "https://github.com/yripper/stellar-tools",
	// a relink, not a redirect: the row linked the usepaykit org, which
	// still answers 200. Its own site (usepaykit.dev) links this repo, and
	// the payrouteshq org says it is the maker of "StellarTools, PayKit SDK
	// and more". The row's usepaykit/stellar-tools moved there too. The
	// repo, not the org: the org also holds products of its own.
	paykit: "https://github.com/payrouteshq/paykit-sdk",
	// ── 2026-11-12: the stored repo answers 404 (private or deleted; GitHub
	// answers the same for both) and a successor ties back to the row.
	// SAFU's two rows both linked an individual's safu-protocol repo. The same
	// owner's safu-soroban README: "SAFU ProtectionPool: Soroban ... built for
	// SCF #44", the round the safu-protocol row says funded it.
	safu: "https://github.com/mrkanchwala/safu-soroban",
	"safu-protocol": "https://github.com/mrkanchwala/safu-soroban",
	// the old owner account (PeerPESA-dAPP) answers 404; the peerpesa org's
	// profile links peerpesa.co, the row's own site, and holds
	// Stellar.PeerPESA ("Peerpesa-Stellar ... DApp").
	peerpesa: "https://github.com/peerpesa",
	// ── 2026-11-12 identity lane: two products shared one link, or a row
	// cited another product's repo. Each value is what the row's own evidence
	// names; GITHUB_REPOS_SET makes the github group agree.
	// Estrela is Allbridge's Soroban stablecoin AMM (allbridge.io: "Estrela,
	// an AMM built on Soroban"), separate from the Allbridge Core bridge. Its
	// SCF page (estrela-mrf) links this repo, the code Quarkslab audited as
	// Allbridge Estrela. The row linked the bridge's JS SDK.
	estrela: "https://github.com/allbridge-io/dex-soroban-contracts",
	// ChainCred linked Chaincerts' contracts repo (kommitters, SCF #13 and
	// #18). Its own code is the ChainCred repo of an individual's account, the
	// repo its Inactive verdict already cites.
	chaincred: "https://github.com/Prince29chouhan/ChainCred",
	// The row is Inferara's SCF #41 award, "Soroban Disassembler (Working
	// Title)", whose page asks for a Soroban reverse engineering tool. This
	// repo is Inferara's reverse-engineering tool for Soroban contracts and
	// says the Stellar Community Fund funds it. The org link stays on
	// inference, which keeps the org's other repos.
	inferera: "https://github.com/Inferara/soroban-ret",
	// The row linked an individual's account. This repo's homepage is the
	// row's own site (pretium.africa) and its README introduces it as the MCP
	// server for Pretium.
	pretium: "https://github.com/derrickbundi/pretium-mcp",
	// Not relinked on 2026-11-12, each still naming an account rather than an
	// org or repo, because no evidence ties a better target: benkiko
	// (BenkikoDAO is the project's own account, named for it, with no public
	// repos), icanproveit (the account its SCF page links; its one
	// project-named repo is empty), docking-zone (the account its SCF page
	// links; its one product repo holds NEAR contracts, not Stellar code),
	// borderdollar (an individual's account holding no BorderDollar repo),
	// stellars-finance (an account named for the project and linked by its SCF
	// page; its one repo is a fork whose homepage is another product's demo)
	// and renesis (an individual's account whose profile names Renesis; its
	// two repos are unrelated forks, no Renesis org exists, and renesis.fi
	// links no GitHub).
	// ── 2026-12-09: rows whose code no repository we held could read. Each repo
	// is tied to the row by the project's own site, docs, npm page or SCF
	// submission, or by an org with the project's verified domain, and a file
	// holding Stellar code was opened in it. Multi-chain monorepos are left
	// out here (their Stellar folder is a small part of the repo).
	// vaquita-fi is a personal account with no name; vaquita-labs is the org
	// whose site is vaquita.fi, and vaquita-labs/stellar holds the Soroban code.
	vaquita: "https://github.com/vaquita-labs/stellar",
	// The listed repo is a one-day proof of concept on a personal account
	// (2026-04-28). reapprotocol.com links npm @reapp-sdk/core, whose README
	// links reapp-protocol/reapp-protocol-contracts, which redirects here. The
	// ackrate repos are archived (last push 2026-10).
	reapp: "https://github.com/ackrate/ackrate-protocol-contracts",
	// M0's docs page "MGUSD on Stellar" links it as the token's minter contract.
	mgusd: "https://github.com/m0-platform/mgusd-minter-gateway",
	"circle-cctp-cross-chain-transfer-protocol":
		"https://github.com/circlefin/stellar-cctp",
	// kalien.xyz's footer links it (a personal account).
	kalien: "https://github.com/kalepail/kalien",
	// orionhq.run links github.com/lightgatehq in its header and footer.
	orion: "https://github.com/lightgatehq",
	spiko: "https://github.com/spiko-tech/stellar-contracts",
	// The SCF submission's repo (SamirStream/stellar-demo) names this as its home.
	"the-signal": "https://github.com/TheSignalHub/escrow-stellar",
	upshift:
		"https://github.com/upshift-protocol/stellar-upshift-vault-contracts",
	// The org's verified domain is xbid.ai.
	"xbid-ai": "https://github.com/xbid-ai",
	azza: "https://github.com/Blocverse01/azza-stellar-modules",
	// Linked from BIM Exchange's own SCF submission; the exchange itself is closed.
	"bim-exchange": "https://github.com/lpvelo/BIM-Stellar",
	// docs.crediolabs.ai links the untangledfinance org (shared with Untangled
	// Finance), so the link names Credio's own repo, not the org.
	"crediolabs-ai": "https://github.com/untangledfinance/oz-policy-builder",
	// ── 2026-12-14: github.com/tupui is the founder's personal account, so
	// every Stellar repo on it was credited to Tansu (Stellar Stratum, a
	// separate multisig app, and four other side projects). Tansu's mainnet
	// contract record names Consulting-Manao/tansu; the org also holds
	// ChimpDAO, so the link names the repo, not the org.
	tansu: "https://github.com/Consulting-Manao/tansu",
};

/** Rebrands — name, website, and description move together so both the old
 * and new brand stay searchable. Equality no-ops keep reruns clean. */
export const REBRANDS: Record<
	string,
	{ name: string; website: string; description: string }
> = {
	// boxy 2026-07-09: "tricorn is live (as) utexo" — human-confirmed live.
	// tricorn.network 301s → bridge.utexo.com → mint.utexo.com. Coinspect
	// audited the Stellar/Soroban integration (stellarsecurityportal.com/report/31).
	tricorn: {
		name: "Utexo",
		website: "https://mint.utexo.com",
		description:
			"Utexo (formerly Tricorn) is a live cross-chain bridge supporting EVM and non-EVM chains, moving assets to and from Stellar. Its Stellar/Soroban bridge integration was audited by Coinspect. Rebranded from tricorn.network to utexo.com.",
	},
	// 2026-10-31: SDF renamed Freighter to Varial ("Today, Freighter becomes
	// Varial", stellar.org/blog/foundation-news/freighter-is-now-varial).
	// freighter.app 301s to varialwallet.com; the extension, mobile and docs
	// rename PRs merged 2026-10-28 and 2026-10-29, and the SDK moved from
	// @stellar/freighter-api to @stellar/varial-sdk (7.0.0, 2026-10-28; the
	// docs PR says dapps on the old package keep working). The GitHub repos
	// keep their names, so links.github is unchanged.
	freighter: {
		name: "Varial",
		website: "https://varialwallet.com",
		description:
			"Varial (formerly Freighter, renamed 2026-10-29) is the Stellar Development Foundation's official non-custodial Stellar wallet: a browser extension (Chrome, Firefox, Brave) and iOS/Android apps. Users self-custody their private keys to hold, send and receive XLM and Stellar assets and sign Stellar and Soroban transactions, across Mainnet, Testnet and Futurenet (Friendbot funding). Dapps integrate it through @stellar/varial-sdk, formerly @stellar/freighter-api.",
	},
};

/** Name corrections. The lumenloop mapper writes `name`, so a rename that is
 * not registered here is reverted by the next nightly sync — the class that
 * silently undid curation for weeks (#730). Equality no-ops keep reruns clean.
 * Pair with IDENTITY_FIX (curate-projects.ts) so the old name stays an alias. */
export const NAME_FIXES: Record<string, string> = {
	liqvidxyz: "Liqvid",
	// i³ 2026 intake (2026-09-23): the row's own site is choppaddi.com and its
	// description says "Choppaddi (FKA FastBuka)"; fastbuka.com answers 503.
	// The product is Choppaddi now; the former name stays as an alias.
	fastbuka: "Choppaddi",
	// Raven #39: the Stellar Playbook lists "Wirex" (wirexapp.com). Our row
	// was named for the Wirex Pay product; wirexpaychain.com now 301s to
	// wirexapp.com. The company is the entity; Wirex Pay stays as an alias.
	"wirex-pay": "Wirex",
	// 2026-11-12, identity lane: "Inferera" names no product; it misspells
	// Inferara, the maker. The row is Inferara's SCF #41 award (Soroban
	// Disassembler, a working title), shipped as soroban-ret.
	inferera: "soroban-ret",
};

/** Editorial search-ranking boost (Projects.prominence, 0–100; 90 = the
 * canonical pick for its category, 70 = established, 50 = notable, 0 =
 * default). Exact-sync per slug. Not mapped by the feed sync, so no
 * ownership entry is needed. Each row names the fact behind the number. */
export const PROMINENCE_SET: Record<string, number> = {
	// Playbook battery 2026-08-21: 14 exchanges seeded the same day tied on
	// score, so CEX.IO and Coinone led "which exchanges list XLM" while
	// Binance and Coinbase came last. Tiered by CoinGecko 24h XLM volume
	// read 2026-08-21 (Binance $47.8M, Upbit $36.2M, Coinbase $32.9M,
	// Bithumb $13.7M, WhiteBIT $11.6M, Kraken $8.3M, Bybit $8.0M, KuCoin
	// $7.1M, Gate $4.9M, Bitstamp $2.5M, Coinone $1.6M, HTX $0.7M,
	// Crypto.com $0.6M, CEX.IO $19k).
	binance: 70,
	coinbase: 70,
	upbit: 60,
	kraken: 60,
	bithumb: 50,
	whitebit: 50,
	bybit: 50,
	kucoin: 50,
	"gate-io": 40,
	bitstamp: 40,
	coinone: 30,
	htx: 30,
	"crypto-com": 30,
	"cex-io": 20,
};

export const WEBSITE_FIXES: Record<string, string> = {
	// ── 2026-09-15, from the new MOVED OR GONE bucket in
	// mark-inactive-projects.ts. Both rows still point at a domain that now
	// redirects somewhere else; both destinations were opened and read.
	//
	// jumpa — jumpa.xyz 301s to usejumpa.com, which answers 200 titled "Jumpa".
	// Same product, new domain.
	jumpa: "https://usejumpa.com/",
	// quasar — the row stored its PARENT's site, eiger.co, which now redirects
	// to equilibrium.co ("Equilibrium - Equilibrium Labs"). Eiger renamed; the
	// relationship is unchanged, so the parent's live domain is the value.
	//
	// NOT equilibrium.co/quasar, which looks like the obvious product page and
	// is a SOFT 404: it returns HTTP 200 with a body reading "404: This page
	// could not be found", and so does /zzz-not-a-page. A 200 is not a page —
	// control for the catch-all before trusting a deep link.
	quasar: "https://equilibrium.co",

	// 2026-09-15. Seeded from the SCF page as
	// https://www.micro-be.com/en/entreprise.htm, which answers 200 — but
	// Payload strips `www.` on write (curate-projects.ts line ~2643 already
	// compensates for this when COMPARING), and micro-be.com without the www
	// serves nothing under /en: the whole English tree 404s there while the
	// apex root 200s. So the stored value was a 404 the moment it was written,
	// and check-links caught it the same day.
	//
	// The root is the value that survives the strip. Worth remembering when
	// seeding any row: store a URL that works WITHOUT www, because that is what
	// will actually be stored.
	"micro-be": "https://micro-be.com/",

	// check-links 2026-09-07: the cited blog post 404s but the operator's site
	// is alive — and its own menu now reads "Descontinuação tokens BRL", the
	// operator saying the BRL tokens are discontinued. Relinked to the site;
	// the discontinuation is a status question for a human, not a link fix.
	brl: "https://ntokens.com/",

	// Case-mangled at seed (audit C2): github.io paths are case-sensitive;
	// the stored all-lowercase path 404s while the real page serves.
	chaincred: "https://prince29chouhan.github.io/ChainCred_landing/",
	// Gap-matrix sourced pass 2026-08-29: row had no website; asgcard.dev is
	// the operator's live product site (full landing, no pre-launch markers).
	asgcard: "https://asgcard.dev",
	// Liveness sweep 2026-08-21: sorobansecurity.com 301s to
	// stellarsecurityportal.com (the host move the research corpus was
	// migrated to in sls-003); the project row still pointed at the old host.
	"stellar-security-portal": "https://stellarsecurityportal.com/",
	// Raven #39: the recorded rain.com is "Rain — a licensed crypto exchange in
	// Bahrain" (its own <title>), a different company. The Stellar card-program
	// provider is rain.xyz ("Stablecoin payments platform for enterprise |
	// Rain"), which is the URL the Stellar Playbook debit-cards page links.
	// NOT the lapsed-domain class: rain.com is alive, it is simply not Rain.
	rain: "https://www.rain.xyz/",
	// Afriex operates today at afriex.com (200; afriexapp.com www even redirects there) with active App Store/Google Play listings; only the recorded afriexapp.com…
	afriex: "https://www.afriex.com/",
	// Sourced-queue pass 2026-08-28: warmancer.io 404s on root and www while
	// warmancer.com serves the game ("Warmancer" <title>) — the project moved
	// domains and the row kept the dead one.
	warmancer: "https://www.warmancer.com/",
	// sls-100 (#1911): Hana's site is www.hanawallet.io again (hanawallet.io
	// 308s there); hana.money answered 307 to wendmoney.com.au, a different
	// product, on 2026-11-02. Payload strips www. on write, and the stored
	// hanawallet.io reaches the wallet site through its own same-site 308.
	hana: "https://www.hanawallet.io/",
	// ARST Argentine-peso stablecoin has a live dedicated site (arst.finance/en, 'ARST — The Argentine Peso Stablecoin', deployed on Stellar among other chains); r…
	arst: "https://www.arst.finance/en",
	// boss-pay's recorded bossmoney.africa lapsed and was re-registered by
	// strangers (2026-07-06: 301 → Turkish gambling site; 2026-07-20: 301 →
	// drakorindo.live streaming site). The live product is IDT Corporation's
	// bossmoney.com (NMLS 935577; Stellar per idt.net + stellar.org blog). The
	// PARTNER side was corrected in curate-partners URL_CORRECTIONS on 07-06;
	// this fixes the PROJECT row that kept serving the hijacked domain.
	"boss-pay": "https://www.bossmoney.com/",
	// WITHDRAWN 2026-09-07. This fix was added when www.bravepay.net served
	// wallet/POS content; it now returns Cloudflare's "Suspected Phishing"
	// interstitial (403), while the apex bravepay.net is NXDOMAIN on both
	// 1.1.1.1 and 8.8.8.8. Linking a row at a host flagged for phishing is
	// worse than serving no link, so the row keeps neither: bravepay is in
	// WEBSITE_REMOVE_DEAD and this entry is gone. Found because the two maps
	// fought — one nulling the apex, one setting the www — and the idempotence
	// gate reported a write that replanned on every run.
	// Still alive and unflagged: help.bravepay.net serves "Brave HelpCenter"
	// (200, read 2026-09-07). A help centre is not the product site, so it is
	// recorded here rather than published as one — a human can decide.
	// BRZ stablecoin actively offered by issuer Transfero, live at transfero.com featuring BRZ; recorded brztoken.io returns 404.
	brz: "https://www.transfero.com/",
	// Old domain depayapp.com serves the rebranded live site depay.us (200, 'infraestructura de pagos cross-border', same org per hreflang); old domain's TLS cert …
	depay: "https://depay.us/",
	// Rebranded to Choppaddi and live at choppaddi.com (200, food-delivery content still referencing FastBuka), while fastbuka.com returns 503.
	fastbuka: "https://choppaddi.com/",
	// Recorded 'website' was a now-broken Google Slides link; freshly awarded SCF #37 build ($135k, Build phase) per communityfund.stellar.org, named among active …
	lumenshade:
		"https://communityfund.stellar.org/project/lumenshade-privacy-pools-hnp",
	// Meria operates today: live staking platform at meria.com/en/staking + stake.meria.com, Feb 2026 Taurus partnership announcement; recorded defi.meria.com subd…
	"meria-defi": "https://www.meria.com/",
	// Securrency was acquired by DTCC (closed Dec 2023) and rebranded DTCC Digital Assets, active with 2026 announcements (dtcc.com/news/2026/may/04 tokenization s…
	securrency: "https://www.dtcc.com/digital-assets",
	// Live: sfxchange.co 302s to www.sfxchange.co returning 200 titled 'SFx Money App'; only the recorded /en deep link 404s.
	sfx: "https://www.sfxchange.co/",
	// The Stellar MetaMask snap is listed and installable on the official Snaps directory (snaps.metamask.io/snap/npm/stellar-snap; bogus-slug control 404s), npm s…
	"stellar-metamask": "https://snaps.metamask.io/snap/npm/stellar-snap/",
	// Continues as OBSRVR Radar: radar.withobsrvr.com live ('Stellar Network Explorer | OBSRVR Radar'), github.com/withObsrvr/stellarbeat pushed 2026-07-09; stella…
	stellarbeat: "https://radar.withobsrvr.com/",
	// xycLoans WebApp live at https://main.xycloans.app/ with docs.xycloans.app live and the xycloo GitHub org pushing as recently as 2026-07; only the recorded ap…
	xycloans: "https://main.xycloans.app/",
	// No-check triage 2026-09-01 (basis lane, 171 weak rows with no successful
	// check): each row's recorded host 301s to a NEW host, so the checker
	// stops at the offsite hop and the row never earns a success. Every target
	// below was fetched the same day — HTTP 200 and a page title naming the
	// brand (quoted). Same-org moves only: takeover / parked / dead targets
	// stay OUT of this map and wait for an owner verdict.
	// agnostic.dev → agnostic.tech ("Agnostic — Data & AI Infrastructure")
	agnostic: "https://agnostic.tech/",
	// 57blocks.io → 57blocks.com ("Home · 57Blocks"); three rows share it
	autoaction: "https://57blocks.com/",
	"soroban-resource-usage-reporter": "https://57blocks.com/",
	"soroban-timelock-contract": "https://57blocks.com/",
	// ax.al → axal.com ("Axal: High Yield Savings")
	axal: "https://axal.com/",
	// useblaze.app → blaze.money ("Blaze | Money Without Borders")
	blaze: "https://blaze.money/",
	// cantina.xyz → cantina.security ("Cantina | Agentic Security Platform")
	cantina: "https://www.cantina.security/",
	// centiiv.com → centiiv.io ("Centiiv", h1 "Global payments")
	centiiv: "https://www.centiiv.io/",
	// dfslab.net → dfs.vc/lab.html ("DFS — Lab")
	"dfs-labs": "https://www.dfs.vc/lab.html",
	// encode.club → encodeclub.com ("Encode Club")
	"encode-club": "https://www.encodeclub.com/",
	// pagcrypto.finance → pag.finance ("PagFinance")
	pagcrypto: "https://pag.finance/",
	// plutope.io → plutope.com (200, untitled SPA shell)
	plutope: "https://plutope.com/",
	// tagocash.com → tago.cash ("TagoCash")
	"tago-cash": "https://tago.cash/",
	// apex 301s to the blog ("Tellus Cooperative")
	"tellus-cooperative": "https://blog.telluscoop.com/",
	// traceeapp.com → traceegroup.com ("tracee | Digital assets and AI
	// consulting")
	tracee: "https://traceegroup.com/",
	// thisisvank.com → vank.co ("Cuenta multimoneda para empresas — VANK")
	vank: "https://vank.co/",
	// mywalletguru.com → walletguru.com ("Wallet Guru: Streaming Payment
	// Platform")
	"wallet-guru": "https://www.walletguru.com/",
	// discord.gg short link → canonical invite URL ("WEB3DEV")
	web3dev: "https://discord.com/invite/web3dev",
	// wirexpaychain.com → wirexapp.com ("Wirex | Crypto Wallet, Cards &
	// Payments")
	"wirex-pay": "https://www.wirexapp.com/",
	// zig3.io → zig3.org ("Zig3V2")
	zig3v2: "https://zig3.org/",
	// saw.galois.com → Galois docs ("SAW: The Software Analysis Workbench")
	saw: "https://tools.galois.com/saw",
	// apex → stellar.rgstry.xyz ("Stellar Registry")
	"stellar-registry": "https://stellar.rgstry.xyz/",
	// mowblox.com → devtrak.build ("Devtrak" — the slug's own brand)
	devtrak: "https://devtrak.build/",
	// thexbank.io → txbfi.com ("TXBFI | Your money, your control")
	thexbank: "https://txbfi.com/",
	// dd.xyz → dapp.webacy.com (dd.xyz is Webacy's product; "Webacy / Home")
	dd: "https://dapp.webacy.com/",
	// /protocol path 404s; the root serves "Home | Normal"
	normal: "https://www.normalfinance.io/",
	// ── Row-facts pass 2026-09-05 (every target fetched that day):
	// autowhale.io 301s to renesis.fi — the same company (raw HTML footer
	// "© 2025 Autowhale Labs GmbH"; github.com/autowhale's profile blog is
	// renesis.fi). The offsite hop is why the row never earned a liveness
	// success. Title "Crypto Portfolio Management & Execution System |
	// Renesis". Name/alias stays an owner call (NAME_FIXES/ALIAS_ADD).
	autowhale: "https://renesis.fi/",
	// The recorded sheet id was lowercased at seed (the chaincred case-
	// mangling class, audit C2) and 404s; the SCF page carries the real id,
	// which serves 200 ("Very extensive list of very questionable token
	// domains"). The Inactive verdict rested on that 404 — owner re-triage.
	"scam-flagging-system":
		"https://docs.google.com/spreadsheets/d/1JCkWZ3X1h6kJKM6ZCZThDshK_whhNiTyGTV8R24Anho/edit?usp=sharing",
	// SCF-seeded program row with no link: the SCF project page's Website
	// field is discord.gg/web3dev (the WEB3DEV community that ran the study
	// group); the invite resolves 200 ("WEB3DEV", 9,692 members) — same
	// canonical invite form as the web3dev row above.
	"study-stellar-sdk-soroban": "https://discord.com/invite/web3dev",
	// 2026-11-12, identity lane: inference and inferera both linked
	// inferara.com, the maker's site. The Inference language has its own,
	// which serves the release its status cites ("v0.0.5 is available" and
	// install.sh). inferera keeps inferara.com, the site its SCF page names.
	inference: "https://inference-lang.org/",
	// 2026-11-12: the row's website was its GitHub repo. Its SCF page
	// (stellar-command-insights-sci-czo) names this app as the website, the
	// one the folded soroban-elk row linked. It answered 429 to two reads
	// that day, a rate limit, which is no verdict either way.
	"stellar-command-insights": "https://voluble-fairy-844611.netlify.app/",
	// 2026-11-23, from the weak-basis sweep's first run with the domain check
	// (Actions run 45053394104): komet.runtimeverification.com does not exist
	// (NXDOMAIN from two public resolvers). The tool is alive: its repository
	// was pushed in August and its documentation answers 200 at
	// docs.runtimeverification.com/komet, titled "README | komet". Same
	// product, new address. Owner-approved 2026-11-23.
	komet: "https://docs.runtimeverification.com/komet",
	// Owner call 2026-12-07. kaleonstellar.com answers 404 on the daily link
	// check. The farm app's own repository, kalepail/kale-site (pushed
	// 2026-12-05), names kalefarm.xyz as its homepage, and its Cloudflare
	// Pages deployment answers 200 at kale-site.pages.dev. kalefarm.xyz was
	// not loaded directly: the reading machine's web filter blocks it; its
	// newest archived capture (2026-08-09) answered 200.
	kale: "https://kalefarm.xyz/",
	// xbull.app fails the daily link check (fetch failed, 29 runs); the
	// wallet answers 200 at wallet.xbull.app (read 2026-12-07).
	xbull: "https://wallet.xbull.app/",
};

/** Curated seeds — create-if-missing directory entries with human-verified
 * provenance. Never updates an existing row (slug match = skip), so a seed
 * can't clobber later edits. Keep this list SHORT and evidence-quoted. */
/** Additive type tags for EXISTING rows (truth battery guard D, 2026-08-27):
 * the Oracle vertical had no enum member, so every oracle provider carried
 * types:[] and the whole category was invisible to type browse. Each row's
 * evidence is its own already-sourced description (identity, not liveness —
 * status/provenance untouched). ADD-only: never removes or replaces types.
 * Excluded on mention-vs-identity grounds: stellar-oracle-shield (oracle
 * MONITORING tool), mpcvault (wallet whose prose mentions oracles). */
/** Additive rename-continuity aliases (sls-050 machinery as DATA): a former
 * or alternate name a row must stay findable by. ADD-only, never replaces.
 * zenex: the project launched as Hermes (its own description says
 * "formerly Hermes"); wave-5 found "what happened to Hermes exchange"
 * missing zenex entirely because the alias existed only as prose. */
/** Replace a project's logo from a URL the owner named. The lane downloads
 *  it, rasterises an SVG to a padded 512px PNG (next/image serves no SVG),
 *  uploads it to the media collection and points `logo` at it. The media
 *  doc's alt carries the source URL, which is how a re-run knows to skip. */
export const LOGO_SET: Record<
	string,
	// `url` is downloaded by the lane; `file` is read from the checkout (for a
	// mark that had to be converted by hand, e.g. from an .ico). One of the two.
	{ url?: string; file?: string; note: string }
> = {
	// i³ 2026 nominees, owner-named 2026-09-23. The stored Abroad logo was a
	// GitHub identicon; the stored Tansu logo was another project's mark.
	abroad: {
		url: "https://abroad.finance/assets/abroad-favicon.png",
		note: "the teal chevron mark the owner sent; the site's own favicon",
	},
	tansu: {
		url: "https://tansu.dev/img/logo.svg",
		note: "tansu.dev's own logo, owner-named",
	},
	// The other six the owner flagged as missing on the ballot (2026-09-23):
	// stored as an .ico saved as .png, a 404, or a GitHub identicon.
	bousol: {
		url: "https://www.bousolapp.com/icon.png",
		note: "site's 512px app icon; the stored 'png' was an .ico",
	},
	rahat: {
		url: "https://rahat.io/RahatSymbol.png",
		note: "site's own symbol; the stored logo was a GitHub identicon",
	},
	tucambio: {
		url: "https://www.tucambio.app/logo.svg",
		note: "site's logo (og:image); the stored logo was a GitHub identicon",
	},
	liqvid: {
		url: "https://static.tildacdn.com/tild6332-3164-4961-a264-663836636439/Liqvid-logo-primary.svg",
		note: "the logo the site itself loads (Tilda CDN); the stored file 404s",
	},
	swiftex: {
		url: "https://swiftexchange.io/images/logo.png",
		note: "site's logo (og:image); the stored logo was a GitHub identicon",
	},
	"rivool-finance": {
		url: "https://unavatar.io/x/rivool_finance",
		note: "the blue flag mark the owner sent (2026-09-23); the project's X avatar, the site itself only serves a 60px favicon and a wordmark",
	},
	"trustless-work": {
		url: "https://unavatar.io/x/trustlesswork",
		note: "the blue TW hexagon on a black disc the owner sent (2026-09-24); the project's X avatar, the GitHub org avatar is the same mark without the disc",
	},
	"stellar-security-portal": {
		file: "public/awards/logos/stellar-security-portal.png",
		note: "the site only serves an .ico (logo.ico); converted to PNG by hand, committed with the awards overrides; the stored file 404s",
	},
	// Owner-flagged 2026-12-11: the stored "arkafund-logo.png" is the Dogstar
	// company's dog mark (Dogstar makes Arka.fund), not Arka.fund's own.
	arkafund: {
		file: "public/projects/logos/arkafund.png",
		note: "Arka.fund's own arrow mark, cut square from the wordmark its site serves (arka.fund/logo-arkafund.png) on the site's own background (#0f172a); the site has no favicon or X account; the stored file was Dogstar's mark",
	},
	// Owner-flagged 2026-12-11: Freighter was renamed Varial on 2026-10-29 (see
	// REBRANDS) but still showed Freighter's purple key.
	freighter: {
		file: "public/projects/logos/varial.png",
		note: "Varial's own square app icon, rendered from the varial-icon.svg its site serves (varialwallet.com/images/varial-icon.svg); replaces Freighter's key after the 2026-10-29 rename",
	},
	// Seeded 2026-11-24: the ORG_LOGO blnt.trade's stellar.toml names (PNG,
	// served 200 that day).
	blnt: {
		url: "https://blnt.trade/icons/tokens/blnt.png",
		note: "the ORG_LOGO in blnt.trade's own stellar.toml",
	},
};

/** Shadow → canonical: rows that are a duplicate or former name of another
 *  project. Sets `canonicalSlug` (never deletes; pair with STATUS_FIX → Draft
 *  to hide the duplicate from listings while search still folds to it). */
export const CANONICAL_SET: Record<string, string> = {
	choppaddi: "fastbuka", // 2026-09-23 duplicate seed; see STATUS_FIX
	// sls-116 decisions 2026-11-23: the Draft row holding Sora's repo link is
	// the served sora row's duplicate
	"sora-cli": "sora",
};

export const ALIAS_ADD: Record<string, string[]> = {
	// The SCF project is "Enable"; the company and website are Humanity Link,
	// so a reader who knows either name finds the row (packet 2026-09-14).
	enable: ["Humanity Link"],
	// The SCF #45 seeds (sls-111, 2026-11-11): the other name the SCF page or
	// the operator's own site gives each product.
	pods: ["Deframe"], // the page: "Deframe (by Pods)"
	"agentsmith-x402": ["AgentSmith"], // 57Blocks' own name for the product
	"principal-protocol": ["Principal"], // the SCF project title
	zkella: ["ZKELLA Protocol"], // the SCF title's leading words
	// An SCF PROJECT title is an identity once its page is joined to the row
	// by slug in SCF_SLUG_OVERRIDES (scripts/data/scf-joins.ts): it is the
	// name SCF's funded-projects listing shows, so a reader who has only that
	// name must reach the row (sls-111: Raven resolved both titles below and
	// got found: false). A free-text SUBMISSION title or description is still
	// never an identity, and neither is a project title that reads as a
	// category and would answer a category query (verseprop's "A real estate
	// tokenization platform", the 2026-08-31 rule below). Each alias here was
	// checked on 2026-11-11 against every served row, by resolve and by
	// search's name match: no other row carries it, and no other row's name
	// or alias query changes its answer. Search's name match ranks the row
	// first (score 3) for the whole title and for a question built around it,
	// such as "what is Open RWA Vault Infrastructure", "open rwa vault" or
	// "The Merchant Settlement Rail for Africa on Stellar"; a partial phrase
	// ("rwa vault", "settlement rail for africa", "merchant settlement rail
	// africa") and a category question ("best rwa vault") are not promoted.
	strata: ["Open RWA Vault Infrastructure", "Open RWA Vault"], // open-rwa-vault-infrastructure-nis; the short form is how the intake list and Raven cite it
	slimepay: ["The Merchant Settlement Rail for Africa"], // the-merchant-settlement-rail-for-africa-bzf
	// 2026-12-04: resolve answered found false for this title and no served
	// row carries it; the title begins with another row's name (bridge).
	lomi: ["Bridge+Anchor XOF/USDC for lomi."], // bridgeanchor-xofusdc-for-lomi-xpb
	zenex: ["Hermes"],
	// ── 2026-08-31 SCF absence review (docs/SCF-SEED-REVIEW-2026-08-31.md):
	// product names their SCF submissions use, verified by website-domain
	// equality between the SCF page and the row. Only PRODUCT names — the
	// descriptive submission titles ("a real estate tokenization platform")
	// are not identities and are not aliased.
	fastbuka: ["Fastbuka"], // renamed to Choppaddi (NAME_FIXES); the former name still finds the row
	obsrvr: ["Flow"], // OBSRVR's pipeline product; SCF site = withobsrvr.com
	untangled: ["OctoPos"], // Untangled's vault infra submission (stellar.untangled.finance)
	"dfs-labs": ["Stellar Surge"], // row desc literally describes Surge; dfslab.net
	ichi: ["Solo Labs"], // SCF desc: "through the ICHI Automated Liquidity Manager"
	"bp-ventures": ["StellarMesh", "BPV"], // BPV = BP Ventures; bpventures.us
	"stellar-router-sdk": ["Meta Contracts"], // exact jsr.io/@creit-tech/stellar-router-sdk match
	reclaim: ["zkFetch"], // row desc already names its zkFetch SDK
	inferera: ["Inferara", "Inferera"], // renamed soroban-ret (NAME_FIXES); the maker's name and the old misspelling still find it
	// Seeded 2026-11-24 (SEEDS): the token and product name, and the name its
	// toml (ORG_DBA) and site title use. No served row carried any of them.
	blnt: ["BLNT", "BLNT V3", "BLNT Trade"],
};

export const TYPE_ADD: Record<string, string[]> = {
	reflector: ["Oracle"], // "decentralized price oracle and data-feed network for Stellar"
	dia: ["Oracle"], // "cross-chain oracle provider live on Stellar/Soroban"
	band: ["Oracle"], // "cross-chain data oracle live on Stellar/Soroban"
	lightecho: ["Oracle"], // "price oracle for Stellar Soroban smart contracts"
	"redstone-finance": ["Oracle"], // "Modular price oracle live on Stellar/Soroban mainnet"
	pyth: ["Oracle"], // "decentralized oracle that delivers real-time price feeds"
	quasar: ["Oracle"], // "price feed oracle grid for Stellar DeFi" (keeps SDK)
	orally: ["Oracle"], // "On-chain oracles with cross-chain capabilities"
	"soroban-optimistic-oracle": ["Oracle"], // optimistic/arbitration oracle (keeps Infrastructure)
	// Battery F-row rotation 2026-08-29: prominent row with types:[] — it is
	// the Go SDK for Stellar (stellar/go-stellar-sdk, repo verified live).
	"go-stellar-sdk": ["SDK"],
	// ── 2026-08-29 gap-matrix pass: the typed pool's 12 example rows (highest-
	// prominence untyped). Evidence = each row's own stored description.
	hubble: ["Analytics", "Indexer"], // SDF's BigQuery data warehouse: full historical ledger record for analytics
	"stellar-quickstart": ["Infrastructure"], // official Docker image bundling Core+Horizon+RPC for local dev
	getblock: ["RPC", "Infrastructure"], // node-as-a-service: managed Stellar RPC endpoints
	// "DeFi" is NOT an enum value (the GAP_VERTICALS trap again — execute run
	// failed validation): use the real verticals.
	vaquita: ["Lending"], // save-to-earn savings protocol on Soroban (deposit-yield = the Lending vertical)
	// Summit SP 26 winner rows (seeded 2026-08-29 with types deliberately
	// empty; typing them IS the human lane, done here):
	quietbook: ["RWA"], // enterprise compliance + RWA build
	"energypay-tesouro-yield": ["Payments", "RWA"], // Brazilian treasury-yield (tesouro) energy payments
	"truway-yield": ["Payments", "RWA"], // tesouro.pix: tokenized Brazilian sovereign debt (Etherfuse TESOURO) sold at PIX payment time
	"stellar-confidential-token-sdk": ["SDK"], // SDK for confidential tokens
	"openzeppelin-stellar-privacy-wallet": ["Wallet"], // confidential-token private-payment wallet
	teji: ["AI"], // CLI plugin for Stellar agents
	"stellar-memory": ["AI"], // memory CLI plugin for Stellar agents
	"sextant-agent": ["AI", "Payments"], // agentic payments over x402/MPP
};

/**
 * Rows whose stored supportedNetworks curate clears: SUPPORTED_NETWORKS below,
 * which curate-projects.ts applies, maps each to [] (exact-sync, the mechanism that cleared
 * allbridge on 2026-10-23 and now serves its derived onchain-activity list),
 * so the API serves the networks it derives from evidence. A stored list is
 * served with networksBasis "curated", which the spec reads as complete. The
 * nine SCF #45 seeds of 2026-09-15 stored ["stellar"], a Stellar-only claim
 * for teams that run on other chains too (Minisend: EVM chains and Solana).
 * Each is SCF-awarded with no contracts, TVL or anchor coverage on record
 * (read 2026-11-11), so the derived list is ["stellar"] with basis scf-award,
 * which claims nothing about other chains. No served value is lost: only the
 * basis changes, from a complete list to a non-exhaustive one.
 */
export const NETWORKS_DERIVED: string[] = [
	"balance",
	"micro-be",
	"catlog",
	"urbanflip",
	"lunar-finance",
	"haven",
	"enable",
	"minisend",
	"bwb",
];

// Moved here from curate-projects.ts (2026-11-11) unchanged in effect, so a
// test can read what curate applies.
// sls-017 (durable half): chains a project supports, lowercase. Fill-if-empty:
// so omission ≠ negation on wallet/multichain records.
export const SUPPORTED_NETWORKS: Record<string, string[]> = {
	// Self-audit "bridge corridors" red (persistent since 2026-07-11): Bridge-
	// typed rows must carry non-empty verified networks. Each below asserted
	// from the project's OWN materials 2026-07-16 (precision over recall
	// verified subset, never the marketing chain-count).
	proofbridge: ["stellar", "evm"], // pfbridge.xyz / its own description: "connecting Stellar and Ethereum" ZK bridge
	// Second wave (2026-07-16, same red): the check's q=bridge window surfaced
	// wowmax once the first four cleared: preempting every remaining Live
	// Bridge-typed row with empty networks in one pass (full type=Bridge sweep,
	// not the window).
	// 2026-12-30: the condition this entry set in 2026-07-16 ("not until the
	// deployment is live") is met, so stellar joins the list. wowmax-exchange's
	// own repo publishes public/mainnet.contracts.json (read 2026-12-30:
	// "network": "mainnet", passphrase "Public Global Stellar Network ;
	// September 2015") naming executor CBMPYAEOGQUJ3LVMFXPN3X4GVNPPEI6FVG6YC7HYBYSN26KODOLUSNPF,
	// the same contract the hand-verified join in src/data/onchain-contracts.ts
	// carries and the same one the row's deployment fact cites (network
	// mainnet, basis onchain-activity, asOf 2026-12-16). Until this edit the
	// row served a mainnet Stellar deployment beside a curated list saying it
	// runs on evm only (nightly-completeness, 2026-12-19 to 2026-12-30).
	wowmax: ["stellar", "evm"], // wowmax.exchange: multi-chain EVM DEX/bridge aggregator, live on Stellar mainnet
	usher: ["stellar"], // usher.so: "Enhancing Stellar's Anchors with the T Node": Stellar-native anchor infrastructure
	"soroban-polygon-interop": ["stellar", "evm"], // EEA crosschain spec: Soroban ↔ Polygon (EVM) asset transfers
	"one-click": ["stellar"], // oneclick.fi: DeFi onboarding listed for its Stellar corridor; other chains not per-chain verified
	rango: ["stellar", "evm"], // rango.exchange aggregates 70+ chains; asserting the verified subset (Stellar routing is why it is listed; EVM is its core business)
	liquidsfi: ["stellar"], // liquids.fi (ex-ZKLiquid, Stellar-origin SCF-track project); cross-chain expansion claims not yet per-chain verified
	lobstr: ["stellar", "xrpl"],
	"ultra-stellar": ["stellar", "xrpl"],
	// Bridge corridor matrix (2026-07-09: "same issue for Solana?": yes).
	// Every row below verified from PRIMARY sources on 2026-07-09 (vendor
	// docs/APIs, quotes in the PR): the original Beacon-Q3 seeds were
	// [stellar, evm] only, hiding real Solana/Tron/XRPL/... corridors.
	// "evm" is the umbrella users' chain-names map onto via the search
	// synonym layer (ethereum/polygon/base/bnb/arbitrum → evm).
	// This list is EXACT-SYNC for its slugs (see apply loop): the canonical
	// place to update a listed project's networks is HERE, not the admin.
	// Lane DQ1 (2026-10-23): empty = exact-sync clears the curated matrix,
	// so the row serves its derived evidence (onchain-activity: contracts on
	// Stellar) with networksBasis saying so. The old matrix came from Core's
	// pool API, which ended in July 2026; docs-core now lists EVM chains,
	// Tron, Solana, Sui and Stacks, with Stellar unavailable pending audit,
	// and the operator names no Stellar route for Allbridge Next.
	allbridge: [],
	"circle-cctp-cross-chain-transfer-protocol": [
		"stellar", // CCTP V2 domain 27 (standard transfer)
		"evm",
		"solana",
		"sui",
		"aptos",
		"noble",
		"starknet",
	], // developers.circle.com/cctp/concepts/supported-chains-and-domains
	axelar: ["stellar", "evm", "solana", "sui", "xrpl"], // axelar-chains-config mainnet.json: stellar mainnet contracts deployed
	rozo: ["stellar", "evm", "solana"], // rozo.ai/llms.txt: pay-in/out Ethereum/Arbitrum/Base/BSC/Polygon/Solana/Stellar; "Stellar CCTP V2 is live on ROZO"
	spacewalk: ["stellar", "polkadot", "kusama"], // pendulumchain.org: Pendulum (Polkadot) + Amplitude (Kusama), launched
	stronghold: ["stellar", "evm", "xrpl"], // gateway.stronghold.co/bridge (SHx-only: Stellar⇄Ethereum + XRPL leg live)
	"templar-protocol": ["stellar", "bitcoin", "evm", "near"], // templarfi.org/blog/stellar launch post; bridgeless (NEAR chain sigs)
	warpdrive: ["stellar", "evm"], // warp-drive.xyz targets Base/Ethereum/Optimism/BNB: NOT yet launched (see STATUS_FIX)
	tricorn: ["stellar", "evm"], // Coinspect-audited Stellar⇄EVM bridge; live as Utexo (boxy-confirmed 2026-07-09)
	helix: ["canton"], // helixlabs.org: "not live on any chain other than Canton"; Stellar = roadmap (see STATUS_FIX)
	zkcross: ["stellar", "evm"],
	// #414 real bridges (verified 2026-07-11):
	rubic: [
		"stellar",
		"evm",
		"solana",
		"bitcoin",
		"tron",
		"near",
		"polkadot",
		"cosmos",
		"sui",
		"aptos",
		"xrpl",
		"ton",
	], // Rubic's own chains API (api-v2.rubic.exchange/api/info/chains): 101 chains incl. STELLAR + dedicated rubic_stellar_api provider
	"via-labs": ["evm"], // docs.vialabs.io omnichain messaging/bridging; public chain registry is exclusively EVM chain IDs: only evm verifiable
	transfuse: ["stellar", "evm"], // github transfuselabs/transfuse-bridge: Stellar⇄Ethereum USDC/USDT bridge (testnet-only per README)
	"bim-exchange": ["evm"], // bim.finance: swap/bridge interface aggregating Kyberswap/Bungee: EVM aggregator stacks; no non-EVM chain named
	"usdc-swap": ["stellar", "evm", "solana"], // usdcswap.com sitemap: STE↔ETH/ARB/OPT/BASE/POL/AVA/SOL routes; Circle CCTP + horizon in app bundle
	houdiniswap: ["stellar", "evm", "solana", "bitcoin", "tron"], // app.houdiniswap.com token picker: XLM/USDC-on-Stellar verified live; BTC/ETH/SOL/TRON named
	// Not reviewed (TODO): the matrix was copied from Allbridge Core, but
	// Estrela's SCF page describes a Soroban stablecoin AMM. Empty until
	// reviewed, so its served networks are derived (basis scf-award), never
	// claimed as curated.
	estrela: [],
	rarible: ["evm"], // sls-037 precision fix: SCF award + Rarible STELLAR schema enum establish the RELATIONSHIP, but public Stellar support is not verifiable on Rarible's live API/UI (the GT-19 blind lane and our recheck): evm only until it is; the award/integration story lives in prose+statusSourceUrl, not the deployment field
	// sls-029 oracle network evidence (Live oracles with EMPTY networks made
	// materially different deployment claims look equivalent). Both rows below
	// verified from PRIMARY sources 2026-07-11:
	band: ["stellar", "evm", "xrpl", "cosmos"], // stellar: developers.stellar.org/docs/data/oracles/oracle-providers lists Band's deployed MAINNET contract CCQXWMZVM3KRTXTUPTN53YHL272QGKF32L7XEDNZ2S6OSUFK3NFBGG5M (+ bandprotocol/band-std-reference-contracts-soroban + Band's own integration post); evm/xrpl/cosmos: docs.bandchain.org supported-blockchains MAINNET table (Astar/Celo/Cronos/Harmony/Sonic/Xlayer/... → evm umbrella; XRPL named; Secret/Nibiru → cosmos). That Band table LAGS: Stellar is absent from it despite the deployed, actively-relaying mainnet contract (sls-029 live reads 2026-07-10).
	lightecho: ["stellar"], // github.com/bp-ventures/lightecho-stellar-oracle README: deployed MAINNET contract CDOR3QD27WAAF4TK4MO33TGQXR6RPNANNVLOY277W2XVV6ZVJ6X6X42T (+ testnet CA335...); Stellar-only Soroban oracle (BP Ventures). Deployment evidence, NOT freshness: sls-029's probe observed its mainnet price state ~4 months stale (2026-07-10).
	// Stored lists cleared so the row serves its derived networks, the
	// allbridge mechanism above (NETWORKS_DERIVED says why).
	...Object.fromEntries(NETWORKS_DERIVED.map((slug) => [slug, []])),
};

export const SEEDS: Array<{
	slug: string;
	name: string;
	category: string;
	status: string;
	types: string[];
	supportedNetworks: string[];
	shortDescription: string;
	links: { website?: string; github?: string };
	provenance: { source: "LumenloopSeed" | "UserSubmitted" | "AdminEdit" };
	// sls-024: freshly web-verified seeds carry their own status provenance on
	// create (passed straight through `data: seed`), so a brand-new Live record
	// isn't left for the source-inherited backfill floor to stamp. Optional.
	statusAsOf?: string;
	statusSourceUrl?: string;
	statusBasis?: StatusBasis;
}> = [
	// ── SCF absences, 2026-09-14 packet, owner-approved 2026-09-15 ──────────
	// Nine projects the Stellar Community Fund awarded that the directory did
	// not serve. Evidence per row is in improvements/quality/
	// scf-absence-packet-2026-09-14.md: the fund's own submission record
	// (round, budget, and the page's awarded/lastAwardedRound/totalAwarded
	// summary, read via scripts/eval/scf-official.ts rather than from a round
	// badge), plus an HTTP 200 whose page title names the product.
	//
	// Every one was checked absent TWICE — by name and by registrable domain
	// against /api/projects — on 2026-09-14 and again on 2026-09-15 before
	// this block was written. All nine slugs were free.
	//
	// status: "Development" throughout, and the packet argues why: these are
	// SCF #45 awards still disbursing, and no Stellar deployment, contract,
	// issued asset or Stellar-facing repo was found for any of them. The
	// company website being live is not the Stellar product being live — the
	// same distinction backfill-deployment.ts draws between operating for
	// users and deployed on mainnet. statusSourceUrl cites the SCF page; the
	// basis records that a human reviewed the packet on the asOf date.
	//
	// supportedNetworks was ["stellar"] here, which the API serves with
	// networksBasis "curated", read by the spec as a complete list: false for
	// Minisend (EVM chains and Solana) and unclaimed for the rest. A seed only
	// ever creates, so emptying these literals changes no stored row;
	// NETWORKS_DERIVED (below) has curate clear the stored lists (sls-111,
	// 2026-11-11).

	// sls-116 decisions (owner-approved 2026-11-23): SCF #44 Build award
	// ($73,500, RFP track) with no row. 57Blocks' other rows are other
	// products. The repo exists (created 2026-08-19, pushed 2026-11-23).
	{
		slug: "soroban-contract-source-verification-service",
		name: "Soroban Contract Source Verification Service",
		category: "Tooling",
		status: "Development",
		types: ["Security"],
		supportedNetworks: [],
		shortDescription:
			"A service by 57Blocks that verifies a deployed Soroban contract against its published source code, funded through SCF #44's RFP track.",
		links: {
			website: "https://57blocks.com/",
			github: "https://github.com/57blocks/soroban-verification-service",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-23",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/soroban-contract-source-verification-service-bax",
		statusBasis: "human-verified",
	},
	{
		slug: "balance",
		name: "Balance",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Balance will add institutional-grade custody and payment infrastructure for Stellar assets. The project will enable regulated financial institutions, fintechs, funds, and enterprises to securely hold XLM and Stellar-issued assets, create and manage wallets, enforce transaction policies, and move assets through Balance’s API and institutional interface.",
		links: { website: "https://balance.ca/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/balance-institutional-custody-and-payments-for-stellar-syw",
		statusBasis: "human-verified",
	},
	{
		slug: "micro-be",
		name: "Micro Be",
		category: "Infrastructure",
		status: "Development",
		types: ["RWA", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Problem French marinas use clonable RFID cards to distribute water and electricity to boaters, causing ~€385K in annual losses across our 11 contracted marinas. Credit purchases also depend on marina office opening hours: ~25% of high-season arrivals occur outside these hours, limiting access to utilities and representing ~€1.2M in potential annual revenue.",
		links: { website: "https://www.micro-be.com/en/entreprise.htm" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl: "https://communityfund.stellar.org/project/micro-be-k9o",
		statusBasis: "human-verified",
	},
	{
		slug: "catlog",
		name: "Catlog",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Catlog is a commerce operating system for Africa's social sellers. 2,000+ merchants across Nigeria, Ghana, Kenya, and South Africa use us to take orders, manage inventory, and collect payments from their phones. Payments remain their hardest problem. Millions of consumers in our markets hold crypto but must off-ramp to fiat before spending with local merchants.",
		links: { website: "https://catlog.shop" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl: "https://communityfund.stellar.org/project/catlog-ygy",
		statusBasis: "human-verified",
	},
	{
		slug: "urbanflip",
		name: "UrbanFlip",
		category: "User-Facing App",
		status: "Development",
		types: ["RWA"],
		supportedNetworks: [],
		shortDescription:
			"Urbanflip is a live real estate co-investment platform with over $90M invested through it in the last 12 months. Each operation sits in a Spanish SPV holding legal title to one asset; verified professional investors participate as creditors via private placements.",
		links: { website: "https://urbanflip.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/urbanflip-compliant-on-chain-real-estate-co-investment-p6d",
		statusBasis: "human-verified",
	},
	{
		slug: "lunar-finance",
		name: "Lunar Finance",
		category: "Protocol/Contract",
		status: "Development",
		types: ["DEX", "Bridge"],
		supportedNetworks: [],
		shortDescription:
			"Lunar Finance is building the execution layer for on-chain transactions: a unified meta-aggregation platform that abstracts the complexity of fragmented liquidity across blockchains and delivers optimal trade and bridging outcomes. Our vision is to become the default infrastructure for value movement across Web3. As liquidity fragments across chains, bridges, and DEXs, inefficiencies increase.",
		links: { website: "https://lunarfinance.io" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/lunar-finance-oir",
		statusBasis: "human-verified",
	},
	{
		slug: "haven",
		name: "Haven",
		category: "User-Facing App",
		status: "Development",
		types: ["Wallet", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Haven - privacy-first crypto neobank ------------------------------------------- Everyday banking on public blockchains, without exposing the user's financial life on a public ledger. problem Every on-chain payment exposes the payer. Anyone can look up a wallet and see salary, balances, and purchase history. solution Haven packages private, compliant payments into a product people already know how to use, a neobank.",
		links: { website: "https://haven.hn" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/haven-privacy-first-crypto-neobank-rol",
		statusBasis: "human-verified",
	},
	{
		slug: "enable",
		name: "Enable",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments", "Social Impact"],
		supportedNetworks: [],
		shortDescription:
			"Here’s a tightened version under 1100 characters: Humanity Link is building Enable, a financial infrastructure layer designed to improve how aid and value move globally. Over the past several years, we have worked with organizations such as the Red Cross and Norwegian Refugee Council, supporting more than $70 million in aid delivery through digital communication and cash assistance systems.",
		links: { website: "https://www.humanity.link/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl: "https://communityfund.stellar.org/project/enable-duq",
		statusBasis: "human-verified",
	},
	{
		slug: "minisend",
		name: "Minisend",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments", "Stablecoin"],
		supportedNetworks: [],
		shortDescription:
			"Minisend is a cross-chain stablecoin settlement infrastructure for Africa. Users and businesses send USDC or USDT to a single address and settle to M-Pesa, Airtel Money, or a bank account in Kenya, Nigeria, or Ghana in seconds, with an onramp in the other direction. Minisend is live today across 26 EVM chains and solana , serving traders, freelancers, and businesses that receive cross-border payments.",
		links: { website: "https://minisend.xyz/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl: "https://communityfund.stellar.org/project/minisend-7tt",
		statusBasis: "human-verified",
	},
	{
		slug: "bwb",
		name: "BWB Digital Assets",
		category: "User-Facing App",
		status: "Development",
		types: ["RWA"],
		supportedNetworks: [],
		shortDescription:
			"BWB Digital Assets is a real estate private equity investment platform that uses tokenization to optimize performance and enhance transparency, financial returns, and user experience. The investments are public offerings compliant with CVM (SEC equivalent).",
		links: { website: "https://www.bwbi.com.br/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-09-15",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/bwb-brazilian-real-estate-yields-on-stellar-zab",
		statusBasis: "human-verified",
	},

	// SCF #45 awardees with no row (sls-111, read 2026-11-11). SCF's own
	// round page (communityfund.stellar.org/awards/reccaFUJmN4HNQxvo) lists 37
	// Awarded submissions in SCF #45 and three more in Information Collection
	// whose project pages pin the award (awarded true, lastAwardedRound 45, a
	// total equal to the budget): 40 awards, the same 40 pages the listing
	// gives lastAwardedRound 45. The directory carried 28 of them; these are
	// the other twelve. Each page was read with parseRoundVerdicts
	// (scripts/eval/scf-official.ts): round 45 awarded, the budget below, and
	// a 200 from the page. Each was checked absent the same day: GET
	// /api/projects/resolve for the name, every alias and the site's domain
	// answered found false, GET /api/projects/<slug> answered 404, and none of
	// the 1,008 served rows lists the site's domain (57blocks.com aside: three
	// other 57Blocks rows link it). enrich-scf joins each row to its page
	// through SCF_SLUG_OVERRIDES (scripts/data/scf-joins.ts) and writes the
	// SCF fields; this block writes none of them (one field, one writer).
	//
	// Every field comes from the page or the operator's own site, never a team
	// member's: no person is named, and a repository under a person's account
	// is never linked, even where the page gives it as the project's site
	// (Principal). An organization, or the project's own branded account
	// (NilaDAO, named Nila.land, holding only Nila's repositories), is fine.
	// status follows the team's own SCF submission (statusBasis
	// operator-announcement, which may describe plans): Development where the
	// Stellar work is planned or under way, Pre-Release where the submission
	// shows it running on Stellar testnet or in a pilot (Pollar, Cara7). None
	// is Live, the 2026-09-15 rule: an award still disbursing, and a product
	// live on another chain is not a live Stellar product. supportedNetworks
	// stays empty: a stored list is served as networksBasis "curated", which
	// the spec reads as complete, and most of these run on other chains too;
	// once the award is written the API derives ["stellar"] with basis
	// scf-award, which claims nothing about other chains.
	{
		// pollar-nqe: #45 Awarded, $89,500 (its #42 entry Not Awarded). The
		// page cites a Stellar testnet integration and sponsor account.
		slug: "pollar",
		name: "Pollar",
		category: "Tooling",
		status: "Pre-Release",
		types: ["SDK", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Pollar is a payments and onboarding SDK for apps on Stellar and Solana: embedded wallets, sponsored fees, trustline and reserve handling, local QR and bank ramps, and KYC in one integration. On Stellar it creates or links a Soroban smart account through social login, pays fees through fee-bump transactions, sponsors account reserves and enables the asset an app needs during onboarding.",
		links: {
			website: "https://www.pollar.xyz/",
			github: "https://github.com/pollar-xyz/pollar",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl: "https://communityfund.stellar.org/project/pollar-nqe",
		statusBasis: "operator-announcement",
	},
	{
		// pods-dxl: #45 in Information Collection, $125,000, pinned by the
		// page's own total. deframe.io titles itself Pods; ALIAS_ADD adds the
		// product name.
		slug: "pods",
		name: "Pods",
		category: "Tooling",
		status: "Development",
		types: ["Infrastructure", "Yield"],
		supportedNetworks: [],
		shortDescription:
			"Pods builds Deframe, a DeFi API for wallets and fintechs: one integration for swaps, cross-chain yield strategies and an RWA yield aggregator. Its planned Stellar integration is to surface Stellar yield (RWA yield included) and Stellar swap venues through the API and to open its cross-chain yield strategies to Stellar wallets.",
		links: { website: "https://deframe.io" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl: "https://communityfund.stellar.org/project/pods-dxl",
		statusBasis: "operator-announcement",
	},
	{
		// agentsmith-x402-stellar-facilitator-and-bazaar-discovery-kdw: #45
		// Awarded, $122,000; the page calls the project pre-launch. Its site,
		// 57blocks.com/blockchain, lists AgentSmith as 57Blocks' open source
		// x402 payments and discovery for Stellar.
		slug: "agentsmith-x402",
		name: "AgentSmith x402",
		category: "Tooling",
		status: "Development",
		types: ["Payments", "AI"],
		supportedNetworks: [],
		shortDescription:
			"AgentSmith x402 is 57Blocks' x402 payment facilitator and Bazaar discovery layer for Stellar, built on its AgentSmith agent infrastructure so AI agents can discover paid services and pay them with no integration built in advance. The facilitator is to run on Stellar testnet and pubnet, settling any SEP-41 token (USDC by default) through Soroban authorization, under a permissive license that lets teams fork or self-host it.",
		links: { website: "https://57blocks.com/blockchain" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/agentsmith-x402-stellar-facilitator-and-bazaar-discovery-kdw",
		statusBasis: "operator-announcement",
	},
	{
		// cara7-yyx: #45 Awarded, $127,900. The page reports a pilot on
		// Stellar and targets institutional issuance in Q1 2027.
		slug: "cara7",
		name: "Cara7",
		category: "User-Facing App",
		status: "Pre-Release",
		types: ["RWA"],
		supportedNetworks: [],
		shortDescription:
			"Cara7 tokenizes auto asset-backed securities: the vehicle loans and leases behind a deal and the ABS notes it issues, linked by a payment waterfall written as a Soroban contract that pays principal and interest to investors in EURC. Its SCF submission reports a pilot on Stellar, two deal generations on a 20-lease EV portfolio, and targets institutional issuance in Q1 2027.",
		links: { website: "https://cara7.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl: "https://communityfund.stellar.org/project/cara7-yyx",
		statusBasis: "operator-announcement",
	},
	{
		// astrolabe-bzg: #45 Awarded, $117,900. The page's site, the MVP at
		// stellar-explorer-tau.vercel.app, answered DEPLOYMENT_NOT_FOUND on
		// 2026-11-11 and the page's other links are people's, so the row
		// carries no link, and WEBSITE_REMOVE_DEAD keeps the enrich from
		// filling the dead one. Development: nothing on it can be checked.
		slug: "astrolabe",
		name: "Astrolabe",
		category: "User-Facing App",
		status: "Development",
		types: ["Explorer", "Indexer"],
		supportedNetworks: [],
		shortDescription:
			"Astrolabe is a block explorer for Stellar that renders operations as plain-language sentences and decodes Soroban invocations, return values and events. Its SCF #45 build is its own data layer: a self-hosted mainnet RPC node and an indexer over full ledger history, for holder maps, fund-flow tracing, event search, alerts, contract source verification and a public API.",
		links: {},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl: "https://communityfund.stellar.org/project/astrolabe-bzg",
		statusBasis: "operator-announcement",
	},
	{
		// onboard-kvj: #45 Awarded, $89,000. Not our OnBoarding Club row: no
		// shared site or GitHub org.
		slug: "onboard",
		name: "Onboard",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Onboard runs a cross-border payments app, a business app and an API for multi-currency accounts, cards, stablecoin wallets and local-currency payouts, settling mainly in USDC on Base. It plans to add USDC on Stellar as a settlement network, a LatAm off-ramp through BlindPay, and Circle CCTP to move USDC between Base and Stellar.",
		links: { website: "https://onboard.xyz" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl: "https://communityfund.stellar.org/project/onboard-kvj",
		statusBasis: "operator-announcement",
	},
	{
		// nila-fwc: #45 Awarded, $95,000. nila.land says its Stellar dollar
		// position is in development and not open for deposits; the page
		// targets mainnet disbursement for December 2026. NilaDAO is the
		// project's own GitHub account (the page lists its repositories).
		slug: "nila",
		name: "Nila",
		category: "User-Facing App",
		status: "Development",
		types: ["Lending", "Social Impact"],
		supportedNetworks: [],
		shortDescription:
			"Nila lends to smallholder women farmers in Tamil Nadu, India, through credit unions on stablecoin rails, with satellite crop verification in place of field agents. In production on Polygon since December 2025 by the team's account, it is moving its money layer to Stellar: a Soroban funding pool, bulk USDC disbursement through the Stellar Disbursement Platform and cash-out through MoneyGram Ramps, with the first mainnet disbursement targeted for December 2026.",
		links: {
			website: "https://nila.land",
			github: "https://github.com/NilaDAO/nila-soroban",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl: "https://communityfund.stellar.org/project/nila-fwc",
		statusBasis: "operator-announcement",
	},
	{
		// principal-vzt: #45 Awarded, $116,000 (its #44 entry Not Awarded).
		// The page gives a repository under a person's GitHub account as the
		// project's site, and the project has no site of its own, so the row
		// carries no link; WEBSITE_REMOVE keeps enrich-scf from filling that
		// repository in from the page. ALIAS_ADD adds the SCF title.
		slug: "principal-protocol",
		name: "Principal Protocol",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Yield", "RWA"],
		supportedNetworks: [],
		shortDescription:
			"Principal Protocol is a Soroban-native yield tokenization protocol for Stellar real-world assets: it wraps a yield-bearing asset and splits it into Principal Tokens, redeemable at maturity for fixed income, and Yield Tokens that carry the yield until maturity, traded against a PT/SY liquidity pool.",
		links: {},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl: "https://communityfund.stellar.org/project/principal-vzt",
		statusBasis: "operator-announcement",
	},
	{
		// zkella-protocol-compliance-ready-confidential-finance-infrastructure-for-stellar-sib:
		// #45 Awarded, $127,800. The page's site, www.zaiffer.org, answered
		// 404 on 2026-11-11 (the apex too), and its repository sits under a
		// team member's account, so the row carries no link and
		// WEBSITE_REMOVE_DEAD keeps the enrich from filling the dead one.
		slug: "zkella",
		name: "ZKELLA",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Infrastructure", "SDK"],
		supportedNetworks: [],
		shortDescription:
			"ZKELLA is a confidential finance stack for Soroban: CT-20, a confidential token standard that wraps existing Stellar assets for shielded transfers, with zero-knowledge circuits and verifier contracts on the Protocol 25 (X-Ray) BN254 and Poseidon primitives, viewing keys for compliance disclosure, a note-state indexer and a TypeScript SDK.",
		links: {},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/zkella-protocol-compliance-ready-confidential-finance-infrastructure-for-stellar-sib",
		statusBasis: "operator-announcement",
	},
	{
		// canary-protocol-y4l: #45 in Information Collection, $120,000, pinned
		// by the page's own total.
		slug: "canary-protocol",
		name: "Canary Protocol",
		category: "Tooling",
		status: "Development",
		types: ["Bridge", "Infrastructure"],
		supportedNetworks: [],
		shortDescription:
			"Canary Protocol runs a LayerZero DVN, an independent verifier of cross-chain messages that runs in TEEs with K-of-N RPC quorum and keys held in HSMs. It plans to extend the DVN to Stellar with a Soroban DVN contract and Stellar pathways in its verifier: testnet first, then an audit, then mainnet and a LayerZero directory listing.",
		links: { website: "https://www.canaryprotocol.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/canary-protocol-y4l",
		statusBasis: "operator-announcement",
	},
	{
		// fermah-pay-w3c: #45 Awarded, $65,000. The page: "On Stellar: nothing
		// yet. This would be our first deployment here."
		slug: "fermah-pay",
		name: "Fermah Pay",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Fermah Pay is prepaid billing for paid APIs and services: customers deposit once, usage draws the balance down, subscriptions charge on schedule and payers never hold a gas token. It bills Fermah's proof marketplace and plans its first Stellar deployment on Soroban, behind the standard x402 facilitator interface.",
		links: { website: "https://fermah.xyz/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl: "https://communityfund.stellar.org/project/fermah-pay-w3c",
		statusBasis: "operator-announcement",
	},
	{
		// open-rwa-vault-infrastructure-nis: #45 Awarded, $69,000, submitted as
		// "Strata, a Vault Kit for RWA". The page's site is bootnode.dev, whose
		// Strata entry and strata.bootnode.dev both name the SCF #45 award;
		// the code is in BootNode's organization. ALIAS_ADD carries the SCF
		// project title, an identity because the page is joined by slug.
		slug: "strata",
		name: "Strata",
		category: "Tooling",
		status: "Development",
		types: ["RWA", "Yield"],
		supportedNetworks: [],
		shortDescription:
			"Strata is BootNode's open source vault kit for real-world assets on Stellar: Soroban contracts on OpenZeppelin's SEP-41 token and SEP-56 vault with a guarded valuation oracle, allowlisted subscriptions and redemptions, a notice-period redemption queue and USDC settlement, plus a white-label investor dApp and an admin panel. Its SCF project is titled Open RWA Vault Infrastructure.",
		links: {
			website: "https://strata.bootnode.dev",
			github: "https://github.com/BootNodeDev/strata-vault-kit",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-11",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/open-rwa-vault-infrastructure-nis",
		statusBasis: "operator-announcement",
	},

	{
		// Consumer-demand gap (raven gateway, 4 real queries, engine-d 2026-08-28):
		// verified 2026-08-31 — site live (www.hypertron.space 200), presented as
		// an official guest at the SDF developer meeting 2026-07-23 ("Hypertron —
		// Private Payments and Operations for Businesses", 18 mentions on the
		// meeting page). NOT SCF-funded: its SCF #44 submission ("B2B Payments &
		// Agentic Operations") reads "Panel Review Failed" on the round page
		// (communityfund.stellar.org/awards/rec4FnYypcsKpBRB4) — do NOT attach an
		// award from that page; the $113K figure there belongs to a DIFFERENT
		// submission on the same round listing.
		slug: "hypertron",
		name: "Hypertron",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Hypertron is a private-payments and operations layer for businesses on Stellar: B2B payments, treasury and compliance workflows with opt-in privacy (shielded amounts, selective disclosure for auditors) built on Protocol 25 (X-Ray) primitives (BLS12-381, Poseidon). Presented at the official Stellar developer meeting (2026-07-23); in development on testnet.",
		links: { website: "https://www.hypertron.space" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-31",
		statusSourceUrl: "https://developers.stellar.org/meetings/2026/07/23",
		statusBasis: "human-verified",
	},
	{
		// Owner-flagged 2026-08-29, probed live same day: the facilitator-side
		// x402 Bazaar for Stellar (discovery/search + auto-cataloging), running
		// end-to-end on TESTNET with real settled x402 payments (95, self-
		// labeled "none of it organic demand" — their honesty, kept here).
		// Builder = pedro-pelicioni (also sextant-agent, Builder Summit SP 26
		// x402-track 2nd place). Development, not Live: testnet-only, listing
		// is write-token gated, repo 20 days old. NOT a stellarlight lookalike
		// despite the name — a real, Apache-2.0, working product.
		// Owner-flagged 2026-08-29: Tether's omnichain USDT live on Stellar.
		// Horizon-verified same day: asset USDT0 by GATISXX6…HN6Q, 5,434
		// authorized trustlines, ~52,140 issued; operator page publishes the
		// issuer (usdt0.to/ecosystem/stellar); LayerZero burn-and-mint, no
		// wrapped token. Issuer carries no home_domain — the operator page is
		// the anchor. Registry row added in src/data/stablecoin-registry.ts.
		slug: "usdt0",
		name: "USDT0",
		category: "Infrastructure",
		status: "Live",
		types: ["Stablecoin", "Bridge"],
		supportedNetworks: ["stellar", "evm"],
		shortDescription:
			"USDT0 is Tether's omnichain USDT, live on Stellar: a unified, 1:1-backed USDT that moves across chains via LayerZero burn-and-mint (no wrapped tokens, no external bridges, 0 bps protocol fee). Stellar issuance verified on Horizon (issuer GATISXX6…HN6Q).",
		links: { website: "https://usdt0.to/ecosystem/stellar" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-29",
		statusSourceUrl:
			"https://horizon.stellar.org/assets?asset_code=USDT0&asset_issuer=GATISXX6BZ6NC7IKQBY37CJD4SOZL3CYZJWXEDG6JVIY4WBS6KXJHN6Q",
		statusBasis: "onchain-activity",
	},
	{
		slug: "stellarsight",
		name: "StellarSight",
		category: "Infrastructure",
		status: "Development",
		types: ["Infrastructure", "AI"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Facilitator-side x402 Bazaar discovery layer for Stellar: a hosted public index where agents advertise paid APIs, search them in plain language, and settle in one HTTP round trip. Live on testnet (x402 v2, spec-conformant discovery/search API) with real settled testnet payments; by Sextant's builder (Builder Summit SP 26).",
		links: {
			website: "https://stellarsight.xyz/",
			github: "https://github.com/pedro-pelicioni/stellarsight",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-29",
		// The homepage is a JS shell; the discovery API is the server-rendered
		// evidence (x402Version 2 + stellar:testnet in the response body).
		statusSourceUrl:
			"https://stellarsight.xyz/discovery/search?query=fx%20rate&limit=2",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 8 live XLM market(s), last trade <24h, 24h volume ≈ $47,848,168.
		slug: "binance",
		name: "Binance",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Binance is a centralized exchange that lists XLM — 8 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $47,848,168). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.binance.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 4 live XLM market(s), last trade <24h, 24h volume ≈ $32,904,928.
		slug: "coinbase",
		name: "Coinbase",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Coinbase is a centralized exchange that lists XLM — 4 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $32,904,928). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.coinbase.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 4 live XLM market(s), last trade <24h, 24h volume ≈ $8,339,968.
		slug: "kraken",
		name: "Kraken",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Kraken is a centralized exchange that lists XLM — 4 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $8,339,968). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.kraken.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 3 live XLM market(s), last trade <24h, 24h volume ≈ $36,178,325.
		slug: "upbit",
		name: "Upbit",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Upbit is a centralized exchange that lists XLM — 3 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $36,178,325). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://upbit.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 1 live XLM market(s), last trade <24h, 24h volume ≈ $13,709,333.
		slug: "bithumb",
		name: "Bithumb",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Bithumb is a centralized exchange that lists XLM — 1 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $13,709,333). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.bithumb.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 3 live XLM market(s), last trade <24h, 24h volume ≈ $8,020,043.
		slug: "bybit",
		name: "Bybit",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Bybit is a centralized exchange that lists XLM — 3 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $8,020,043). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.bybit.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 4 live XLM market(s), last trade <24h, 24h volume ≈ $7,089,229.
		slug: "kucoin",
		name: "KuCoin",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"KuCoin is a centralized exchange that lists XLM — 4 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $7,089,229). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.kucoin.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 2 live XLM market(s), last trade <24h, 24h volume ≈ $4,900,173.
		slug: "gate-io",
		name: "Gate",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Gate is a centralized exchange that lists XLM — 2 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $4,900,173). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.gate.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 2 live XLM market(s), last trade <24h, 24h volume ≈ $2,471,901.
		slug: "bitstamp",
		name: "Bitstamp",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Bitstamp is a centralized exchange that lists XLM — 2 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $2,471,901). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.bitstamp.net/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 1 live XLM market(s), last trade <24h, 24h volume ≈ $710,606.
		slug: "htx",
		name: "HTX (Huobi)",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"HTX (Huobi) is a centralized exchange that lists XLM — 1 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $710,606). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://www.htx.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 7 live XLM market(s), last trade <24h, 24h volume ≈ $11,625,624.
		slug: "whitebit",
		name: "WhiteBIT",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"WhiteBIT is a centralized exchange that lists XLM — 7 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $11,625,624). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://whitebit.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 2 live XLM market(s), last trade <24h, 24h volume ≈ $614,865.
		slug: "crypto-com",
		name: "Crypto.com",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Crypto.com is a centralized exchange that lists XLM — 2 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $614,865). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://crypto.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 1 live XLM market(s), last trade <24h, 24h volume ≈ $1,600,934.
		slug: "coinone",
		name: "Coinone",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Coinone is a centralized exchange that lists XLM — 1 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $1,600,934). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://coinone.co.kr/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook CEX directory + CoinGecko XLM tickers read 2026-08-21:
		// 4 live XLM market(s), last trade <24h, 24h volume ≈ $19,169.
		slug: "cex-io",
		name: "CEX.IO",
		category: "User-Facing App",
		status: "Live",
		types: ["Exchange"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"CEX.IO is a centralized exchange that lists XLM — 4 live XLM market(s) on CoinGecko as of 2026-08-21 (24h volume ≈ $19,169). Listed on the Stellar Playbook's centralized-exchanges directory.",
		links: { website: "https://cex.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.coingecko.com/en/coins/stellar#markets",
		statusBasis: "human-verified",
	},
	{
		// Playbook ramps directory; the ONE of 20 missing ramps with first-party
		// Stellar evidence on 2026-08-21: moonpay.com/stellar (dedicated XLM page).
		// The other 19 showed no stellar.toml and no Stellar mention on any
		// docs/assets page — not imported; listed-in-the-Playbook is not evidence.
		slug: "moonpay",
		name: "MoonPay",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"MoonPay is a fiat on/off-ramp (card, bank transfer, Apple/Google Pay) with a dedicated Stellar page for buying XLM. Listed on the Stellar Playbook's ramps directory.",
		links: { website: "https://www.moonpay.com/stellar" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-21",
		statusSourceUrl: "https://www.moonpay.com/stellar",
		statusBasis: "human-verified",
	},
	// PG-award recon 2026-07-20: Soneso's BASE Flutter SDK is a CSV-confirmed
	// Public Goods Award recipient (Q4'25+Q1'26) with NO directory record —
	// only the sibling stellar_wallet_flutter_sdk was indexed
	// (flutter-wallet-sdk). Verified same day: repo pushed 2026-07-20,
	// pub.dev v3.4.0 published 2026-07-20, ~1.97k weekly downloads.
	{
		slug: "flutter-stellar-sdk",
		name: "Stellar Flutter SDK",
		category: "Tooling",
		status: "Live",
		types: ["SDK"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Soneso's open-source Stellar SDK for Flutter/Dart — build and sign transactions, query Horizon, and interact with Soroban smart contracts via RPC, with support for 18 SEPs.",
		links: {
			website: "https://pub.dev/packages/stellar_flutter_sdk",
			github: "https://github.com/Soneso/stellar_flutter_sdk",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-07-20",
		statusSourceUrl: "https://pub.dev/packages/stellar_flutter_sdk",
		statusBasis: "site-liveness",
	},
	// 2026-07-11 audit: kalepail/passkey-kit — THE ecosystem passkey smart-
	// wallet kit (named in our own STELLAR_SIGNAL regex and depth answer key)
	// — was missing from the repo index entirely because discovery is
	// project-seeded and no record linked it. Precedent for SDK/tooling
	// records: javascript-stellar-sdk, stellar-cli.
	{
		slug: "passkey-kit",
		name: "Passkey Kit",
		category: "Tooling",
		status: "Live",
		types: ["SDK"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"TypeScript SDK for building Stellar smart wallets secured by passkeys (WebAuthn/secp256r1) — client, server and Soroban contract components for signing with device biometrics instead of seed phrases. By kalepail (Tyler van der Hoeven).",
		links: {
			website: "https://github.com/kalepail/passkey-kit",
			github: "https://github.com/kalepail/passkey-kit",
		},
		provenance: { source: "AdminEdit" },
	},
	// sls-025 residual (rec=3, GT-56 2026-07-11 + upstream #512 family):
	// kalepail/smart-account-kit was ABSENT from the repo index while sibling
	// kalepail repos are indexed — same class as passkey-kit above (discovery
	// is project-seeded; no record linked it). Verified 2026-07-13: repo
	// exists, non-archived, non-fork, pushed 2026-07-13, 15 stars. Description
	// is the repo's own line verbatim; README: "The kit is a client for the
	// OpenZeppelin stellar-contracts smart-account contract." Also the
	// sls-033 (#519) "passkey/smart-account tooling ≠ wallet product"
	// distinction: typed SDK, not Wallet.
	{
		slug: "smart-account-kit",
		name: "Smart Account Kit",
		category: "Tooling",
		status: "Live",
		types: ["SDK"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"TypeScript SDK for deploying and managing OpenZeppelin smart account contracts on Stellar with WebAuthn passkey authentication — passkey/Ed25519/delegated signers, context rules, typed policy clients, fee sponsoring. A client for the OpenZeppelin stellar-contracts smart-account contract, by kalepail (Tyler van der Hoeven). Smart-account TOOLING for developers, not an end-user wallet.",
		links: {
			website: "https://github.com/kalepail/smart-account-kit",
			github: "https://github.com/kalepail/smart-account-kit",
		},
		provenance: { source: "AdminEdit" },
	},
	// sls-025 (GT-18 x402 family): RouteDock is named in Tyler's probe list but
	// exact q=RouteDock returned only noise — winsznx/routedock was never
	// indexed (no record linked it). Verified 2026-07-13: repo exists,
	// non-archived, non-fork, pushed 2026-07-09; routedock.xyz returns 200;
	// published on npm as @routedock/routedock (0.1.2). Description grounded
	// in the repo's own README ("Unified payment execution layer for
	// autonomous agents on Stellar" — x402 / MPP charge / MPP session behind
	// one client.pay() call, mode selected from the provider's routedock.json
	// manifest).
	{
		slug: "routedock",
		name: "RouteDock",
		category: "Tooling",
		status: "Live",
		types: ["SDK", "Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"RouteDock is a unified payment execution layer for autonomous agents on Stellar: one SDK (@routedock/routedock on npm) whose single client.pay() call routes across the three Stellar agent-payment protocols — x402 (Coinbase), MPP charge, and MPP session channels — selecting the mode from the provider's routedock.json manifest. Supports Stellar testnet and mainnet.",
		links: {
			website: "https://routedock.xyz",
			github: "https://github.com/winsznx/routedock",
		},
		provenance: { source: "AdminEdit" },
	},
	// sls-033 (#519): a useful wallet comparison "must distinguish … Creit-Tech
	// Wallets Kit" from end-user wallet products — but the kit had NO directory
	// record at all (only its repo, creit-tech/Stellar-Wallets-Kit, was
	// indexed), so kit-vs-wallet was indistinguishable at the project layer.
	// Verified 2026-07-13: stellarwalletskit.dev returns 200; the repo's own
	// self-description is "A kit to handle all Stellar Wallets at once".
	// Typed SDK (integration kit), NOT Wallet — the distinction #519 asks for,
	// expressed in the taxonomy we have today.
	{
		slug: "stellar-wallets-kit",
		name: "Stellar Wallets Kit",
		category: "Tooling",
		status: "Live",
		types: ["SDK"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Stellar Wallets Kit (by Creit Tech) is a single TypeScript library that handles integration with all major Stellar ecosystem wallets at once — xBull, Freighter, Albedo, Rabet, Ledger, Trezor, WalletConnect, HOT Wallet and more behind one interface, so dApps integrate every wallet without shipping per-wallet code. An INTEGRATION KIT for developers, not an end-user wallet product.",
		links: {
			website: "https://stellarwalletskit.dev",
			github: "https://github.com/Creit-Tech/Stellar-Wallets-Kit",
		},
		provenance: { source: "AdminEdit" },
	},
	// sls-034 (#518): exact-asset lookup for USDY returned only the Ondo
	// ORGANIZATION row — no separate asset record (the issue's remaining gap
	// after PYUSD/EURAU/MGUSD/YLDS landed). USDY-on-Stellar verified on
	// PRIMARY sources 2026-07-13: ondo.finance/.well-known/stellar.toml lists
	// code=USDY issuer=GAJMPX5NBOG6TQFPQGRABJEEB2YE7RFRLUKJDZAZGAD5GFX4J7TADAZ6
	// ("Ondo US Dollar Yield", attestation_of_reserve=ondo.finance/usdy,
	// redemption via app.ondo.finance); stellar.expert shows that asset live
	// with ~35k payments / ~2.4k trustlines and Ondo's domain binding. Typed
	// Stablecoin+RWA (the YLDS yield-bearing precedent); the toml's own desc
	// notes the price appreciates as yield accrues — a yield-bearing
	// instrument, not a payment stablecoin (product-class field is batch D).
	{
		slug: "usdy",
		name: "USDY",
		category: "Asset",
		status: "Live",
		types: ["Stablecoin", "RWA"],
		supportedNetworks: ["stellar", "evm", "solana"],
		shortDescription:
			"USDY (Ondo US Dollar Yield) is Ondo Finance's yield-bearing tokenized US-dollar asset, backed by short-term US Treasuries and bank deposits, issued natively on Stellar (issuer GAJMPX…DAZ6, published in ondo.finance's stellar.toml with attestation of reserve and redemption via app.ondo.finance). Unlike a payment stablecoin its price appreciates as yield accrues to holders. Also issued on Ethereum, Solana and other networks.",
		links: {
			website: "https://ondo.finance/usdy",
		},
		provenance: { source: "AdminEdit" },
	},
	// boxy 2026-07-09: the launching-vs-launched contrast needs the launching
	// side represented. Identity verified via the Certora audit PDF (Certora/
	// SecurityReports 06_10_2026_Certora_SpectraBridge_AuditReport.pdf), whose
	// scope links resolve to github.com/perspectivefi/audit-bridge-stellar —
	// perspectivefi = "Perspective" (perspective.fi), the org behind
	// spectra.finance. Their own site lists EVM chains only (no Stellar yet)
	// → Development, not Live.
	{
		slug: "spectra-finance",
		name: "Spectra Finance",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Bridge"],
		supportedNetworks: ["stellar", "evm"],
		shortDescription:
			"Spectra (by Perspective, spectra.finance) is an interest-rate derivatives protocol live on EVM chains — fixed-rate yield via Principal/Yield Tokens. Its Spectra Bridge, an EVM⇄Stellar bridge bringing Spectra assets to Soroban, is in development: Certora audited the Stellar bridge contracts in May 2026 (perspectivefi/audit-bridge-stellar). Not yet launched on Stellar.",
		links: {
			website: "https://www.spectra.finance",
			github: "https://github.com/perspectivefi",
		},
		// provenance.source is required; AdminEdit = curated by us.
		provenance: { source: "AdminEdit" },
	},
	// ── SCF-awardee seed wave (boxy 2026-07-10 "lets do that"): projects
	// found on communityfund.stellar.org with an award badge but NO directory
	// record (scf-absence-diff.ts). Each was researched (6-agent fan-out) for a
	// LIVE footprint and deduped against the directory (19 of 50 candidates
	// already existed under different slugs → dropped). These 31 have a verified
	// site/repo; went-nowhere submissions were SKIPped. AdminEdit provenance;
	// create-if-missing so a slug collision safely no-ops. Evidence + skip list:
	// improvements/waves/scf-seed-wave-2026-07-10.md.
	{
		slug: "forestio",
		name: "Forestio",
		category: "User-Facing App",
		status: "Live",
		types: ["Social Impact"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Forestio uses satellite imagery and machine learning to verify tree planting and estimate carbon footprints, with plans to tokenize verified forestry data on-chain.",
		links: {
			website: "https://forestio.ai/",
			github: "https://github.com/forest-io/ForestConsumerWeb",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "nemorixpay",
		name: "NemorixPay",
		category: "User-Facing App",
		status: "Development",
		types: ["Wallet", "Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"NemorixPay is an in-development Flutter mobile wallet for cross-border remittances between the U.S. and Latin America using Stellar stablecoins (USDC/XLM).",
		links: {
			website: "https://nemorixpay.com/",
			github: "https://github.com/nemorixpay",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "trustline",
		name: "Trustline",
		category: "Infrastructure",
		status: "Development",
		types: ["Security", "Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Trustline provides a security SDK and smart-contract insurance for institutional on-chain finance, offering a free sandbox tier and TVL-based pricing.",
		links: { website: "https://www.trustline.id" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "troqpay",
		name: "TroqPay",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments", "Stablecoin"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"TroqPay lets Brazilian merchants accept Pix via checkout, links, or API and settle in BRL or stablecoins, using Stellar as a digital-dollar settlement layer.",
		links: { website: "https://troqpay.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "bluechip",
		name: "Bluechip",
		category: "Tooling",
		status: "Live",
		types: ["Analytics", "Stablecoin"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Bluechip is an independent stablecoin rating agency publishing letter-grade economic-safety ratings for 15+ stablecoins using its SMIDGE framework.",
		links: { website: "https://bluechip.org/en" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "tokenpad",
		name: "Tokenpad",
		category: "User-Facing App",
		status: "Live",
		types: ["Analytics"],
		supportedNetworks: ["stellar", "evm"],
		shortDescription:
			"Cross-chain crypto and DeFi portfolio-tracker mobile app (iOS/Android, 100k+ downloads) by 57blocks, funded via SCF to add Stellar support.",
		links: { website: "https://tokenpad.io" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "fuul",
		name: "Fuul",
		category: "Tooling",
		status: "Live",
		types: ["Analytics", "Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Fuul is an incentives, affiliate and referral engine for crypto apps (clients include Coinbase, dYdX), funded by SCF to deploy natively on Stellar via Soroban.",
		links: { website: "https://www.fuul.xyz" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "prism",
		name: "Prism",
		category: "User-Facing App",
		status: "Live",
		types: ["DEX", "Payments"],
		supportedNetworks: ["stellar", "evm"],
		shortDescription:
			"Prism is a multi-chain crypto financial hub (DEX liquidity pools, trading, payments, yield) funded by SCF #44 to expand onto Stellar.",
		links: { website: "https://prismfi.cc" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "escala",
		name: "Escala",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments", "RWA"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Escala is a B2B embedded-finance platform (LatAm) building collective-investment products on Soroban with USDC escrows and milestone-based fund releases.",
		links: { website: "https://escalahq.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "safu-protocol",
		name: "SAFU Protocol",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Security", "Infrastructure"],
		supportedNetworks: ["stellar", "evm"],
		shortDescription:
			"SAFU is an audited stake-backed wallet-drain insurance protocol (deposit to earn yield plus automated payout coverage) on Ethereum, funded by SCF #44 to launch community pools on Stellar.",
		links: { website: "https://safustaking.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "the-strategists",
		name: "The Strategists",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Lending", "SDK"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"PaltaLabs' The Strategists builds reusable Soroban smart-contract modules for DeFi yield optimization (tied to their DeFindex product), funded by SCF #42.",
		links: {
			website: "https://paltalabs.io",
			github: "https://github.com/paltalabs",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "gameduk",
		name: "Gameduk",
		category: "User-Facing App",
		status: "Live",
		types: ["Education", "Gaming"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Gamified learning platform where users complete educational challenges to earn XP, badges and certificates; its SCF-funded MVP rewarded learners with Stellar XLM.",
		links: { website: "https://www.gameduk.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "tokeshare",
		name: "Tokeshare",
		category: "User-Facing App",
		status: "Live",
		types: ["RWA", "Stablecoin"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Tokenized real-world-asset investment platform (real estate, commodities, index funds) with a Stellar proof-of-concept for tokenized real estate and USDC rent distribution.",
		links: { website: "https://tokeshare.co" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "scopuly",
		name: "Scopuly",
		category: "User-Facing App",
		status: "Live",
		types: ["Wallet", "DEX"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Non-custodial Stellar wallet and SDEX across iOS, Android, macOS, Telegram and web supporting payments, multisig, asset issuance, swaps and DEX trading.",
		links: { website: "https://scopuly.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "elementpay",
		name: "ElementPay",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments", "Stablecoin", "Anchor"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Cross-border USDC stablecoin payment infrastructure for Africa connecting mobile money and USSD to stablecoin rails for invoicing, collections and payouts.",
		links: { website: "https://www.elementpay.net" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "hermes",
		name: "Hermes",
		category: "Protocol/Contract",
		status: "Development",
		types: ["DEX"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Decentralized perpetual (leveraged) exchange on Stellar/Soroban using liquidity pools and oracles, built by the Zenith Protocols team.",
		links: {
			website: "https://github.com/zenith-protocols/hermes",
			github: "https://github.com/zenith-protocols/hermes",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "feeprime",
		name: "FeePrime",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"FeePrime is a business-management platform for African SMEs (POS, invoicing, CRM, accounting, payroll); its SCF pitch was a Stellar-USDC invoicing and payroll tool for freelancers.",
		links: { website: "https://feeprime.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "openxswitch",
		name: "OpenXSwitch",
		category: "Infrastructure",
		status: "Live",
		types: ["Wallet", "Payments", "Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"OpenXSwitch is a Lagos financial-infrastructure-as-a-service platform offering wallet-as-a-service, a trading/swap API, and stablecoin/smart-account infra for African fintechs; its SCF pitch added Stellar interchain and gasless APIs.",
		links: { website: "https://openxswitch.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "verso",
		name: "VERSO",
		category: "Anchor",
		status: "Live",
		types: ["Anchor", "Payments", "Stablecoin"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"VERSO/Versotek is an SBS-regulated Peruvian stablecoin exchange building Peru's first compliant Stellar anchor for PEN/USD/USDC on- and off-ramps via the SDF Anchor Platform.",
		links: { website: "https://www.versotek.io" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "mydatacoin",
		name: "MyDataCoin",
		category: "Infrastructure",
		status: "Development",
		types: ["Security", "Lending"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"MyDataCoin builds privacy-preserving DeFi lending and KYC compliance on Stellar using zero-knowledge proofs and self-sovereign identity, with an 'Atria' dashboard suite.",
		links: {
			website: "https://mydatacoin.io",
			github: "https://github.com/MyDataCoin",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "neftwerk",
		name: "Neftwerk",
		category: "User-Facing App",
		status: "Live",
		types: ["NFT", "RWA"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Blockchain platform for contemporary-art transactions and real-world-asset tokenization of artworks, including the MyPocket Gallery tool and the Neftwerk Protocol.",
		links: {
			website: "https://www.neftwerk.com",
			github: "https://github.com/Neftwerk/Neftwerk",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "stellar-command-insights",
		name: "Stellar Command Insights",
		category: "Tooling",
		status: "Development",
		types: ["Analytics", "Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Real-time monitoring and visualization tool for Soroban CLI commands and on-chain events, built on the ELK stack with Kibana dashboards and Telegram/Slack alerts.",
		links: {
			website: "https://github.com/bytemaster333/Soroban-ELK",
			github: "https://github.com/bytemaster333/Soroban-ELK",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "lucent",
		name: "Lucent",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Stablecoin", "Lending"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Stellar-native Liquity-v2-style CDP protocol where users deposit XLM collateral to mint the overcollateralized stablecoin starUSD and earn yield.",
		links: { website: "https://starusd.xyz/" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "zilt",
		name: "Zilt",
		category: "Anchor",
		status: "Live",
		types: ["Anchor", "Payments", "Stablecoin"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Mobile-money on-ramp converting M-Pesa and other mobile-money balances into USDC on Stellar to onboard unbanked users in the global south.",
		links: {
			website: "https://zilt.vercel.app/",
			github: "https://github.com/tomrowbo/zilt",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "d-fct",
		name: "d-FCT",
		category: "User-Facing App",
		status: "Development",
		types: ["Social Impact"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"A decentralized fact-checking toolkit for transparent content verification, provenance, governance, and reward-driven community contributions.",
		links: { website: "https://dfc.to", github: "https://github.com/mobr-ai" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "soroban-decompiler",
		name: "Soroban Decompiler",
		category: "Tooling",
		status: "Development",
		types: ["Security"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"An open-source tool that reverse-engineers Soroban (WASM) smart contracts into human-readable form for auditing and debugging.",
		links: {
			website: "https://github.com/salaheldinsoliman/soroban-decompiler",
			github: "https://github.com/salaheldinsoliman/soroban-decompiler",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "lumagg",
		name: "LumAgg",
		category: "User-Facing App",
		status: "Development",
		types: ["DEX"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"A liquidity aggregator for Stellar Soroban DEXes (Soroswap, Aquarius, Phoenix, Comet, Classic) finding optimal swap routes and splitting orders across venues in one transaction.",
		links: { website: "https://www.lumagg.xyz" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "soroban-payout-token-suite",
		name: "Soroban Payout & Token Suite",
		category: "User-Facing App",
		status: "Development",
		types: ["RWA", "Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"A Soroban-based Asset Manager for issuing, selling, and redeeming tokens with investor onboarding, KYC, and automated payout distribution.",
		links: { website: "https://floris3.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "octarine",
		name: "Octarine",
		category: "Protocol/Contract",
		status: "Development",
		types: ["RWA", "DEX"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"An RFQ-based liquidity protocol for tokenized real-world assets on Stellar where liquidity providers compete to offer executable prices for instant onchain settlement.",
		links: { website: "https://octarine.finance" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "lusty-finance",
		name: "Lusty Finance",
		category: "User-Facing App",
		status: "Live",
		types: ["DEX"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"A DeFi options-yield venue on Stellar where users sell covered calls and cash-secured puts on XLM to earn premium upfront, with Black-Scholes pricing and automated settlement.",
		links: {
			website: "https://lusty.finance",
			github: "https://github.com/utkurock/Lusty",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "sunereum-labs",
		name: "Sunereum Labs",
		category: "Infrastructure",
		status: "Development",
		types: ["RWA", "Analytics"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Combines IoT-driven data collection with Soroban smart contracts for renewable-energy asset monitoring, parametric insurance, and stablecoin-based energy transactions.",
		links: {
			website: "https://sunereum.com",
			github: "https://github.com/Sunereum-Labs",
		},
		provenance: { source: "AdminEdit" },
	},
	// ── sls-034 stablecoin-coverage wave (2026-07-11): four major stablecoins
	// verifiably LIVE on Stellar had no Asset row — EURAU/YLDS fully absent
	// (semantic-only search fallback), PYUSD/MGUSD present only as prose
	// mentions inside OTHER records (usdc/redstone-finance/rosen;
	// moneygram/bridge) — so stablecoin-coverage queries omitted them. Each
	// entry is grounded in the issuer's/SDF's own launch materials (cited per
	// row); slugs follow the directory's asset-code convention (usdc, eurc,
	// glousd, audd). ──
	{
		slug: "eurau",
		name: "EURAU",
		category: "Asset",
		status: "Live",
		types: ["Stablecoin"],
		supportedNetworks: ["stellar", "evm"],
		shortDescription:
			"EURAU is a fully-reserved euro stablecoin issued by AllUnity — the DWS, Flow Traders and Galaxy joint venture, a BaFin-licensed e-money institution — under the EU's MiCAR framework (Germany's first MiCAR-compliant EUR stablecoin, launched on Ethereum July 2025). Live on Stellar since April 2026 (stellar.org press: 'EURAU Launches on the Stellar Network') for regulated euro payments, payouts and remittances; early Stellar-ecosystem adopters include PwC DE, Noumena and Crossmint, and a June 2026 AllUnity–Zebec pilot streams payroll and employee benefits in EURAU on Stellar.",
		links: { website: "https://allunity.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "ylds",
		name: "YLDS",
		category: "Asset",
		status: "Live",
		types: ["Stablecoin", "RWA"],
		supportedNetworks: ["stellar", "provenance", "solana"],
		shortDescription:
			"YLDS is an SEC-registered, yield-bearing US-dollar stablecoin issued by Figure Certificate Company (an affiliate of Figure Technology Solutions, Nasdaq: FIGR). Holders earn interest at roughly SOFR minus 0.50%, accrued daily and paid monthly — stablecoin liquidity with money-market-style earning. Launched on Provenance (Feb 2025) and Solana (Nov 2025), YLDS went live on Stellar in May 2026 (stellar.org press: 'Figure Announces Launch of YLDS on Stellar Network') as the network's first regulated yield-bearing dollar product, aimed at fintechs and neobanks offering compliant on-chain dollar savings, notably in Argentina and Brazil.",
		links: { website: "https://www.ylds.com" },
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "pyusd",
		name: "PYUSD",
		category: "Asset",
		status: "Live",
		types: ["Stablecoin"],
		supportedNetworks: ["stellar", "evm", "solana"],
		shortDescription:
			"PayPal USD (PYUSD) is PayPal's US-dollar stablecoin, issued by Paxos Trust Company (regulated by the New York State Department of Financial Services) and fully backed 1:1 by USD deposits, US Treasuries and cash equivalents. Live on Stellar since September 18, 2025 (stellar.org press: 'PayPal USD is Now Available on Stellar'), extending PYUSD beyond Ethereum and Solana into Stellar wallets and platforms including LOBSTR, Bitcoin.com, Chipper Cash, Decaf, Arculus, Meru, CiNKO and COCA — for everyday payments and real-time SMB working capital ('PayFi') on Stellar rails.",
		links: {
			website:
				"https://www.paypal.com/us/digital-wallet/manage-money/crypto/pyusd",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "mgusd",
		name: "MGUSD",
		category: "Asset",
		status: "Live",
		types: ["Stablecoin"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"MGUSD is MoneyGram's US-dollar stablecoin, launched June 2, 2026 and native to Stellar — the first dollar token issued by a global cash-payments network on a public chain. Bridge (a Stripe company) is the regulated, GENIUS Act-ready issuer; tokens are minted and burned on M0's smart-contract infrastructure with Fireblocks providing wallet infrastructure. MGUSD is embedded in the MoneyGram app as a self-custodial dollar balance, launching US-first with planned global rollout across MoneyGram's ~60M customers and ~500K retail locations.",
		links: {
			website:
				"https://www.prnewswire.com/news-releases/moneygram-launches-mgusd-a-stablecoin-to-power-its-own-global-network-302787799.html",
		},
		provenance: { source: "AdminEdit" },
	},
	// 2026-07-15 (boxy): two just-launched Stellar DeFi records, both absent
	// from the directory (no strict match on /api/projects/search). Grounded in
	// the Sentora launch post (medium.com/sentora/sentora-launches-vaults-on-the-
	// stellar-network...) + each product's own site. Web-verified live today, so
	// they carried site-liveness provenance on create (not the source-inherited
	// backfill floor). 2026-11-12: a Medium post is a page on a host Sentora
	// does not own, so it is no site-liveness. Sentora's own launch post is
	// an operator announcement; for the hub, which another company wrote
	// about, the create-time basis is unverified.
	{
		slug: "stellar-defi-hub",
		name: "Stellar DeFi Hub",
		category: "User-Facing App",
		status: "Live",
		// Aggregator/portal — a unified access point across DeFi primitives, not
		// itself a single-function venue. No enum type captures "DeFi hub", so
		// types stay empty (the oracle/aggregator convention: don't mistag a
		// primary function it doesn't have) and category carries it.
		types: [],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Stellar DeFi Hub is a unified access point for DeFi activity on the Stellar network — operated by Ultrastellar (a Stellar ecosystem participant since 2014). Its launch surface is Sentora's curated non-custodial vaults on Stellar (also reachable via yield.xyz), with a roadmap spanning additional vault strategies across DeFi and real-world assets (RWAs).",
		links: { website: "https://stellardefihub.com/" },
		provenance: { source: "UserSubmitted" },
		statusAsOf: "2026-07-15",
		statusSourceUrl:
			"https://medium.com/sentora/sentora-launches-vaults-on-the-stellar-network-accessible-via-stellar-defi-hub-2b09749cd789",
		statusBasis: "unverified",
	},
	{
		slug: "sentora",
		name: "Sentora",
		category: "Infrastructure",
		status: "Live",
		// Institutional DeFi vault infrastructure + risk models; roadmap/products
		// span tokenized real-world assets (the STEY tokenized-equity product).
		types: ["Infrastructure", "RWA"],
		// Multichain platform ($3B+ deployed); Stellar is its first Stellar
		// integration (curated vaults) — listed here for the Stellar corridor.
		supportedNetworks: ["stellar"],
		shortDescription:
			"Sentora is an institutional DeFi platform (formed from the merger of IntoTheBlock and Trident Digital) providing curated non-custodial vaults, risk management and capital-deployment tools for professional allocators, DAOs, treasuries and fintechs. In its first Stellar integration it launched curated vaults on the Stellar network, accessible via Stellar DeFi Hub and yield.xyz.",
		links: { website: "https://sentora.com/" },
		provenance: { source: "UserSubmitted" },
		statusAsOf: "2026-07-15",
		statusSourceUrl:
			"https://medium.com/sentora/sentora-launches-vaults-on-the-stellar-network-accessible-via-stellar-defi-hub-2b09749cd789",
		statusBasis: "operator-announcement",
	},
	// Coverage-gap report, first curation pass (2026-07-16): the two verified
	// DefiLlama misses. Both measured by llama's STELLAR-chain adapter
	// (chainTvls.Stellar — on-chain TVL, not the cross-chain headline), which is
	// the inclusion bar after boxy caught NEAR Intents ($92M total, $11.5k on
	// Stellar) as not-a-Stellar-gap. TVL wiring in scripts/enrich-tvl.ts
	// LLAMA_MAP; dated figures below are point-in-time context, not live data.
	{
		slug: "gami-labs",
		name: "Gami Labs",
		category: "Infrastructure",
		status: "Live",
		// Risk curator (Gauntlet-class): curates + dynamically rebalances vaults
		// on other protocols' venues; runs no venue itself → Infrastructure.
		types: ["Infrastructure"],
		// llama chain breakdown 2026-07-16: Ethereum $22.5M, Stellar $19.7M
		// (its 2nd-largest chain), Flare $4.3M, Base $2.5M, Avalanche $2.0M.
		supportedNetworks: ["stellar", "evm"],
		shortDescription:
			"Gami Labs runs institutional-grade curated DeFi vaults with active on-chain curation and dynamic risk management (a professional 'risk curator'). Stellar is one of its largest deployments — roughly $19.7M of curated TVL on Stellar as of 2026-07-16 (DefiLlama) — alongside Ethereum, Base, Avalanche and Flare.",
		links: { website: "https://gamilabs.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-07-16",
		statusSourceUrl: "https://defillama.com/protocol/gami-labs",
		statusBasis: "onchain-activity",
	},
	{
		slug: "defa-invoicemate",
		name: "DeFa by InvoiceMate",
		category: "Protocol/Contract",
		status: "Live",
		// Receivables financing = credit/lending against RWA (the indentura
		// convention: Lending + RWA).
		types: ["Lending", "RWA"],
		// llama lists Stellar first (Stellar $4.0M of $7.2M total, 2026-07-16);
		// also on ZIGChain and Starknet — only the verified Stellar deployment
		// is asserted here (precision over recall).
		supportedNetworks: ["stellar"],
		shortDescription:
			"DeFa by InvoiceMate is on-chain Liquidity-as-a-Service infrastructure that tokenizes verified trade receivables and payment settlements, letting stablecoin liquidity finance real-world economic activity (invoice financing, PayFi settlement, growth capital). Private mainnet is live with gated early access; Stellar is its primary deployment (~$4M TVL on Stellar as of 2026-07-16 per DefiLlama).",
		links: { website: "https://imdefa.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-07-16",
		statusSourceUrl: "https://defillama.com/protocol/defa-by-invoicemate",
		statusBasis: "onchain-activity",
	},
	// 2026-07-31 (boxy): Colibri — fazzatti's TypeScript toolkit for Stellar/
	// Soroban apps. Verified same day: repo pushed 2026-07-30, published on JSR
	// (@colibri/core), docs live at fifo-docs.gitbook.io/colibri, MIT, CI +
	// coverage badges green. Personal-account SDK with no directory record —
	// same precedent as passkey-kit above. fazzatti has 39 public repos (over
	// the small-org sweep threshold), so the two Stellar repos are attached
	// explicitly via GITHUB_REPOS_ADD rather than an org sweep.
	{
		slug: "colibri",
		name: "Colibri",
		category: "Tooling",
		status: "Live",
		types: ["SDK"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"TypeScript-first toolkit for building Stellar and Soroban applications — deterministic error handling, composable workflows, and an extensible plugin architecture. Published on JSR as @colibri, with a companion examples repo. By fazzatti (Fabricius Zatti / Fifo).",
		links: {
			website: "https://fifo-docs.gitbook.io/colibri",
			github: "https://github.com/fazzatti/colibri",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-07-31",
		statusSourceUrl: "https://jsr.io/@colibri/core",
		statusBasis: "package-release",
	},
	// 2026-08-01 (boxy): Stellar Indexer — earrietadev's (Creit-Tech / xBull)
	// indexing service, raised in the SDF Discord (kalepail + Raph thread on
	// making Raven discover its per-protocol extensions). Verified same day:
	// SDK repo pushed 2026-07-31, published on JSR, protocol extensions live
	// for Blend / Reflector / Axis Markets with more coming (Zenex). Service
	// is token-gated beta → Pre-Release, not Live. Creit-Tech's 20 public
	// repos are already swept in (small-org rule); the explicit attach below
	// links the SDK repo to THIS project rather than the org-sweep path.
	{
		slug: "stellar-indexer",
		name: "Stellar Indexer",
		category: "Infrastructure",
		status: "Pre-Release",
		types: ["Indexer"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Indexing service for Stellar smart-contract data — live contract state through a single endpoint, with per-protocol extensions (Blend, Reflector, Axis Markets; more in progress). TypeScript SDK for Node, Deno and Bun published on JSR as @stellar-indexer/stellar-indexer-sdk. In token-gated beta. By earrietadev (Creit-Tech, the xBull team).",
		links: {
			website: "https://jsr.io/@stellar-indexer/stellar-indexer-sdk",
			github: "https://github.com/Creit-Tech/Stellar-Indexer-SDK",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-08-01",
		statusSourceUrl: "https://jsr.io/@stellar-indexer/stellar-indexer-sdk",
		statusBasis: "package-release",
	},
	// 2026-08-08 (boxy): agent-economy batch from trionlabs/awesome-stellar-ai
	// (community-curated list; we're on it ourselves). 15 projects verified
	// MISSING against all 918 directory rows by GitHub-URL + normalized-name
	// diff. Statuses follow the list's own evidence standard: 🟢 mainnet proof
	// → Live (statusBasis onchain-activity, statusSourceUrl = the proof),
	// 🟢 testnet → Pre-Release, unmarked/no deployment claim → Development.
	// Skipped: RouteDock (exists), Prism (name-collides with our metadata-less
	// `prism` row — needs human disambiguation before seeding).
	{
		slug: "stellar-mpp-sdk",
		name: "Stellar MPP SDK",
		category: "Tooling",
		status: "Live",
		types: ["SDK", "Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Official SDK implementing the Stellar payment method for MPP (Machine Payments Protocol) charge payments and off-chain payment channels with on-chain settlement. The reference building block for agent payment flows on Stellar.",
		links: {
			website: "https://developers.stellar.org/docs/build/agentic-payments",
			github: "https://github.com/stellar/stellar-mpp-sdk",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl: "https://github.com/stellar/stellar-mpp-sdk",
		statusBasis: "unverified",
	},
	{
		slug: "stellar-8004",
		name: "Stellar 8004",
		category: "Protocol/Contract",
		status: "Live",
		types: ["Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Mainnet Soroban implementation of ERC-8004 identity, reputation, and validation registries for AI agents, with a TypeScript SDK, an indexer, and an explorer. By Trion Labs (maintainers of the awesome-stellar-ai list).",
		links: {
			website: "https://github.com/trionlabs/stellar-8004",
			github: "https://github.com/trionlabs/stellar-8004",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl:
			"https://stellar.expert/explorer/public/contract/CBGPDCJIHQ32G42BE7F2CIT3YW6XRN5ED6GQJHCRZSNAYH6TGMCL6X35",
		statusBasis: "onchain-activity",
	},
	{
		slug: "x402",
		name: "x402",
		category: "Protocol/Contract",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Open HTTP payment protocol (402 Payment Required) with native Stellar support through the @x402/stellar package — the standard used by most Stellar agent-payment projects for per-call USDC payments.",
		links: {
			website: "https://www.x402.org",
			github: "https://github.com/x402-foundation/x402",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl: "https://www.npmjs.com/package/@x402/stellar",
		statusBasis: "package-release",
	},
	{
		slug: "stellar-agent-search",
		name: "Stellar Agent Search",
		category: "Tooling",
		status: "Live",
		types: ["Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Read-only MCP server and CLI for discovering, ranking, and vetting AI agents registered with Stellar 8004. Local package released on npm; hosted transport pending.",
		links: {
			website: "https://www.npmjs.com/package/stellar-agent-search",
			github: "https://github.com/berkingurcan/stellar-agent-search",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl: "https://registry.npmjs.org/stellar-agent-search/latest",
		statusBasis: "package-release",
	},
	{
		slug: "mpp-router",
		name: "MPP Router",
		category: "Infrastructure",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Open-source router by Rozo for reaching paid MPP services from Stellar-funded clients through a stable API, live on mainnet.",
		links: {
			website: "https://apiserver.mpprouter.dev/health",
			github: "https://github.com/mpprouter/rozo-mpprouter",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl:
			"https://stellar.expert/explorer/public/account/GDK3AVW3YE6UL3J4WLNKBMP65KSY32YPUKIOC6PXW65XJ3LEG3YIDXXB",
		statusBasis: "onchain-activity",
	},
	{
		slug: "tollpay",
		name: "TollPay",
		category: "Tooling",
		status: "Live",
		types: ["Payments", "SDK"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Middleware and SDKs for monetizing MCP tools with per-call USDC payments on Stellar mainnet. Winner at the Stellar Hacks: Agents hackathon (x402/MPP).",
		links: {
			github: "https://github.com/rajkaria/toll",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl:
			"https://stellar.expert/explorer/public/tx/015ef6bacf0520d567fa3cac44a7135ff4152fda79ee72d2e49a1f8670081099",
		statusBasis: "onchain-activity",
	},
	{
		slug: "x402-mcp-stellar-template",
		name: "x402 MCP Stellar Template",
		category: "Tooling",
		status: "Live",
		types: ["SDK", "Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Node.js, Python, and Go templates for building paid MCP servers with x402 on Stellar — wallet provisioning, spending limits, mainnet-proven. Winner at the Stellar Hacks: Agents hackathon.",
		links: {
			github: "https://github.com/ffarinas/x402-mcp-stellar-template",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl:
			"https://stellar.expert/explorer/public/tx/af4d17dd8a5c33004365ae4d5c66c82d25cadbabe6af5a63c2450c0fd64fe58a",
		statusBasis: "onchain-activity",
	},
	{
		slug: "stellar-agent-wallet-skill",
		name: "Stellar Agent Wallet Skill",
		category: "Tooling",
		status: "Development",
		types: ["Wallet", "Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Agent skill for Stellar USDC balances, transfers, swaps, trustlines, and payments to x402 or MPP-gated services. By the MPP Router (Rozo) team.",
		links: {
			github: "https://github.com/mpprouter/stellar-agent-wallet-skill",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "pulsar-mcp",
		name: "Pulsar",
		category: "Tooling",
		status: "Development",
		types: ["Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"MCP server for Stellar and Soroban development: account queries, transaction simulation, contract deployment, and transaction submission from agent workflows.",
		links: {
			github: "https://github.com/benelabs/pulsar",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "ai-net",
		name: "AI-Net",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments", "Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Experimental coordination network where specialized AI agents discover one another, delegate work, and settle payments on Stellar.",
		links: {
			github: "https://github.com/Epta-Node/ai-net",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "clevercon",
		name: "CleverCon",
		category: "Infrastructure",
		status: "Pre-Release",
		types: ["Payments", "Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Service marketplace and orchestrator that decomposes tasks, hires specialist agents, and pays them through x402 or MPP — on Stellar testnet. Winner at the Stellar Hacks: Agents hackathon.",
		links: {
			github: "https://github.com/clevercon-protocol/clevercon",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl:
			"https://stellar.expert/explorer/testnet/contract/CDFLEJ2HFPK3WKFTWB4CKP2JHEYNAUWKXGEJRYW4YMMGDSQSQ7D4LRTE",
		statusBasis: "onchain-activity",
	},
	{
		slug: "talos",
		name: "Talos",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments", "Infrastructure"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Framework for autonomous agent corporations that register services and earn USDC through x402 payments on Stellar.",
		links: {
			github: "https://github.com/enliven17/talos-stellar",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "asgcard",
		name: "ASGCard",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Virtual Mastercard integration for AI agents funded with USDC through x402 on Stellar.",
		links: {
			github: "https://github.com/ASGCompute/asgcard-public",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "cards402",
		name: "Cards402",
		category: "Tooling",
		status: "Development",
		types: ["Payments", "SDK"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"SDK, CLI, and MCP server for issuing virtual Visa cards to AI agents after payment in USDC or XLM. Winner at the Stellar Hacks: Agents hackathon (x402/MPP).",
		links: {
			github: "https://github.com/CTX-com/Cards402",
		},
		provenance: { source: "AdminEdit" },
	},
	{
		slug: "nulucre-agents",
		name: "Nulucre Agents",
		category: "User-Facing App",
		status: "Pre-Release",
		types: ["Analytics", "Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Wallet reputation and DeFi fact-verification agents that accept x402 micropayments on Stellar and Base.",
		links: {
			github: "https://github.com/vjshaw/nulucre-agents",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl:
			"https://stellar.expert/explorer/public/account/GCRUBFDANV52JP3URUJ7EZGPZKFEESBTW7T3FV2SJXZZGB6HDNRBWV24",
		statusBasis: "onchain-activity",
	},
	{
		slug: "rendergate",
		name: "RenderGate",
		category: "Infrastructure",
		status: "Pre-Release",
		types: ["Infrastructure", "Payments"],
		supportedNetworks: ["stellar"],
		shortDescription:
			"Pay-per-render browser service for AI agents with a live endpoint and x402 payments on Stellar testnet. Winner at the Stellar Hacks: Agents hackathon.",
		links: {
			github: "https://github.com/tantk/rendergate",
		},
		provenance: { source: "AdminEdit" },
		statusSourceUrl:
			"https://stellar.expert/explorer/testnet/tx/5c898eb489265c142baee086d502e25b87a5536e4386e5ccdf69edc2515c0ef6",
		statusBasis: "onchain-activity",
	},

	// ── 2026-08-31: the 19 human-approved creates from the SCF absence review
	// (docs/SCF-SEED-REVIEW-2026-08-31.md — every row researched: SCF page
	// fetched, dupe-probed against the live API, site/repo liveness checked;
	// approved by the operator before this commit). Rounds/awarded are stamped
	// by SCF_SUBMISSION_LINKS in curate-projects.ts in the same run; amounts
	// stay unset for the crosscheck lanes — no invented dollars.
	{
		slug: "loop",
		name: "Loop",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Cashback and discounted gift-card payments app settling on Stellar.",
		links: { website: "https://loopfinance.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://loopfinance.io/",
	},
	{
		slug: "crediolabs-ai",
		name: "CredioLabs.AI",
		category: "Tooling",
		status: "Live",
		types: ["AI", "Security"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"OpenZeppelin Accounts policy builder — an MCP server and Claude skill for composing smart-account policies (by the Untangled team; distinct product).",
		links: { website: "https://crediolabs.ai/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://crediolabs.ai/",
	},
	{
		slug: "policywright",
		name: "Policywright",
		category: "Tooling",
		status: "Development",
		types: ["AI", "Security"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"AI least-privilege policy synthesizer for OpenZeppelin smart accounts on Stellar.",
		links: { github: "https://github.com/kunaldrall29/policywright" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl: "https://github.com/kunaldrall29/policywright",
	},
	{
		slug: "vrf-soroban",
		name: "VRF-Soroban",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Infrastructure"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"ECVRF plus Drand verifiable randomness for Soroban contracts.",
		links: {},
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/vrf-soroban-8yl",
	},
	{
		slug: "komet",
		name: "Komet",
		category: "Tooling",
		status: "Live",
		types: ["Security"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Runtime Verification's formal-verification tool for Soroban smart contracts (K framework).",
		links: { github: "https://github.com/runtimeverification/komet" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl: "https://github.com/runtimeverification/komet",
	},
	{
		slug: "roberto-sanz-criptomonedas",
		name: "Roberto Sanz Criptomonedas",
		category: "User-Facing App",
		status: "Live",
		types: ["Education"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Spanish-language YouTube and podcast education channel covering Stellar (26.5k subscribers).",
		links: { website: "https://www.youtube.com/@RobertoSanzCriptomonedas" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "unverified",
		statusSourceUrl: "https://www.youtube.com/@RobertoSanzCriptomonedas",
	},
	{
		slug: "janus",
		name: "Janus",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Freight-forwarder B2B payments platform (Hamburg) settling on Stellar.",
		links: { website: "https://janus.solutions/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://janus.solutions/",
	},
	{
		slug: "kutana",
		name: "Kutana",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"StashPay cross-border payments for Ghana (GHS corridors) on Stellar; five SCF award rounds.",
		links: { website: "https://www.kutanapay.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://www.kutanapay.com/",
	},
	{
		slug: "sorted",
		name: "Sorted",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["Stellar"],
		shortDescription: "Fintech digital-asset app on Stellar.",
		links: { website: "https://sorted.io" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://sorted.io",
	},
	{
		slug: "sendana",
		name: "Sendana",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Stablecoin banking for Global-South freelancers on Stellar.",
		links: { website: "http://www.usesendana.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "http://www.usesendana.com",
	},
	{
		slug: "account-demolisher",
		name: "Account Demolisher",
		category: "Tooling",
		status: "Live",
		types: ["Infrastructure"],
		supportedNetworks: ["Stellar"],
		shortDescription: "Reclaims stranded XLM reserves from stale accounts.",
		links: { github: "https://github.com/bytemaster333/account-demolisher" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl: "https://github.com/bytemaster333/account-demolisher",
	},
	{
		slug: "etesia",
		name: "Etesia",
		category: "User-Facing App",
		status: "Live",
		types: ["RWA"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Risk-parity, all-weather-style crypto portfolio product on Stellar.",
		links: { website: "https://www.etesiar.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://www.etesiar.com/",
	},
	{
		slug: "nouns-builder-protocol",
		name: "Nouns Builder Protocol",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Infrastructure", "NFT"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Builder DAO port of the on-chain Nouns DAO and auction protocol to Stellar.",
		links: { website: "https://nouns.build" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/nouns-builder-protocol-ae7",
	},
	{
		slug: "yolat",
		name: "Yolat",
		category: "User-Facing App",
		status: "Live",
		types: ["Payments"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"African remittance rails on Stellar, by the ex-Venture Garden Group team.",
		links: { website: "https://www.yolat.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://www.yolat.com",
	},
	{
		slug: "crebit",
		name: "Crebit",
		category: "Protocol/Contract",
		status: "Live",
		types: ["Payments", "Lending"],
		supportedNetworks: ["Stellar"],
		shortDescription: "Rate-lock financial protocol on Stellar.",
		links: { website: "https://crebitpay.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://crebitpay.com",
	},
	{
		slug: "pagcrypto",
		name: "PagCrypto",
		category: "Asset",
		status: "Live",
		types: ["Stablecoin", "Payments"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Regulated BRL settlement token (BRLP) for FX and institutional payments on Stellar.",
		links: { website: "https://pagcrypto.finance/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://pagcrypto.finance/",
	},
	{
		slug: "upesa",
		name: "Upesa",
		category: "Anchor",
		status: "Live",
		types: ["Anchor", "Payments"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Liquid by Upesa: anchor-based cross-border liquidity and payouts for African SMEs.",
		links: { website: "https://upesa.app/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "site-liveness",
		statusSourceUrl: "https://upesa.app/",
	},
	{
		slug: "enerdao",
		name: "EnerDAO",
		category: "Protocol/Contract",
		status: "Development",
		types: ["RWA"],
		supportedNetworks: ["Stellar"],
		shortDescription: "Tokenized renewable-energy project debt on Soroban.",
		links: { website: "https://www.enerdao.org/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl: "https://communityfund.stellar.org/project/enerdao-r84",
	},
	{
		slug: "fxdao",
		name: "FxDAO",
		category: "Protocol/Contract",
		status: "Live",
		types: ["Stablecoin", "Lending"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"Soroban-native decentralized stablecoin protocol (USDx and currency vaults).",
		links: { website: "https://fxdao.io" },
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl: "https://fxdao.io",
	},
	// ── 2026-08-31 wound-down pair from the SCF absence review. The packet's
	// own rule: a dead funded project becomes a ROW with a dated non-Live
	// status — absence hides the history, an Inactive row serves it.
	{
		slug: "docking-zone",
		name: "Docking Zone",
		category: "User-Facing App",
		status: "Inactive",
		types: ["Gaming"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"SCF-funded gaming project (round 18 era). Wound down: docking.zone DNS is dead; last Wayback capture 2025-11-09.",
		links: {},
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl: "https://web.archive.org/web/2025*/docking.zone",
	},
	{
		slug: "communidao",
		name: "CommuniDAO",
		category: "Protocol/Contract",
		status: "Inactive",
		types: ["Infrastructure"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"SCF-funded DAO tooling. Wound down: site 502 everywhere, GitHub org has zero public repos, last award 2023.",
		links: {},
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl: "https://communityfund.stellar.org/project/communidao-9pm",
	},
	// ── 2026-08-31: two COMPLETED education programs from the SCF absence
	// review's "unclear" pile, identified by parsing their submission pages.
	// One-time funded cohorts, finished — served as Inactive rows so an agent
	// asking about them gets the history instead of a hole.
	{
		slug: "west-african-ambassadors",
		name: "West African Ambassadors",
		category: "User-Facing App",
		status: "Inactive",
		types: ["Education", "Social Impact"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"SCF-funded ambassador program empowering West African builders through blockchain education, collaboration and adoption. Completed cohort program (also known as WAA).",
		links: {},
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/west-african-ambassadors-waa-syb",
	},
	{
		slug: "study-stellar-sdk-soroban",
		name: "Study Stellar SDK & Soroban",
		category: "User-Facing App",
		status: "Inactive",
		types: ["Education"],
		supportedNetworks: ["Stellar"],
		shortDescription:
			"SCF-funded study-group program: six Stellar SDK and Soroban sessions teaching Spanish-speaking students. Completed cohort.",
		links: {},
		provenance: { source: "AdminEdit" },
		statusAsOf: ASOF_SEED,
		statusBasis: "human-verified",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/study-stellar-sdk-soroban-b3d",
	},
	// ── sls-112 (#1904), 2026-11-04: two first-party Stellar launches the
	// directory did not hold. Both checked absent by name (resolve and search
	// for Chainlink and MetaMask found false) and by domain (no row on
	// chain.link or metamask.com) on 2026-11-04. The only Chainlink row is a
	// third-party VRF relayer (chainlink-oracles-relayer); the only MetaMask
	// row is the community Snap (stellar-metamask).
	//
	// Chainlink: docs.chain.link/data-feeds/stellar says "Chainlink Data Feeds
	// are available on the following Stellar networks: Stellar Testnet,
	// Stellar Mainnet (Pubnet)" and gives one proxy contract per network; the
	// changelog dates the release Sep 29, 2026. stellar.expert shows both
	// proxies on-chain (mainnet created 2026-09-14, 11 invocations by
	// 2026-11-04). supportedNetworks stays empty: a stored list is served as
	// networksBasis "curated", which the spec reads as complete, and the docs
	// give no full chain list. Proxies ride PRODUCTS_FIX in curate-projects.ts
	// and the mainnet deployment rides DEPLOYMENT_VERIFIED. Since sls-029
	// (2026-11-11) the proxies are records in src/data/oracle-registry.ts.
	{
		slug: "chainlink",
		name: "Chainlink",
		category: "Infrastructure",
		status: "Live",
		types: ["Oracle"],
		supportedNetworks: [],
		shortDescription:
			"Chainlink Data Feeds bring Chainlink's price feeds to Stellar: available on Stellar Testnet and Stellar Mainnet (Pubnet) per Chainlink's docs (release of 2026-09-29). A Soroban contract reads every feed through one proxy contract per network and picks a feed by its 32-byte data_id: Testnet proxy CBUF6IADAWPWIDWRTHJNINKXHG2UTIQ6TU2F2HRAXWAI7OT3KJPKK6O4, Mainnet proxy CDQBHEUGLDHMSUHG4IH33RJBUTMNCZOT4JIAQR4WZFRDZW6DR6S32ZLZ. Separate from the third-party Chainlink Oracles Relayer (VRF).",
		links: { website: "https://chain.link/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-04",
		statusSourceUrl: "https://docs.chain.link/data-feeds/stellar",
		statusBasis: "operator-announcement",
	},
	// MetaMask: support.metamask.io/configure/networks/stellar says "MetaMask
	// supports Stellar as a default network, allowing you to manage XLM and
	// other assets", with trustlines, the reserve and same-chain swaps on
	// Stellar. metamask.io 301s to metamask.com ("Buy, sell, swap, earn, and
	// spend BTC, ETH, SOL and more"): "and more" is no complete chain list, so
	// supportedNetworks stays empty rather than read as curated and complete.
	// The help center is Consensys's. PRODUCT_KIND in curate-projects.ts marks
	// it end-user-wallet.
	{
		slug: "metamask",
		name: "MetaMask",
		category: "User-Facing App",
		status: "Live",
		types: ["Wallet"],
		supportedNetworks: [],
		shortDescription:
			"MetaMask, the self-custodial wallet from Consensys, supports Stellar as a default network: users hold XLM and other Stellar assets, manage trustlines and the account reserve, and swap Stellar tokens in MetaMask itself, with no Snap to install. Separate from the community Stellar-MetaMask Snap.",
		links: { website: "https://metamask.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-04",
		statusSourceUrl: "https://support.metamask.io/configure/networks/stellar",
		statusBasis: "operator-announcement",
	},
	// kedgeway (owner request, 2026-11-12). Absent before this entry: search
	// by name, by its site's host and by its GitHub owner returned no row
	// sharing any of them. The npm registry record lists 0.3.x releases,
	// first published 2026-11-12, MIT, and names github.com/Klorenn/kedgeway
	// (MIT, created 2026-11-11) as its repository, a backlink only the repo and
	// package owner can make: package-release, the basis the other registry
	// seeds carry. The README documents the CLI, a GitHub Action
	// (Klorenn/kedgeway), an MCP server (`kedgeway mcp`) and a TypeScript
	// library. Its README and the npm record name the site
	// kedgeway.vercel.app and kedgeway.xyz respectively; the first answers
	// 200 ("kedgeway, Stellar toolchain diagnosis"), the second did not
	// resolve on 2026-11-12. A developer tool runs on no network, so
	// supportedNetworks stays empty.
	{
		slug: "kedgeway",
		name: "kedgeway",
		category: "Tooling",
		status: "Live",
		types: ["SDK"],
		supportedNetworks: [],
		shortDescription:
			"kedgeway diagnoses Stellar SDK drift: it reads a repo's Cargo.toml and package.json files and compares the soroban-sdk, Stellar JavaScript SDK and Stellar CLI versions they pin with the current and deprecated versions Stellar Raven reports, with each finding's severity and evidence. It ships as a CLI on npm, a GitHub Action that can gate CI or open migration pull requests, an MCP server and a TypeScript library.",
		links: {
			website: "https://kedgeway.vercel.app/",
			github: "https://github.com/Klorenn/kedgeway",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-12",
		statusSourceUrl: "https://registry.npmjs.org/kedgeway",
		statusBasis: "package-release",
	},
	// BLNT (owner request, 2026-11-24). Absent before this entry: search by
	// name (blnt, blnt protocol) and by host (blnt.trade) returned no row.
	// Everything below is read from BLNT's own records on 2026-11-24:
	// blnt.trade's stellar.toml (ORG_NAME BLNT Protocol LLC, ORG_GITHUB
	// BLNT-Protocol, ORG_TWITTER BlntProtocol, the BLNT currency and its
	// issuer), the site (served, "BLNT V3 is live on Stellar mainnet but has
	// not yet been independently audited") and BLNT-Protocol/blnt-contracts-v3
	// at 771059f6 (README: "derived from Blend", "not an official Blend
	// release"; deployments/*.json name every contract, the deployer
	// GDEA2WMOWYQ3T56A2PZH5QYYEQBAORW2AUUJYX4FFD5GDPESAICTFTAL and the
	// creation transactions). Its emitter, pool factory, backstop and pool
	// code match its own v3.0.2 release files by sha256; its two backstop
	// pools run Comet's v1.1.0 release. Launch: the first
	// contract of the V3 deployment the manifests record, the BLNT:USDC
	// Comet pool, created 2026-10-25T19:18:53Z in ledger 65134030 (proved in
	// that ledger's metadata; the BLNT asset contract came 26 minutes
	// earlier). The same deployer had created polling contracts from
	// 2026-10-05 (they emit only "vote" events) and a first V3 set at
	// 15:34 UTC the same day that the 19:18 set superseded. Status: its own
	// contracts' events, Stellar Index (7,886 protocol events since ledger
	// 65134154, 564 in the last 24 hours, last event 2026-11-24), and the
	// app answers. SCF: not on communityfund.stellar.org's project list
	// (531 projects, read 2026-11-24), so no SCF field.
	{
		slug: "blnt",
		name: "BLNT Protocol",
		category: "Protocol/Contract",
		status: "Live",
		types: ["Lending"],
		supportedNetworks: [],
		shortDescription:
			"BLNT V3 is an immutable lending protocol on Stellar forked from Blend v2, with permissionless lending pools backstopped by its own BLNT:XLM and BLNT:USDC pools on Comet v1.1 code; it is run by BLNT Protocol, is not an official Blend release and has not yet been independently audited.",
		links: {
			website: "https://blnt.trade/",
			github: "https://github.com/BLNT-Protocol",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-11-24",
		statusSourceUrl: "https://stellarindex.io/protocols/blnt/",
		statusBasis: "onchain-activity",
	},

	// Two SCF awards that sat on another company's row (owner-approved
	// 2026-12-04: "add the two rows for lomi and blink"). The name matcher
	// gave SCF's page "Bridge+Anchor XOF/USDC for lomi." (#45 Build, $95,000)
	// to `bridge`, a provider lomi.'s page names as a building block, and
	// SCF's page "Blink" (#44 Build, $75,000) to `blink`, the escrow protocol
	// Bingtellar builds (Bingtellar's own awards are on its own SCF page).
	// Neither recipient had a row. Checked absent on 2026-12-04 among the
	// rows the public API serves: GET /api/projects?where[slug][equals]=<slug>
	// answered totalDocs 0 for both slugs, GET /api/projects/resolve answered
	// found false for each name and each site's domain, and none of the 1,164
	// served rows lists either site. A hidden row is not ruled out by a public
	// read; curate's create-if-missing reads the store and skips one.
	// enrich-scf joins each row to its page through SCF_SLUG_OVERRIDES
	// (scripts/data/scf-joins.ts), writes the SCF fields and the payment
	// record there, and removes the copy on bridge and on blink; this block
	// writes none of them (one field, one writer).
	//
	// Every field was read on 2026-12-04 from the project's own site and its
	// SCF page. No person is named and no person's GitHub account is linked.
	// status is Development for both, the 2026-09-15 rule: a product people
	// can use is not a product verified on Stellar mainnet, and no mainnet
	// account or contract was found for either. The basis is the team's own
	// SCF page (operator-announcement); the status itself is the owner's to
	// change. supportedNetworks stays empty, as for every SCF seed above.
	{
		// bridgeanchor-xofusdc-for-lomi-xpb: #45 Build, $95,000, of which SCF
		// shows $28,500 paid. The page says the Stellar USDC rail is a public
		// testnet lab and that its anchor is not live yet;
		// lomi.africa/.well-known/stellar.toml names the test network; the
		// GitHub organization lomiafrica (site lomi.africa) describes its repo
		// stellar as a "Stellar testnet sandbox for USDC settlement
		// experiments". lomi.africa never names Stellar. The site calls the
		// product payment infrastructure; SCF's own category for the page is
		// End-User Application.
		slug: "lomi",
		name: "lomi.",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"lomi. is a suite of APIs powering online payment processing and e-commerce in Africa: hosted checkout, Mobile Money, cards, payouts and subscriptions across UEMOA. Its SCF #45 award funds a Stellar USDC settlement rail under the same product, with an XOF anchor; that work is a public testnet lab today.",
		links: {
			website: "https://lomi.africa/",
			github: "https://github.com/lomiafrica/stellar",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-04",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/bridgeanchor-xofusdc-for-lomi-xpb",
		statusBasis: "operator-announcement",
	},
	{
		// blink-4xa: #44 Build, $75,000, which SCF shows paid in full. The
		// site and the SCF page call the product Blink; its Google Play
		// listing (com.fortichain.blink, updated 2026-11-02) and its LinkedIn
		// page call it Blink Wallet, the name that tells it from `blink`. iOS
		// is offered through TestFlight. The site names USDC on Stellar,
		// Solana and Base and USDT on Tron; it serves no stellar.toml, and no
		// Stellar account, contract or repository of the product was found.
		// The page's only GitHub links are people's accounts, so none is
		// linked.
		slug: "blink-wallet",
		name: "Blink Wallet",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Blink is a mobile app that lets businesses receive crypto payments over Bluetooth and settle instantly in local currency, and lets users spend stablecoins like cash, with USDC on Stellar, Solana and Base and USDT on Tron.",
		links: { website: "https://useblinkapp.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-04",
		statusSourceUrl: "https://communityfund.stellar.org/project/blink-4xa",
		statusBasis: "operator-announcement",
	}, // ── Unlisted products with a verified mainnet contract, 2026-12-08 packet ──
	// Owner-approved 2026-12-08. Each was a verified mainnet contract the
	// cohort data held as unattached; reading its repository showed a real
	// product with its own site or team organisation that the directory did
	// not list. Absence checked by name, former names and domain against
	// /api/projects/resolve and a scan of every row, Drafts included. Status:
	// Live only when the site serves AND the contract had events in the 90
	// days to 2026-12-04; otherwise the product's own words (pilot, beta,
	// waitlist) or Development. links.github only for an organisation.
	{
		// Contract CBOM2KGQ..., created 2025-12-09, last event 2026-04-07.
		// Development: no contract events in the 90 days to 2026-12-04.
		slug: "ohloss",
		name: "Ohloss",
		category: "User-Facing App",
		status: "Development",
		types: ["Gaming", "Yield"],
		supportedNetworks: [],
		shortDescription:
			"Ohloss is a faction game on Stellar: players deposit into a Blend fee vault to earn faction points, wager those points in registered games, and every four-day epoch the winning faction shares the vault's yield, paid in USDC. Only the yield is at stake, never the deposit, and game builders earn a fee each time players wager in their game.",
		links: { website: "https://ohloss.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl:
			"https://stellar.expert/explorer/public/contract/CBOM2KGQDK4TMTIULH2UJWNLWEIXG47IM2RND4UDGM7KK5EQUQDFOVAY",
		statusBasis: "human-verified",
	},
	{
		// Contract CBRNUVLG..., created 2025-10-03, last event none seen.
		// Development: its v1 factory emits no events, so the events rule cannot judge it; Development until its activity is read another way.
		slug: "smol",
		name: "Smol",
		category: "User-Facing App",
		status: "Development",
		types: ["AI"],
		supportedNetworks: [],
		shortDescription:
			"Smol is an app for generating AI songs with cover art, building mixtapes and collecting tracks onchain with a Stellar passkey wallet. Its factory contract mints a token for each track and seeds a Comet AMM pool for it against KALE, with a mint fee of 100 KALE per token.",
		links: { website: "https://smol.xyz/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl:
			"https://stellar.expert/explorer/public/contract/CBRNUVLGFM5OYWAGZVGU7CTMP2UJLKZCLFY2ANUCK5UGKND6BBAA5PLA",
		statusBasis: "human-verified",
	},
	{
		// Contract CAC5JYQ2..., created 2026-07-26, last event 2026-08-30.
		// Pre-Release: its own pages call it a pilot, beta or waitlist.
		slug: "lumenia",
		name: "Lumenia",
		category: "User-Facing App",
		status: "Pre-Release",
		types: ["Payments"],
		supportedNetworks: ["stellar", "near"],
		shortDescription:
			"Lumenia sends dollars by link: the recipient needs no wallet, seed phrase or app, claiming creates their account and they pay no gas, and money nobody claims goes back to the sender. On Stellar it runs as a capped mainnet pilot for approved wallets, with practice money on testnet by default; a NEAR rail was built at a NEAR hackathon.",
		links: {
			website: "https://getlumenia.com/",
			github: "https://github.com/getlumenia/lumenia",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl:
			"https://github.com/getlumenia/lumenia/blob/main/README.md",
		statusBasis: "human-verified",
	},
	{
		// Contract CCGG5P7H..., created 2026-03-29, last event 2026-03-29.
		// Development: no contract events in the 90 days to 2026-12-04.
		slug: "kchng",
		name: "KCHNG",
		category: "User-Facing App",
		status: "Development",
		types: ["Social Impact", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"KCHNG is a time and labour backed community currency on Stellar for kchng.org, a community work exchange for eco-villages, cooperatives and community spaces: 30 minutes of verified work earns 1,000 KCHNG, about one shared meal, idle balances decay through on-chain demurrage, and elected verifiers approve the work.",
		links: {
			website: "https://kchng.org/",
			github: "https://github.com/sammensuriet/KCHNG",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl:
			"https://stellar.expert/explorer/public/contract/CCGG5P7HU4TQNYOW6DK37JIDPZCAQ5ECBDENHEOULG72BZCD4BR7MKX6",
		statusBasis: "human-verified",
	},
	{
		// Contract CB5TCVEB..., created 2026-08-14, last event 2026-08-14.
		// Pre-Release: its own pages call it a pilot, beta or waitlist.
		slug: "micopay",
		name: "MicoPay",
		category: "User-Facing App",
		status: "Pre-Release",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"MicoPay lets people in Mexico City exchange USDC for cash pesos with a provider nearby: each provider sets its own fee, shown before the user accepts, and an escrow on Stellar holds the money until the cash is in hand. The app is a beta on testnet with no real money; MicoPay Bridge, an experimental HTLC swap between Stellar and XRPL, runs on mainnet.",
		links: {
			website: "https://micopay.com.mx/",
			github: "https://github.com/Micopay",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl: "https://micopay.com.mx/",
		statusBasis: "human-verified",
	},
	{
		// Contract CBRAD5MD..., created 2026-09-07, last event none seen.
		// Development: no contract events in the 90 days to 2026-12-04.
		slug: "meridian-yield",
		name: "Meridian",
		category: "User-Facing App",
		status: "Development",
		types: ["Yield"],
		supportedNetworks: [],
		shortDescription:
			"Meridian is a USDC savings app on Stellar for savers in West Africa and other emerging markets: it shows USDC yields across Blend and DeFindex, builds deposit transactions the user's own wallet signs, and routes deposits through its MeridianVault contract into Blend's USDC pool. No independent security audit has been completed.",
		links: {
			website: "https://usemeridian.vercel.app/",
			github: "https://github.com/drydocs/meridian",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl:
			"https://stellar.expert/explorer/public/contract/CBRAD5MD7CCXNXRLRGTRKG4NNZKR3N643VUEBNJGWB2L6KLZDLFWMXHQ",
		statusBasis: "human-verified",
	},
	{
		// Contract CBUFSKNQ..., created 2026-05-22, last event none seen.
		// Development: highrable.work could not be loaded from two networks (a TLS error); its Vercel deployment serves the product.
		slug: "highrable",
		name: "Highrable",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Highrable is a freelance marketplace on Stellar: clients and freelancers agree work in milestones, payment is held in a Soroban escrow contract until delivery is approved, and reputation is recorded on chain, with wallet sign-in and passkey smart accounts.",
		links: {
			website: "https://highrable.vercel.app/",
			github: "https://github.com/Highrable/Highrable-Stellar",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl:
			"https://stellar.expert/explorer/public/contract/CBUFSKNQ7PRNP27KKQ3BDDQHP5HYOU36O73P3JGHWUWOZLD37TFCNALL",
		statusBasis: "human-verified",
	},
	{
		// Contract CCOZ2JGQ..., created 2026-08-31, last event 2026-10-11.
		// Pre-Release: Live by the events rule, but its site offers a waitlist beside the app and its README calls the testnet version the live product.
		slug: "spield",
		name: "Spield",
		category: "Protocol/Contract",
		status: "Pre-Release",
		types: ["Yield"],
		supportedNetworks: [],
		shortDescription:
			"Spield is a fixed income protocol on Stellar: it routes deposited USDC into Blend and splits the position into a Principal token, redeemable for a fixed amount at maturity, and a Yield token that carries the floating yield until then, so a saver can lock an exact payout on an exact date or trade future yield.",
		links: { website: "https://www.spield.live/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl: "https://www.spield.live/",
		statusBasis: "human-verified",
	},
	{
		// Contract CB3PT4TU..., created 2026-02-12, last event 2026-03-10.
		// Development: the tied contract is its first JOULE token, quiet since 2026-03-10; the product page lists a newer token not read here; joule.lumenbro.com serves an expired certificate.
		slug: "lumenjoule",
		name: "LumenJoule",
		category: "Asset",
		status: "Development",
		types: ["AI", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"LumenJoule is a prepaid AI compute credit on Stellar from LumenBro: one LumenJoule stands for 1,000 Joules of estimated AI inference energy, priced daily by an on-chain oracle from GPU market data, bought with USDC through a Soroswap pool and spent on AI inference through the x402 payment protocol. Its first version was the JOULE token.",
		links: { website: "https://joule-site.vercel.app/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl:
			"https://stellar.expert/explorer/public/contract/CB3PT4TU4LAGEWTCPBIPQVD3S2V5NOMQVUNFYGYBDO64YVKYYJJGVXNF",
		statusBasis: "human-verified",
	},
	{
		// Contract CANQLUVT..., created 2026-11-11, last event 2026-12-01.
		// Live: its site serves and the contract had events in the 90 days to 2026-12-04.
		slug: "tinkazo",
		name: "Tinkazo",
		category: "User-Facing App",
		status: "Live",
		types: ["Gaming"],
		supportedNetworks: [],
		shortDescription:
			"Tinkazo runs prize draws anyone can check, for events, classes and promotions: the organizer's list is sealed on Stellar before the random number exists, a Soroban contract verifies drand's signature on that number, and the winner is revealed on a big screen. Entering is free.",
		links: { website: "https://tinkazo.app/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-08",
		statusSourceUrl:
			"https://stellar.expert/explorer/public/contract/CANQLUVTYYZWHT2L75VDW27CWU2LKWB6EBK2AHSMHGIDRC5XSF2EVL3K",
		statusBasis: "human-verified",
	},
	{
		// Owner-requested 2026-12-16. Absent by name and by domain on 2026-12-16.
		// Live on the operator's own announcement of 2026-12-15: Stellar support
		// in Stable Sea Terminal, USDC on Stellar into WisdomTree's tokenized
		// funds and back, settled onchain.
		slug: "stable-sea",
		name: "Stable Sea",
		category: "User-Facing App",
		status: "Live",
		types: ["RWA", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Stable Sea Terminal is a platform for companies to hold stablecoins and onchain securities. On Stellar, clients hold USDC and subscribe to and redeem WisdomTree's tokenized money market and fixed income funds, settled onchain, while Stable Sea pays the network reserves and fees and manages the trustlines.",
		links: { website: "https://www.stablesea.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-16",
		statusSourceUrl:
			"https://www.stablesea.com/blog/stable-sea-terminal-adds-native-stellar-support-letting-institutions-move-from-usdc-to-tokenized-money-market-funds-onchain",
		statusBasis: "operator-announcement",
	},
	// ── SCF #46 awardees with no row, owner-requested 2026-12-18 ──────────
	// SDF's recap (medium.com/stellar-community/scf-46-build-award-results-
	// c5d6d5c42880, 2026-12-17) lists 36 awards. SCF's own listing names 37
	// pages with lastAwardedRound 46 (the recap omits Stellar Ecosystem Stats).
	// 13 already join a row by scf.slug; these 24 had none, and Borderless
	// Wallet's page sat on another company's row (see its entry). Each was checked
	// absent on 2026-12-18 by scf.slug, by name, by website domain (the same
	// query found geekpay.co, a positive control) and by slug. Every page was
	// read with scripts/eval/scf-official.ts readScfPage: each carries its #46
	// Build award at the recap's amount.
	//
	// status: Development for the 24 in the recap. Each team's own submission,
	// and the recap, describe Stellar as being added ("integrating", "adding
	// Stellar", "bringing ... to Stellar"): an operator statement that the
	// Stellar product is not live yet. A find-active pass can promote any of
	// them on dated evidence of their own Stellar product.
	{
		// trustless-zkps-for-stellar-ledgers-mfq: #46 Awarded, $150,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "trustless-zkps",
		name: "Trustless ZKPs",
		category: "Infrastructure",
		status: "Development",
		types: ["Infrastructure"],
		supportedNetworks: [],
		shortDescription:
			"Trustless ZKPs is an open-source prover from Amaroo that makes short zero-knowledge proofs about Stellar ledger data, which a Soroban contract or another network can check onchain.",
		links: { website: "https://amaroo.com/stellar-zkp-trustless-prover/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/trustless-zkps-for-stellar-ledgers-mfq",
		statusBasis: "operator-announcement",
	},
	{
		// frgmnt-gw8: #46 Awarded, $132,400. Stellar is being added, per the team's submission and SDF's recap.
		slug: "frgmnt",
		name: "Frgmnt",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Yield"],
		supportedNetworks: [],
		shortDescription:
			"Frgmnt is cross-chain asset management that uses Stellar as its hub: managers run vaults on Soroban and reach USDC liquidity on Base and Ethereum.",
		links: { website: "https://frgmnt.fi/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/frgmnt-gw8",
		statusBasis: "operator-announcement",
	},
	{
		// ipsa-get: #46 Awarded, $130,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "ipsa",
		name: "ipsa",
		category: "Infrastructure",
		status: "Development",
		types: ["Bridge"],
		supportedNetworks: [],
		shortDescription:
			"ipsa brings IBC v2 to Stellar: Soroban light clients and contracts for cross-chain token transfers and messages without a bridge operator.",
		links: { github: "https://github.com/amandagonsalves/stellar-ibc" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/ipsa-get",
		statusBasis: "operator-announcement",
	},
	{
		// radius-repo-infrastructure-for-tokenized-assets-on-stellar-zop: #46 Awarded, $130,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "radius",
		name: "Radius",
		category: "Protocol/Contract",
		status: "Development",
		types: ["RWA"],
		supportedNetworks: [],
		shortDescription:
			"Radius is infrastructure for repo agreements on tokenized assets on Stellar: two parties trade directly on Soroban while the collateral stays in the holder's own vault under the issuer's controls.",
		links: { website: "https://theradius.xyz/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/radius-repo-infrastructure-for-tokenized-assets-on-stellar-zop",
		statusBasis: "operator-announcement",
	},
	{
		// flyn-non-custodial-payouts-as-a-service-ulz: #46 Awarded, $119,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "flyn",
		name: "Flyn",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Flyn is a non-custodial payouts service on the Stellar Disbursement Platform: companies send branded USDC payouts and keep their own keys through passkey signing.",
		links: { website: "https://flyn.money/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/flyn-non-custodial-payouts-as-a-service-ulz",
		statusBasis: "operator-announcement",
	},
	{
		// trakx-pg1: #46 Awarded, $110,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "trakx",
		name: "Trakx",
		category: "Infrastructure",
		status: "Development",
		types: ["RWA"],
		supportedNetworks: [],
		shortDescription:
			"Trakx is a tokenization platform building compliant rails on Stellar for strategy-based investment products: restricted tokens, a Soroban NAV oracle and USDC subscription escrow.",
		links: { website: "https://trakx.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/trakx-pg1",
		statusBasis: "operator-announcement",
	},
	{
		// brickken-qf0: #46 Awarded, $147,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "brickken",
		name: "Brickken",
		category: "Infrastructure",
		status: "Development",
		types: ["RWA"],
		supportedNetworks: [],
		shortDescription:
			"Brickken is a real-world-asset tokenization platform adding Stellar, so issuers can create permissioned tokens on Soroban and settle offerings and distributions in USDC.",
		links: { website: "https://www.brickken.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/brickken-qf0",
		statusBasis: "operator-announcement",
	},
	{
		// saldo-wallet-cross-border-bill-pay-tm1: #46 Awarded, $122,900. Stellar is being added, per the team's submission and SDF's recap.
		slug: "saldo-wallet",
		name: "Saldo Wallet",
		category: "User-Facing App",
		status: "Development",
		types: ["Wallet", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Saldo Wallet is a cross-border bill-pay app for migrant workers adding embedded Stellar USDC wallets, with bill pay, bank transfers and MoneyGram cash in and out.",
		links: { website: "https://www.saldo.mx" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/saldo-wallet-cross-border-bill-pay-tm1",
		statusBasis: "operator-announcement",
	},
	{
		// nora-finance-yzo: #46 Awarded, $120,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "nora-finance",
		name: "Nora Finance",
		category: "Infrastructure",
		status: "Development",
		types: ["Stablecoin", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Nora Finance issues BRS, a stablecoin backed by Brazilian reais, and is bringing it to Stellar with minting, redemption, institutional settlement and payouts.",
		links: { website: "https://www.nora.finance/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/nora-finance-yzo",
		statusBasis: "operator-announcement",
	},
	{
		// nostro-643: #46 Awarded, $115,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "nostro",
		name: "Nostro",
		category: "Anchor",
		status: "Development",
		types: ["Anchor", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Nostro is an anchor layer on Stellar that lets West African banks collect cross-border payments and settle them into XOF accounts without holding stablecoins, using SEP-31.",
		links: { website: "https://nostro.finance/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/nostro-643",
		statusBasis: "operator-announcement",
	},
	{
		// blockradar-connecting-global-south-fintechs-to-stellar-ramps-ptd: #46 Awarded, $110,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "blockradar",
		name: "Blockradar",
		category: "Infrastructure",
		status: "Development",
		types: ["Wallet", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Blockradar is stablecoin wallet and payments infrastructure for fintechs, connecting Stellar USDC wallets to fiat on and off ramps, including MoneyGram cash and Circle CCTP.",
		links: { website: "https://www.blockradar.co/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/blockradar-connecting-global-south-fintechs-to-stellar-ramps-ptd",
		statusBasis: "operator-announcement",
	},
	{
		// hator-securities-u4v: #46 Awarded, $100,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "hator-securities",
		name: "HATOR Securities",
		category: "Infrastructure",
		status: "Development",
		types: ["RWA"],
		supportedNetworks: [],
		shortDescription:
			"HATOR Securities is piloting Stellar as an issuance and settlement rail for real-world assets, issued as classic Stellar tokens and settled in USDC.",
		links: { website: "https://hatorsecurities.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/hator-securities-u4v",
		statusBasis: "operator-announcement",
	},
	{
		// anyenk-gsk: #46 Awarded, $95,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "anyenk",
		name: "Anyenk",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Anyenk is stablecoin payment infrastructure for Latin American importers and exporters, adding Stellar as a settlement rail with non-custodial wallets and local ramps.",
		links: { website: "https://anyenk.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/anyenk-gsk",
		statusBasis: "operator-announcement",
	},
	{
		// jamgroup-tcp-jam-stellar-ecosystem-integration-5vz: #46 Awarded, $95,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "jamgroup",
		name: "JamGroup",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments", "Wallet"],
		supportedNetworks: [],
		shortDescription:
			"JamGroup runs payroll and a consumer wallet and is integrating Stellar: batch payroll payments through a Soroban contract, and USDC holding, swaps and spending in the JAM wallet.",
		links: { website: "https://jamcard.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/jamgroup-tcp-jam-stellar-ecosystem-integration-5vz",
		statusBasis: "operator-announcement",
	},
	{
		// sabai-protocol-ptw: #46 Awarded, $95,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "sabai-protocol",
		name: "Sabai Protocol",
		category: "Protocol/Contract",
		status: "Development",
		types: ["RWA"],
		supportedNetworks: [],
		shortDescription:
			"Sabai Protocol is a real-world-asset issuance and lifecycle stack for mid-market issuers, using Soroban contracts for compliance, primary sales, secondary trading and USDC income payouts.",
		links: { website: "https://sabaiprotocol.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/sabai-protocol-ptw",
		statusBasis: "operator-announcement",
	},
	{
		// openfi-2ea: #46 Awarded, $90,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "openfi",
		name: "OpenFi",
		category: "Infrastructure",
		status: "Development",
		types: ["Payments", "AI"],
		supportedNetworks: [],
		shortDescription:
			"OpenFi connects bank accounts to Stellar so treasuries and AI agents can move USDC under onchain spending rules, with settlement and escrow.",
		links: { website: "https://openfi.co/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/openfi-2ea",
		statusBasis: "operator-announcement",
	},
	{
		// zimbo-a-payments-wallet-for-everyday-life-in-the-lusophone-africa-cmu: #46 Awarded, $85,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "zimbo",
		name: "Zimbo",
		category: "User-Facing App",
		status: "Development",
		types: ["Wallet", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Zimbo is a digital account on Stellar for Portuguese-speaking Africa: hold USDC and EURC, send remittances, and cash in and out through MoneyGram.",
		links: { website: "https://www.zimbo.africa" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/zimbo-a-payments-wallet-for-everyday-life-in-the-lusophone-africa-cmu",
		statusBasis: "operator-announcement",
	},
	{
		// chatterpay-qx3: #46 Awarded, $80,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "chatterpay",
		name: "ChatterPay",
		category: "User-Facing App",
		status: "Development",
		types: ["Wallet", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"ChatterPay is a WhatsApp wallet adding Stellar, so users can hold, send and swap USDC from a chat and trade it on a peer-to-peer fiat marketplace with onchain escrow.",
		links: { website: "https://chatterpay.net" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/chatterpay-qx3",
		statusBasis: "operator-announcement",
	},
	{
		// sendzz-sr2: #46 Awarded, $77,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "sendzz",
		name: "Sendzz",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments"],
		supportedNetworks: [],
		shortDescription:
			"Sendzz maps email addresses to Stellar wallets for USDC transfers, bulk payouts through the Stellar Disbursement Platform, email escrow with claimable balances, and MoneyGram cash out.",
		links: { website: "https://sendzz.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/sendzz-sr2",
		statusBasis: "operator-announcement",
	},
	{
		// genghis-agentic-commerce-checkout-9j9: #46 Awarded, $75,100. Stellar is being added, per the team's submission and SDF's recap.
		slug: "genghis",
		name: "Genghis",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments", "AI"],
		supportedNetworks: [],
		shortDescription:
			"Genghis is an agentic-commerce marketplace adding Stellar wallet checkout and an x402 payment endpoint for agents, with orders settled in USDC on Stellar.",
		links: { website: "https://www.genghis.pro/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/genghis-agentic-commerce-checkout-9j9",
		statusBasis: "operator-announcement",
	},
	{
		// kobotai-conversational-commerce-and-financial-infra-for-informal-smes-sd1: #46 Awarded, $49,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "kobotai",
		name: "KobotAI",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments", "AI"],
		supportedNetworks: [],
		shortDescription:
			"KobotAI is a WhatsApp commerce and settlement platform for informal merchants, adding dollar and USDC payments settled on Stellar.",
		links: { website: "https://kobotai.co" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/kobotai-conversational-commerce-and-financial-infra-for-informal-smes-sd1",
		statusBasis: "operator-announcement",
	},
	{
		// tazipay-axc: #46 Awarded, $45,600. Stellar is being added, per the team's submission and SDF's recap.
		slug: "tazipay",
		name: "TaziPay",
		category: "User-Facing App",
		status: "Development",
		types: ["Payments", "Wallet"],
		supportedNetworks: [],
		shortDescription:
			"TaziPay is a crypto-to-cash app for Africa adding a Stellar layer: deposits settle as USDC, with MoneyGram cash out and opt-in DeFindex savings.",
		links: { website: "https://tazipay.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/tazipay-axc",
		statusBasis: "operator-announcement",
	},
	{
		// xboard-h8h: #46 Awarded, $30,000. Stellar is being added, per the team's submission and SDF's recap.
		slug: "xboard",
		name: "xBoard",
		category: "User-Facing App",
		status: "Development",
		types: ["Analytics"],
		supportedNetworks: [],
		shortDescription:
			"xBoard is a non-custodial multichain portfolio app adding Stellar, so users can see their balances and manage their Aquarius and DeFindex positions.",
		links: { website: "https://xboard.run" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://communityfund.stellar.org/project/xboard-h8h",
		statusBasis: "operator-announcement",
	},
	{
		// borderless-wallet-d5i: #46 Awarded, $90,000. Not the borderless row:
		// that one is Borderless (borderlesspayments.xyz, #20 and #22), and the
		// 2026-12-16 enrich folded this page into it by name alone, with a WARN
		// that no link confirms one project. This page's site is
		// onborderless.com (HTTP 200 on 2026-12-18), absent by domain and name.
		slug: "borderless-wallet",
		name: "Borderless Wallet",
		category: "User-Facing App",
		status: "Development",
		types: ["Wallet", "Payments"],
		supportedNetworks: [],
		shortDescription:
			"Borderless Wallet is a diaspora co-investment platform adding Stellar as its wallet and settlement layer, with non-custodial wallets, Bridge funding and collective payouts through the Stellar Disbursement Platform.",
		links: { website: "https://www.onborderless.com/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl:
			"https://communityfund.stellar.org/project/borderless-wallet-d5i",
		statusBasis: "operator-announcement",
	},
	{
		// stellar-ecosystem-stats-by-skyhitz-hdl: #46 Awarded, $60,000. Not in SDF's recap; SCF's record awards it. The site serves the product, titled "Stellar Ecosystem Stats" (read 2026-12-18).
		slug: "stellar-ecosystem-stats",
		name: "Stellar Ecosystem Stats",
		category: "Tooling",
		status: "Live",
		types: ["Analytics"],
		supportedNetworks: [],
		shortDescription:
			"Stellar Ecosystem Stats is a public site of Stellar ecosystem statistics from the team behind Skyhitz.",
		links: { website: "https://stellarstats.skyhitz.io/" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-18",
		statusSourceUrl: "https://stellarstats.skyhitz.io/",
		statusBasis: "site-liveness",
	},
	// ── Ambassador recap, September and October 2026 (read 2026-12-19) ─────
	// Two zero-knowledge builders SDF's recap names that the directory did not
	// serve, checked absent by name, website domain and repo against
	// /api/projects on 2026-12-19. Both run on testnet only, so Development,
	// each citing the team's own announcement.
	{
		slug: "writz-protocol",
		name: "Writz Protocol",
		category: "Protocol/Contract",
		status: "Development",
		types: ["Lending"],
		supportedNetworks: [],
		shortDescription:
			"Writz Protocol lends USDC on Stellar against native Bitcoin that stays on Bitcoin, checked by a Bitcoin light client in a Soroban contract: no bridge, custodian or wrapped token, with zero-knowledge proofs keeping positions private.",
		links: {
			website: "https://writz.xyz",
			github: "https://github.com/WritzProtocol/writz",
		},
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-19",
		statusSourceUrl: "https://github.com/WritzProtocol/writz",
		statusBasis: "operator-announcement",
	},
	{
		slug: "cell-protocol",
		name: "Cell Protocol",
		category: "Infrastructure",
		status: "Development",
		types: ["RWA", "Security"],
		supportedNetworks: [],
		shortDescription:
			"Cell Protocol is building a privacy layer for tokenized real-world assets on Stellar. Its first product, Cell Channel, won an Instaward and runs on testnet; Cell Seal is next.",
		links: { website: "https://www.cellprivate.com" },
		provenance: { source: "AdminEdit" },
		statusAsOf: "2026-12-19",
		statusSourceUrl: "https://x.com/cellprotocol_/status/2118896741328224280",
		statusBasis: "operator-announcement",
	},
];

/** sls-035 (#517): DEX-landscape role for the clearest records: makes the
 * venue/aggregator/UI distinction data instead of prose, so a DEX cluster
 * count stops reading as a competitor count. EXACT-SYNC for listed slugs
 * (curate-projects.ts applies it). Moved here 2026-11-04 so a test can pin
 * every assignment (src/lib/__tests__/directory-corrections.test.ts). Only
 * assignments whose cited source supports the role's definition; hoops,
 * normal and multi-role platforms stay null = unclassified. */
export const VENUE_ROLE: Record<string, (typeof VENUE_ROLES)[number]> = {
	soroswap: "amm", // soroswap.finance: AMM protocol on Soroban running its own pools; DefiLlama `soroswap` TVL row
	aquarius: "amm", // aqua.network: AMM pools + liquidity-incentive voting on Stellar; DefiLlama `aquarius-stellar` TVL row
	phoenix: "amm", // Phoenix DeFi Hub: constant-product + stableswap pools (PHO) on Soroban; runs its own liquidity
	sushi: "amm", // Sushi's Stellar deployment runs its own AMM pools; DefiLlama `sushi-stellar` TVL row
	comet: "amm", // WAS a Balancer-style weighted-pool AMM on Soroban (record Inactive: status carries liveness; role is the taxonomy fact)
	stellarterm: "trading-ui", // stellarterm.com: open-source trading client for the native Stellar DEX; hosts no liquidity of its own
	stellarx: "trading-ui", // stellarx.com: trading interface over Stellar's native orderbook; no own pools
	lobstr: "wallet-integrated", // lobstr.co: wallet with in-app swap/SDEX trading: venue access inside a wallet, not an independent venue
	scopuly: "wallet-integrated", // scopuly.com: wallet + SDEX trading app (typed Wallet/DEX)
	stellarbroker: "aggregator-router", // stellar.broker: "multi-source liquidity swap router … access to AMMs and Stellar DEX": routes across venues, runs none
	// sls-113 (#1905), read 2026-11-04 and 2026-11-05 from the operator's own
	// material. aggregator-router means "routes across venues and runs none":
	// each entry below cites where the operator says its trades execute on
	// other parties' pools, protocols or solvers. Cross-chain routers qualify
	// on the same test, and must stay out of the independent-venue count.
	lumagg: "aggregator-router", // github.com/Lum-Agg/stellar-dex-agg README: "routes swaps across Soroswap, Aquarius (xy=k, stable, CLMM), Phoenix, Sushi V3, and Comet"; its DEX sources table lists only those venues' pools, and its vault is an "Operator-facing atomic round-trip stack (not a retail product)"
	lifi: "aggregator-router", // docs.li.fi/llms.txt order flow: "The LI.FI API queries bridges, DEXs, and solvers for pricing" and "The facet executes via the underlying protocol"; docs.li.fi/introduction/stellar-ecosystem: "LI.FI integrates 1 DEX aggregator on Stellar" (Soroswap)
	sodax: "aggregator-router", // docs.sodax.com/llms.txt: "Cross-network swaps filled by solvers" and "SODAX routes and settles; solvers on the marketplace fill"; Stellar trustline and sponsoring guides in the same docs
	stellarport: "wallet-integrated", // stellarport.io: Wallet and Exchange tabs, "The new SDEX portal has been released": SDEX trading inside a wallet
	lumenswap: "trading-ui", // lumenswap.io ("Decentralized Exchange on Stellar"): its app bundle sends only classic offers, path payments and liquidity-pool deposits to Horizon, no Soroban calls: an interface over SDEX and protocol pools
	// 2026-11-07 pass: the three Live DEX rows still without a role that do
	// trade, each read from the operator's own material. The other 23 left
	// DEX (TYPES_SET) or Live (STATUS_FIX) the same day.
	swiftex: "wallet-integrated", // github.com/SwiftExWallet/SwiftEx README: "Multi-chain crypto wallet for Ethereum, BNB, Polygon, Stellar DEX, and more."; its newOffer modal places SDEX offers on Networks.PUBLIC and AMM swaps go through Aquarius (iOS SwiftEx Wallet 1.0.8, 2026-08-24)
	aida: "trading-ui", // back.aidapp.com/dex lists chain "Stellar", chainId "MAINNET", with venues "SDex AMM", "Aquarius", "SoroSwap" and "Phoenix": the app swaps through them and places SDEX limit orders, and holds no liquidity (fee proxy CDB5KKYYC4SFUPW3VZ3MLQ4P6G5J7ZCY2ZYZSYAFUV5EF5A2GWBZPLJO on mainnet)
	"balanced-network": "trading-ui", // balanced.network/timeline/: "This is the final step in Balanced's transition from protocol to frontend-only, and it is no longer a community-owned app." (2025-11-04): a front end over SODAX Intents
	// Left null on purpose (2026-11-04 pass): tinyamm runs its own AMM, but
	// only testnet.tinyamm.com answers, so it is no independent venue on the
	// network a venue count means; axis runs its own Soroban limit order book
	// (axis.markets/docs), which is neither amm nor the native SDEX book
	// native-orderbook names; perps, launchpads, CEX, remittance and vault
	// rows are not spot venues; the rest could not be verified on Stellar
	// from the operator's own pages. On 2026-11-07 each of these rows left
	// Live (STATUS_FIX) or DEX (TYPES_SET) instead.
};

/** sls-113 (#1905): a Live DEX row that stays venueRole null, with a dated
 * reason it cannot be classified yet. Every other Live DEX row must carry a
 * role, a type that is not DEX or a status that is not Live: the nightly
 * record-completeness sweep (S4) files each one that has none of them. Empty
 * on 2026-11-07, when every row had a recorded state. */
export const VENUE_ROLE_UNRESOLVED: Record<string, string> = {
	axis: "2026-12-16: live on mainnet (find-active round 4: Mainnet Live on axis.markets, thousands of events a day on its order book contract). It runs its own Soroban limit order book, which neither amm nor native-orderbook names.",
};

/** sls-033 (#519): productKind, WHAT KIND of wallet-landscape product each row
 * is, so a consumer can tell an end-user wallet from adjacent tooling: hardware
 * wallets, connectivity protocols, wallet SDKs, integration kits, and passkey
 * or smart-account tooling. Values are PRODUCT_KINDS (src/lib/project-types.ts).
 * Fill-if-different, applied by curate-projects.ts. Each row is grounded in the
 * operator's own product description. Moved here from curate-projects.ts on
 * 2026-11-11, assignments unchanged except stellar-metamask, so a test can pin
 * every entry and the nightly sweep can read the reasons beside it. A Wallet
 * row left off this map must carry a dated reason in PRODUCT_KIND_UNRESOLVED;
 * productKind null means "not yet classified", never "not a wallet". */
export const PRODUCT_KIND: Record<string, (typeof PRODUCT_KINDS)[number]> = {
	// hardware-wallet: the description says "hardware wallet"
	ledger: "hardware-wallet", // "Ledger is a hardware wallet designed to securely store…"
	trezor: "hardware-wallet", // "Trezor is a hardware wallet…"
	onekey: "hardware-wallet", // "Open-source hardware and software wallet with Stellar support"
	// wallet-sdk: a library or builder for BUILDING wallets
	spatium: "wallet-sdk", // "open-source Web3 Wallet Builder for businesses"
	// integration-kit: integrating existing wallets into dApps
	"simple-signer": "integration-kit", // "in-browser transaction signer that supports different stellar wallets"
	// 2026-11-11: was integration-kit. The operator calls the Snap "A non custodial
	// Stellar Wallet for metamask" (npm stellar-snap 1.0.9) and the Snaps Directory
	// says it lets users "manage, send, and receive stellar tokens": a wallet people
	// hold funds in, not a library for connecting wallets to dApps.
	"stellar-metamask": "end-user-wallet",
	metamask: "end-user-wallet", // sls-112: support.metamask.io: "MetaMask supports Stellar as a default network, allowing you to manage XLM and other assets" (seeded 2026-11-04)
	// smart-account-tooling: passkey or smart-account infrastructure
	"stellar-passport": "smart-account-tooling", // "passkey-secured identity and participation layer"
	"volta-circuit": "smart-account-tooling", // "smart contract-based security protocol… automated asset protection, recovery"
	humantech: "smart-account-tooling", // "keys, wallets, and identity infrastructure for personhood, self-custody"
	// end-user-wallet: a consumer or institutional app users hold funds in
	lobstr: "end-user-wallet",
	xbull: "end-user-wallet",
	freighter: "end-user-wallet",
	hana: "end-user-wallet",
	beans: "end-user-wallet",
	albedo: "end-user-wallet",
	rabet: "end-user-wallet",
	vesseo: "end-user-wallet",
	"solar-wallet": "end-user-wallet",
	"hot-wallet": "end-user-wallet",
	"bitget-wallet": "end-user-wallet",
	klever: "end-user-wallet",
	mpcvault: "end-user-wallet",
	"unstoppable-wallet": "end-user-wallet",
	sollpay: "end-user-wallet",
	sentit: "end-user-wallet",
	freelii: "end-user-wallet",
	"freedom-pay-wallet": "end-user-wallet",
	coca: "end-user-wallet",
	bousol: "end-user-wallet",
	"ben-wallet": "end-user-wallet",
	peer: "end-user-wallet",
	meru: "end-user-wallet",
	lemon: "end-user-wallet",
	"kotani-pay": "end-user-wallet",
	bebop: "end-user-wallet",
	blaze: "end-user-wallet",
	cypher: "end-user-wallet",
	scopuly: "end-user-wallet",
	"neon-wallet": "end-user-wallet",
	bexo: "end-user-wallet",
	akuna: "end-user-wallet",
	stellarport: "end-user-wallet",
	interstellar: "end-user-wallet",
	empowch: "end-user-wallet",
	elsa: "end-user-wallet",
	"boss-revolution": "end-user-wallet",
	"tago-cash": "end-user-wallet",
	ripio: "end-user-wallet",
	emigro: "end-user-wallet",
	nemorixpay: "end-user-wallet",
	airgap: "end-user-wallet", // "turn a spare smartphone into a fully offline cold wallet": an end-user cold wallet app (software, not a hardware product)
	// sls-033 residual (2026-07-15): the 14 null-productKind Wallet rows of that
	// day, each web-verified via the directory-quality-verify workflow. 10 live
	// wallets were classified here; 3 non-wallets lost the Wallet type in
	// TYPES_SET (pakananet, stellarfolio, equilibre).
	decaf: "end-user-wallet", // App Store "Decaf Wallet", non-custodial Solana+Stellar, MoneyGram off-ramp
	"cactus-link": "end-user-wallet", // Cactus Link Chrome-extension wallet (Matrixport / Cactus Custody)
	lumexo: "end-user-wallet", // lumexo.io "Your Stellar Wallet & DEX": self-custody accounts (an in-app swap is not a standalone DEX)
	swiftex: "end-user-wallet", // App Store "SwiftEx Wallet: Multi-Chain Wallet & Swaps", self-custody (wallet first, swap is a feature)
	hedgepay: "end-user-wallet", // "Your Self-Custodial App": a stablecoin wallet on Stellar/Soroban (yield is an in-app feature)
	cobo: "wallet-sdk", // Wallet-as-a-Service: one API/SDK stack; institutional WaaS + custody infra (Cobo Guard is a companion)
	openxswitch: "wallet-sdk", // wallet-as-a-service / WaaS + custody infra for African fintechs (B2B, developer-facing)
	"hito-wallet": "hardware-wallet", // Hito HOLD: a physical $150 NFC hardware wallet device
	arculus: "hardware-wallet", // Arculus Key Card: a physical signing device + companion app
	keystone: "hardware-wallet", // Keystone 3 Pro: an air-gapped cold hardware wallet
	// sls-033 recheck (2026-08-13): the agent-stack seed row, a library that
	// CREATES and operates Stellar wallets programmatically for AI agents
	// (signing, tx-building, x402/mpp caps verified by code scan). A wallet
	// built BY software from a library = wallet-sdk.
	"stellar-agent-wallet-skill": "wallet-sdk",
	// sls-033, 2026-11-11: the 11 Wallet rows still null, each read from the
	// operator's own site, docs or repo that day.
	amulets: "end-user-wallet", // App Store and Play "Amulets: Crypto Card & Wallet"; amulets.io: "a simple dollar account to hold stablecoins"
	chainless: "end-user-wallet", // App Store listing: "A Chainless é uma carteira de autocustódia" (a self-custody wallet)
	haven: "end-user-wallet", // haven.hn: "Haven is a self-custodial software application"; its app manifest: "Self-custody and privacy for your crypto"
	ibis: "end-user-wallet", // usaibis.com: "La billetera para freelancers" (the wallet for freelancers), App Store and Play app "Ibis"
	"piggy-wallet": "end-user-wallet", // app.piggywallet.app: "earn returns on the money available in your family wallet"
	zig3v2: "end-user-wallet", // zig3.org: "Create A New Wallet", sign-in with Finger/Face or an existing Stellar wallet
	"openzeppelin-stellar-privacy-wallet": "end-user-wallet", // repo README: "A passkey-secured smart wallet for Stellar with two real privacy rails"
	privy: "wallet-sdk", // privy.io: "Embedded wallets for seamless user onboarding"; docs.privy.io signs Stellar transactions under Tier 2
	rehive: "wallet-sdk", // rehive.com: "Launch your own stablecoin neobank", a white-label app stack (Rehive Pay is its own app on it)
	"smart-treasury": "smart-account-tooling", // smarttreasury.io: "a Stellar-native programmable treasury account"; users sign with Freighter or xBull and the funds sit in a Soroban smart account
	// MXlet was left null on 2026-08-13 because xlet.io no longer resolves. Its
	// own repo (github.com/MattPearce/xlet, read 2026-11-11) says what it was:
	// "open source software to transform cheap devices into secure hardware
	// cryptocurrency wallets", firmware for M5Stack devices with BLE companion
	// apps. The kind is the taxonomy fact; status Inactive carries liveness.
	mxlet: "hardware-wallet",
};

/** sls-033: a Wallet row that stays productKind null, with a dated reason it
 * cannot be classified yet. Every other Wallet row must carry a kind: the
 * nightly record-completeness sweep (S6) files each one that has neither.
 * Empty on 2026-11-11, when every Wallet row had a kind. */
export const PRODUCT_KIND_UNRESOLVED: Record<string, string> = {};

/** The shape of one `availability` row in the curated maps (Projects.ts
 * availability). An unavailable row whose listing is gone leaves storeUrl out
 * and names the URL that was read in sourceUrl: the listing or app the
 * operator linked, or the operator page that shows no app. A row with a
 * storeUrl may add the page its state rests on: the operator's shutdown
 * notice, or the developer page that ties a listing to the operator. A test
 * fails on a row of any state with neither URL. */
export interface AvailabilityRow {
	platform: (typeof AVAILABILITY_PLATFORMS)[number];
	state: (typeof AVAILABILITY_STATES)[number];
	storeUrl?: string;
	sourceUrl?: string;
	checkedAt: string;
	note?: string;
}

/** sls-033 (#519): per-platform app availability, DATED and store-checked,
 * deliberately separate from lifecycle `status` (a Live project can have a
 * dead store listing, as xBull's did). EXACT-SYNC for listed slugs, applied by
 * curate-projects.ts with WALLET_AVAILABILITY below. The `available` rows of
 * 2026-07-14 were curl-verified live that day (200 on the exact surface URL).
 * The xBull and Lumexo mobile rows were fetched again on 2026-11-13, when an
 * unavailable row gained sourceUrl (the listing or operator page that was
 * read): xBull's two former listings returned 404, Lumexo's App Store button
 * was still "Coming Soon", and Lumexo's Android app had a Google Play listing,
 * so that row is available. A wallet left off keeps availability empty, which
 * means unknown, never "unavailable". checkedAt dates each row; re-verify
 * before relying. Moved here from curate-projects.ts on 2026-11-11 so a test
 * can read every served note; its 16 notes that served an em dash were
 * reworded then, same words otherwise. */
export const AVAILABILITY_SET: Record<string, AvailabilityRow[]> = {
	// ── Store evidence 2026-09-07. Every listing below was found on the
	// PROJECT'S OWN SITE, never by searching a store for the project's name:
	// the operator publishing their own store link IS the intersection, and a
	// name search is the collision trap that cost 26 of 31 matches on the
	// package-registry pass. Release dates come from Apple's lookup API by id
	// and Play's "Updated on"; all 13 shipped a build within 90 days.
	// Three ship under a product name that differs from the row (fastbuka →
	// "Choppaddi", providencia-onchain → "VIIO", utoken → "Upesa"); kept,
	// because the link came from their own site, and named here so the
	// mismatch is visible rather than silently resolved.
	akuna: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/akuna-wallet/id6748705575?uo=4",
			checkedAt: "2026-09-07",
			note: "Akuna Wallet, release 2026-08-31, found via the project's own site",
		},
	],
	bousol: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/bousol-wallet-paon-bleu-inc/id6503965498?uo=4",
			checkedAt: "2026-09-07",
			note: "Bousol Wallet - Paon Bleu Inc., release 2026-08-26, found via the project's own site",
		},
	],
	dollarize: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/dollarize-usd-account/id1627818185?uo=4",
			checkedAt: "2026-09-07",
			note: "Dollarize: USD Account, release 2026-08-10, found via the project's own site",
		},
	],
	ebioro: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/ebioro/id1662259255?uo=4",
			checkedAt: "2026-09-07",
			note: "ebioro, release 2026-09-06, found via the project's own site",
		},
	],
	fastbuka: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/choppaddi/id6761775761?uo=4",
			checkedAt: "2026-09-07",
			note: "Choppaddi, release 2026-08-03, found via the project's own site",
		},
	],
	fewticket: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/fewticket/id6743091510?uo=4",
			checkedAt: "2026-09-07",
			note: "Fewticket, release 2026-09-02, found via the project's own site",
		},
	],
	"freedom-pay-wallet": [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/freedom-pay-wallet/id6448116005?uo=4",
			checkedAt: "2026-09-07",
			note: "Freedom Pay Wallet, release 2026-07-16, found via the project's own site",
		},
	],
	meru: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/meru-cuenta-en-d%C3%B3lares/id1636697895?uo=4",
			checkedAt: "2026-09-07",
			note: "Meru | Cuenta en dólares, release 2026-09-06, found via the project's own site",
		},
	],
	"providencia-onchain": [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/viio/id6452803312?uo=4",
			checkedAt: "2026-09-07",
			note: "VIIO, release 2026-08-31, found via the project's own site",
		},
	],
	scopex: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/scopex/id6456889025?uo=4",
			checkedAt: "2026-09-07",
			note: "Scopex, release 2026-08-28, found via the project's own site",
		},
	],
	seevcash: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/seevcash-send-money-anywhere/id6444502519?uo=4",
			checkedAt: "2026-09-07",
			note: "Seevcash: Send Money Anywhere, release 2026-09-06, found via the project's own site",
		},
	],
	utoken: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/upesa/id6480348587?uo=4",
			checkedAt: "2026-09-07",
			note: "Upesa, release 2026-08-19, found via the project's own site",
		},
	],
	yolat: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/yolat/id6742225873?uo=4",
			checkedAt: "2026-09-07",
			note: "Yolat, release 2026-09-04, found via the project's own site",
		},
	],
	xbull: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://wallet.xbull.app",
			checkedAt: "2026-12-07",
			note: "The web wallet moved to wallet.xbull.app; xbull.app fails the daily link check",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/xbull-wallet/omajpeaffjgmlpmhbfdjepdejoemifpe",
			checkedAt: "2026-07-14",
		},
		// Both listings come from xbull.app's own buttons as archived on
		// 2025-06-19 (web.archive.org/web/20250619085551/https://xbull.app/).
		{
			platform: "ios",
			state: "unavailable",
			sourceUrl: "https://apps.apple.com/us/app/xbull-wallet/id6705122563",
			checkedAt: "2026-11-13",
			note: "The App Store button on xbull.app, as archived on 2025-06-19, linked this listing. Fetched 2026-11-13: HTTP 404, and Apple's lookup by id returned no result for 26 storefront country codes",
		},
		{
			platform: "android",
			state: "unavailable",
			sourceUrl:
				"https://play.google.com/store/apps/details?id=app.xbull.mobile",
			checkedAt: "2026-11-13",
			note: "The Google Play button on xbull.app, as archived on 2025-06-19, linked this listing (app.xbull.mobile, the id in the wallet's own repo). Fetched 2026-11-13 from one machine: HTTP 404, also with the gl country parameter set to each of 8 countries",
		},
	],
	freighter: [
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/freighter/bcacfldlkkdogcmkkibnjlakofdplcbk",
			checkedAt: "2026-07-14",
		},
	],
	ledger: [
		{
			platform: "hardware-device",
			state: "available",
			storeUrl: "https://shop.ledger.com",
			checkedAt: "2026-07-14",
		},
	],
	lobstr: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://lobstr.co",
			checkedAt: "2026-07-14",
		},
	],
	// sls-033 residual (2026-07-15): app availability for the newly-classified
	// wallets, each URL reached live via the directory-quality-verify workflow.
	decaf: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/decaf-wallet/id1616564038",
			checkedAt: "2026-07-15",
		},
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=so.decaf.wallet",
			checkedAt: "2026-07-15",
		},
	],
	"cactus-link": [
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/cactus-link/chiilpgkfmcopocdffapngjcbggdehmj",
			checkedAt: "2026-07-15",
			note: "Chrome Web Store, v2.1.30, offered by Matrixport (Cactus Custody)",
		},
	],
	lumexo: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://app.lumexo.io/",
			checkedAt: "2026-07-15",
		},
		// lumexo.io on 2026-07-15 said its mobile app was "arriving soon" and
		// linked no store. On 2026-11-13 its Google Play button opens a listing
		// and its App Store button is a disabled "Coming Soon".
		{
			platform: "ios",
			state: "unavailable",
			sourceUrl: "https://lumexo.io/",
			checkedAt: "2026-11-13",
			note: "Fetched 2026-11-13: lumexo.io (HTTP 200) shows its App Store button as 'Coming Soon' with no link, beside a working Google Play button",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=io.lumexo.wallet",
			checkedAt: "2026-11-13",
			note: "Listed as 'Lumexo - Stellar Wallet' by Lumexo TECH, updated 2026-11-05; linked from lumexo.io",
		},
	],
	swiftex: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/swiftex-wallet/id6759080930",
			checkedAt: "2026-07-15",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=org.app.swiftEx.wallet",
			checkedAt: "2026-07-15",
		},
	],
	"hito-wallet": [
		{
			platform: "hardware-device",
			state: "available",
			storeUrl: "https://shop.hito.xyz/products/hold",
			checkedAt: "2026-07-15",
			note: "physical HOLD device ($150); listing live, currently sold out (limited edition)",
		},
	],
	hedgepay: [
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=finance.nabla.hedgepay",
			checkedAt: "2026-07-15",
			note: "developer Nabla Finance OU",
		},
	],
	cobo: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://www.cobo.com/products/wallet/mpc",
			checkedAt: "2026-07-15",
			note: "Cobo Portal WaaS dashboard",
		},
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/cobo-guard/id6450997458",
			checkedAt: "2026-07-15",
			note: "Cobo Guard: companion MPC key-share/signing app",
		},
	],
	arculus: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/arculus-wallet/id1575425801",
			checkedAt: "2026-07-15",
			note: "companion app to the Arculus Key Card",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=co.arculus.wallet.android",
			checkedAt: "2026-07-15",
		},
	],
	keystone: [
		{
			platform: "hardware-device",
			state: "available",
			storeUrl: "https://keyst.one/shop/products/keystone-3-pro",
			checkedAt: "2026-07-15",
			note: "Keystone 3 Pro air-gapped cold wallet ($149)",
		},
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/keystone-nexus/id6742313403",
			checkedAt: "2026-07-15",
			note: "Keystone Nexus companion app",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.keystone.wallet",
			checkedAt: "2026-07-15",
			note: "Keystone Nexus companion app",
		},
	],
};

/** sls-033, 2026-11-11: per-platform availability for the Wallet rows that
 * had none. Same shape, meaning and writer as AVAILABILITY_SET above
 * (EXACT-SYNC for listed slugs). The two maps never share a slug: curate-projects stops before
 * planning if they do. New entries go here.
 *
 * Every row was read on 2026-11-11. A store listing counts only when the
 * operator's own site, docs or repo links it (never a store search by name;
 * Empowch's Android row is the one exception and says why), and it was then
 * read in the store itself: Apple's lookup API by id, the
 * Google Play page, the Chrome Web Store page. An unavailable row says in its
 * note why: an operator link that now leads nowhere (sourceUrl is that link,
 * fetched again on 2026-11-13, and storeUrl is left out), or a product its
 * operator has shut down (storeUrl then keeps the listing that is still up). A
 * row says where the app is offered, not that it supports Stellar there; a
 * note says so where checked. */
export const WALLET_AVAILABILITY: Record<string, AvailabilityRow[]> = {
	albedo: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://albedo.link/",
			checkedAt: "2026-11-11",
			note: "Albedo v1.3.0 web app offers 'Create Albedo account'. The repo README describes a browser extension but links no store listing",
		},
	],
	amulets: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/br/app/amulets-crypto-card-wallet/id6752910730",
			checkedAt: "2026-11-11",
			note: "Amulets: Crypto Card & Wallet by Amulets Labs, LLC, version 1.63.0 released 2026-11-09; linked from amulets.io",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=io.amulets.wallet",
			checkedAt: "2026-11-11",
			note: "Amulets: Crypto Card & Wallet by Amulets Labs, LLC, updated 2026-11-08; linked from amulets.io",
		},
	],
	"bitget-wallet": [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/bitget-wallet-crypto-payfi/id1395301115",
			checkedAt: "2026-11-11",
			note: "Bitget Wallet: Crypto, PayFi by BitKeep Global Inc., version 9.69.0 released 2026-11-05; linked from web3.bitget.com/wallet-download",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.bitkeep.wallet",
			checkedAt: "2026-11-11",
			note: "Bitget Wallet: Crypto, Bitcoin, updated 2026-11-04; linked from web3.bitget.com/wallet-download",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/bitget-wallet-crypto-web3/jiidiaalihmmhddjgbnbgdfflelocpak",
			checkedAt: "2026-11-11",
			note: "Chrome Web Store, version 2.21.12 updated 2026-11-07; linked from web3.bitget.com/wallet-download",
		},
	],
	"boss-revolution": [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/boss-money-transfer-send-cash/id1169518032",
			checkedAt: "2026-11-11",
			note: "BOSS Money Transfer. Send Cash by IDT Global Processing Services, version 26.10.3 released 2026-11-02; linked from bossmoney.com. The listing describes money transfers and names no stablecoin",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.bossrevolution.money.production",
			checkedAt: "2026-11-11",
			note: "BOSS Money Transfer. Send Cash by Boss Revolution, updated 2026-10-29; linked from bossmoney.com",
		},
		{
			platform: "web",
			state: "available",
			storeUrl: "https://app.bossmoney.com/login",
			checkedAt: "2026-11-11",
			note: "BOSS Money web app ('Send money anywhere', sign-in by phone number); linked from bossmoney.com",
		},
	],
	chainless: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/br/app/chainless-patrim%C3%B4nio-soberano/id6476666418",
			checkedAt: "2026-11-11",
			note: "Chainless: Patrimônio Soberano by Notus Labs LTDA, version 1.27.5 released 2026-11-03; linked from chainless.finance",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=team.notus.chainless",
			checkedAt: "2026-11-11",
			note: "Chainless: Patrimônio Soberano by Notus Labs, updated 2026-10-29; linked from chainless.finance",
		},
	],
	coca: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/coca-crypto-card-wallet/id1594165139",
			checkedAt: "2026-11-11",
			note: "COCA: Crypto Card & Wallet by CCA LABS FZCO, version 3.11.1 released 2026-11-06; linked from coca.xyz. The app keeps the former Wirex wallet bundle id",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.wirex.wallet",
			checkedAt: "2026-11-11",
			note: "COCA: Crypto Card & Wallet by CCA LABS, updated 2026-11-06; linked from coca.xyz",
		},
	],
	// Shut down by its operator on 2026-09-06 while its listings stay up: the
	// timeline on cypherhq.io says "The current Cypher mobile app, dApp, and
	// business platform will no longer be available", so each row is
	// unavailable and keeps the URL its button still opens. sourceUrl is the
	// operator page that names the product, both read again on 2026-11-13
	// (HTTP 200). The notice of termination, also the row's statusSourceUrl,
	// names the app: after 2026-09-06 "the Cypher mobile application and the
	// Cypher Card will no longer be operational". It does not name the dApp;
	// the timeline quoted above, on the home page, does, so the web row
	// cites that page.
	cypher: [
		{
			platform: "ios",
			state: "unavailable",
			storeUrl: "https://apps.apple.com/in/app/cypher-wallet/id1604120414",
			sourceUrl: "https://cypherhq.io/notice-of-termination",
			checkedAt: "2026-11-11",
			note: "'Get for iOS' on cypherhq.io still opens this listing (Cypher Wallet, last release 2026-07-14), but the operator says the mobile app is no longer available after its 2026-09-06 shutdown",
		},
		{
			platform: "android",
			state: "unavailable",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.cypherd.androidwallet",
			sourceUrl: "https://cypherhq.io/notice-of-termination",
			checkedAt: "2026-11-11",
			note: "'Get for Android' on cypherhq.io still opens this listing (updated 2026-07-13), but the operator says the mobile app is no longer available after its 2026-09-06 shutdown",
		},
		{
			platform: "web",
			state: "unavailable",
			storeUrl: "https://app.cypherhq.io/",
			sourceUrl: "https://cypherhq.io/",
			checkedAt: "2026-11-11",
			note: "'Go to App' on cypherhq.io still opens this dApp's Connect Wallet screen, but the operator says the dApp is no longer available after its 2026-09-06 shutdown",
		},
	],
	// The one listing here its operator's site does not link. empowch.com/fintech
	// links Google Play id com.app.bankey, which was "Empowch" by Bankey LLC
	// when archived on 2025-12-07 and answers 404 (fetched 2026-11-13). The
	// same Google Play developer page now lists one app, "Shaheen money"
	// (com.app.bankey.Shaheen), whose developer contact is at empowch.com:
	// the name the iOS listing took, which empowch.com's iOS link redirects
	// to. App Store and Google Play accounts are separate, so the match with
	// iOS is the developer's name and the app's name. Both rows count that
	// app, and sourceUrl is the Google Play developer page.
	empowch: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/shaheen-money/id1601795189",
			checkedAt: "2026-11-11",
			note: "Listed as 'Shaheen money' by Bankey LLC, which empowch.com names as its trademark owner; version 2.6.3 released 2026-10-26; linked from empowch.com/fintech",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.app.bankey.Shaheen",
			sourceUrl: "https://play.google.com/store/apps/developer?id=Bankey+LLC",
			checkedAt: "2026-11-13",
			note: "Listed as 'Shaheen money' by Bankey LLC, updated 2026-11-11: the same developer name and app name as the iOS listing, with a developer contact at empowch.com. Found on Bankey LLC's Google Play developer page, not on empowch.com: empowch.com/fintech still links the former id com.app.bankey ('Empowch' by Bankey LLC when archived on 2025-12-07), which returned 404 on 2026-11-13",
		},
	],
	hana: [
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/hana-wallet/jfdlamikmbghhapbgfoogdffldioobgl",
			checkedAt: "2026-11-11",
			note: "Chrome Web Store, version 5.15.10 updated 2026-11-10; linked from hanawallet.io, which lists Stellar as live in the extension",
		},
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/hana-wallet/id6447821572",
			checkedAt: "2026-11-11",
			note: "Hana Wallet by Hana Tech Pty Ltd, version 1.93.20 released 2026-10-01; linked from the hanawallet.io site script. The listing does not name Stellar",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.HanaTech.Wallet",
			checkedAt: "2026-11-11",
			note: "Hana Wallet by HanaTech, updated 2026-10-07; linked from the hanawallet.io site script. The listing does not name Stellar",
		},
	],
	haven: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://go.haven.hn",
			checkedAt: "2026-11-11",
			note: "Haven web app opened by 'Launch App' on haven.hn. Its code names Starknet and EVM networks and no Stellar network; the row's status is Development",
		},
	],
	humantech: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://waap.xyz/",
			checkedAt: "2026-11-11",
			note: "'Open the wallet' on wallet.human.tech opens this sign-in page; that page lists EVM, Sui and Solana networks, not Stellar",
		},
	],
	ibis: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/ve/app/ibis/id6472091320",
			checkedAt: "2026-11-11",
			note: "Ibis by Ibis Payments LLC, version 1.0.50 released 2026-06-08; usaibis.com links api.usaibis.com/app/ios, which redirects here",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.usaibis.ibis",
			checkedAt: "2026-11-11",
			note: "Ibis by Ibis Payments LLC, updated 2026-06-08; usaibis.com links api.usaibis.com/app/android, which redirects here",
		},
	],
	interstellar: [
		// Both links come from interstellar.exchange as archived on 2026-06-07
		// (web.archive.org/web/20260607105302/https://interstellar.exchange/).
		{
			platform: "ios",
			state: "unavailable",
			sourceUrl:
				"https://itunes.apple.com/us/app/interstellar-stellar-wallet/id1437679072",
			checkedAt: "2026-11-13",
			note: "The App Store link on interstellar.exchange, as archived on 2026-06-07. Fetched 2026-11-13: it redirects to apps.apple.com, which returned HTTP 404, and Apple's lookup by id returned no result for 26 storefront country codes",
		},
		{
			platform: "android",
			state: "unavailable",
			sourceUrl:
				"https://play.google.com/store/apps/details?id=cm.fintech.interstellar",
			checkedAt: "2026-11-13",
			note: "The Google Play link on interstellar.exchange, as archived on 2026-06-07 (cm.fintech.interstellar). Fetched 2026-11-13 from one machine: HTTP 404, also with the gl country parameter set to each of 8 countries",
		},
	],
	// No app: the operator's wallet runs over SMS. Its pages say SMS, not USSD
	// (kotanipay.com/sms "SMS Wallet", the docs' SMS send and webhook APIs).
	"kotani-pay": [
		{
			platform: "sms",
			state: "available",
			storeUrl: "https://kotanipay.com/sms",
			checkedAt: "2026-11-11",
			note: "kotanipay.com/sms describes its SMS Wallet: 'Access blockchain technology without the internet', a non-custodial wallet with a 4 digit PIN and cash-out to mobile money. It is offered to partners through an integration (the page's steps are KYB onboarding, a tech call and integration; the docs' SMS API runs on an integrator account), not a public number, and the SMS service itself was not tested",
		},
	],
	lemon: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/ar/app/lemon-billetera-virtual/id1499421511",
			checkedAt: "2026-11-11",
			note: "Lemon Billetera virtual by Lemon Cash Inc, version 3.0.21 released 2026-10-27, Argentina storefront; the 'Descargá la app' link on lemon.me redirects here",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.applemoncash",
			checkedAt: "2026-11-11",
			note: "Lemon Billetera Virtual by Lemon Cash Inc, updated 2026-10-26; the 'Descargá la app' link on lemon.me redirects here",
		},
	],
	metamask: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/metamask-trade-crypto/id1438144202",
			checkedAt: "2026-11-11",
			note: "MetaMask: Trade Crypto by ConsenSys AG, version 8.19.0 released 2026-11-09; linked from metamask.com/download. The listing names Stellar",
		},
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=io.metamask",
			checkedAt: "2026-11-11",
			note: "MetaMask: Trade Crypto, updated 2026-11-06; linked from metamask.com/download. The listing names Stellar",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn",
			checkedAt: "2026-11-11",
			note: "Chrome Web Store, version 13.56.0 updated 2026-11-09; linked from metamask.com/download. The listing does not name Stellar",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://addons.mozilla.org/en-US/firefox/addon/ether-metamask/",
			checkedAt: "2026-11-11",
			note: "Firefox Add-ons, version 13.55.0.0 updated 2026-11-11; linked from metamask.com/download",
		},
	],
	mpcvault: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://console.mpcvault.com/",
			checkedAt: "2026-11-11",
			note: "MPCVault Console sign-in ('Non-custodial Web3 wallet for teams'), linked from mpcvault.com; docs.mpcvault.com covers Stellar",
		},
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/mpcvault-multisig-wallet/id1622756458",
			checkedAt: "2026-11-11",
			note: "MPCVault Multisig Wallet by MetaLoop Inc, version 1.161.0 released 2026-11-06; in the Download menu on mpcvault.com",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.mpcvault.mobileapp.android",
			checkedAt: "2026-11-11",
			note: "MPCVault Multisig Wallet by MetaLoop Inc, updated 2026-11-08; in the Download menu on mpcvault.com",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/mpcvault/jgfmfplofjigjfokigdiaiibhonfnedj",
			checkedAt: "2026-11-11",
			note: "Chrome Web Store, version 1.0.127 updated 2026-11-09; in the Download menu on mpcvault.com",
		},
	],
	"neon-wallet": [
		{
			platform: "desktop",
			state: "available",
			storeUrl:
				"https://github.com/CityOfZion/neon-wallet-desktop/releases/latest",
			checkedAt: "2026-11-11",
			note: "v3.11.0 released 2026-06-12 for macOS, Windows and Linux; the desktop buttons on coz.io/products/neon-wallet-3 download from it",
		},
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/br/app/neon-wallet-mobile/id1530111452",
			checkedAt: "2026-11-11",
			note: "Neon Wallet Mobile by COZ Inc., version 1.13.0 released 2026-06-12; opened by the iOS button on coz.io",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=io.cityofzion.neon",
			checkedAt: "2026-11-11",
			note: "Neon Wallet by COZ, Inc., updated 2026-06-07; opened by the Android button on coz.io. The listing names Stellar Blockchain Support",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://github.com/CityOfZion/neon-wallet-aero/releases/latest",
			checkedAt: "2026-11-11",
			note: "The Chrome button on coz.io downloads neon-0.9.1.zip (2026-06-12) from this release to load unpacked; no store listing",
		},
	],
	"openzeppelin-stellar-privacy-wallet": [
		{
			platform: "web",
			state: "unavailable",
			sourceUrl: "https://privacywallet.coderipper.xyz/",
			checkedAt: "2026-11-13",
			note: "The testnet app the repo README links as 'Try it live'. Fetched 2026-11-13: HTTP 404 from its host, 'Application not found'",
		},
	],
	openxswitch: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://console.openxswitch.com/signin",
			checkedAt: "2026-11-11",
			note: "Developer console sign-in, linked as Console on openxswitch.com. The operator's site and docs name no Stellar network",
		},
	],
	"piggy-wallet": [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://app.piggywallet.app",
			checkedAt: "2026-11-11",
			note: "Piggy Wallet web app opened by 'Ingresar' on piggywallet.app; it showed 'Login / Signup'. The site also runs an early-access waitlist",
		},
	],
	privy: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://dashboard.privy.io/",
			checkedAt: "2026-11-11",
			note: "Developer dashboard linked from privy.io; Privy is an SDK and API for apps that embed wallets, not a consumer app",
		},
	],
	rehive: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/rehive-pay/id1371128319",
			checkedAt: "2026-11-11",
			note: "Rehive Pay, the operator's own app on its white-label stack (rehive.com: 'Try Rehive Pay'), version 8.0.2 released 2026-10-08",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.rehivewallet",
			checkedAt: "2026-11-11",
			note: "Rehive Pay by Rehive, updated 2026-10-08; linked from rehive.com",
		},
	],
	scopuly: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://scopuly.com/wallet",
			checkedAt: "2026-11-11",
			note: "Scopuly web wallet (assets, trade, swap, send) on scopuly.com",
		},
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=com.sdex.app",
			checkedAt: "2026-11-11",
			note: "Scopuly: Stellar DeFi Wallet by Scopuly, updated 2026-09-01; linked from scopuly.com",
		},
		{
			platform: "desktop",
			state: "available",
			storeUrl: "https://scopuly.com/source/scopuly-universal.dmg",
			checkedAt: "2026-11-11",
			note: "macOS disk image linked as 'Mac .dmg' on scopuly.com, last modified 2026-09-14",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/scopuly-stellar-mobile-si/gfblddiiepicpjpffokeojikcphggmmd",
			checkedAt: "2026-11-11",
			note: "Scopuly Stellar Signer on the Chrome Web Store, version 0.3.8 updated 2026-10-23; linked from scopuly.com, also as its Brave and Opera install",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://microsoftedge.microsoft.com/addons/detail/dgdmamodkdcafjehfelpcnifpldbfmai",
			checkedAt: "2026-11-11",
			note: "Scopuly Stellar Signer on Microsoft Edge Add-ons, version 0.3.8 updated 2026-10-22; linked from scopuly.com",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://addons.mozilla.org/en-US/firefox/addon/scopuly-stellar-signer/",
			checkedAt: "2026-11-11",
			note: "Scopuly Stellar Mobile Signer on Firefox Add-ons, version 0.3.8 updated 2026-10-22; linked from scopuly.com",
		},
		{
			platform: "ios",
			state: "unavailable",
			sourceUrl:
				"https://apps.apple.com/app/scopuly-stellar-defi-wallet/id1383402218",
			checkedAt: "2026-11-13",
			note: "The App Store link on scopuly.com (id1383402218, also its Mac App Store link). Fetched 2026-11-13: HTTP 404, and Apple's lookup by id returned no result for 26 storefront country codes",
		},
	],
	"smart-treasury": [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://smarttreasury.io/app",
			checkedAt: "2026-11-11",
			note: "STA Console on Stellar mainnet, opened by 'Launch App' on smarttreasury.io; operators connect Freighter or xBull",
		},
	],
	"stellar-passport": [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://stellarpassport.xyz/",
			checkedAt: "2026-11-11",
			note: "Stellar Passport web app: 'Sign in with a passkey and get a Stellar wallet in seconds', with 'Get your passport' and event stamps (read in a browser; command-line TLS clients on the checking network failed)",
		},
	],
	"stellar-metamask": [
		{
			platform: "browser-extension",
			state: "available",
			storeUrl: "https://snaps.metamask.io/snap/npm/stellar-snap/",
			checkedAt: "2026-11-11",
			note: "MetaMask Snaps Directory listing (installs into the MetaMask extension), under 1K installs; npm stellar-snap 1.0.9 published 2025-07-08",
		},
	],
	"tago-cash": [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/tagocash/id6752428469",
			checkedAt: "2026-11-11",
			note: "TagoCash by TagoBits, Inc, version 1.0.20 released 2026-10-30; linked from tago.cash/download-app",
		},
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=com.tago.cash",
			checkedAt: "2026-11-11",
			note: "TagoCash by TagoBits, updated 2026-10-29; linked from tago.cash/download-app",
		},
	],
	trezor: [
		{
			platform: "hardware-device",
			state: "available",
			storeUrl: "https://trezor.io/store",
			checkedAt: "2026-11-11",
			note: "Trezor Safe 7, Safe 5 and Safe 3 on sale; trezor.io/coins/wallet/stellar lists these three as the models that support Stellar",
		},
		{
			platform: "desktop",
			state: "available",
			storeUrl: "https://trezor.io/trezor-suite",
			checkedAt: "2026-11-11",
			note: "'Download for desktop' served Trezor Suite 26.10.3",
		},
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/trezor-suite/id1631884497",
			checkedAt: "2026-11-11",
			note: "Trezor Suite by Trezor Company s.r.o., version 26.10.2 released 2026-10-28; linked from trezor.io/trezor-suite, which says only Trezor Safe 7 works with iOS",
		},
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=io.trezor.suite",
			checkedAt: "2026-11-11",
			note: "Trezor Suite by Trezor, updated 2026-10-24; linked from trezor.io/trezor-suite",
		},
	],
	"unstoppable-wallet": [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/unstoppable-crypto-wallet/id1447619907",
			checkedAt: "2026-11-11",
			note: "Unstoppable: Crypto Wallet by Horizontal Systems, version 0.53.1 released 2026-11-02; linked from unstoppable.money/faq",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=io.horizontalsystems.bankwallet",
			checkedAt: "2026-11-11",
			note: "Unstoppable: Crypto Wallet by Horizontal Systems, updated 2026-11-04; linked from unstoppable.money/faq",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://f-droid.org/en/packages/io.horizontalsystems.bankwallet/",
			checkedAt: "2026-11-11",
			note: "F-Droid, latest version added 2026-11-09; linked from unstoppable.money",
		},
	],
	zig3v2: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://zig3.org/",
			checkedAt: "2026-11-11",
			note: "Zig3V2 web app: 'Create A New Wallet' and sign-in with Finger/Face, Freighter, Albedo, Rabet, Ledger or Trezor",
		},
	],
	// Folded in 2026-11-11 from apply-wallet-availability, retired as a writer
	// the same day so availability has one writer. These 27 rows are the
	// stored values exactly as that lane wrote them from the reviewed drafts
	// of 2026-08-13 and 2026-08-14 (improvements/drafts/), so the curate dry
	// run reads them as in sync and writes nothing, except Rabet: its stored
	// note served an em dash, now parentheses, so the lane rewrites that one
	// note. Their checkedAt is the drafts' date, not 2026-11-11.
	airgap: [
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=it.airgap.vault",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Play Store link for AirGap Vault (it.airgap.vault)",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=it.airgap.wallet",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Play Store link for AirGap Wallet (it.airgap.wallet)",
		},
	],
	beans: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/beans-app/id1616633340",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: App Store link present; 'View in the Apple Store' and iOS store URL in markup",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.beansapp.app",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Play Store link present; 'View in the Play Store' and Play store URL in markup",
		},
	],
	bexo: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/ar/app/beexo-wallet/id1533311061",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: App Store link present; text: 'Disponible para iOS y Android' and 'Descargar para iOS'",
		},
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=com.beexo",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Play Store link present; text: 'Disponible para iOS y Android' and 'Descargar para Android'",
		},
	],
	emigro: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/app/emigro-pay-without-borders/id6475793514",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: 'Download on the App Store' with Apple App Store link",
		},
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=co.emigro.app",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: 'Get it on Google Play' with Play Store link",
		},
	],
	"hot-wallet": [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/hot-wallet/id6740916148",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: App Store link for HOT Wallet in page markup/footer",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/hot-wallet/mpeengabcnhhjjgleiodimegnkpcenbk",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Chrome Web Store link; text lists 'Extenstion 100%' as released",
		},
	],
	klever: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/br/app/klever-wallet-bitcoin-cripto/id1615064243",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: App Store link for Klever Wallet; 'APPLE 4.8 out of 5 979 reviews'",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/klever-wallet/ifclboecfhkjbpmhgehodcjpciihhmif",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Chrome Web Store link for Klever Wallet extension",
		},
	],
	onekey: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/app/id1609559473",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: App Store link for OneKey app; footer lists iOS",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=so.onekey.app.wallet",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Play Store link for so.onekey.app.wallet; footer lists Android",
		},
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chromewebstore.google.com/detail/onekey/jnmbobjmhlngoefaiojfljckilhhlhcj",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Chrome Web Store link; 'Download browser extension - Connect OneKey to any dApp'",
		},
	],
	peer: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/us/app/peer-the-everything-app/id1531810971",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: App Store link for 'Peer - The Everything App' present in page markup",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.dn.honeycoin&hl=en",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Play Store link (com.dn.honeycoin, HoneyCoin) present in page markup",
		},
	],
	rabet: [
		{
			platform: "browser-extension",
			state: "available",
			storeUrl:
				"https://chrome.google.com/webstore/detail/rabet/hgmoaheomcjnaheggkfafnjilfcefbmo",
			checkedAt: "2026-08-13",
			note: 'curator-agent draft: "This product is available for Chrome, Firefox, Edge, and Brave" (Chrome Web Store link present)',
		},
	],
	ripio: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/ar/app/ripio-app-crypto-wallet/id1221006761",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: App Store link for 'Ripio App Crypto Wallet' (AR); page mentions '4.3 en App Store'",
		},
	],
	"simple-signer": [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://sign.bigger.systems",
			checkedAt: "2026-08-14",
			note: "curator-agent draft: Runs in-browser; opens windows at https://sign.bigger.systems/connect, /sign, /payment and can be embedded on any website",
		},
	],
	"solar-wallet": [
		{
			platform: "android",
			state: "available",
			storeUrl: "https://play.google.com/store/apps/details?id=io.solarwallet",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Play Store link in markup; page text 'Install on Android'",
		},
	],
	sollpay: [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/fr/app/sollpay/id6746510838",
			checkedAt: "2026-08-13",
			note: 'curator-agent draft: "Download on Apple App Store" with direct App Store link',
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.mercurylabs.sollpayhq",
			checkedAt: "2026-08-13",
			note: 'curator-agent draft: "Download on Google Play" with direct Play Store link',
		},
	],
	stellarport: [
		{
			platform: "web",
			state: "available",
			storeUrl: "https://stellarport.io",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: Noncustodial wallet runs in-browser: 'Every transaction is done directly on your machine. Your secret key is only stored in memory' at stell",
		},
	],
	vesseo: [
		{
			platform: "ios",
			state: "available",
			storeUrl:
				"https://apps.apple.com/ar/app/vesseo-tu-billetera-de-usdc/id1514223107",
			checkedAt: "2026-08-13",
			note: "curator-agent draft: App Store link in page markup; '4,6 ★ en App Store'",
		},
	],
	"volta-circuit": [
		{
			platform: "ios",
			state: "available",
			storeUrl: "https://apps.apple.com/us/app/threshold-v/id6744829082",
			checkedAt: "2026-08-14",
			note: "curator-agent draft: 'Mobile App Download ThresholdV - Turn your phone into a secure signing device'; App Store link present",
		},
		{
			platform: "android",
			state: "available",
			storeUrl:
				"https://play.google.com/store/apps/details?id=com.voltacircuit.threshold",
			checkedAt: "2026-08-14",
			note: "curator-agent draft: 'Mobile App Download ThresholdV'; Play Store link id com.voltacircuit.threshold",
		},
	],
};

/** sls-033, 2026-11-11: the checked-empty state. A Wallet row whose sources
 * were read and offer no app, extension, device, web app or SMS service, or
 * whose operator domain no longer resolves (none-found, the note says which),
 * or whose sources could not be read (could-not-check), gets the dated check
 * here instead of a guessed availability. curate-projects writes it to
 * availabilityCheck only while the row has no availability, and clears it
 * once the row has some. To move a slug to rows, add them to
 * WALLET_AVAILABILITY: a slug named here too is allowed, and that run writes
 * the rows and clears the check; drop the entry here afterwards. Removing an
 * entry without adding rows does not clear the stored check: the planner only
 * visits slugs a map names, so the old check keeps being served. */
export const AVAILABILITY_CHECKED: Record<string, AvailabilityCheck> = {
	bebop: {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: [
			"https://x.com/bebopcash",
			"https://github.com/christopherkarani/escrowcotract",
		],
		note: "No website on record; x.com/bebopcash showed 'This account doesn't exist'; the linked repo (an escrow contract, last push 2024-11-14) links no app",
	},
	"ben-wallet": {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: [
			"https://myben.gitbook.io/ben-platform/releases.md",
			"https://github.com/ben-platform",
			"https://myben.xyz/",
		],
		note: "The docs say early Android builds ship as APKs under GitHub Releases, and no wallet release is published there; myben.xyz is a pre-launch waitlist ('Almost there! ... we'll let you know when it's ready'), with no app yet",
	},
	blaze: {
		result: "could-not-check",
		checkedAt: "2026-11-11",
		sources: ["https://blaze.money/", "https://blaze.money/about"],
		note: "blaze.money/about offers 'Download Blaze on iOS and Android' only through an email form, so no store link could be read; the home page now presents an AI CFO product for businesses",
	},
	elsa: {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: ["https://elsa.care/", "https://elsa.care/about"],
		note: "elsa.care links no app; it says its 2021 consumer remittance app became Borderless, a B2B payments API, in 2023",
	},
	freelii: {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: ["https://freelii.app", "https://github.com/freelii"],
		note: "The operator's domain no longer resolves: freelii.app, the site its GitHub org names, is NXDOMAIN. The org links no app and its last push was 2025-07-28",
	},
	mxlet: {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: ["https://xlet.io/", "https://github.com/MattPearce/xlet"],
		note: "The operator's domain no longer resolves: xlet.io has no address record. The repo (last push 2020-06-28) builds firmware for M5Stack devices and BLE companion apps and links no store listing",
	},
	nemorixpay: {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: ["https://nemorixpay.com/"],
		note: "The App Store and Google Play badges on nemorixpay.com link to '#'; the site offers a beta-tester sign-up form",
	},
	sentit: {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: ["https://sentit.io/"],
		note: "sentit.io now runs a waitlist for tokenized Nigerian government debt on ERC-20 tokens; it links no app and does not name Stellar",
	},
	spatium: {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: [
			"https://spatium.net/",
			"https://web.archive.org/web/20250404155959/https://www.spatium.net/",
		],
		note: "The operator's domain no longer resolves: spatium.net has no address record. Its last archived copy (2025-04-04), which links the record's X handle, offered a Bitcoin wallet and a wallet SDK and links no store listing",
	},
	"stellar-agent-wallet-skill": {
		result: "none-found",
		checkedAt: "2026-11-11",
		sources: [
			"https://github.com/mpprouter/stellar-agent-wallet-skill",
			"https://clawhub.ai/plugins/stellar-agent-wallet",
		],
		note: "An agent skill, installed from its repo (release v1.8.2, 2026-08-11) or ClawHub; it has no app, extension or web app",
	},
};

// ─────────────────────────────────────────────────────────────────────────────
// Moved verbatim from curate-projects.ts (2026-07-26, lessons class 32). These
// registries own fields that scripts/sync-lumenloop.ts also writes, so the sync
// has to be able to import them to know what NOT to overwrite — and it cannot
// import curate-projects.ts, whose module body runs main(). Same reason
// STATUS_FIX/WEBSITE_FIXES/SEEDS live here. No rows changed in the move.
// ─────────────────────────────────────────────────────────────────────────────

/** sls-029 (2026-11-11): note-only lifecycle corrections, exact-sync on
 * `lifecycle.note` alone. The stored notes of three oracle rows carried
 * freshness (Lightecho's the July sample, "~4 months stale as of
 * 2026-07-10"; RedStone's "liveness not independently re-confirmed";
 * Reflector's "Live on mainnet"), and backfill-status-provenance only fills
 * an empty note. A Live to Live STATUS_FIX stamp with replaceNote would also
 * replace it, but STATUS_FIX makes `status` curated-owned (curatedFieldsFor),
 * so the status lanes and the feed sync would then skip these rows; this map
 * touches the note and nothing else. A slug here must not also carry a
 * STATUS_FIX note (curate skips it and says so; a test pins it). */
export const LIFECYCLE_NOTE_SET: Record<string, string> = {
	lightecho:
		"Deployment evidence: the README's production contract CDOR3QD27WAAF4TK4MO33TGQXR6RPNANNVLOY277W2XVV6ZVJ6X6X42T held a contract instance on mainnet on 2026-11-11. This note makes no freshness claim: per-feed freshness is served only in this row's oracle-feed products (observation, null until a check has run).",
	"redstone-finance":
		"Stellar connector audited by Veridise and Zenith (Stellar's oracle-providers page); mainnet launch announced 2026-03-04. Deployment evidence: RedStone's relayer manifests list its Stellar adapters and SEP-40 contracts, each holding a contract instance on 2026-11-11. This note makes no freshness claim: per-feed freshness is served only in this row's oracle-feed products (observation, null until a check has run).",
	reflector:
		"Deployment evidence: Reflector's orchestrator config lists four mainnet oracle contracts (three of type oracle, also on Stellar's oracle-providers page, and one of type oracle_beam), each holding a contract instance on 2026-11-11. This note makes no freshness claim: per-feed freshness is served only in this row's oracle-feed products (observation, null until a check has run).",
};

/** Why curate leaves a LIFECYCLE_NOTE_SET note unwritten, or null when it
 * writes. The note describes a Live product, so it is never written over a
 * row that is no longer Live: a shutdown note (from a STATUS_FIX move with
 * or without a note, or backfill-lifecycle) must stand. Any STATUS_FIX entry
 * for the slug owns its lifecycle, so this map steps aside for it. */
export function lifecycleNoteHold(
	slug: string,
	row: { status?: string | null },
): "status-fix" | "not-live" | null {
	if (slug in STATUS_FIX) return "status-fix";
	if (row.status !== "Live") return "not-live";
	return null;
}

/**
 * Partner descriptions that are no longer true, corrected by
 * scripts/data/curate-partners.ts. From-guarded: the stored description is
 * replaced only while it still reads exactly `from` (our own seed text), so
 * a description the partner has since claimed and edited is never touched.
 */
export const PARTNER_DESCRIPTION_FIXES: Record<
	string,
	{ from: string; to: string; asOf: string; sourceUrl: string }
> = {
	// sls-107, 2026-11-11: GMO-Z.com Trust's own stellar.toml says issuance
	// of GYEN and ZUSD has been wound down; the seeded description still said
	// "issuing".
	"gmo-zcom-trust": {
		from: "GMO Internet Group's NY-regulated trust company issuing GYEN (JPY) and ZUSD stablecoins on Stellar.",
		to: "GMO Internet Group's NY-regulated trust company. It issued the GYEN (JPY) and ZUSD stablecoins on Stellar and has wound down issuance of both; its stellar.toml (read 2026-11-11) gives an initial 1:1 redemption period from 15 May to 11 November 2026.",
		asOf: "2026-11-11",
		sourceUrl: "https://stablecoin.z.com/.well-known/stellar.toml",
	},
};

export const DESCRIPTION_FIXES: Record<string, string> = {
	// sls-116 (2026-11-12): the row described a "price feed oracle grid";
	// its SCF page (communityfund.stellar.org/project/nebula-egz, SCF #18
	// "Nebula and Quasar", $149,458) and its repository describe a Soroban
	// contract library, and the repository is archived.
	nebula:
		"Nebula is Eiger's Soroban contract library: governance modules and ready-to-use contracts, with a wizard that generates contract code. SCF #18 funded it together with Quasar, a Soroban indexer. The repository (github.com/eigerco/nebula, now equilibriumco/nebula) is archived; its last release was v0.2.0 in November 2023 (read 2026-11-12).",
	// 2026-11-12, identity lane: the row carried the Inference language's
	// description word for word. It is Inferara's SCF #41 decompiler (see
	// NAME_FIXES and GITHUB_LINK_FIX); this is its README, condensed.
	inferera:
		"soroban-ret is Inferara's reverse-engineering tool for Soroban smart contracts: it decompiles a contract's WebAssembly back into Rust. Signatures, types, error enums and events are recovered from the contract's own spec metadata; function bodies are inferred from bytecode, with an explicit hole wherever a value cannot be proven. Early development: small and mid-size contracts decompile into Rust that compiles back and behaves like the original, while large mainnet contracts recover full interfaces but partial bodies. Published on crates.io as soroban-ret and soroban-ret-cli, and funded by SCF #41 as the Soroban Disassembler.",
	// sls-029 (2026-11-11): every oracle provider in src/data/oracle-registry.ts
	// says only what its evidence supports: no freshness ("real-time",
	// "updating every 10 minutes"), no deployment beyond the registry's
	// contracts (DIA's only published contract is gone from testnet; Band and
	// DIA are no longer "one of three" on Stellar's page, which lists six),
	// and a listed integration is a listing, not verified use. Freshness is
	// the oracle lane's observation, in products. Pinned by oracle-feeds.test.ts.
	reflector:
		"Reflector is an oracle protocol for Stellar and Soroban smart contracts: its prices are agreed by a peer-to-peer consensus of nodes run by Stellar ecosystem organizations, and a DAO of those node operators governs it. Its SEP-40 oracles serve Stellar DEX prices, external CEX and DEX prices, and fiat exchange rates, through free Reflector Pulse contracts and Reflector Beam contracts with prepaid access, on mainnet and testnet. Stellar's oracle-providers page lists Blend, OrbitCDP, DeFindex, Laina, EquitX, Slender and SorobanDomains as integrations; that list is a listing, not verified use. Each contract is in products, with each feed's dated freshness once checked.",
	band: "Band Protocol is a cross-chain data oracle built on BandChain. Stellar's oracle-providers page lists a Band contract for mainnet and one for testnet; Band's blog, Soroban repository and supported-blockchains page publish no Stellar address. The mainnet contract answers get_reference_data, the read of Band's StandardReference contract; the testnet one no longer exists on testnet (checked 2026-11-11). The mainnet contract is in products, with the dated freshness of its two seeded symbols once checked.",
	dia: "DIA is a cross-chain oracle network. Its Stellar guide documents a Soroban oracle contract on testnet, but that contract is no longer on the testnet (checked 2026-11-11), and no mainnet contract is published in the guide.",
	lightecho:
		"Lightecho is an MIT-licensed SEP-40 oracle contract for Soroban by BP Ventures; its README describes it as a Stellar oracle for emerging markets data and XLM volatility feeds. The README's production contract is on mainnet, where the contract's own resolution() is 10 minutes; the README's testnet contract no longer exists on testnet (checked 2026-11-11). The mainnet contract is in products, with each feed its assets() lists and that feed's dated freshness once checked.",
	"redstone-finance":
		"RedStone is a modular oracle. On Stellar it uses a push model: its relayers write prices to a MultiFeed adapter, read through per-asset price feed contracts, and to SEP-40 contracts, on mainnet (launch announced 2026-03-04) and testnet. Its relayer manifests list the feeds; Stellar's oracle-providers page names XLM, BTC, ETH, USDC, PYUSD and tokenized assets among them. Stellar's oracle-providers page lists Blend and Templar as integrations; that list is a listing, not verified use. Each contract is in products, with each feed's dated freshness once checked.",
	chainlink:
		"Chainlink Data Feeds bring Chainlink's price feeds to Stellar: Chainlink's docs list them for Stellar Testnet and Stellar Mainnet (Pubnet), and its changelog dates the release 2026-09-29. A Soroban contract reads every feed through one proxy contract per network and selects a feed by its 32-byte data_id: Testnet proxy CBUF6IADAWPWIDWRTHJNINKXHG2UTIQ6TU2F2HRAXWAI7OT3KJPKK6O4, Mainnet proxy CDQBHEUGLDHMSUHG4IH33RJBUTMNCZOT4JIAQR4WZFRDZW6DR6S32ZLZ. For Data Streams, Chainlink's testnet tutorial calls a verifier contract, and its Data Streams pages name no mainnet verifier for Stellar (checked 2026-11-11). Separate from the third-party Chainlink Oracles Relayer (VRF). Each proxy is in products, with each Data Feed's dated freshness once checked.",
	pyth: "Pyth delivers market data published first-party by exchanges, market makers and banks. On Stellar it uses a pull model: an application obtains signed price updates off chain and verifies them on chain through Pyth's verifier contract, which Pyth's docs list for Stellar Mainnet and Stellar Testnet; receiving the feeds requires a Pyth Pro subscription. Prices are verified per call rather than written to an on-chain feed, so feed freshness is not observable on chain.",
	// sls-113 (#1905), read 2026-11-07 from balanced.network/timeline/: Balanced
	// began using SODAX Intents for its trades on 2025-09-15 ("the first step in
	// Balanced's transition from a protocol to a frontend"), its DAO removed
	// governance and stopped BALN inflation on 2025-11-04, and Balanced v2
	// (2026-04-07) is "an interface for third-party protocols", starting with
	// SODAX. The page still lists Stellar among its chains (2026-09-10).
	"balanced-network":
		"Balanced is a front end for SODAX, no longer a protocol: its trades are intent-based cross-chain swaps filled through SODAX, and its app also offers cross-chain transfers and a money market through SODAX, with Stellar among its chains. Its DAO removed governance and stopped BALN inflation in November 2025, BALN holders can migrate to SODA, and bnUSD has a new version from Balanced's move to the SODAX stack.",
	// Lane DQ1 (2026-10-23, reworded after review to what the operator's own
	// pages say, read 2026-10-23): docs.allbridge.io calls Core "our current
	// bridge" and Classic deprecated (stops November 2026); docs-core says
	// Core's liquidity pools were discontinued in July 2026, the relaunched
	// Core routes through CCTP/xReserve and LayerZero OFT, and Stellar support
	// is temporarily unavailable while its Stellar CCTP implementation is
	// pending audit; allbridge.io presents Allbridge Next as new. The exploit
	// date and amount are The Block's (2026-07-19). Nothing here claims Next
	// serves Stellar: the operator does not say so.
	allbridge:
		"Allbridge is a cross-chain bridge provider. Its stablecoin bridge, Allbridge Core, brought native USDC transfers to Stellar on Soroban through liquidity pools; Core was exploited for about $1.65M on 2026-07-19 and its pools were discontinued in July 2026. The relaunched Core routes transfers through Circle's CCTP and LayerZero's OFT, and its Stellar support is unavailable pending an audit of the Stellar CCTP implementation. Allbridge also offers a newer bridge, Allbridge Next.",
	// Raven sls-091: the row still said "Currently on testnet, with mainnet
	// pending" beside a sourced mainnet deployment. Zenex's deployments page
	// (docs.zenex.trade/deployments/contract-addresses, checked by the
	// operator on 6 October 2026) lists the live mainnet factory and an
	// XLM-USD market. The bridging clause went too: Rozo bridging and "Circle
	// CCTP support coming soon" appear nowhere in Zenex's own docs, and this
	// entry freezes the text, so an undated pending claim would go stale the
	// same way. Passkey login is in the docs and stays.
	zenex:
		"Zenex (formerly Hermes) is a decentralized perpetual (leveraged) trading exchange on Stellar/Soroban, using a liquidity-pool model with oracle pricing for deep liquidity and low slippage. Live on Stellar mainnet: its deployments page lists the mainnet factory and an XLM-USD market. Supports passkey login.",
	// Raven sls-086: the row said "AQUA locks into ICE for on-chain DAO
	// governance votes directing rewards". Aquarius's docs separate two vote
	// tokens: ICE only tracks locked AQUA and sets the upvoteICE and governICE
	// balances; upvoteICE votes for markets (aqua.network/vote) and so directs
	// AQUA rewards; governICE votes on governance proposals, which carry no
	// rewards (docs.aqua.network/aqua-and-ice/ice-tokens-locking-aqua-and-
	// getting-benefits.md, read 2026-10-08). The rest of the row is unchanged.
	aquarius:
		"Aquarius (AQUA) is a DeFi liquidity layer and AMM on Stellar/Soroban running stable and volatile AMM liquidity pools with multihop swaps where liquidity providers earn fees plus AQUA reward yield, and incentivizes market-making on the native Stellar DEX. Locking AQUA mints ICE; upvoteICE votes direct AQUA rewards to markets, and governICE votes on governance proposals without rewards.",
	// Raven #39: Bridge is on the Stellar Playbook's debit-cards page, yet no
	// card query ever fetched it — the row said stablecoin infra and MGUSD,
	// never cards. bridge.xyz leads with "Stablecoin-backed cards are now
	// integrated with Stripe Issuing" and lists Cards as a product line
	// (read 2026-08-21). Kept the existing verified facts verbatim.
	bridge:
		"Bridge is a stablecoin infrastructure company (co-founded 2022 by Zach Abrams and Sean Yu), acquired by Stripe for ~$1.1B (announced October 2024, closed February 4, 2025). Its card-issuing product lets a platform issue stablecoin-backed Visa cards to users, integrated with Stripe Issuing — the card-program provider the Stellar Playbook lists for debit cards. On Stellar, Bridge issues MGUSD, MoneyGram's U.S.-dollar-backed stablecoin native to the Stellar blockchain, with tokens minted/burned via M0's smart-contract infrastructure.",
	// Raven #39: the row still carried the 2023 SCF pitch ("the team would
	// like to support Stellar too") eight months after Wirex and Stellar went
	// LIVE with dual-stablecoin Visa settlement in USDC and EURC for 7M+
	// users (PR Newswire, 2025-11-18, via lumenloop.com/news). wirexpaychain
	// .com now 301s to wirexapp.com — the entity the Playbook lists.
	"wirex-pay":
		"Wirex is a crypto wallet and payments platform (7M+ users) whose Visa card programme settles in USDC and EURC on Stellar — live since November 2025, when Wirex and the Stellar Development Foundation announced dual-stablecoin Visa settlement. Wirex Pay, its self-custodial card and account product built on smart accounts, is the programme's on-chain layer. SCF-funded (Wirex–Vottun Stellar SDK).",
	// gyen had NO description. The issuer's own stellar.toml
	// (stablecoin.z.com/.well-known/stellar.toml, read 2026-07-20) states
	// issuance is wound down with a 1:1 redemption window through Nov 11
	// 2026 — material lifecycle truth an agent must see on the row.
	// 2026-11-11 (sls-107): past tense now that the window has closed; the
	// row moves to Inactive in STATUS_FIX.
	gyen: "GYEN was a regulated Japanese-yen stablecoin (with sister USD token ZUSD) issued on Stellar by GMO-Z.com Trust Company. The issuer's own stellar.toml (read 2026-11-11) says issuance of both has been wound down; the initial 1:1 redemption period with GMO Trust ran from 15 May to 11 November 2026.",
	// 2026-07-16: SDF announced MoneyGram, Figure and Range as new Tier 1
	// validator organizations (Tier 1 set: 7 → 10 orgs). Source: stellar.org/
	// press/moneygram-figure-markets-and-range-to-help-secure-the-stellar-
	// network-by-joining-as-tier-1-validators. The fact is recorded on each
	// record (dated) since /press pages are not in the research corpus.
	moneygram:
		"MoneyGram Access (MoneyGram Ramps) is a fiat on- and off-ramp anchor on Stellar. Via the SEP-24 standard, users deposit and withdraw cash to and from USDC at ~500K retail locations across 170+ cash-out countries, with no bank account required. In June 2026 MoneyGram launched MGUSD, a self-custodial USD stablecoin issued by Bridge on Stellar. In July 2026 MoneyGram joined Stellar's Tier 1 validator set — the core organizations whose quorum secures network consensus.",
	figure:
		"Figure is America's #1 non-bank HELOC lender, building the future of capital markets on blockchain. Built on Provenance Blockchain, Figure also issues YLDS — a yield-bearing stablecoin deployed on Stellar — enabling compliance-first real-world asset access for a global audience. In July 2026 Figure (Figure Markets) joined Stellar's Tier 1 validator set, bringing a regulated capital-markets operator into network consensus.",
	// range's old description was raw SCF-proposal prose ("This proposal seeks
	// to build a Steller Bridge Explorer…", typo included) — rewritten to
	// describe the product.
	range:
		"Range is a cross-chain security and intelligence platform: real-time transaction monitoring, forensic tracing (Range Trail), and a cross-chain explorer covering Stellar among other ecosystems, including Stellar bridge-explorer integration. In July 2026 Range joined Stellar's Tier 1 validator set as a blockchain-security validator organization.",
	// sls-030: represent the funded-historical + embedded-implementation truth.
	comet:
		"Comet was a Balancer-style weighted-pool AMM on Soroban, SCF-funded in rounds 13 and 18 ($291K). The standalone venue is no longer maintained; its weighted-pool implementation lives on embedded as Blend's 80/20 BLND:USDC backstop pool on mainnet.",
	// S1 prose⇄structure divergence (2026-07-11 engine run): these two
	// descriptions asserted chains the records' CURATED supportedNetworks
	// (verified from primary sources 2026-07-09) do not carry. The prose was
	// the overclaiming side — fixed here rather than adding unverified
	// networks (precision over recall).
	helix:
		"Institutional staking infrastructure by Helix Labs. The protocol is currently live only on Canton — Stellar integration is on the roadmap, not launched. Helix Labs separately operates validator infrastructure across major L1 ecosystems.",
	"templar-protocol":
		"Templar is a decentralized 'cypher lending' protocol that lets Stellar users borrow USDC against XLM collateral directly from their Stellar wallets, without bridges or wrapped tokens. It uses NEAR's multi-party-computation (MPC) network and Chain Signatures to custody deposits and settle cross-chain. On Stellar the collateral asset is XLM; Bitcoin-collateral and Ethereum/NEAR markets exist on its other deployments. The Stellar integration was announced November 2025.",
	// boxy 2026-07-09: CCTP entry read like a bridge product; it's the RAIL.
	// An agent answering "how do I bridge USDC to Stellar" should name CCTP
	// as the mechanism and a bridge built on it as the actionable route.
	"circle-cctp-cross-chain-transfer-protocol":
		"Circle's Cross-Chain Transfer Protocol (CCTP), live on Stellar since May 2026. Moves native USDC between Stellar and 23+ chains (Ethereum, Solana, Base, Arbitrum, Optimism) via a 1:1 burn-and-mint model rather than wrapped or locked assets, settling in seconds. CCTP is bridging INFRASTRUCTURE, not a user-facing bridge: there is no Circle-hosted bridge app — builders integrate it (and pass execution metadata via Hooks), and end-users move USDC through bridges built on it, e.g. Rozo's Intent Bridge on Stellar.",
	// sls-017: lobstr.co self-describes as a "Stellar & XRPL Wallet" (by Ultra
	// Stellar); the record previously said "Stellar wallet" only.
	lobstr:
		"LOBSTR is a widely used non-custodial wallet for the Stellar and XRP Ledger (XRPL) networks, by Ultra Stellar, on iOS, Android, web and a browser extension. Users hold, send, receive, buy and swap XLM, USDC, XRP and network assets, make peer-to-peer payments, trade on the DEX/SDEX, use fiat on/off-ramps, and claim a federation address (username*lobstr.co). LOBSTR Vault adds multisig.",
	// raven#8 / sls-018 (data half): the record described only the flagship
	// Stablebonds product; Etherfuse FX — their Mexico USDC↔MXN on/off-ramp
	// API (etherfuse/ramp-api-example; wholesale bps-level pricing per their
	// public docs) — was invisible prose-wise. Multi-product companies get
	// BOTH products named so neither is hidden behind the dominant one.
	etherfuse:
		"Etherfuse is a multi-product company on Stellar: it issues Stablebonds — tokenized government treasury bonds (Mexican CETES, US Treasuries and others) that give yield-bearing onchain exposure to sovereign debt and underpin treasury-management apps such as Bando — and operates Etherfuse FX, a Mexico fiat on/off-ramp API for programmatic USDC↔MXN conversion at wholesale bps-level pricing, built for wallets and apps to integrate.",
	// raven#18 (mmazco, 2026-07-09): Alchemy's Stellar Data API is now LIVE
	// but the record predated it (RPC-only prose). Grounded in Alchemy's own
	// docs (alchemy.com/docs/reference/stellar-api-quickstart + stellar-data-
	// api-overview) and SDF's indexers-page language (stellar-docs PR #2573).
	// Tier-1 validator: boxy-confirmed 2026-07-10 + Alchemy's own blog
	// ("Alchemy expands support on Stellar with Data APIs and Tier-1
	// validation … Alchemy is now a tier-1 validator on Stellar", announced
	// x.com/Alchemy/status/2074907730129883195, 2026-07-08) + listed on the
	// official tier-1-orgs docs page and the node explorer (boxy-verified —
	// an earlier note here claimed the docs page lacked them; that was a
	// false negative from a text-strip curl of a data-rendered page).
	alchemy:
		"Alchemy is an enterprise-grade Web3 developer platform live on Stellar and a tier-1 validator on the network (per Alchemy's own announcement, mid-2026). Two products for builders: managed Stellar/Soroban JSON-RPC (mainnet + testnet endpoints, Horizon access, dedicated nodes; listed on the official developers.stellar.org RPC providers page) and the Stellar Data API — indexed transfer history, account balances, and NFT holdings across native, Stellar Classic, and Soroban assets, so builders can query portfolio-style data without running their own indexer.",
	// sls-024 recurrence (#533 batch): the record claimed "iOS and Android
	// mobile apps" while neither store lists the app — the Play listing for
	// app.xbull.mobile (the applicationId in Creit-Tech/xBull-Wallet's own
	// capacitor.config.ts / android build.gradle) returns 404 and an App
	// Store bundleId lookup returns 0 results (both checked 2026-07-13).
	// The product IS live: xbull.app (web wallet, HTTP 200) and the Chrome
	// Web Store extension (HTTP 200), both verified 2026-07-13 — so the
	// stale platform claim is removed instead of the status.
	xbull:
		"xBull is an open-source, non-custodial Stellar wallet by Creit Tech, available as a browser extension and web app. Users hold, send, receive, and swap XLM and Stellar assets, manage multiple accounts, and sign Stellar and Soroban dApp transactions. Widely integrated as a wallet-connect option across Stellar dApps. Its formerly listed iOS and Android store apps are no longer available on either app store (store listings checked 2026-07-13).",
	// 2026-09-26: the stored text still said the Stellar bridge was "in
	// development" and "Not yet launched on Stellar". Facts from the operator's
	// own API and repos (see STATUS_FIX): seven Stellar PT markets live, on
	// Blend-wrapped USDC/EURC, earnUSDC, earnXLM and Centrifuge deJTRSY;
	// bridge + core + oracle contracts audited by Certora in May 2026
	// (perspectivefi/spectra-core-stellar-public, -stellar-bridge-public,
	// -oracles-stellar-public). No em dashes (copy rule).
	"spectra-finance":
		"Spectra (by Perspective, spectra.finance) is a permissionless interest-rate derivatives protocol: a yield-bearing asset is split into a Principal Token (fixed rate) and a Yield Token (variable yield). Live on Stellar/Soroban since August 2026 with Principal Token markets on Blend-wrapped USDC and EURC, earnUSDC, earnXLM and the Centrifuge tokenized treasury fund deJTRSY, next to its EVM deployments, plus an EVM to Stellar bridge for Spectra PTs. The Soroban core, bridge and oracle contracts were audited by Certora in May 2026.",
	// sls-099 (#1910), read 2026-11-04: the stored text named "Soroswap,
	// Phoenix, Aquarius" as the aggregator's venues. The operator's venue page
	// (docs.soroswap.finance/aggregator/supported-amms) lists the API's
	// protocols as soroswap, aqua, sushi (SushiSwap V3), comet and sdex, with
	// SDEX "quoted alongside as a separate classic path". Phoenix is not an
	// API venue; the Aggregator v3 contract reference (CARVQXFP...) defines a
	// Phoenix hop, which the phoenix entry below states as contract-level.
	soroswap:
		"Soroswap is the first decentralized exchange (DEX) and DEX aggregator on Stellar Soroban, live on mainnet. It is an open-source AMM for swapping tokens and providing liquidity. Its Aggregator API prices the Soroban venues Soroswap AMM, Aquarius, SushiSwap V3 and Comet, can split one trade across them in a single transaction through its Aggregator v3 contract, and quotes the Stellar classic DEX (SDEX) as a separate classic path payment when asked to.",
	// sls-099 (#1910): "One of the AMM liquidity sources aggregated by
	// Soroswap" read as the current API venue set; it is contract-level only
	// (see soroswap above). The rest is the stored text, which the operator's
	// contracts repo supports (Phoenix-Protocol-Group/phoenix-contracts:
	// factory, pool, pool_stable, multihop, stake; read 2026-11-04).
	phoenix:
		"Phoenix DeFi Hub is an SCF-funded AMM-based DEX on Stellar/Soroban (PHO token). It runs constant-product and stableswap liquidity pools where liquidity providers add liquidity to earn fees and staking rewards, with a Factory for creating pools and multi-hop routing for on-chain token swaps. Soroswap's Aggregator v3 contract defines a Phoenix hop type, but Phoenix is not in the venue list of Soroswap's Aggregator API (checked 2026-11-04).",
	// sls-112 (#1904): MetaMask now ships Stellar as a default network (the
	// metamask seed). The Snap is still listed in the MetaMask Snaps
	// Directory (read 2026-11-04: "This Snap allows you to manage, send, and
	// receive stellar tokens"); the text says how the two differ.
	"stellar-metamask":
		"A community MetaMask Snap that adds a Stellar wallet to MetaMask (manage, send and receive Stellar tokens), listed in the MetaMask Snaps Directory. Separate from MetaMask's own Stellar support: MetaMask now ships Stellar as a default network, with no Snap needed (see the MetaMask record).",
};

// Docs pointers (fill-if-empty links.docs). Policy answer to raven#18's
// "should the data layer ingest partner docs?": NO — provider reference
// docs are agent-readable at SOURCE (Alchemy ships llms.txt) and a corpus
// copy would go stale (the class-19 hazard) while duplicating what the
// provider already serves agents. Our differentiated role is the STRUCTURED
// record (who provides what, freshness, confidence) + a first-class pointer
// so consumers hop straight to the living source.
export const DOCS_LINKS: Record<string, string> = {
	alchemy: "https://www.alchemy.com/docs/reference/stellar-api-quickstart",
	// 2026-09-02, owner-requested: SDF's developer launch page for USDT0 —
	// asset + issuer, SAC and OFT contract IDs, LayerZero endpoint ID.
	usdt0: "https://developers.stellar.org/launch/usdt0",
	"spectra-finance": "https://docs.spectra.finance/", // 2026-09-26, the site's own Docs nav link
	// sls-112 (#1904), read 2026-11-04: each operator's own Stellar page.
	chainlink: "https://docs.chain.link/data-feeds/stellar",
	metamask: "https://support.metamask.io/configure/networks/stellar",
	// Seeded 2026-11-24: BLNT runs no docs site (docs.blnt.trade does not
	// resolve); its README sends readers to this specification.
	blnt: "https://github.com/BLNT-Protocol/blnt-contracts-v3/blob/main/docs/SYSTEM_SPEC.md",
};

// sls-025: ADDITIVE `github.repos` rows (owner/name) for records whose
// links.github points at a BIG org — enrich-repos keyword-gates large orgs
// (only repo names matching "stellar" survive), so a Stellar-relevant repo
// with a non-stellar name is invisible to discovery even though its org is
// linked. Merges missing pairs, never removes; enrich-repos indexes them on
// its next sweep. Each row is hand-verified against the repo's own README.
export const GITHUB_REPOS_ADD: Record<
	string,
	Array<{ owner: string; name: string }>
> = {
	// ── 2026-12-16 find-active round 1: each repo found from the row's own
	// site or org and holding Stellar code, then reproduced by a second
	// reader with its newest commit date. Linked so the repo index
	// dates these rows' activity.
	"crypto-link": [{ owner: "crypto-link-payments", name: "crypto-link" }],
	eara: [{ owner: "LUNARxy", name: "Eara-Stellar-Suite" }],
	"fermah-pay": [{ owner: "fermah-xyz", name: "fermah-pay-stellar" }],
	fewticket: [
		{ owner: "Few-Digital-Services", name: "fewticket-stellar-bridge" },
	],
	linq: [
		{ owner: "Rinku-Labs", name: "linq-stellar" },
		{ owner: "Rinku-Labs", name: "Linqfrontend" },
	],
	proofbridge: [
		{ owner: "Explore-Beyond-Innovations", name: "proofbridge-contracts" },
	],
	stallion: [
		{ owner: "stallionsassemble", name: "stallion-frontend" },
		{ owner: "stallionsassemble", name: "stallion-backend" },
		{ owner: "stallionsassemble", name: "stallion-contract" },
	],
	// ── 2026-09-07. Found by reading each row's OWN SITE for the github.com
	// links it publishes, then requiring the repo to tie back to the row —
	// never a name search. Of 74 library-typed weak rows with no linked repo,
	// 48 publish no GitHub link at all, 9 have no website and 8 would not load;
	// only these survived the check.
	//
	// Rejected on purpose, and worth naming because a looser rule would have
	// taken them: js-capacitor-passkey-kit's site (argo-navis.dev) links
	// Soneso/as-soroban-sdk, which is Soneso's AssemblyScript SDK and nothing
	// to do with a Capacitor passkey kit — a page linking a dependency is not
	// the page naming its own repo. orion → daccred and xlmsh →
	// lightsail-network name an org with no tie to the row's domain; uniblock
	// and zettablock match by name and have zero public repos.
	"ios-mac-stellar-sdk": [{ owner: "Soneso", name: "stellar-ios-mac-sdk" }],
	"scaffold-stellar": [{ owner: "stellar-scaffold", name: "cli" }],
	// Colibri's two repos, attached explicitly (see the seed's rationale —
	// fazzatti's 39-repo personal account is over the org-sweep threshold, and
	// the examples repo carries no topics so relevance filters would miss it).
	colibri: [
		{ owner: "fazzatti", name: "colibri" },
		{ owner: "fazzatti", name: "colibri-examples" },
	],
	"stellar-indexer": [{ owner: "Creit-Tech", name: "Stellar-Indexer-SDK" }],
	// GT-18 x402 probe list names relayer-plugin-x402-facilitator; the repo's
	// README (verified 2026-07-13) is Stellar-first: "x402 facilitator API
	// implemented as a Relayer plugin (Stellar support today)", networks
	// stellar:testnet, type "stellar" (current support). The openzeppelin
	// record links github.com/openzeppelin (org, >>20 repos → keyword gate),
	// and the repo name lacks "stellar" — hence the recall zero.
	openzeppelin: [
		{ owner: "OpenZeppelin", name: "relayer-plugin-x402-facilitator" },
	],
	// Q2 cold-agent run (2026-07-20): aquarius had NO repo commit data, so it
	// never entered activity leaderboards. Cause: the org renamed
	// AquaToken→AquariusDeFi (old link is an empty shell; repo API 301s).
	// These four are Aquarius-owned and active this month (dao web app,
	// voting tracker, governance, bribes). The audited AMM contracts repo
	// (AquaToken/soroban-amm) went private/deleted — cannot be linked.
	aquarius: [
		{ owner: "AquariusDeFi", name: "dao-aquarius-soroban" },
		{ owner: "AquariusDeFi", name: "aqua-voting-tracker" },
		{ owner: "AquariusDeFi", name: "aqua-governance" },
		{ owner: "AquariusDeFi", name: "aqua-bribes" },
	],
	// PG recon 2026-07-20: the registry split out of theahaco/scaffold-stellar
	// into its own org ~2026-05-19 (proof chain: proposal PR #65 →
	// scaffold-stellar docs → cargo install --git stellar-registry/cli;
	// oz-combined-wasms homepage = rgstry.xyz closes the loop).
	"stellar-registry": [
		{ owner: "stellar-registry", name: "contracts" },
		{ owner: "stellar-registry", name: "cli" },
		// 2026-11-12: theahaco/attest-contract moved into the registry's org
		// (GitHub answers 301 to stellar-registry/actions, "Github Workflow to
		// create an attested soroban contract"), but the stored repo row kept
		// the old path and the-aha-company's slug: the repo pass never unlinks.
		// Listed under the OLD path on purpose. The pass looks a row up by the
		// listed name, finds the stored one, and rewrites it under GitHub's new
		// name with this row's slug; listed under the new name it would create
		// a second row and leave the first where it is.
		{ owner: "theahaco", name: "attest-contract" },
	],
	// Row-facts 2026-09-05: the row links the 2024 core-v1 repo only; the
	// same org's raum-raumfi-v3 ("CLMM implementation of RaumFi DEX", pushed
	// 2026-05-30) is the repo the Development status now rests on (see
	// STATUS_FIX) — attach it so enrich-repos indexes it.
	"raum-network": [
		{ owner: "Raum-Network", name: "raum-raumfi-v3" },
		// 2026-11-12: the rest of RaumFi DEX, claimed only by the Draft row
		// raumfi (a bare org link that does not count), so the repo pass would
		// unlink them: core-v2 ("Raum-Core Native V2 AMM", the AMM between the
		// linked core-v1 and v3), the backend (API and Soroban listener) and the
		// bot posting "Live Transactions Happening From RaumFi DEX".
		{ owner: "Raum-Network", name: "raum-raumfi-core-v2" },
		{ owner: "Raum-Network", name: "raum-raumfi-backend" },
		{ owner: "Raum-Network", name: "raum-raumfi-discordbot" },
	],
	// 2026-09-26: the row links github.com/perspectivefi (from the site's own
	// GitHub nav link); these are that org's Stellar/Soroban repos, each
	// describing itself as Spectra's Stellar core, PT bridge, or PT oracle.
	"spectra-finance": [
		{ owner: "perspectivefi", name: "spectra-core-stellar-public" },
		{ owner: "perspectivefi", name: "spectra-stellar-bridge-public" },
		{ owner: "perspectivefi", name: "spectra-oracles-stellar-public" },
	],
	// 2026-10-23: the living DeFindex repo (see GITHUB_LINK_FIX defindex) is
	// not indexed, so searchRepos cannot give it the archived repo's place.
	// Attach it so enrich-repos indexes it under the project.
	defindex: [
		{ owner: "defindex-io", name: "stellar-contracts" },
		// 2026-11-12: DeFindex's current code that it stopped claiming when its
		// link moved to defindex-io, so the repo pass would unlink it. The SDK
		// is the repo npm's @defindex/sdk 0.3.0 names; GitHub answers 301 to
		// defindex-io/defindex-sdk (pushed 2026-11-12). Listed under the OLD
		// path, as for attest-contract above: the pass finds the stored row by
		// it and rewrites it under the new name. defindex-rescue is the vault
		// rescue and rebalancing tooling (pushed 2026-02-26) and the
		// integration tutorial uses the current REST API (pushed 2026-01-13).
		// Not claimed: defindex-hackathon and defindex-meru-sdk (May 2024, the
		// Dart package's last release) and the empty defindex-ybx-incident.
		{ owner: "paltalabs", name: "defindex-sdk" },
		{ owner: "paltalabs", name: "defindex-rescue" },
		{ owner: "paltalabs", name: "defindex-integration-tutorial" },
	],
	// 2026-11-12: Normal's own repos, claimed by its folded duplicate
	// normal-finance (a bare link to the normalfinance org) and by nothing
	// once the fold left normal linking one repo. Each is Normal's: the
	// protocol (stellar-v1, normalfinance.io), its interface, its oracle
	// (named for it, though only a README so far), its Rust types (crate
	// normal-rust-types) and the Expo app (app.json name "normal"). utils
	// ("across Normal repositories") and normal-api ("built solely to
	// support Normal's web app and mobile users") are Normal's pre-Stellar
	// backend code, claimed because Normal owns them. Not claimed, so they
	// unlink: tesseract (a mixer, another product), subquery (SubQuery's
	// stock starter), and normal-auth, stellar-crank, arbitrage-bot and
	// defindex-strategies (a README only, or README and licence).
	normal: [
		{ owner: "normalfinance", name: "stellar-v1" },
		{ owner: "normalfinance", name: "normal-v1-interface" },
		{ owner: "normalfinance", name: "normal-oracle" },
		{ owner: "normalfinance", name: "normal-api" },
		{ owner: "normalfinance", name: "utils" },
		{ owner: "normalfinance", name: "rust-types" },
		{ owner: "normalfinance", name: "mobile" },
	],
	// 2026-11-12: the Allbridge Core bridge's JS SDK, which estrela claimed
	// until its link moved to its own AMM repo. Claimed here so the repo pass
	// rejoins the stored row to the bridge's project: the allbridge-io org
	// (37 repos) is keyword-gated, and this repo names no Stellar term.
	allbridge: [{ owner: "allbridge-io", name: "allbridge-core-js-sdk" }],
	// Seeded 2026-11-24: the protocol's contracts (README names the deployed
	// set), the app blnt.trade serves (the repo's homepage), its SDK, and the
	// two backfill contracts its manifests deploy. Of the org's other 20
	// repos, 12 are forks and 8 are operator tools or Blend migration
	// tooling; the org link's own fan-out decides those.
	blnt: [
		{ owner: "BLNT-Protocol", name: "blnt-contracts-v3" },
		{ owner: "BLNT-Protocol", name: "blnt-ui" },
		{ owner: "BLNT-Protocol", name: "blnt-sdk-js" },
		{ owner: "BLNT-Protocol", name: "blnt-backfill-contract" },
		{ owner: "BLNT-Protocol", name: "blnt-lockup-backfill-contract" },
	],
	// ── 2026-12-09: the repos behind the GITHUB_LINK_FIX block of the same
	// date, and rows whose link was right but held no repo.
	vaquita: [{ owner: "vaquita-labs", name: "stellar" }],
	mgusd: [{ owner: "m0-platform", name: "mgusd-minter-gateway" }],
	"circle-cctp-cross-chain-transfer-protocol": [
		{ owner: "circlefin", name: "stellar-cctp" },
	],
	kalien: [{ owner: "kalepail", name: "kalien" }],
	orion: [{ owner: "lightgatehq", name: "lidapters" }],
	spiko: [{ owner: "spiko-tech", name: "stellar-contracts" }],
	"the-signal": [{ owner: "TheSignalHub", name: "escrow-stellar" }],
	upshift: [
		{ owner: "upshift-protocol", name: "stellar-upshift-vault-contracts" },
	],
	"xbid-ai": [
		{ owner: "xbid-ai", name: "xbid-ai" },
		{ owner: "xbid-ai", name: "xbid-ai-escrow" },
	],
	azza: [{ owner: "Blocverse01", name: "azza-stellar-modules" }],
	"bim-exchange": [{ owner: "lpvelo", name: "BIM-Stellar" }],
	"crediolabs-ai": [{ owner: "untangledfinance", name: "oz-policy-builder" }],
	"coala-pay": [{ owner: "pellartech", name: "coala-pay-weather-oracle" }],
	"k3-labs": [
		{ owner: "k3-labs", name: "stellar-data-contract" },
		{ owner: "k3-labs", name: "stellar-increment-contract" },
	],
	// the org is titled "VestingLabs (TokenOps)" and @tokenops/sdk names it; archived
	tokenops: [{ owner: "VestingLabs", name: "stellar_vesting" }],
	// its homepage is vault.tansu.dev
	tansu: [{ owner: "tupui", name: "tansu-vault" }],
	// 2026-12-16 find-active round 2: found from each row's own site, docs,
	// store listing or ledger, then reproduced by a second reader.
	"57blocks": [
		{ owner: "57blocks", name: "soroban-verification-service" },
		{ owner: "57blocks", name: "weather-x402" },
	],
	agentsmith: [
		{ owner: "57blocks", name: "agentsmith-contracts" },
		{ owner: "57blocks", name: "agentsmith-oss" },
	],
	alchemy: [{ owner: "alchemyplatform", name: "docs" }],
	alloy: [{ owner: "0xDanomite", name: "alloy-stellar" }],
	assay: [
		{ owner: "Garkuwa-Studio", name: "assay-indexer" },
		{ owner: "Garkuwa-Studio", name: "assay" },
	],
	astrolabe: [
		{ owner: "codemelt-dev", name: "astrolabe-be" },
		{ owner: "codemelt-dev", name: "stellarExplorer" },
	],
	band: [
		{ owner: "bandprotocol", name: "falcon" },
		{ owner: "bandprotocol", name: "band-std-reference-contracts-soroban" },
	],
	"cosmos-pay": [
		{ owner: "CosmosPay", name: "CosmosPay-Wallet" },
		{ owner: "CosmosPay", name: "CosmosPay-Community-Server" },
	],
	"creit-tech": [{ owner: "Creit-Tech", name: "Stellar-Wallets-Kit" }],
	cyphras: [
		{ owner: "cyphras", name: "cyphras-extension" },
		{ owner: "cyphras", name: "cyphras-contracts" },
	],
	dogstar: [{ owner: "dogstarcoin", name: "dogstar-bridge-stellar" }],
	flashback: [
		{ owner: "flashbacknetwork", name: "FlashbackClient" },
		{ owner: "flashbacknetwork", name: "flashonstellar" },
	],
	friendbot: [{ owner: "stellar", name: "friendbot" }],
	fystack: [{ owner: "fystack", name: "stellar-wallet" }],
	gaian: [{ owner: "Gaian-Network", name: "gaian-stellar-integration" }],
	"hitz-protocol": [{ owner: "skyhitz", name: "hitz-gravity" }],
	"horizon-as-a-service": [{ owner: "withObsrvr", name: "stellar-ingest" }],
	"hot-protocol": [
		{ owner: "hot-dao", name: "omni-sdk" },
		{ owner: "hot-dao", name: "kit" },
	],
	hubble: [
		{ owner: "stellar", name: "stellar-dbt-public" },
		{ owner: "stellar", name: "stellar-etl" },
	],
	inferara: [
		{ owner: "inferara", name: "soroban-ret" },
		{ owner: "inferara", name: "soroban-security-portal" },
	],
	keystone: [{ owner: "KeystoneHQ", name: "keystone3-firmware" }],
	kuvarsend: [{ owner: "KuvarPay", name: "kuvarsend-stellar" }],
	lomi: [{ owner: "lomiafrica", name: "stellar" }],
	lumoscore: [{ owner: "razarizv1", name: "lumoscore" }],
	"manatee-wallet": [{ owner: "lightsail-network", name: "manatee-wallet" }],
	metamask: [{ owner: "MetaMask", name: "test-dapp-stellar" }],
	mpcvault: [{ owner: "mpcvault", name: "mpcvaultapis" }],
	"near-intents": [{ owner: "near", name: "intents" }],
	neftwerk: [{ owner: "Neftwerk", name: "mpg-web.neftwerk" }],
	nirium: [{ owner: "nirium-protocol", name: "nirium" }],
	onekey: [{ owner: "onekeyhq", name: "app-monorepo" }],
	paltalabs: [{ owner: "paltalabs", name: "the-strategists" }],
	para: [{ owner: "getpara", name: "examples-hub" }],
	predicate: [{ owner: "predicatelabs", name: "predicate-contracts" }],
	principal: [{ owner: "principal-protocol-org", name: "principal" }],
	rahat: [
		{ owner: "rahataid", name: "rahat-platform" },
		{ owner: "rahataid", name: "rahat-project-aa" },
	],
	rubic: [{ owner: "Cryptorubic", name: "rubic-app" }],
	script3: [{ owner: "script3", name: "auctioneer-bot" }],
	seidar: [{ owner: "seidar-hq", name: "seidar" }],
	soneso: [
		{ owner: "Soneso", name: "stellar_flutter_sdk" },
		{ owner: "Soneso", name: "kmp-stellar-sdk" },
		{ owner: "Soneso", name: "stellar-php-sdk" },
	],
	"soroban-domains": [{ owner: "Creit-Tech", name: "sorobandomains-sc" }],
	"soroban-governor": [{ owner: "script3", name: "soroban-governor-ui" }],
	sorobuild: [
		{ owner: "SoroBuild", name: "sorobuild-ide" },
		{ owner: "SoroBuild", name: "sorobuild-studio" },
	],
	"squid-router": [{ owner: "0xsquid", name: "examples" }],
	steexp: [{ owner: "chatch", name: "stellarexplorer" }],
	"stellar-atlas": [{ owner: "stellar-atlas", name: "StellarAtlas" }],
	"stellar-dashboard": [{ owner: "stellar", name: "dashboard" }],
	"stellar-defi-dune-dashboards": [
		{ owner: "paltalabs", name: "stellar-defi-dune-dashboard" },
	],
	"stellar-disbursement-platform-sdp": [
		{ owner: "stellar", name: "stellar-disbursement-platform-backend" },
	],
	"stellar-harness": [{ owner: "devodii", name: "stellar-harness" }],
	"stellar-index": [{ owner: "Stellar-Index", name: "StellarIndex" }],
	"stellar-oracle-shield": [
		{ owner: "sunzu-lab", name: "stellar-oracle-shield" },
	],
	"stellar-qt-sdk": [{ owner: "bnogalm", name: "stellarqtsdk" }],
	stellarbeat: [
		{ owner: "withObsrvr", name: "stellarbeat" },
		{ owner: "stellarbeat", name: "stellarbeat" },
	],
	stellarguard: [{ owner: "stellarguard", name: "stellarguard" }],
	stellarport: [{ owner: "stellarport", name: "a3s" }],
	"sub-rosa": [{ owner: "karagozemin", name: "Sub-Rosa" }],
	tinkazo: [{ owner: "nema1502", name: "tinkazo" }],
	trezor: [
		{ owner: "trezor", name: "trezor-firmware" },
		{ owner: "trezor", name: "trezor-suite" },
	],
	"ultra-stellar": [{ owner: "lobstrco", name: "signer-extension-api" }],
	varial: [{ owner: "stellar", name: "freighter" }],
	veridise: [{ owner: "Veridise", name: "stellar-auth-macro" }],
	walletconnect: [{ owner: "WalletConnect", name: "walletconnect-monorepo" }],
	wowmax: [{ owner: "wowmax-exchange", name: "wowmax-stellar-contracts" }],
	"xycloo-labs": [
		{ owner: "xycloo", name: "zephyr-vm" },
		{ owner: "xycloo", name: "rs-zephyr-toolkit" },
		{ owner: "xycloo", name: "rs-ingest" },
		{ owner: "xycloo", name: "blend-comet-lp-remediation" },
	],
	yieldxyz: [{ owner: "stakekit", name: "widget" }],
	"zenith-protocols": [{ owner: "zenith-protocols", name: "zenex-sdk-js" }],
	// find-active round 3, 2026-12-16.
	"balanced-network": [
		{ owner: "balancednetwork", name: "balanced-network-interface" },
	],
	humantech: [{ owner: "holonym-foundation", name: "refunite-network" }],
};

/**
 * Rows listed under a category no project count reads (NON_PROJECT_CATEGORIES
 * in src/lib/project-types.ts). Owner, 2026-12-16: education programs,
 * community groups, agencies and investors go under Community; podcasts,
 * channels and news under Content. Found by find-active round 2, each read
 * from its own site or channel and reproduced by a second reader.
 */
export const CATEGORY_SET: Record<string, (typeof PROJECT_CATEGORIES)[number]> =
	{
		"block-by-block": "Content",
		cryptoconexin: "Content",
		"haciendo-stellar": "Content",
		"hi-fifo": "Content",
		"noticias-trading": "Content",
		"roberto-sanz": "Content",
		"roberto-sanz-criptomonedas": "Content",
		teachmedefi: "Content",
		baf: "Community",
		"dapp-world": "Community",
		"dfs-ventures": "Community",
		easya: "Community",
		"encode-club": "Community",
		galactictalk: "Community",
		guava: "Community",
		myosin: "Community",
		"rise-in": "Community",
		"rwa-foundation": "Community",
		"soroban-academy": "Community",
		"starmaker-latam": "Community",
		"stellar-ambassador-program": "Community",
		"stellar-global": "Community",
		stellarprodev: "Community",
		"stellarx-ph": "Community",
		"tellus-cooperative": "Community",
		"the-starship-soroban": "Community",
		venalabs: "Community",
		web3dev: "Community",
		womenbiz: "Community",
		opengrants: "Community",
		mojoflower: "Community",
		blockscience: "Community",
		"dfs-labs": "Community",
		xcapit: "Community",
		edunode: "Community",
		nearx: "Community",
		certik: "Community",
		"the-aha-company": "Community",
		"onboarding-club": "Community",
		"stake-capital": "Community",
		cantina: "Community",
		"cheesecake-labs": "Community",
		eqlab: "Community",
		// false-positive audit 2026-12-16: a gamified educational course.
		"stellar-quest": "Community",
		// find-active round 4, 2026-12-16 (owner-approved): agencies, auditors,
		// accelerators and consultancies are not projects.
		bigger: "Community",
		"cv-labs": "Community",
		halborn: "Community",
		poma: "Community",
		quarkslab: "Community",
		tracee: "Community",
	};

/** The whole github group (orgLogin and repos), exact, for rows whose stored
 * group still claims another product's repo after their link was fixed or
 * removed (2026-11-12). enrich-repos claims every repo in github.repos, and a
 * stored orgLogin makes the row a sibling of that org, which claims the
 * org's repos by name; so a link fix alone left the old claim in force (the
 * served `repos` kept the other product's code). Owns `github`, so the feed
 * sync cannot write the old group back. Compared case-insensitively, as
 * GitHub logins are. Each value matches the link the row ends with. */
export const GITHUB_REPOS_SET: Record<
	string,
	{ orgLogin: string | null; repos: Array<{ owner: string; name: string }> }
> = {
	estrela: {
		orgLogin: "allbridge-io",
		repos: [{ owner: "allbridge-io", name: "dex-soroban-contracts" }],
	},
	chaincred: {
		orgLogin: "Prince29chouhan",
		repos: [{ owner: "Prince29chouhan", name: "ChainCred" }],
	},
	pakananet: { orgLogin: null, repos: [] },
	catalyst: { orgLogin: null, repos: [] },
	// orgLogin "stellar" made MoneyGram a sibling of SDF's org, which would
	// hand it back the demo by name (moneygram-access-wallet-mvp).
	moneygram: { orgLogin: null, repos: [] },
	// Wellspring's group also listed trustek-io/rampmedaddy-frontend, which is
	// RampMeDaddy's: the rampmedaddy row links it, and so does SCF's #30
	// record (wellspring-xuv), which is RampMeDaddy's award (#1938).
	wellspring: {
		orgLogin: "trustek-io",
		repos: [{ owner: "trustek-io", name: "wellspring-mvp-treasurymanagement" }],
	},
	// Taken-over paths (GITHUB_LINK_REMOVE says why for each): the stored
	// group still claimed the path or its account.
	"planet-pay": { orgLogin: null, repos: [] },
	"web3-antivirus": { orgLogin: null, repos: [] },
	// When the owner names Sora's repo (tolgayayci/sora is the candidate),
	// edit this entry rather than adding a GITHUB_REPOS_ADD: the two maps
	// never name the same row.
	sora: { orgLogin: null, repos: [] },
	hermes: { orgLogin: null, repos: [] },
	// 2026-12-09 (GITHUB_LINK_FIX reapp says why): the org moved to ackrate;
	// the first proof of concept stays beside it.
	reapp: {
		orgLogin: "ackrate",
		repos: [
			{ owner: "ackrate", name: "ackrate-protocol-contracts" },
			// 2026-12-16 find-active: REAPP's protocol repo, newest commit 2026-10-06.
			{ owner: "ackrate", name: "ackrate-protocol" },
			{ owner: "mks044", name: "reapp-poc" },
		],
	},
};

export const TYPES_ADD: Record<string, string[]> = {
	// ── Yield cohort (2026-08-31): the enum member the P4 census forced into
	// existence (spec 1.9.13) applied to the rows that stayed honestly untyped
	// rather than be force-fitted (the four already-typed vault products get
	// Yield appended on their own entries below).
	"arka-fund": ["Yield"], // on-chain asset-management/fund protocol (site title confirms)
	cushion: ["Yield"], // SEP-56 structured-product / capital-protection quant vaults
	meria: ["Yield"], // multi-chain staking/yield aggregator + portfolio monitor

	// ── P4 untyped-to-zero batch (2026-08-31): the 58 rows the typed-
	// reachability census flagged, each researched (desc first, site/repo
	// where thin) with the reason inline. Five rows stayed honestly
	// untyped: the yield/asset-management vertical has NO enum value yet
	// (arka-fund, cushion, meria + class) — that's a taxonomy gap, not a
	// tagging gap, tracked for its own contract change.
	"stellarpay-x402": ["Payments", "AI"], // agentic-payments Builder Summit build (x402/MPP) for AI-agent payment flows
	"smart-treasury": ["Payments", "Wallet"], // policy-driven programmable treasury account automating org payments/approvals
	sikadesk: ["Exchange", "Stablecoin"], // OTC desk / stablecoin liquidity platform for high-volume access in Africa
	paycashless: ["Payments"], // payments + financial management platform for Nigerian SMEs
	"pathpulse-ai": ["AI"], // on-device-AI road intelligence from crowdsourced driver cameras
	"offer-hub": ["Payments"], // freelance marketplace whose on-chain core is crypto payments/escrow
	muney: ["Payments", "Stablecoin"], // B2B stablecoin payment infrastructure converting USDC to local value
	"for-yield": ["Stablecoin", "Lending", "Yield"], // EURC-denominated regulated yield product routing deposits into Blend/DeFindex (site)
	chainless: ["Wallet"], // self-custody MPC wallet investment app (Web3Auth, Pix on-ramp)
	amulets: ["Wallet", "Card Issuing", "Stablecoin"], // stablecoin banking app: dollar account, swaps, Visa card spend
	"stellar-defi-hub": ["Lending", "Yield"], // deposit surface for incentivized Sentora vaults (Blend-based lending strategies, site)
	wellspring: ["Payments", "Stablecoin"], // institutional treasury + fiat/stablecoin payments platform with yield
	refractor: ["Infrastructure"], // shared multisig transaction storage / signature-coordination service
	"providencia-onchain": ["Social Impact", "Payments"], // conservation-funding transparency via the Stellar Disbursement Platform
	investar: ["Payments", "Stablecoin"], // remittance-to-investment rails over cross-border USDC transfers
	fundable: ["Payments"], // automated payouts, payment streaming, crypto-to-fiat offramping
	blockroll: ["Payments", "Stablecoin", "Card Issuing"], // USDC payments + DeFindex yield + Visa card funded from Stellar USDC
	"stellarx-ph": ["Education"], // developer education/community program (Soroban workshops, roadshows)
	"squid-router": ["Bridge"], // cross-chain swap/bridge aggregator on Axelar routing assets to Stellar
	volta: ["Wallet"], // non-custodial smart-contract multisig wallet / enterprise asset control panel
	turbolong: ["Lending"], // leveraged longs built as atomic recursive Blend lending loops
	soropg: ["SDK"], // browser IDE/playground for Soroban contracts (Okashi SDK-typing precedent)
	"scaffold-stellar": ["SDK"], // developer boilerplate/framework + CLI plugins for Stellar dApps
	sava: ["Stablecoin"], // TRY-in/TRY-out consumer savings app earning yield via USDC (site)
	"rumble-fish": ["Explorer", "Infrastructure"], // dev agency whose Stellar footprint is a Soroban-first block explorer + network Prices API
	rehive: ["Infrastructure", "Wallet"], // white-label fintech/wallet app platform (modular ledger) on Stellar
	rails: ["Exchange"], // crypto perpetuals trading platform with regulated vaults (site)
	pyth: ["Oracle"], // decentralized real-time price-feed oracle serving Stellar
	privy: ["Wallet", "Infrastructure"], // embedded-wallet APIs (onboarding/auth) with Stellar support
	"pluto-loans": ["Lending"], // self-repaying loans against future yield
	"piggy-wallet": ["Wallet", "Education"], // family finance/wallet app teaching kids money via gamified chores
	paywit: ["Payments", "Stablecoin"], // merchant stablecoin-payment layer: hosted checkout + drop-in SDKs
	pagfinance: ["Stablecoin", "Payments"], // BRLP regulated BRL settlement token for institutional FX/payments
	novatti: ["Stablecoin", "Payments"], // payments company whose Stellar footprint is issuing the AUDD stablecoin
	"normal-finance": ["Stablecoin", "Lending", "Yield"], // pivoted to self-custody USDC savings powered by DeFindex + Blend (site)
	noir: ["SDK"], // ZK-circuit language + developer toolchain used for Soroban privacy verification
	noether: ["DEX"], // Soroban-native decentralized perpetual futures exchange (10x leverage)
	"nectar-network": ["Infrastructure"], // keeper/automation layer executing liquidations, compounding, oracle updates
	microvault: ["Lending", "Social Impact"], // USSD microlending to East-African smallholder farmers via SEP-56 vaults
	merkl: ["Infrastructure"], // onchain yield/rewards distribution infrastructure (Circle, PayPal, Coinbase)
	"k2-lend": ["Lending"], // lending protocol: pooled, isolated, gated markets
	ibis: ["Wallet", "Payments", "Stablecoin"], // stablecoin neobank: self-custody wallet + USDC-to-bolivar payout API
	huma: ["Payments", "Lending"], // PayFi network: liquidity/financing for global payments
	"hatom-protocol": ["Lending"], // over-collateralized supply/borrow lending liquidity hub
	cryptomate: ["Payments", "Infrastructure"], // embeddable web3/fintech APIs; LatAm crypto payment rails (site)
	coinme: ["Exchange", "Payments"], // licensed cash on/off-ramp kiosk exchange powering USDC P2P payments
	backyard: ["Stablecoin", "Lending", "Yield"], // user-built stablecoin yield strategies allocating across Blend/Spiko vaults
	"automated-finance": ["Payments"], // visual workflow automation for on-chain payments/DeFi/treasury (site)
	"the-aha-company": ["SDK"], // open-source reference implementation/standard for smart-account onboarding
	xlmsh: ["Infrastructure"], // gateway serving decentralized .xlm-domain websites from Stellar/IPFS
	"stellar-razor-and-blazor-suite": ["SDK"], // .NET Razor/Blazor UI component library (identity, MFA, keypair abstraction)
	"stellar-development-foundation": ["Infrastructure"], // network steward org building/maintaining core Stellar infrastructure
	sorosorcerer: ["SDK"], // Soroban smart-contract development tool with vetted code templates
	ledgerstax: ["Analytics"], // Stellar transaction-history export/reporting for taxes
	// Raven #39 (2026-08-21): the Stellar Playbook's debit-cards page lists
	// Bridge, Kulipa, Rain and Wirex as card ISSUERS a builder integrates.
	// "Card Issuing" is that category — card-program infrastructure, not a
	// consumer app that happens to have a card (Figo, COCA, Chipper, Peer are
	// deliberately NOT typed). Inactive rows keep the type: what they WERE is
	// still true; status carries whether they still are.
	bridge: ["Card Issuing"], // bridge.xyz: stablecoin-backed cards via Stripe Issuing (read 2026-08-21)
	rain: ["Card Issuing"], // rain.xyz + playbook; row description: "Enables companies on Stellar… to launch branded cards"
	"wirex-pay": ["Card Issuing"], // PR Newswire 2025-11-18: Visa settlement in USDC/EURC on Stellar
	kulipa: ["Card Issuing"], // was a stablecoin card issuer (settlement on Stellar); Inactive since 2026-07-29
	getblockcard: ["Card Issuing"], // was Ternio BlockCard; Inactive (Unbanked wound down 2023)
	cards402: ["Card Issuing"], // own description: SDK/CLI/MCP for issuing virtual Visa cards to AI agents; Development
	// Stablecoin appended per boxy triage 2026-07-20 (issued-asset + sectors
	// axes both fired — domain-matched stellar.expert issuance).
	etherfuse: ["Anchor", "Stablecoin"],
	// boxy 2026-07-09: Rozo's Intent Bridge is a LAUNCHED product ("USDC and
	// USDT across Base, Stellar, Solana, Ethereum, BNB" — rozo.ai homepage,
	// linked not coming-soon; Hacken audit of ROZO Intents in our corpus).
	// Typed Payments-only, so every bridge/EVM query missed it — the same
	// multi-product secondary-capability class as etherfuse (sls-018).
	rozo: ["Bridge"],
	// boxy 2026-07-09: CCTP is bridging INFRA (burn-and-mint rail bridge
	// builders integrate), not a user-facing bridge app. Keep Bridge so
	// corridor queries still learn it exists; add the taxonomy truth.
	"circle-cctp-cross-chain-transfer-protocol": ["Infrastructure"],
	// raven#18: the Stellar Data API is a portfolio/indexer product (SDF's own
	// indexers page classifies it there) — RPC-only typing hid it from every
	// indexer/portfolio-API query. Same multi-product class as etherfuse.
	alchemy: ["Indexer"],
	// boxy triage 2026-07-20 of the capability-mismatch sweep's first report
	// (25 candidates): the anchor axis batch, approved "all except benji"
	// (FT's benji is a tokenized fund; the anchor is FT-the-company — held).
	// Each partner here is an operating anchor in the anchors directory whose
	// project row never carried the type — the exact Etherfuse class.
	gyen: ["Anchor"],
	brl: ["Anchor"],
	audd: ["Anchor"],
	blox: ["Anchor"],
	coca: ["Anchor"],
	elroy: ["Anchor"],
	ripe: ["Anchor"],
	alfred: ["Anchor"],
	trace: ["Anchor"],
	// boxy triage 2026-07-20, issued-asset axis: domain-matched on-chain
	// issuance (stellar.expert, issuer domain == partner domain). etherfuse
	// fired on TWO independent axes (sectors + issuance); anclap issues
	// ARS/PEN anchored tokens. Payments-on-wallets (hana/xbull/lobstr) was
	// explicitly DECLINED — wallets stay wallets; the sweep keeps reporting.
	// (etherfuse Anchor already added above; this appends Stablecoin.)
	anclap: ["Stablecoin"],
	// ── Row-facts pass 2026-09-05: the typed residuals (types:[]).
	// boundlessfi.xyz (fetched 2026-09-05): "Launch ideas, join hackathons,
	// earn from bounties, apply for grants and raise community funding" with
	// "Funds held in escrow until milestones clear" (TrustlessWork, USDC) —
	// the offer-hub precedent: the on-chain core is payments/escrow.
	"boundless-bounties": ["Payments"],
	// galactictalk.org/d/2532 (the team's 2020 launch thread): "Stellar's
	// payment network will allow us to charge a lower commission on each
	// ride" + a DEB asset on stellar.expert — ride payments over Stellar are
	// the product's Stellar function. Type is identity, not liveness: the
	// demo (demo.drivedeb.com) times out and drivedeb.com serves a bare
	// directory index (owner note in the 2026-09-05 row-facts PR).
	deb: ["Payments"],
	"spectra-finance": ["Yield"], // 2026-09-26: fixed-rate yield / PT-YT markets live on Stellar (keeps Bridge)
	// Owner call 2026-12-07: both are Stellar block explorers first, and
	// were served only as Analytics.
	"stellar-expert": ["Explorer"],
	stellarchain: ["Explorer"],
};

export const TYPES_SET: Record<string, string[]> = {
	// ── Canonical-row corrections (2026-08-31): the Yield census typed the
	// FOLD-SIBLING copies (meria/arka-fund/normal-finance carry canonicalSlug
	// → these rows), while the canonical, search-served rows sat mislabeled
	// as DEX — none of the three is a DEX. Exact-sync so the wrong label
	// actually leaves.
	"meria-defi": ["Yield", "Analytics"], // staking/yield aggregator + portfolio monitor (meria.com); DEX label was wrong
	arkafund: ["Yield"], // on-chain asset-management/fund protocol (arka.fund); DEX label was wrong
	normal: ["Stablecoin", "Yield"], // self-custody USDC savings via DeFindex + Blend (normalfinance.io); DEX label was wrong

	// #414 bridge-corridor failure: 9 of 12 Bridge-typed/empty-network records
	// were MIS-TYPED (verified against each's own site/docs/GitHub 2026-07-11;
	// evidence per row). Bridge removed; remaining types verified.
	orally: ["Infrastructure", "AI", "SDK", "Security", "Oracle"], // orally.network: oracle service (data feeds/automation), not an asset bridge; Oracle carried here since 2026-09-05 (exact-sync runs last)
	tezoro: ["Lending"], // tezoro.io: yield aggregator over Ethereum lending protocols
	"soroban-optimistic-oracle": ["Infrastructure", "Oracle"], // github stackman27/soo: optimistic-oracle/dispute engine — serves bridges, isn't one; Oracle carried here since 2026-09-05 (exact-sync runs last)
	"unstoppable-wallet": ["Wallet"], // unstoppable.money: multichain wallet; swaps via DEXes, no own bridge
	sorobanhooks: ["Infrastructure", "Analytics", "SDK"], // sorobanhooks.xyz: webhook/notification tooling; moves no assets
	range: ["Security", "Analytics"], // range.org: risk/compliance monitoring — monitors bridges, doesn't move assets
	perun: ["Infrastructure", "SDK"], // polycry.pt: state-channel framework (go-perun + perun-stellar-backend)
	"peridot-finance": ["Lending"], // peridot.finance: cross-chain lending platform — product is lending
	// batch 2 (self-audit re-run surfaced 8 more, mostly 07-10 seeds):
	"volta-circuit": ["Security", "Wallet"], // voltacircuit.com: multi-sig wallet security/controls product
	upwealth: ["AI", "Analytics"], // upwealth.io: AI investment/advisory platform for wealth managers
	swiftex: ["Wallet", "DEX"], // SwiftExWallet README: multichain wallet; bridging via third-party Allbridge
	"stellar-metamask": ["Wallet", "SDK"], // MetaMask Snaps listing: Stellar wallet snap + dapp API
	cyvers: ["Security", "AI"], // cyvers.ai: real-time threat detection platform
	cobo: ["Infrastructure", "Wallet"], // cobo.com: institutional omni-custody / wallet-as-a-service platform — custody, not a bridge
	// sls-035 DEX-taxonomy wave (2026-07-11): the types=DEX cluster mixed real
	// trading venues with aggregators/routers/analytics platforms that run no
	// venue of their own — polluting DEX browses and venue ground-truth checks
	// (the amm→rango class). Each row below is re-typed from the project's OWN
	// primary source (quoted); actual venues and SDEX trading clients were left
	// untouched. Cross-chain swap aggregators keep/carry Bridge — the
	// user-meaningful corridor capability (the rubic #414 precedent) —
	// Stellar-only routers/services go Infrastructure.
	stellarbroker: ["Infrastructure", "SDK"], // stellar.broker: Stellar-only multi-source liquidity swap ROUTER/aggregator — best routing across AMMs + Stellar DEX, runs no venue (so NOT a DEX venue; the verifier's DEX call was wrong), and it's integrable by other apps/wallets (boxy 2026-07-15) → +SDK.
	wowmax: ["Bridge"], // wowmax.exchange: "combines a powerful DEX aggregator with an on-chain copy-trading protocol… trade crypto at the best possible prices across multiple decentralized exchanges" — aggregator, not a venue
	rango: ["Bridge"], // rango.exchange: "a new layer on top of all Bridges and DEXs, working as a Bridge Aggregator and DEX Aggregator at the same time" — router, not a venue
	houdiniswap: ["Bridge"], // houdiniswap.com: "non-custodial liquidity aggregator… sources swap routes from vetted, compliant exchange partners"; explicitly does not pool assets
	rubic: ["Bridge"], // rubic.exchange: "an aggregator of Bridges, Dexs, Intent Protocols, & Private Solutions" (340+ integrations) — routing layer, no own pools
	"dex-tools": ["Analytics"], // dextools.io + info.dextools.io: DeFi charting/pair-explorer/portfolio "data hub"; connects existing wallets, holds no liquidity
	"mobula-labs": ["Analytics", "AI", "SDK"], // mobula.io: "Stream-based, modular & blazing fast APIs powering the best onchain products" — data/API provider, not a venue
	spinach: ["Infrastructure"], // spinach.fi: "Liquidity Competitions — projects earn daily rewards for integrating and growing liquidity" — incentive-campaign platform, not a venue
	// sls-033 (#519) wallet product-kind wave (2026-07-13): the record's own
	// description already says WalletConnect "is not a wallet itself" but an
	// "open connection protocol … a natively supported Stellar Wallets Kit
	// module" — yet types was EMPTY, so the connectivity-protocol-vs-wallet
	// distinction #519 demands existed only in prose (the prose-only-facts bug
	// class) and the record was invisible to every type filter. Typed to the
	// taxonomy truth we have today; the richer per-record productKind enum is
	// a batch-D field.
	walletconnect: ["Infrastructure"], // walletconnect.network: wallet↔dApp connectivity protocol/network — not a wallet product
	// Bridge-cluster mistags (boxy 2026-07-15: "templar is a lending protocol, why
	// is it a bridge"). #414 wave left non-bridge records Bridge-typed. Re-typed
	// from each record's OWN primary source; deliberate aggregators (rubic/rango/
	// houdiniswap/wowmax — routing layers whose corridor capability IS the point)
	// stay Bridge. Frontend /directory reads the same projects.types as the API,
	// so this fixes both surfaces at once.
	"templar-protocol": ["Lending"], // templarfi.org: "the first cypher lending protocol — borrow dollars against Bitcoin"; BTC-collateralized lending, bridgeless (NEAR chain sigs). NOT a bridge.
	pyth: ["Oracle"], // pyth.network: decentralized price-feed ORACLE. The old "oracle convention types=[]" predates the Oracle enum member (guard D, 2026-08-27); exact-sync runs last so the tag must live here.
	nethermind: ["Infrastructure", "Security"], // nethermind.io: research/engineering firm + Nethermind Security (audits, formal verification, ZK); Stellar work = RISC Zero zkVM verifier + private-payments. Verifier-confirmed 2026-07-15.
	"vanna-finance": ["Lending"], // vanna.finance: "composable credit infrastructure — borrow up to 10x undercollateralized credit"; a lending/margin protocol (routes into Soroswap/Aquarius/Blend). NOT a bridge.
	warpdrive: ["Infrastructure"], // warp-drive.xyz: "off-chain execution of bots, oracles, and automation for Stellar/Soroban" — an infra/execution framework (Eigenlayer-backed). NOT a bridge.
	// Directory-quality engine — verifier-confirmed re-tags (2026-07-15). Each
	// agent-verified from the product's own live site (evidence in the
	// directory-quality-verify run). Auto-apply tier (high confidence).
	"cactus-link": ["Wallet"], // mycactus.com + Chrome Web Store: institutional browser-extension wallet (Cactus Custody). A wallet's security is a property, not its category.
	"hito-wallet": ["Wallet"], // hito.xyz: NFC thin hardware crypto wallet (for sale). Hardware wallet = Wallet, not Security.
	keystone: ["Wallet"], // keyst.one: hardware wallet.
	mxlet: ["Wallet"], // xlet.io: open Stellar hardware wallet.
	decaf: ["Wallet", "Payments"], // decaf.so: non-custodial wallet for cross-border money movement — Wallet + Payments, not Payments alone.
	reclaim: ["Identity", "SDK"], // reclaimprotocol.org: zkTLS credential/proof-of-personhood protocol + zkFetch SDK (Soroban example). Identity (2026-12-13, was Security) + the developer SDK.
	trustline: ["Security", "SDK", "Infrastructure"], // trustline.id: security SDK + smart-contract insurance. Adds the SDK it ships.
	trustful: ["Infrastructure"], // trustful-stellar.vercel.app: reputation/attestation system (badges + on-chain data) — infra primitive, not security tooling.
	paychant: ["Anchor", "Payments"], // paychant.com: fiat on/off-ramp gateway — an anchor + payments, not payments alone.
	"yellow-card": ["Anchor", "Payments"], // yellowcard.io: licensed African stablecoin on/off-ramp anchor + payments.
	defindex: ["Infrastructure", "SDK", "Yield"], // defindex.io (PaltaLabs): yield infrastructure — non-custodial tokenized vaults + SDK for wallets/neobanks (Yield added with spec 1.9.13).
	xoxno: ["Lending"], // xoxno.com: "enterprise-grade decentralized lending protocol on Soroban" — Lending, not RWA.
	// 2026-09-05: TYPES_SET is exact-sync and runs LAST in curate, so an Oracle tag appended by TYPE_ADD was stripped on every execute and the self-audit stayed red five days. The exact set must carry the whole truth itself.
	// eigerco/nebula: a Soroban Rust contract library and code-generation
	// wizard, so SDK. sls-116 (2026-11-12): not an oracle; the "price feed
	// oracle grid" description that put Oracle here was never this product's
	// (DESCRIPTION_FIXES nebula).
	nebula: ["SDK"],
	// Held-queue resolutions after a closer look (boxy 2026-07-15).
	elsa: ["Wallet", "Payments"], // elsa.care: "a wallet for Filipinos to receive, spend and earn from remittances" — the verifier wrongly dropped Wallet; it IS a remittance wallet + payments.
	legasi: ["Lending", "RWA"], // legasi.io: "on-chain Lombard LENDING infrastructure — collateralized borrowing against tokenized RWA" — Lending against RWA, not RWA alone.
	indentura: ["Lending", "RWA"], // thawdigital.com: "on-chain CREDIT infrastructure — trade credit and receivables financing" — credit/lending against RWA receivables.
	// sls-033 (2026-07-15): mis-typed as Wallet — web-verified NOT wallets, so an
	// exact type=Wallet enumeration wrongly returned them (the StellarTerm-in-the-
	// wallet-list class the finding names). Drop Wallet; keep their real types.
	pakananet: ["Payments", "AI", "RWA", "Security"], // pakana.net: private ZK payments/compliance infrastructure, not a wallet (multisig-escrow is one feature)
	stellarfolio: ["Analytics"], // stellarfolio.app: read-only portfolio viewer — enter ANY public address to view its assets; holds no keys
	equilibre: ["Analytics"], // equilibre.io: portfolio rebalancer / DEX trading tool, wallet-independent (also already defunct — see STATUS_FIX)
	// sls-113 (#1905), 2026-11-07: Live rows typed DEX that are not spot
	// venues, re-typed from each operator's own material. Exact sets, so the
	// DEX label leaves; zenex's additive DEX left TYPES_ADD with it.
	zenex: ["Derivatives"], // github.com/zenith-protocols/zenex-agent: "Tooling for bots and AI agents that trade Zenex perpetuals on Stellar."; its XLM-USD market contract emits orders and liquidations on mainnet
	earnbit: ["Exchange"], // earnbit.com: "First Crypto Exchange with Built-in Live Streaming"; a custodial exchange whose market list includes XLM_USDT
	chartui: ["Analytics"], // chartui.com: "Chartui is a real-time market-data and charting terminal for the Stellar DEX (XLM)"; its Trade widget is a placeholder and places no trade
	reyts: ["Payments", "Stablecoin"], // reyts.com/.well-known/stellar.toml: "Reyts is a financial technology company building regulated payment and settlement infrastructure."; issues RCAD
	peerpesa: ["Payments", "Explorer"], // docs.peerpesa.co: "PeerPesa is a stablecoin on and off-ramp for Africa."; runs a Stellar explorer at stellar.peerpesa.co
	prism: ["Bridge", "Yield"], // prismfi.cc/earn: "Deposit EVM USDC to Stellar, optionally swap to USTRY": a cross-chain deposit with optional RWA yield
	zig3v2: ["Wallet"], // zig3.org app bundle: a wallet that keeps keys behind biometrics; its exchange and swap screens are placeholders and it never places an offer
	// The other Derivatives rows (sls-113 review, 2026-11-07); their additive
	// DEX and Exchange tags left TYPES_ADD. lusty and lusty-finance are two
	// rows for one product (same site, same repo).
	xccy: ["Derivatives"], // docs.xccy.finance/introduction/what-is-xccy: "An interest rate swap market on Stellar that trades a lending venue's floating yield against a fixed rate for a fixed term."
	lusty: ["Derivatives", "Yield"], // lusty.finance: "An options yield venue on Stellar. You sell a covered call on the asset you hold, or a cash-secured put with dollars"
	"lusty-finance": ["Derivatives", "Yield"], // same product as lusty: lusty.finance names itself a "Crypto Options Protocol" that pays the option premium upfront
	// Identity (owner call 2026-12-13): the type is new, and these sat in
	// Security (humantech in Wallet alone) for want of a member. Exact-sync so
	// Security leaves and no sync puts it back. acta left TYPES_ADD for this.
	acta: ["Identity"], // decentralized identity and verifiable credentials platform: W3C credentials on Soroban, did:stellar method
	idos: ["Identity"], // idos.network: decentralized identity and data layer with reusable KYC
	chaincerts: ["Identity"], // chaincerts.co: issues verifiable credentials and DIDs on Soroban
	"stellar-passport": ["Identity", "Wallet"], // passkey-secured identity and participation layer, with a wallet
	didstellar: ["Identity"], // a W3C DID method for Stellar (Inactive)
	mimoto: ["Identity"], // ZK identity verification for payments (Inactive)
	humantech: ["Wallet", "Identity"], // keys, wallets and identity infrastructure for personhood
};

// ─────────────────────────────────────────────────────────────────────────────
// Curated-field ownership (lessons class 32)
// ─────────────────────────────────────────────────────────────────────────────
/** Project fields that a curation registry owns for a given slug.
 *
 * Why this exists: `scripts/sync-lumenloop.ts` re-updates LumenloopSeed /
 * Unverified records daily with a whole-record spread from the upstream feed.
 * Every field the feed maps was therefore overwritten within 24h of any curate
 * run — 13 verified TYPES_SET rows from #414 (2026-07-11) sat reverted for two
 * weeks while both jobs logged success (see improvements/lessons class 32).
 *
 * Ownership is DERIVED from the registries rather than stored on the record, so
 * that adding a row here protects the field immediately, retroactively, and
 * without a backfill or a marker field that can itself drift.
 *
 * Only fields the lumenloop mapper actually writes need to appear here — the
 * sync cannot clobber what it does not map. Keep this in sync with
 * `mapLumenloopEntry` (src/lib/utils/lumenloop-mapper.ts): today that is
 * name, shortDescription, category, types, status, verificationLevel,
 * provenance, links, github, onchain.
 */
/** The lifecycle note a STATUS_FIX entry writes, or null to keep the stored
 * one. A status move is a verdict, so its note replaces the stored note. A
 * stamp (from === to) only fills an empty note, unless the entry says its
 * note supersedes the stored one (replaceNote) and the two differ. */
export function statusFixNote(
	fix: { from: string; to: string; note?: string; replaceNote?: boolean },
	stored: unknown,
): string | null {
	if (!fix.note) return null;
	if (fix.from !== fix.to || !stored) return fix.note;
	return fix.replaceNote && stored !== fix.note ? fix.note : null;
}

/** Why curate-projects leaves the stored row alone for a STATUS_FIX entry, or
 * null when the entry writes. Moved here from curate-projects on 2026-11-07,
 * unchanged, so a test runs the rule curate runs (sls-113 precedence):
 *  - "from-guard": an entry writes only onto a row still at `from`, so a
 *    stamp (from === to) never re-opens a row a later verdict moved: a
 *    site-liveness Live stamp cannot touch a row that is now Inactive.
 *  - "stronger-basis": a stamp with a weak basis never overwrites a strong
 *    one a lane or a person earned. A status MOVE is a verdict and writes as
 *    the entry says; `withdraw` retracts a wrong strong stamp on purpose.
 *  - "earned-basis": a stamp with a strong basis other than human-verified
 *    never overwrites a different strong basis on the row; only a person's
 *    stamp, or `withdraw`, replaces evidence a lane earned. */
export function statusFixHold(
	fix: { from: string; to: string; basis?: string; withdraw?: boolean },
	row: { status?: string | null; statusBasis?: string | null },
): "from-guard" | "stronger-basis" | "earned-basis" | null {
	if (row.status !== fix.from) return "from-guard";
	if (
		fix.from === fix.to &&
		fix.basis &&
		!fix.withdraw &&
		isStrongStatusBasis(row.statusBasis)
	) {
		if (!isStrongStatusBasis(fix.basis)) return "stronger-basis";
		// A strong stamp, other than a person's, never writes over a different
		// strong basis a lane earned after it: x402's package-release stamp
		// would otherwise overwrite a product-integration award every Tuesday,
		// and the lane would award it back (2026-11-12).
		if (fix.basis !== "human-verified" && fix.basis !== row.statusBasis)
			return "earned-basis";
	}
	return null;
}

/** The lifecycle.wasLive a STATUS_FIX entry writes, or null to leave the
 * stored value. wasLive says the product reached Live (operating for users);
 * a Live LABEL is not that. By default only an entry FROM Live speaks: a
 * correction from Live to Development or Pre-Release says the Live label was a
 * mistake, so a stored true is cleared (21 such rows carried true on
 * 2026-11-12 because `from: "Live"` was read as proof of a launch), and
 * retiring a row from Live to Inactive records that it ran. Any other entry (a
 * stamp, a revival) leaves a value a person or backfill-lifecycle set. An
 * entry overrides the default either way: false for a row retired from a
 * label its product never earned, true for a product that really launched
 * and returned to development. Either value is written only while the row
 * sits at the entry's status; `row.status` is the status after this pass. */
export function statusFixWasLive(
	fix: { from: string; to: string; wasLive?: boolean },
	row: { status?: string | null; wasLive?: unknown },
): boolean | null {
	const verdict =
		typeof fix.wasLive === "boolean"
			? fix.wasLive
			: fix.from !== "Live"
				? null
				: fix.to === "Inactive"
					? true
					: fix.to === "Development" || fix.to === "Pre-Release"
						? false
						: null;
	if (verdict === null || verdict === (row.wasLive === true)) return null;
	if (row.status !== fix.to) return null;
	return verdict;
}

export function curatedFieldsFor(slug: string): Set<string> {
	const owned = new Set<string>();
	if (slug in DESCRIPTION_FIXES) owned.add("shortDescription");
	if (slug in TYPES_SET || slug in TYPES_ADD) owned.add("types");
	if (slug in CATEGORY_SET) owned.add("category");
	if (slug in STATUS_FIX) owned.add("status");
	if (slug in NAME_FIXES) owned.add("name");
	if (slug in WEBSITE_FIXES) owned.add("links.website");
	// A removed (hijacked/parked) website is a curated fact about links.website
	// too: without ownership, sync-lumenloop re-wrote the-blue-marble's hijacked
	// casino link back from the feed every night (found 2026-09-05).
	if (slug in WEBSITE_REMOVE) owned.add("links.website");
	// Same fact, second map. Registered 2026-09-07 after the sync re-wrote 44
	// dead websites and 37 dead GitHub links that curate had removed hours
	// earlier: the removal maps were new, ownership is granted map-by-map by
	// hand, and nobody granted it. The identical incident is described three
	// lines above for WEBSITE_REMOVE — a solved problem, repeated because the
	// solution had to be remembered rather than enforced. `ownershipCoverage`
	// below now enumerates it, and a test walks it.
	if (slug in WEBSITE_REMOVE_DEAD) owned.add("links.website");
	if (slug in GITHUB_LINK_REMOVE) owned.add("links.github");
	if (slug in DOCS_LINKS) owned.add("links.docs");
	if (slug in GITHUB_REPOS_ADD) owned.add("github");
	if (slug in GITHUB_REPOS_SET) owned.add("github");
	// Curate's own correction lists (moved here 2026-10-03). A rebrand moves
	// the name, the description and the website together.
	if (slug in GITHUB_LINK_FIX) owned.add("links.github");
	if (slug in TWITTER_LINK_FIX) owned.add("links.twitter");
	if (slug in REBRANDS) {
		owned.add("name");
		owned.add("shortDescription");
		owned.add("links.website");
	}
	return owned;
}

/** Every slug any ownership-bearing registry names — lets a detector enumerate
 * what to read back off the live API without re-deriving the union each time. */
export function curatedSlugs(): string[] {
	return [
		...new Set([
			...Object.keys(DESCRIPTION_FIXES),
			...Object.keys(TYPES_SET),
			...Object.keys(TYPES_ADD),
			...Object.keys(CATEGORY_SET),
			...Object.keys(STATUS_FIX),
			...Object.keys(NAME_FIXES),
			...Object.keys(WEBSITE_FIXES),
			...Object.keys(DOCS_LINKS),
			...Object.keys(GITHUB_REPOS_ADD),
			...Object.keys(GITHUB_REPOS_SET),
			...Object.keys(WEBSITE_REMOVE),
			...Object.keys(WEBSITE_REMOVE_DEAD),
			...Object.keys(GITHUB_LINK_REMOVE),
			...Object.keys(GITHUB_LINK_FIX),
			...Object.keys(TWITTER_LINK_FIX),
			...Object.keys(REBRANDS),
		]),
	].sort();
}

// ── sls-064 analog B: builtBy — RESOLVED WITHOUT A CURATED MAP ─────────────
// A BUILT_BY_FIXES lane briefly lived here (2026-08-14). Post-execute
// read-back exposed it as a write-to-nowhere: `builtBy` is NOT a field on
// the Projects collection, so payload.update() silently dropped it while
// reporting success (the #615/C1 class), and every curate run re-"fixed"
// it forever. The truth: served builtBy derives from the ENTITIES
// collection at query time (entity name/slug per linked project) and is
// contract-correct — builtBy.slug resolves at /entities/{slug}. Fix
// builtBy data by fixing the entity record/links; the nightly S0 lane
// asserts every served builtBy slug resolves in the entity namespace.

/** sls-079: verified DEPLOYMENT facts, separate from lifecycle status.
 * Only entries a human (or a cited operator artifact) actually evidences.
 * network "testnet" here means the operator's OWN configuration shows no
 * mainnet deployment, the strongest honest reading available.
 *
 * sls-024 (2026-11-11): a positive entry must carry the sourceUrl a reader
 * re-checks it at, and checkedAt (when the curator read it) dates the claim;
 * without checkedAt the pass dates it by its own clock. network "unknown"
 * RETRACTS a claim: backfill-deployment never retracts on its own, so a claim
 * whose only evidence turned out to be another project's artifact is retracted
 * here, with the reason and the day it was checked. */
export const DEPLOYMENT_VERIFIED: Record<
	string,
	| {
			network: "mainnet" | "testnet";
			sourceUrl: string;
			note: string;
			checkedAt?: string;
	  }
	| { network: "unknown"; note: string; checkedAt: string }
> = {
	// sls-079 (2026-08-28, verified in-session byte-for-byte): the operator
	// bundle defines {local, testnet, mainnet} network configs; testnet holds
	// four real contract addresses, mainnet holds four EMPTY ones
	// (address "", startLedger 0). A reachable site is not a mainnet
	// deployment.
	// ── 2026-08-28 queue pass: the 13 prominent Live on-chain-product rows.
	// Verification chain per entry is in improvements/receipts/<slug>-2026-08-28.json.
	// Six rows stay UNKNOWN deliberately: dia + redstone-finance (support docs
	// exist, no citable mainnet artifact), wisdomtree + spiko (every on-chain
	// issuance of their codes is a fake-issuer farm - see the 2026-08-28
	// lesson), redswan (no toml, no on-chain asset), spacewalk (only a 2023
	// roadmap graphic). Absence of evidence stays visible.
	// 2026-11-12: spiko leaves the 2026-08-28 unknown list above. That note
	// was about fake issuers of Spiko's ticker codes as classic assets; its
	// real tokens are Soroban contracts, and Spiko's own docs name them. Its
	// claim had rested on its RWA registry rows (contract-metadata, attributed
	// by rwa.xyz's listing), which lend no deployment under the two-way rule.
	spiko: {
		network: "mainnet",
		sourceUrl: "https://docs.spiko.io/documentation/tokenization/addresses",
		checkedAt: "2026-11-12",
		note: "Spiko's own docs (Tokenization, Addresses, read 2026-11-12) list its Stellar contracts, each linked to stellar.expert's public network explorer, and all nine tokens are registry rows the mainnet ledger holds (getLedgerEntries, 2026-11-12): USTBL CARUUX2FZNPH6DGJOEUFSIUQWYHNL5AVDV7PMVSHWL7OBYIBFC76F4TO, EUTBL CBGV2QFQBBGEQRUKUMCPO3SZOHDDYO6SCP5CH6TW7EALKVHCXTMWDDOF, UKTBL CDT3KU6TQZNOHKNOHNAFFDQZDURVC3MSTL4ML7TUTZGNOPBZCLABP4FR, SPKCC CDS2GCAQTNQINSCJUJIVBJXILKBWP5PU7LOBGHMP3X47QCQBFKPMTCNT, eurSPKCC CDWOB6T7SVSMMQN5V3P2OPTBAXOP7DAZHGVW3PYTZIKHVFKN6TBSXR6A, SAFO CDGSC6BA4TCAOVSFQCUEHDMOIIHYYVNYBT6YEARS4MX3ITAHUINVGQHX, eurSAFO CBOOCGZSVRSZFRE4U2NWR2B4RXYVJWRCBTGOUD2JPI2TDJPWMTJX7FZP, gbpSAFO CAGYRRKPFSWKM6SJOE4QAAVYMOSHMDS5WOQ4T5A2E6XNCU7LZZKUNQKP and chfSAFO CAJD2IBSP7VO2VYJQUYJSOGPJINTUYV7MQITINXVPTIH3CCLCUENNMW4 (zero supply). The page also lists Spiko's Permission Manager and Redemption Manager contracts.",
	},
	// 2026-12-16 (owner: on mainnet now): Lucent's app bundle names its mainnet
	// trove_manager, borrower_operations and stability_pool; all three instances
	// were written on mainnet in the 24 hours to 2026-12-16, and starUSD
	// (issuer GB4LPUA6...) has holders on Horizon.
	lucent: {
		network: "mainnet",
		sourceUrl: "https://app.starusd.xyz/assets/index-B9Z3gCNE.js",
		checkedAt: "2026-12-16",
		note: "Lucent's app bundle (read 2026-12-16) names its mainnet contracts CBHYCGXG..., CDKPODSN... and CA3ZVHLK...; getLedgerEntries shows each instance live and written in the day to 2026-12-16, and Horizon lists starUSD from issuer GB4LPUA66I2OZYGIXLZT2AMQZF3NA53PCU6QMXFS7XSPQ5DC2PXYT2D2 held by 5 accounts.",
	},
	ondo: {
		network: "mainnet",
		sourceUrl: "https://ondo.finance/.well-known/stellar.toml",
		note: "toml declares USDY issuer GAJMPX5NBOG6TQFPQGRABJEEB2YE7RFRLUKJDZAZGAD5GFX4J7TADAZ6; Horizon shows 461M supply, 2733 holders",
	},
	stronghold: {
		network: "mainnet",
		sourceUrl: "https://stronghold.co/.well-known/stellar.toml",
		note: "toml declares SHX issuer GDSTRSHX…; Horizon shows 35.5B supply, 91,389 holders",
	},
	brale: {
		network: "mainnet",
		sourceUrl: "https://brale.xyz/.well-known/stellar.toml",
		note: "toml declares SBC issuer GCQCNWT2…; asset live on Horizon (small but real: 21 holders)",
	},
	"glo-dollar": {
		network: "mainnet",
		sourceUrl:
			"https://stellar.expert/explorer/public/asset/USDGLO-GBBS25EGYQPGEZCGCFBKG4OAGFXU6DSOQBGTHELLJT3HZXZJ34HWS6XV",
		note: "issuer account's own home_domain = app.glodollar.org (reverse-verified); 624 holders",
	},
	// 2026-11-11: the docs page this cited now redirects to a chains page that
	// no longer lists the Stellar contracts; the operator's own deployment
	// config names them.
	axelar: {
		network: "mainnet",
		sourceUrl:
			"https://github.com/axelarnetwork/axelar-contract-deployments/blob/main/axelar-chains-config/info/mainnet.json",
		note: "Axelar's deployment config lists chain stellar (networkType mainnet) with AxelarGateway CD6VSKXB4HY2DWU7EP2PUIYTBJBJ36LDJXEZN4NSXFYF5YP37DDFX6NF and InterchainTokenService CBDBMIOFHGWUFRYH3D3STI2DHBOWGDDBCRKQEUB4RGQEBVG74SEED6C6; getLedgerEntries found the gateway on mainnet",
		checkedAt: "2026-11-11",
	},
	"circle-cctp-cross-chain-transfer-protocol": {
		network: "mainnet",
		sourceUrl:
			"https://developers.circle.com/cctp/references/stellar-contracts",
		note: "Circle's own reference lists Stellar MAINNET TokenMessengerMinter CAE2G5Z7… + MessageTransmitter CACMENFF…; both live on public since 2026-04-16 (the quickstart page's ids are testnet - do not cite those)",
	},
	stellarterm: {
		network: "mainnet",
		sourceUrl: "https://stellarterm.com/",
		note: "self-custodial client of the native Stellar DEX on the PUBLIC network - it deploys no contracts; 'mainnet' here means the product operates against mainnet, which is its entire function",
	},
	// 2026-11-11: the bundle this cited is gone and stellars.finance is a
	// parked domain; the testnet vault that bundle named is still on the
	// testnet ledger (receipt: improvements/receipts/stellars-finance-2026-08-28.json).
	"stellars-finance": {
		network: "testnet",
		sourceUrl:
			"https://stellar.expert/explorer/testnet/contract/CAX5JF7U7WFQDSX7CNEV6DDAQ5J5Q655NLATEUPU5D5GWIWT7T6SGYVO",
		note: 'the operator bundle (2026-08-28) held a mainnet config with four empty addresses (address:"") and a populated testnet one; getLedgerEntries finds its testnet vault CAX5JF7U7WFQDSX7CNEV6DDAQ5J5Q655NLATEUPU5D5GWIWT7T6SGYVO, archived',
		checkedAt: "2026-11-11",
	},
	// ── 2026-08-29 gap-matrix pass: the 6-row deployment pool. Two evidenced,
	// four stay honestly unknown (receipts improvements/receipts/<slug>-2026-08-29.json):
	// wisdomtree/spiko/redswan — NO real-operator Stellar issuance exists
	// (stellar.expert by their real domains returns only lookalike-farm squats:
	// wisdomtree.co.com, lumenvaultx.org, stellarxlm.online — never cite those);
	// spacewalk — bridge operates from Pendulum; no Stellar-side artifact located.
	// 2026-11-11 (sls-024, one rule for every claim: its cited artifact must be
	// found): the testnet claim stood on a documented contract the current
	// testnet does not hold; the 2025-12-17 testnet reset closed its earliest
	// ledger. The 2026-08-29 receipt is improvements/receipts/dia-2026-08-29.json.
	dia: {
		network: "unknown",
		note: "Stellar's oracle-providers reference and DIA's own Stellar guide (diadata.org/docs/guides/chain-specific-guide/stellar) list one DIA contract, testnet CAEDPEZDRCEJCF73ASC5JGNKCIJDV2QJQSW6DJ6B74MYALBNKCJ5IFP4; getLedgerEntries on soroban-testnet does not find it (the testnet's earliest ledger closed 2025-12-17), and neither page names a mainnet contract",
		checkedAt: "2026-11-11",
	},
	"redstone-finance": {
		network: "mainnet",
		sourceUrl:
			"https://blog.redstone.finance/2026/03/04/stellar-finally-gets-the-oracle-infrastructure-it-deserves/",
		note: "operator announcement 2026-03-04: 'bringing institutional-grade oracle infrastructure to the Stellar mainnet', 10 feeds live; their monorepo chain-configs declares stellar-mainnet (isMainnet:true, mainnet RPCs); SEP-40 feeds in production for Centrifuge RWAs",
	},
	// 2026-09-02, owner-requested: SDF's developer launch page publishes the
	// mainnet asset (USDT0:GATISXX6…), the SAC (CBSJZEIO…) and the OFT
	// contract (CBOWOLFS…). Horizon already showed the asset live
	// (onchain-activity) — the two artifacts agree; the page is the citable one.
	usdt0: {
		network: "mainnet",
		sourceUrl: "https://developers.stellar.org/launch/usdt0",
		note: "SDF developer launch page 2026-09-02: USDT0 issued by GATISXX6BZ6NC7IKQBY37CJD4SOZL3CYZJWXEDG6JVIY4WBS6KXJHN6Q; SAC CBSJZEIO5C7KC2SF3MKSNXXJSW5G3VTNBX4ATMKUI3B2MR4JKM4R26YF; OFT CBOWOLFSDM5PZXNFIVDMP5NZ7U2GSIHED6H6R446QOHF266XINKUMMF6 (LayerZero OFT standard, operated by Everdawn Labs). Announcement: https://stellar.org/blog/foundation-news/usdt0-is-now-live-on-stellar",
	},
	// 2026-10-03: launched on mainnet 2026-09-29 (see the STATUS_FIX entry and
	// improvements/receipts/zenex-2026-10-03.json).
	zenex: {
		network: "mainnet",
		sourceUrl: "https://docs.zenex.trade/deployments/contract-addresses",
		note: "operator page written from the chain lists mainnet factory CDFEZPO7ZMXMZUMOIT2CZF5FUEIGD3CC5VOROUKF4KZEQQEDZBGSQYPQ and XLM-USD market CAOZCITWHWAXH5FRU4EULQ5EN2HMTCHICRNC4R5ZAOVD7XHCCQSJ42IB; market created on public 2026-09-29, 317 invocations (stellar.expert)",
	},
	// sls-112 (#1904), read 2026-11-04 (seeded the same day, see SEEDS).
	chainlink: {
		network: "mainnet",
		sourceUrl: "https://docs.chain.link/data-feeds/stellar",
		note: "Curator attestation, 2026-11-04 (not a chain check this lane runs): Chainlink's Stellar docs list the Stellar Mainnet (Pubnet) Data Feeds proxy CDQBHEUGLDHMSUHG4IH33RJBUTMNCZOT4JIAQR4WZFRDZW6DR6S32ZLZ (testnet proxy CBUF6IADAWPWIDWRTHJNINKXHG2UTIQ6TU2F2HRAXWAI7OT3KJPKK6O4); a stellar.expert read that day showed the mainnet proxy created 2026-09-14 with 11 invocations",
	},
	// Seeded 2026-11-24 (see SEEDS and the blnt entry in
	// src/data/onchain-contracts.ts).
	blnt: {
		network: "mainnet",
		sourceUrl:
			"https://github.com/BLNT-Protocol/blnt-contracts-v3/blob/771059f6dd232fd35ea29b7b2a987f0e13bb2372/deployments/mainnet-v3-core.json",
		note: "BLNT's own deployment record names the pool factory CAKLFWAHB2RIYRBSPUL6EH43AIQ5ILBEM7HTMWYSJRL7PHZQ676KMCV5, backstop CAHCUKBPTW5DR5RNXOHCTJD5U76A6EEZXYZAQFRQEEQRXQ3CRUZ6Z3MO and emitter CDSO6FQSBJ3U3AJHBNNLHHKSMKTTDDN3GLGF3KZTMXBFV7SVB43ZJERT with their creation transactions, deployed by GDEA2WMOWYQ3T56A2PZH5QYYEQBAORW2AUUJYX4FFD5GDPESAICTFTAL on 2026-10-25; each creation was found in that ledger's metadata (archive RPC), and Stellar Index, read 2026-11-24, lists events from all three (newest 2026-11-24 for the backstop and emitter, 2026-11-18 for the factory)",
		checkedAt: "2026-11-24",
	},
	// sls-024 (2026-11-11): mainnet claims that carried no deployment source.
	// Their status links were a docs page and a repo, which evidence nothing
	// on their own; each source below names the contract, and Soroban RPC
	// getLedgerEntries (mainnet.sorobanrpc.com) found it that day.
	band: {
		network: "mainnet",
		sourceUrl:
			"https://developers.stellar.org/docs/data/oracles/oracle-providers",
		note: "Stellar's oracle-providers reference lists Band's mainnet contract CCQXWMZVM3KRTXTUPTN53YHL272QGKF32L7XEDNZ2S6OSUFK3NFBGG5M (testnet CBRV5ZEQSSCQ4FFO64OF46I3UASBVEJNE5C2MCFWVIXL4Z7DMD7PJJMF); getLedgerEntries found the mainnet instance live",
		checkedAt: "2026-11-11",
	},
	lightecho: {
		network: "mainnet",
		sourceUrl: "https://github.com/bp-ventures/lightecho-stellar-oracle",
		note: "the operator's README lists the PRODUCTION base XLM contract CDOR3QD27WAAF4TK4MO33TGQXR6RPNANNVLOY277W2XVV6ZVJ6X6X42T; getLedgerEntries found it live on mainnet",
		checkedAt: "2026-11-11",
	},
	// Unknown until 2026-11-11: the operator's contract-addresses page lists a
	// Pyth Pro contract per Stellar network.
	pyth: {
		network: "mainnet",
		sourceUrl: "https://docs.pyth.network/pro/contract-addresses",
		note: "Pyth's contract-addresses page lists the Pyth Pro contract on Stellar Mainnet CACZ3GBAKUPIAFRILUFO27J5RUH5GJ2VSJ46LP6GJYSKGDRTQ5MS3HCH and Stellar Testnet CAYFT5JE3UQTKT4Q6ZOZK4FXVYVT6RE3MFC7STA4UB6WAEGBT65MRU52; getLedgerEntries found each live on its network",
		checkedAt: "2026-11-11",
	},
	// The join cited reclaimprotocol/zkfetch-stellar-example, which GitHub now
	// answers 404 for; the operator's own integration README names the same id.
	reclaim: {
		network: "mainnet",
		sourceUrl:
			"https://github.com/reclaimprotocol/stellar-sdk-onchain-integration",
		note: "the operator's README lists the mainnet contract CD4M2KHW3ESOV3RUT7KCTC6BX37PIL2Z3BEK47IA74KIMFIFUI3JJDMO (testnet CA3EMXR6...); getLedgerEntries found it on mainnet, archived",
		checkedAt: "2026-11-11",
	},
	// The operator-toml chain stamped these from their own stellar.toml; on
	// 2026-11-11 lumenswap.io serves its app's HTML at that path and xlmeme.com
	// answers 521, so the chain no longer re-derives them. The asset each toml
	// declared is still on Horizon and its issuer still names the domain back.
	lumenswap: {
		network: "mainnet",
		sourceUrl:
			"https://stellar.expert/explorer/public/asset/LSP-GAB7STHVD5BDH3EEYXPI3OM7PCS4V443PYB5FNT6CFGJVPDLMKDM24WK",
		note: "Horizon holds LSP by GAB7STHVD5BDH3EEYXPI3OM7PCS4V443PYB5FNT6CFGJVPDLMKDM24WK (19,487 trustlines on 2026-11-11), and the issuer's home_domain is lumenswap.io",
		checkedAt: "2026-11-11",
	},
	xlmeme: {
		network: "mainnet",
		sourceUrl:
			"https://stellar.expert/explorer/public/asset/TRUMP-GAP4Z7QQ62O6JKNBUEXMBXDVHT7B6DBB6JJQF3OOXCOJSNZC7TNRVD6F",
		note: "the toml chain matched TRUMP by GAP4Z7QQ62O6JKNBUEXMBXDVHT7B6DBB6JJQF3OOXCOJSNZC7TNRVD6F on 2026-09-07; Horizon holds it (1,192 trustlines on 2026-11-11) and the issuer's home_domain is xlmeme.com",
		checkedAt: "2026-11-11",
	},
	// Held assets whose issuer's home_domain is not the row's website domain,
	// so the pass no longer takes them as evidence on its own (2026-11-11);
	// each was traced to the operator by hand.
	vchf: {
		network: "mainnet",
		sourceUrl: "https://vnx.io/.well-known/stellar.toml",
		note: "VNX's stellar.toml at vnx.io (the domain vnx.li links to) declares VCHF by GDXLSLCOPPHTWOQXLLKSVN4VN3G67WD2ENU7UMVAROEYVJLSPSEWXIZN and lists that issuer in ACCOUNTS; the issuer's home_domain is vnx.io and Horizon holds the asset",
		checkedAt: "2026-11-11",
	},
	veur: {
		network: "mainnet",
		sourceUrl:
			"https://stellar.expert/explorer/public/asset/VEUR-GDXLSLCOPPHTWOQXLLKSVN4VN3G67WD2ENU7UMVAROEYVJLSPSEWXIZN",
		note: "Horizon holds VEUR by GDXLSLCOPPHTWOQXLLKSVN4VN3G67WD2ENU7UMVAROEYVJLSPSEWXIZN, the VNX issuer whose home_domain is vnx.io and which vnx.io's stellar.toml lists in ACCOUNTS; that toml declares VCHF only, not VEUR",
		checkedAt: "2026-11-11",
	},
	mbrl: {
		network: "mainnet",
		sourceUrl:
			"https://stellar.expert/explorer/public/asset/MBRL-GDLS4RCNECY46KKA4OGU2MMJILUK3I372CUFISWM4HKCV7265RY2NJ4Z",
		note: "Horizon holds MBRL by GDLS4RCNECY46KKA4OGU2MMJILUK3I372CUFISWM4HKCV7265RY2NJ4Z (19 trustlines); its home_domain mbrl.com.br redirects to mercadobitcoin.com.br/mbrl, the row's website; mbrl.com.br's stellar.toml answered 522",
		checkedAt: "2026-11-11",
	},
	// Its only status evidence is a DefiLlama page reading $0; the issuer of
	// its own USDXLR names excellar.finance, whose toml path answers a 308 to
	// www.excellar.finance, which answers 404. A second USDXLR issuer names
	// global-stellarmint.com and is not Excellar's.
	excellar: {
		network: "mainnet",
		sourceUrl:
			"https://stellar.expert/explorer/public/asset/USDXLR-GBMAAGRUMXBRG3IG6BPG5LCO7FTE5VIRA3VF64BFII3LXC27GSEYLHKU",
		note: "Horizon holds USDXLR by GBMAAGRUMXBRG3IG6BPG5LCO7FTE5VIRA3VF64BFII3LXC27GSEYLHKU (20 trustlines), whose home_domain is excellar.finance, the row's website, which names USDXLR",
		checkedAt: "2026-11-11",
	},
	// The toml chain stamped Normal from normalfinance.io's stellar.toml, which
	// now marks every currency dead, so the chain no longer re-derives it. Its
	// own vault is the evidence, recorded in its status entry (2026-09-06).
	normal: {
		network: "mainnet",
		sourceUrl:
			"https://stellar.expert/explorer/public/contract/CAWM7NKSYG2ITJW2MYYJWJ5ULGCJLDB6MXZIWPL3VPRG5TDVLJ66IMWR",
		note: "Normal's USDC savings vault: getLedgerEntries finds CAWM7NKSYG2ITJW2MYYJWJ5ULGCJLDB6MXZIWPL3VPRG5TDVLJ66IMWR live, with metadata name DeFindex-Vault-NormalUSDC, symbol nUSDC and non-zero TotalSupply; the row's status source is a 2026-09-02 transaction invoking withdraw on it. The stellar.toml currencies (nBTC and the rest) are all marked dead and are not this evidence",
		checkedAt: "2026-11-11",
	},
	// Retractions (sls-024, 2026-11-11): each claim's only evidence was another
	// project's artifact. A Live organization or a repo that cites a contract
	// does not establish a mainnet product.
	// Re-checked after review (2026-11-11): Lightsail's second contract repo,
	// crossmesh-ingress-contracts, names CBZL2IH7... as "Circle's CctpForwarder"
	// on mainnet, and Circle's own reference lists that id as its mainnet
	// CctpForwarder (now seeded to circle-cctp). Cross Mesh's own deposit
	// contracts are EVM CREATE2 contracts, not Stellar ones.
	lightsail: {
		network: "unknown",
		note: "neither contract cited for Lightsail is its own: CDOAW6D7NXAPOCO7TFAWZNJHK62E3IYRGNRVX3VOXNKNVOXCLLPJXQCF is the example target of the stellar-contract-bindings CLI README, and CBZL2IH7F6BIDAA3WBNXYKIXSATJGMSW7K5P5MJ6STX5RXN47TZJDF5T, cited by crossmesh-ingress-contracts, is Circle's CctpForwarder (developers.circle.com/cctp/references/stellar-contracts); Cross Mesh deploys its deposit contracts on EVM chains, and no Lightsail contract on Stellar was located",
		checkedAt: "2026-11-11",
	},
	"stellar-indexer": {
		network: "unknown",
		note: "the joined id CAJJZSGMMM3PD7N33TAPHGBUGTB43OC73HVIK2L2G6BNGGGYOSSYBXBD is Blend's Fixed V2 pool (blend-utils mainnet.contracts.json), the fetchContractData example in the SDK README; the indexer is an off-chain service in token-gated beta",
		checkedAt: "2026-11-11",
	},
	simplytokenized: {
		network: "unknown",
		note: "the only mainnet id in the contracts README, CALI2BYU2JE6WVRUFYTS6MSBNEHGJ35P4AVCZYF3B6QOE3QKOB2PLE6M, is the Reflector oracle it reads prices from (same wasm as Reflector's oracle); simplytokenized.com serves no stellar.toml (404) and no SimplyTokenized contract was located",
		checkedAt: "2026-11-11",
	},
	estrela: {
		network: "unknown",
		note: "the operator-toml chain read allbridge.io's stellar.toml, which declares Allbridge Classic's wrapped assets (issuer GALLBRBQHAPW5FOVXXHYWR6J4ZDAQ35BMSNADYGBW25VOUHUYRZM4XIL); Estrela is Allbridge's separate Soroban stablecoin AMM (SCF estrela-mrf), whose contracts repo documents a testnet setup only",
		checkedAt: "2026-11-11",
	},
	"websoroban-ide": {
		network: "unknown",
		note: "the joined contract CDQ6I65CP3JHLNGMEHWE4BP2OMLWOUMZ77U53JPAURFZPZBVH6PYEXPN is PayLoop's (WebSoroban/payloop: USDC subscriptions), a separate product; the browser IDE has no deployment of its own",
		checkedAt: "2026-11-11",
	},
	"soroban-timelock-contract": {
		network: "unknown",
		note: "the joined contract CCV4RALFBEE2QLKPK6H5ZX24CYMKIFN3723J5J4TMDEFWAFLELGYODNI is the AgentSmith x402 settlement kernel (57blocks/agentsmith-contracts); the timelock repo (57blocks/stellar-timelock-contract) documents no deployment",
		checkedAt: "2026-11-11",
	},
};

/**
 * statusSourceUrl backfill for human-verified Inactive rows (gap-matrix
 * 'sourced', 2026-09-01): the verdicts were made by observing these sites
 * dead/parked/repurposed — the observed URL IS the re-checkable source a
 * caller can visit (statusAsOf already dates the verdict). Fill-only-if-
 * empty; never touches status/basis/asOf; Live rows are deliberately NOT
 * here (their source is the site-liveness lane's own evidence).
 */
/**
 * NOTE (2026-09-07): two rows used to appear here AND in STATUS_SOURCE_RETRACT
 * with the SAME url — pactta (https://pactta.com/) and mimoto
 * (github.com/nkoorty/mimoto). Both maps are value-keyed, so this backfill set
 * the url and the retract nulled it on the same run, every run: 46 writes
 * applied and 1 still planned afterwards, forever. The idempotence gate caught
 * it. Both urls are dead (unreachable / 404), so the retract is right and the
 * entries were dropped from here — one field, one writer.
 *
 * Six other slugs appear in both maps and are FINE: they carry DIFFERENT urls,
 * so the retract removes a bad citation and this map sets a good one. Overlap
 * by slug is not a conflict; overlap by value is.
 */
export const STATUS_SOURCE_BACKFILL: Record<string, string> = {
	// Re-triage 2026-09-01 (the two retracted rows whose death has since
	// become directly observable): both domains now fail to connect at all —
	// an unreachable origin IS the observed-dead evidence the July zombie-200
	// pages could not provide. whalestack cites the successor brand's own
	// domain, not the coinqvest redirect that confused the first receipt.
	whalestack: "https://whalestack.com/",
	aerochain: "https://aerochain.wingleet.com/redoc",
	apay: "https://apay.io/",
	arcturus: "https://arcturus-gpt.com/",
	benkiko: "https://benkiko.xyz/",
	blip: "https://blip.watch/",
	borderdollar: "https://borderdollar.co/",
	brl: "https://ntokens.com/blog/brl-anchor-stellar",
	canfy: "https://canfy.net/",
	cosmiclink: "https://cosmic.link/",
	cosmicvote: "https://cosmic.vote/",
	cryptocannoneer: "https://blockshangerous.com/cryptocannoneer",
	"ea-kazi": "https://biotlabs.africa/projects/ea-kazi",
	equilibre: "https://equilibre.io/",
	forge: "https://forgerpc.com/",
	"gecko-fuzz": "https://github.com/jjjutla/geckofuzz",
	lumenaut: "https://pool.lumenaut.net/",
	"lumens-for-charity": "https://lumensforcharity.tech/",
	mxlet: "https://xlet.io/",
	opensolar: "https://openx.solar/",
	"paygo-crypto": "https://paygocrypto.io/",
	quidroo: "https://quidroo.com/",
	rigel: "https://rigel.link/",
	skeeper: "https://skeeper.xyz/",
	snnac: "https://snnac.me/",
	"soroban-assistant": "https://soroban-assistant.herokuapp.com/",
	sorobanide: "https://sorobanide.com/",
	sorobuilder: "https://sorobuilder.com/",
	sorosorcerer: "https://sorosorcerer.com/",
	sorscan: "https://sorscan.org/",
	"stellar-update": "https://stellarupdate.com/",
	stellarstrides: "https://stellarstrides.xyz/",
	swplug: "https://swplug.com/",
	typiqo: "https://typiqo.it/",
	// ── Re-triage 2026-09-05 of two audit-C2 retractions (row-facts pass):
	// b4b.app now answers a 200 empty shell (title only), so it cannot stand;
	// the brand domain b4b.world serves its own for-sale listing ("b4b.world
	// for sale | Spaceship.com") — the parked observation the July verdict
	// itself cited, re-observed 2026-09-05.
	b4b: "https://b4b.world/",
	// The builder's own closing announcement (2024-05-05: "we have resolved
	// to dissolve the UrbanChange Foundation … the UrbanChange Mobile App
	// will close" on May 8) — the operator statement the verdict cites.
	// Medium serves the article only to browsers (403 otherwise); read
	// 2026-09-05 through the publication's feed (medium.com/feed/urbanchange),
	// which carries the full text.
	localcoin:
		"https://medium.com/urbanchange/important-announcement-urbanchange-foundation-and-app-closing-30e4e56fa709",
};

/**
 * RETRACTED receipts (audit C2 + HEAD sweep 2026-09-01): these stamped
 * statusSourceUrl values must be NULLED, not kept — six of the URLs answer
 * HTTP 200 today (a live page cannot stand as 'observed dead' evidence,
 * even where the Inactive verdict itself still holds: zombie landing pages
 * and a redirect-to-successor among them), chaincred's URL was
 * case-mangled (the real ChainCred_landing page 200s), and the
 * scam-flagging-system sheets id was case-normalized into a URL nobody
 * ever observed. The verdicts stay; the evidence slots reopen for real
 * receipts at re-triage. Keyed to the exact mangled value so the retract
 * can never clobber a later, legitimate source.
 */
export const STATUS_SOURCE_RETRACT: Record<string, string> = {
	b4b: "https://b4b.app/",
	chaincred: "https://prince29chouhan.github.io/chaincred_landing",
	localcoin: "https://localcoin.us/",
	// 2026-11-12: the product-integration stamp cited the toml at the origin of
	// lumenshade's SCF project page, which is the fund's own sample (testnet
	// passphrase, the fund's accounts). It names nothing of LumenShade's;
	// STATUS_FIX withdraws the basis it backed.
	lumenshade: "https://communityfund.stellar.org/.well-known/stellar.toml",
	pactta: "https://pactta.com/",
	"scam-flagging-system":
		"https://docs.google.com/spreadsheets/d/1jckwz3x1h6kjkm6zczthdshk_whhnitygtv8r24anho/edit?usp=sharing",
	"the-blue-marble": "https://thebluemarble.io/",
	// 2026-11-05 (sls-100 review): stabble's statusSourceUrl is its own site,
	// which now ranks crypto casinos ("Best Crypto Casinos Canada 2026: Tested
	// & Ranked | Stabble"), stamped site-liveness on 2026-08-17. The page is no
	// evidence the DEX lives; WEBSITE_REMOVE unlinks the same URL. Status is
	// the owner's call (the-blue-marble went Inactive on the same evidence).
	stabble: "https://stabble.org/",
	// 2026-11-12, identity lane: each source is another product's repo (the
	// Allbridge Core bridge's SDK; Octarine's milestone form). STATUS_FIX
	// withdraws the basis each backed.
	estrela: "https://github.com/allbridge-io/allbridge-core-js-sdk",
	mystic:
		"https://github.com/mystic-finance/Stellar-RFQ/blob/main/docs/MILESTONE_1.md",
	venalabs: "https://venalabs.com/",
	whalestack: "https://coinqvest.com/",
	// 2026-11-12, the third-party host class: the status source of each row
	// STATUS_FIX moves to unverified (hostBasisWithdrawn), keyed to the exact
	// stored value read that day. unverified means no citable source.
	"5x-crypto": "https://youtube.com/@5x.crypto",
	"assemblyscript-soroban-sdk": "https://github.com/soneso/as-soroban-sdk",
	astrocore: "https://github.com/astroband/astrocore",
	"ben-wallet": "https://ben-wallet.gitbook.io/ben-wallet",
	constellation: "https://github.com/constellation-protocol",
	"cross-platform-soroban-rpc-sdk":
		"https://github.com/frankszendzielarz/sorobanrpcsdk",
	dobprotocol: "https://linktr.ee/dobprotocol",
	"hi-fifo": "https://youtube.com/@hififo",
	"ios-mac-stellar-sdk": "https://github.com/soneso/stellar-ios-mac-sdk",
	"js-worker-sdk": "https://github.com/cloudouble/stellar-js-worker-sdk",
	"kmac-state-machine-template": "https://github.com/huitemagico/kmac",
	"kyc-token": "https://github.com/tigerblocks/bbf",
	"luminary-s-archive": "https://youtube.com/@LuminarysArchive/featured",
	moonlight: "https://moonlight-10.gitbook.io/moonlight-docs",
	"net-sdk": "https://github.com/Beans-BV/dotnet-stellar-sdk",
	"open-gamefi-sdk":
		"https://github.com/yanis7774/stellar-gamefi-integration/tree/main",
	"roberto-sanz":
		"https://youtube.com/watch?v=kxOnnUeiNuE&list=PLrUGRHjdAfuh3sHINCCyZtmJy64P3nSXD&ab_channel=RobertoSanz",
	"roberto-sanz-criptomonedas":
		"https://www.youtube.com/@RobertoSanzCriptomonedas",
	sanctum: "https://github.com/zkbricks/mpc-zexe",
	sendin: "https://github.com/sendin-org/sendin",
	"simple-signer": "https://github.com/fsodano/simple-stellar-signer",
	solarkraft: "https://github.com/freespek/solarkraft",
	"soroban-copilot": "https://github.com/mootz12/soroban-copilot",
	"soroban-decompiler":
		"https://github.com/salaheldinsoliman/soroban-decompiler",
	"soroban-pre-order-contract": "https://github.com/aolieman/soroban-pre-order",
	"soroban-react": "https://github.com/paltalabs/soroban-react",
	sorobanmath: "https://github.com/rahul-soshte/soroban-math",
	sstream: "https://github.com/rahimklaber/sstream",
	"stellar-c-sdk": "https://github.com/lightsail-network/libstellar",
	"stellar-command-insights": "https://github.com/bytemaster333/Soroban-ELK",
	"stellar-nest": "https://github.com/alkeops/it-s-not-another-package",
	"stellar-qt-sdk": "https://galactictalk.org/d/2300-sdk-for-stellar-qt",
	teken: "https://github.com/moonbite-gmbh/multisig-ui",
	web3dev: "https://discord.com/invite/web3dev",
};

/**
 * Hijacked-domain link removal (owner call 2026-09-01): the recorded domain
 * was taken over after the project shut down and now serves unrelated (and
 * unsafe-to-recommend) content — the July STATUS_FIX note already said "do
 * not follow the historical link"; this removes it. Keyed to the exact
 * hijacked value so a later legitimate relink can never be clobbered.
 */
/**
 * links.github values that are dead citations, value-keyed to the EXACT
 * stored URL so a later legitimate relink is never clobbered (same discipline
 * as WEBSITE_REMOVE).
 *
 * Two classes, both found by check-links (2026-09-07), which had been proving
 * these broken daily with nothing consuming the result:
 *
 *  - NOT A GITHUB PATH: the stored value is another host with
 *    "https://github.com/" prefixed onto it — gitlab.com project pages, a
 *    Google Doc, an API endpoint. The entity page renders links.github under a
 *    GitHub icon labelled "GitHub", so a GitLab URL there is a lie about where
 *    the code lives, and the mangled form 404s anyway. The real URL is kept in
 *    the comment beside each entry so nothing is lost when a generic
 *    source-repo field exists to hold it.
 *  - GONE: the repo 404s and the owner has no repository that survives an
 *    intersection check. A fuzzy name match found 7 candidates and only ONE
 *    (normal) had corroborating evidence — its repo homepage is the project
 *    site — so it is a GITHUB_LINK_FIX above and the other six were rejected.
 *    A name is a hypothesis; a link is evidence.
 *  - ANOTHER PRODUCT'S CODE (2026-11-12): the repo answers, but it belongs
 *    to a different product, and the project publishes no repo of its own.
 *    GITHUB_REPOS_SET clears the same claim from the row's github group.
 *  - TAKEN OVER (2026-11-12): the path now leads to an account outside the
 *    project, which took the name after the project's account changed it or
 *    gave it up. GitHub answers with that account's repo, not the project's.
 */
export const GITHUB_LINK_REMOVE: Record<string, string> = {
	// ── another product's code (2026-11-12) ──
	// MoneyGram's only link was SDF's archived MVP wallet demo (last pushed
	// 2022-06-24), which read a Live anchor as a codebase with no commits.
	// MoneyGram's GitHub org holds one repo, a 2018 wiki sidebar builder.
	moneygram: "https://github.com/stellar/moneygram-access-wallet-mvp",
	// Catalyst Blockchain Manager (IntellectEU, SCF #22) linked the repo of
	// Chef, a separate SCF #22 project. Its SCF page lists no repo, and
	// IntellectEU's org holds none for it.
	catalyst: "https://github.com/stellar-chef/stellar-chef",
	// Pakana.Net linked the repo of the Stellar Razor and Blazor Suite, the
	// same company's separate SCF project (#25, #27, #31). Its SCF page and
	// pakana.net link only the company org, lockb0x-llc, whose 29 public
	// repos hold no Pakana.Net repo: the Razor suite, SDEX components, the
	// Lockb0x protocol, RelayForge and forks. A bare org link would fan out to
	// all of them (enrich-repos expands an owner link), so the row links none.
	pakananet: "https://github.com/lockb0x-llc/pakana-stellar-razor-components",
	// ── taken over (2026-11-12) ──
	// Each link below now leads into an account outside the project. The
	// repo paths redirect to repos created after the project's work with no
	// code in them: one or two commits and no language GitHub detects
	// (src/lib/repo-takeover.ts). enrich-repos followed the redirects, and
	// the bare account link, and served those repos as the projects' code.
	// No replacement is linked: none of these projects links a current repo
	// from its own pages.
	// Planet Pay (SCF #14 and #21): scalemote/flow redirects to
	// Moon-Launch/flow, created 2024-10-23. No GitHub account answers to
	// scalemote now; SCF's page for it links that account.
	"planet-pay": "https://github.com/scalemote/flow",
	// Web3 Antivirus (SCF #28): the account named web3-antivirus is now a
	// personal account holding 8 repos, none of them the browser extension,
	// 6 of them empty shells made 2025-09-30 to 2026-01-24. The repo SCF's
	// page and web3antivirus.io link, web3-antivirus/chrome-extension, is
	// gone. The bare link fanned out to all 8.
	"web3-antivirus": "https://github.com/web3-antivirus",
	// Sora (Inactive): yk-labs-dev/soroban-cli-gui redirects into that same
	// account, to web3-antivirus/soroban-cli-gui, created 2025-10-11.
	sora: "https://github.com/yk-labs-dev/soroban-cli-gui",
	// Hermes, folded into zenex: no GitHub account answers to orbit-cdp now,
	// and orbit-cdp/hermes redirects to Moon-Launch/hermes, created
	// 2026-02-07. Zenex's code is zenith-protocols/hermes, which zenex claims.
	hermes: "https://github.com/orbit-cdp/hermes",
	// ── not a GitHub path (real URL noted; the stored value 404s) ──
	// real: https://gitlab.com/b4b-world
	b4b: "https://github.com/gitlab.com/b4b-world",
	// real: https://gitlab.com/dolphinze/disbursements
	dolphinze: "https://github.com/gitlab.com/dolphinze/disbursements",
	// real: a Google Doc, not a repo
	payrit:
		"https://github.com/docs.google.com/document/d/1rs5mjjzkl2kzmqpvuzrrnjnhdx0gajosaff6wibgtz0/edit?usp=sharing",
	// real: https://gitlab.com/rivool-finance/stellar-contracts
	"rivool-finance":
		"https://github.com/gitlab.com/rivool-finance/stellar-contracts",
	// real: https://dev-api-new.skopadev.com/api (an API endpoint, not a repo)
	skopa: "https://github.com/dev-api-new.skopadev.com/api#",
	// real: https://gitlab.com/soroban-explorer
	"soroban-explorer": "https://github.com/gitlab.com/soroban-explorer",
	// real: https://gitlab.com/tales
	"source-of-tales": "https://github.com/gitlab.com/tales",
	// ── repo gone; owner has nothing that passes an intersection check ──
	"6a2a4efab6c85e93c7be0090": "https://github.com/gustavo-f0ntz", // owner account gone
	"ai-transparency-token": "https://github.com/falparis/aitt", // closest of 3 repos
	bingtellar: "https://github.com/bingtellar/bingtellar-serverside", // owner has 2 repos, none close
	cartwey: "https://github.com/Cartwey001/cartwey-app", // closest of 1 repos
	cede: "https://github.com/cedelabs/sdk-examples", // owner has 5 repos, none close
	centiiv: "https://github.com/centiiv/protocol-node", // owner has 1 repos, none close
	coinsender: "https://github.com/megadev-ou/cs-payments", // owner has 9 repos, none close
	didstellar: "https://github.com/mavennet/stellar-did", // owner has 30 repos, none close
	elsa: "https://github.com/elsa-care", // owner account gone
	forestio: "https://github.com/forest-io/ForestConsumerWeb", // owner has 3 repos, none close
	// Stored form is the capitalised one; GitHub is case-insensitive so both
	// 404 identically, and the value guard has to match what the row holds.
	"gecko-fuzz": "https://github.com/jjjutla/GeckoFuzz", // owner has 5 repos, none close
	interlinked: "https://github.com/antontat27/interlinked-backend", // closest of 7 repos
	jetpad: "https://github.com/jetpad-digital-limited/jetpad-wallet", // owner has no public repos
	"js-capacitor-passkey-kit":
		"https://github.com/argo-navis-dev/js-capacitor-passkey-kit", // closest of 6 repos
	lettuce: "https://github.com/stellar-merchants", // owner account gone
	metafyed: "https://github.com/nasdex-marketplace/md-stellar_wallet_service", // owner has no public repos
	mimoto: "https://github.com/nkoorty/mimoto", // owner has 14 repos, none close
	minah: "https://github.com/gakpe/minah_blockchain_v0.2", // owner has 14 repos, none close
	muwp: "https://github.com/muwpay-uniswapper/muwp-stellar", // owner has 1 repos, none close
	nemorixpay: "https://github.com/nemorixpay", // owner account gone
	nobak: "https://github.com/nobak-net/nobak-mobile", // owner has 4 repos, none close
	paystreme: "https://github.com/walletgurullc/paystreme", // owner has 10 repos, none close
	plutope: "https://github.com/plutopein/plutope-merchant-stellar", // owner has no public repos
	"polaris-lend": "https://github.com/jet-lab/polaris", // owner has 17 repos, none close
	proofbridge: "https://github.com/explore-beyond-innovations/proofbridge", // closest of 19 repos
	prophe: "https://github.com/seunsanyaa/prophe", // owner has 39 repos, none close
	satellite: "https://github.com/spaceboatdvlp/hello-soroban", // owner has 10 repos, none close
	scalps: "https://github.com/imobi/scalps-core-api", // owner has 16 repos, none close
	sollpay: "https://github.com/mercury-labs-dev/stellar-sollpay", // owner has 3 repos, none close
	"soroban-optimistic-oracle":
		"https://github.com/stackman27/soroban-opt-oracle", // owner has 37 repos, none close
	"soroban-polygon-interop":
		"https://github.com/wanchain/message-bridge-contracts", // owner has 13 repos, none close
	sorobuilder: "https://github.com/luisao8/sorobuilder", // owner has 17 repos, none close
	sorosorcerer: "https://github.com/nossicasystems/soroban_extend", // owner has 9 repos, none close
	talwex: "https://github.com/talwex-inc/stellar-vault", // owner has 1 repos, none close
	tauvlo: "https://github.com/tauvlo", // owner account gone
	teken: "https://github.com/moonbite-gmbh/multisig-ui", // owner has 1 repos, none close
	tracee: "https://github.com/Tracee1910/tracee-app", // owner has no public repos
	transfermole: "https://github.com/ivandzen/transfermole", // closest of 35 repos
	tumbl: "https://github.com/cordilleradev", // owner account gone
	utoken: "https://github.com/utokens", // owner account gone
	"vanna-finance": "https://github.com/vannafinance/protocol_v1_soroban", // owner has 5 repos, none close
	"wallet-guru": "https://github.com/WalletGuruLLC/paystreme", // owner has 10 repos, none close
	walletban: "https://github.com/darthbenro008/walletban", // owner has 100 repos, none close
	warmancer: "https://github.com/towa-hi/solid-parakeet", // owner has 4 repos, none close
};

/**
 * Dead website citations, value-keyed to the EXACT stored URL (same discipline
 * as the entries above). Found by check-links and re-probed 2026-09-07 with
 * redirects followed, 5xx treated as no verdict, and DNS failure separated
 * from transport failure; every "domain does not resolve" below was confirmed
 * against two public resolvers, not one local lookup.
 *
 * A dead link is a dead CITATION and never a status change on its own — the
 * rule the 2026-09-02 batch above already states.
 *
 * One correction worth keeping: stellarupdate.com answers 200 with a default
 * nginx welcome page. A probe that only counts readable characters called it
 * alive; it is an unconfigured server, not a product.
 */
/**
 * Entity-level link corrections, keyed by ENTITY slug.
 *
 * WHY THIS HAD TO EXIST. Entity links are INHERITED from the entity's linked
 * projects and the merge is fill-if-empty (`currentLinks.website ||
 * newLinks.website` in scripts/enrich-entities.ts), so a value inherited once
 * is never re-inherited. When the source project moves, the entity keeps the
 * dead URL forever — check-links proves it broken every day and no repair map
 * reaches it, because WEBSITE_FIXES and friends are all keyed by PROJECT slug.
 *
 * It also covers the case inheritance CANNOT reach: an organisation whose own
 * site is not any linked project's site. stellar-expert links `albedo`
 * (albedo.link) and `reflector` (reflector.network); the org's own site,
 * stellar.expert, appears on neither, so no amount of re-inheriting produces
 * it.
 *
 * Applied BEFORE the inherit merge, so an explicit fix beats both the stale
 * stored value and whatever a project would have supplied. Only add a value
 * you have actually opened — the entries below cite what the page title says.
 */
export const ENTITY_LINK_FIXES: Record<
	string,
	{
		/** A string sets the field. `null` CLEARS it — for a link with no live
		 *  replacement, where the honest state is no link rather than a dead
		 *  one. A key left out means "leave this field alone", so the three
		 *  cases stay distinguishable. */
		website?: string | null;
		github?: string | null;
		twitter?: string | null;
	}
> = {
	// 2026-09-15. Stored website was https://reflector.world/ — NXDOMAIN, and
	// inherited from the `reflector` project before that project moved to
	// reflector.network. The entity is the ORG behind albedo and reflector, and
	// its own site answers 200 titled "StellarExpert | Stellar XLM block
	// explorer and analytics platform". The github org is confirmed by albedo's
	// own repo link, github.com/stellar-expert/albedo.
	// 2026-09-15. Stored website https://slender.fi/ — NXDOMAIN. Inherited from
	// the `slender` project, whose own website field is already null. EQ Lab's
	// own site answers 200 titled "EQ LAB – Web3 & blockchain development |
	// outsource | digital consulting". The entity's github, eq-lab/slender, is
	// alive (200, "Lending protocol in Soroban") and is left alone.
	"eq-lab": { website: "https://eqlab.io" },
	// 2026-09-15. Stored website https://clickpesadebtfund.com/ — NXDOMAIN; the
	// debt-fund subdomain went away, the company did not. clickpesa.com answers
	// 200 titled "Payment Solutions for Microfinance & SMEs | Payment Gateway -
	// Tanzania".
	clickpesa: { website: "https://clickpesa.com" },
	// 2026-09-15. Stored website https://stex.xycloo.com/ — NXDOMAIN, and there
	// is no replacement to point at: xycloo.com resolves (172.234.102.247) but
	// serves nothing for that name — HTTPS fails TLSV1_UNRECOGNIZED_NAME and
	// HTTP returns 404 — and xycloo.dev does not resolve. So the field is
	// CLEARED rather than redirected: no link is true, a dead link is not.
	// Their GitHub org github.com/xycloo is alive ("Xycloo Labs") and the
	// entity's existing github link (xycloo/documents-marketplace-devenv, 200)
	// still works, so neither is touched here.
	xycloo: { website: null },
	"stellar-expert": {
		website: "https://stellar.expert",
		github: "https://github.com/stellar-expert",
	},
};

export const WEBSITE_REMOVE_DEAD: Record<string, string> = {
	// ── 2026-09-15, from improvements/quality/broken-links-packet-2026-09-15.md
	// The two LIVE project rows check-links has proved dead every day since
	// 2026-09-06. Each candidate replacement was opened, not guessed:
	//
	// gameduk — gameduk.com, www.gameduk.com, gameduk.io and gameduk.xyz all
	// NXDOMAIN. Nothing to point at.
	//   NOTE for the owner: this row is Live on a `site-liveness` basis dated
	//   2026-08-17, and the site it was based on no longer resolves. Removing
	//   the link removes that evidence. Whether the PROJECT is inactive is a
	//   status call (mark-inactive-projects.yml), deliberately not made here.
	gameduk: "https://gameduk.com/",
	// deb — the stored demo.drivedeb.com is NXDOMAIN. drivedeb.com itself is
	// NOT a replacement: https times out, http 200s to www.drivedeb.com, and
	// that page is titled "Welcome to drivedeb.com" with the same string as its
	// description and no mention of Stellar. That is a parked default page, and
	// a default page is not proof of life — the same rule page-verdict.ts
	// applies. So: removal, not a redirect to a placeholder.
	deb: "https://demo.drivedeb.com/",

	// ── 2026-09-07, second pass: four rows store a GitHub url in
	// links.website. Same free-text-in-a-typed-field shape as orgLogin,
	// github.repos[] and links.github before it — fourth field. Each repo
	// also 404s, so the value is wrong twice over.
	// a GitHub url in the WEBSITE field, and that repo 404s
	"gecko-fuzz": "https://github.com/jjjutla/geckofuzz",
	// a GitHub url in the WEBSITE field, and that repo 404s
	teken: "https://github.com/moonbite-gmbh/multisig-ui",
	// a GitHub url in the WEBSITE field, and that repo 404s
	mimoto: "https://github.com/nkoorty/mimoto",
	// a GitHub url in the WEBSITE field, and that repo 404s
	"soroban-optimistic-oracle":
		"https://github.com/stackman27/soroban-opt-oracle",
	"0xauth": "https://0xauth.co", // domain does not resolve
	adamik: "https://adamik.io", // HTTP 404
	aerochain: "https://aerochain.wingleet.com/redoc", // domain does not resolve
	apay: "https://apay.io", // HTTP 404
	arcturus: "https://arcturus-gpt.com", // domain does not resolve
	basement: "https://basement.dev", // HTTP 404
	benkiko: "https://benkiko.xyz", // domain does not resolve
	bigger: "https://biggertech.co", // "registered with gandi"
	borderdollar: "https://borderdollar.co", // HTTP 404
	bravepay: "https://bravepay.net", // domain does not resolve
	canfy: "https://canfy.net", // domain does not resolve
	chainsatlas: "https://chainsatlas.com", // HTTP 404
	cosmiclink: "https://cosmic.link", // domain does not resolve
	cosmicvote: "https://cosmic.vote", // domain does not resolve
	cryptocannoneer: "https://blockshangerous.com/cryptocannoneer", // domain does not resolve
	digicus: "https://digicus.dev", // HTTP 404
	"ea-kazi": "https://biotlabs.africa/projects/ea-kazi", // domain does not resolve
	equilibre: "https://equilibre.io", // domain does not resolve
	forge: "https://forgerpc.com", // domain does not resolve
	getpaid: "https://getpaid.africa", // domain does not resolve
	lumenaut: "https://pool.lumenaut.net", // domain does not resolve
	"lumens-for-charity": "https://lumensforcharity.tech", // domain does not resolve
	mxlet: "https://xlet.io", // domain does not resolve
	opensolar: "https://openx.solar", // domain does not resolve
	"paygo-crypto": "https://paygocrypto.io", // domain does not resolve
	ping: "https://letsping.com", // HTTP 404
	qolaq: "https://qolaq.org", // HTTP 404
	rigel: "https://rigel.link", // domain does not resolve
	skeeper: "https://skeeper.xyz", // domain does not resolve
	slender: "https://slender.fi", // domain does not resolve
	snnac: "https://snnac.me", // domain does not resolve
	"soroban-assistant": "https://soroban-assistant.herokuapp.com", // HTTP 404
	"soroban-learn": "https://sorobanlearn.com", // domain does not resolve
	sorobanide: "https://sorobanide.com", // domain does not resolve
	sorosorcerer: "https://sorosorcerer.com", // domain does not resolve
	sorscan: "https://sorscan.org", // domain does not resolve
	"stellar-global": "https://stellarglobal.community", // domain does not resolve
	"stellar-update": "https://stellarupdate.com", // default nginx welcome page — an unconfigured server, not a pro
	stellarpay: "https://stellarpay.io", // domain does not resolve
	stellarstrides: "https://stellarstrides.xyz", // domain does not resolve
	stex: "https://stex.xycloo.com", // domain does not resolve
	stride: "https://stride.social", // HTTP 404
	tribal: "https://tribal.credit", // "registered with gandi"
	vitreous: "https://vitreous.co", // domain does not resolve
	"websoroban-ide": "https://websoroban.vercel.app", // HTTP 404
	// SCF #45 seeds (sls-111, 2026-11-11): the site each SCF page gives is
	// dead, so the row is seeded without one, and owning links.website here
	// keeps enrich-scf from filling the dead site back in from the page.
	astrolabe: "https://stellar-explorer-tau.vercel.app/", // DEPLOYMENT_NOT_FOUND
	zkella: "https://www.zaiffer.org/", // HTTP 404, the apex too
};

export const WEBSITE_REMOVE: Record<string, string> = {
	// Taken over 2026-09-07: kunst21.com now serves a Chinese corporate/betting
	// site, not the SCF #9 art project. A hijacked domain must not be linked
	// from a directory row, and its 200 must never again be read as liveness.
	kunst21: "https://kunst21.com/",

	// thebluemarble.io now redirects to a casino spam page (s666com.casino).
	"the-blue-marble": "https://thebluemarble.io/",
	// Read 2026-11-04 (sls-100 review): stabble.org answers 200 on its own host
	// with "Best Crypto Casinos Canada 2026: Tested & Ranked | Stabble", a
	// gambling review site, not the stable-swap DEX the row describes. The
	// row's Live status is a separate question for the owner.
	stabble: "https://stabble.org/",
	// Same hijacked domain on a second row (slug "blue-marble", Inactive): the
	// 2026-09-01 owner call covers the domain, not the slug. Both rows point
	// at diviandecor.com / casino spam now; neither should link out.
	"blue-marble": "https://thebluemarble.io/",
	// Taken over 2026-11-12: the folded hermes row's website is its old repo
	// path, which now redirects to another account's empty repo
	// (GITHUB_LINK_REMOVE hermes says why).
	hermes: "https://github.com/orbit-cdp/hermes",
	// ── Owner call 2026-09-02 ("fix those") on the no-check triage lists. Each
	// link below is dead or no longer the project's: value-keyed to the exact
	// stored URL so a later legitimate relink is never clobbered. Status is
	// handled separately in STATUS_FIX and only where a second, independent
	// signal exists; a dead link alone never flips a status.
	// NXDOMAIN on both 1.1.1.1 and 8.8.8.8 (2026-09-02):
	aurapay: "https://somosaurapay.com/",
	"aura-pay": "https://somosaurapay.com/",
	"clickpesa-debt-fund": "https://clickpesadebtfund.com/",
	"elio-dao": "https://elio-dao.org/",
	freelii: "https://freelii.app/",
	"haciendo-stellar": "https://haciendostellar.com/",
	instantdao: "https://instantdao.io/",
	keizai: "https://keizai.dev/",
	lettuce: "https://lettucepay.io/",
	multiclique: "https://multiclique.org/",
	nicetrade: "https://nicetrade.co/",
	"onboarding-club": "https://onboarding.club/",
	prophe: "https://prophe.xyz/",
	"sgf-solutions": "https://sgfsolutions.io/",
	sorobix: "https://sorobix.xyz/",
	"stellar-ai-agent-kit": "https://stellarsandbox.dev/",
	techfiesta: "https://techfiesta.dev/",
	transfuse: "https://transfuse.network/",
	trustedplastic: "https://recyclable.credit/",
	// Registered but serving no address on either resolver (2026-09-02):
	"raum-network": "https://dex.raum.network/",
	sorobuild: "https://adapptable.dev/",
	sorostarter: "https://sorostarter.com/",
	spatium: "https://spatium.net/",
	teachmedefi: "https://teachmedefi.de/",
	transfermole: "https://transfermole.com/",
	wirecash: "https://wirecash.com/",
	// Domain taken over, for sale, or dead (fetched 2026-09-01/02):
	// redirects to expireddomains.com
	bebop: "https://bebop.cash/",
	// redirects to a HugeDomains sale page
	"stellar-battle": "https://stellarbattle.com/",
	// redirects to zero-gpt.io
	"planet-pay": "https://planetpay.io/",
	// redirects to zynta.com
	globachain: "https://globachain.com/",
	// redirects to persadaposnews.id
	grip: "https://trygrip.co/",
	// redirects to diariodelagro.cl
	uils: "https://uils.la/",
	// redirects to modnalasta.com
	blocknify: "https://blocknify.com/",
	// redirects to geo.ai
	synced: "https://synced.to/",
	// Wix 'ConnectYourDomain' error page
	"art-club": "https://artclubcard.com/",
	// 404 on GitHub Pages
	derisk: "https://derisk.carmine.finance/",
	// redirects into a GitBook editor URL
	icanproveit: "https://tims-personal-organization.gitbook.io/icanproveit",
	// serves gambling spam ('Login Bandar Togel')
	"stocken-capital": "https://stockencapital.com/",
	// posted.app is listed for sale at Porkbun
	soracle: "https://posted.app/",
	// posted.app is listed for sale at Porkbun
	sora: "https://posted.app/",
	// parked domain page
	stellarauth: "https://stellarauth.com/",
	// sls-111 seed (2026-11-11): the site SCF's page gives Principal Protocol
	// is a repository under a person's GitHub account, not the project's own
	// link. Live, so not the dead map; owning links.website here keeps
	// enrich-scf from filling it in from the page.
	"principal-protocol": "https://github.com/Mars12-dev/principal-protocol",
};

/**
 * Which registry owns which field. The list `curatedFieldsFor` applies, stated
 * once so a test can walk it instead of trusting that whoever adds the next map
 * also remembers to grant ownership — which is precisely what went wrong twice:
 * the-blue-marble's hijacked link came back nightly (2026-09-05), and 81 dead
 * links came back the same day they were removed (2026-09-07).
 *
 * A registry that WRITES a field and is absent here is a lane fight waiting to
 * happen: curate writes it, the feed sync overwrites it, and no single run's
 * idempotence check can see it because the two lanes run hours apart.
 */
export const OWNERSHIP_COVERAGE: Array<{
	map: Record<string, unknown>;
	name: string;
	field: string;
}> = [
	{
		map: DESCRIPTION_FIXES,
		name: "DESCRIPTION_FIXES",
		field: "shortDescription",
	},
	{ map: TYPES_SET, name: "TYPES_SET", field: "types" },
	{ map: TYPES_ADD, name: "TYPES_ADD", field: "types" },
	{ map: CATEGORY_SET, name: "CATEGORY_SET", field: "category" },
	{ map: STATUS_FIX, name: "STATUS_FIX", field: "status" },
	{ map: NAME_FIXES, name: "NAME_FIXES", field: "name" },
	{ map: WEBSITE_FIXES, name: "WEBSITE_FIXES", field: "links.website" },
	{ map: WEBSITE_REMOVE, name: "WEBSITE_REMOVE", field: "links.website" },
	{
		map: WEBSITE_REMOVE_DEAD,
		name: "WEBSITE_REMOVE_DEAD",
		field: "links.website",
	},
	{
		map: GITHUB_LINK_REMOVE,
		name: "GITHUB_LINK_REMOVE",
		field: "links.github",
	},
	{ map: DOCS_LINKS, name: "DOCS_LINKS", field: "links.docs" },
	{ map: GITHUB_REPOS_ADD, name: "GITHUB_REPOS_ADD", field: "github" },
	{ map: GITHUB_REPOS_SET, name: "GITHUB_REPOS_SET", field: "github" },
	{ map: GITHUB_LINK_FIX, name: "GITHUB_LINK_FIX", field: "links.github" },
	{
		map: TWITTER_LINK_FIX,
		name: "TWITTER_LINK_FIX",
		field: "links.twitter",
	},
	{ map: REBRANDS, name: "REBRANDS", field: "name" },
	{ map: REBRANDS, name: "REBRANDS", field: "shortDescription" },
	{ map: REBRANDS, name: "REBRANDS", field: "links.website" },
];
