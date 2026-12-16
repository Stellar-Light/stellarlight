/**
 * Projects whose answer to "active now?" is known. Every change to the
 * observed-active rule (src/lib/lifecycle-metrics.ts) is read against this
 * list before a number goes out: the snapshot lane prints how many agree and
 * each miss. A miss means the rule or our links are wrong, never the case.
 * Add a case whenever a call is corrected, with who decided it and on what.
 */
/**
 * The rules the cases pin, each learned from a mistake we made. A rule with no
 * case is a wish: every rule names the case that caught it.
 */
export const GOLDEN_RULES = {
	"token-move":
		"Anyone holding a token can move it: a transfer is not the project acting. New supply or an operation the issuer sends is. (BRL kept moving after nTokens discontinued it.)",
	"inactive-wins":
		"A status a person set to Inactive is not reversed by any signal. (Skyhitz, Orbit.)",
	"tvl-alone":
		"Money sitting in a contract does not make a project active on its own. (DeFa, untouched since May.)",
	"quiet-company":
		"A live company's asset is active when its issuer acts, however little the token moves. (Franklin's gBENJI, WisdomTree.)",
	"launch-needs-product":
		"Launched needs a shipped product: a released app, a working web app or a mainnet deployment. An imported or unverified status is not evidence, and commits on an unshipped product are development. (Ben Wallet, Live since the Lumen Loop import.)",
	"dead-site":
		"A product whose domain is gone, parked or serving a starter template is not active. (Spatium, Freelii, Sorosan.)",
	"not-a-project":
		"Education and content channels are not projects: never published as one, never launched or active. (Hi Fifo, Roberto Sanz.)",
	"operating-company":
		"A company running its Stellar product without public code or contracts of its own (an exchange, a custodian, a neobank, an app on others' contracts) is active while its own pages offer the product. Looking only at repos and contracts missed them. (Bitso, Fireblocks.)",
	"live-on-stellar":
		"No proof on record does not mean not on Stellar: a big protocol or company live on Stellar is launched, and the work is finding its proof. (Curve, Ethena, LayerZero, Fireblocks.)",
	"eventless-use":
		"Use that emits no event still writes contract state. (Lightecho.)",
} as const;
export type GoldenRule = keyof typeof GOLDEN_RULES;

export interface ActiveGoldenCase {
	slug: string;
	active: boolean;
	/** Whether it ever shipped a product: set where the answer is known, since
	 * a wrong one moves every retention denominator. */
	launched?: boolean;
	/** Not a project at all: it must not be published as one. */
	notAProject?: true;
	/** The rule this case pins, when it pins one. */
	rule?: GoldenRule;
	why: string;
	/** The primary source the answer rests on, when one page shows it. */
	source?: string;
}

export const ACTIVE_GOLDEN: ActiveGoldenCase[] = [
	// A live company's asset is active even when it moves little.
	{
		slug: "franklin-templeton",
		active: true,
		launched: true,
		rule: "quiet-company",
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
		launched: true,
		rule: "quiet-company",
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
		launched: true,
		rule: "live-on-stellar",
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
	{
		slug: "stable-sea",
		active: true,
		launched: true,
		rule: "operating-company",
		why: "Stable Sea Terminal added Stellar on 2026-12-15: USDC on Stellar into WisdomTree's tokenized funds and back (owner, 2026-12-16).",
		source:
			"https://www.stablesea.com/blog/stable-sea-terminal-adds-native-stellar-support-letting-institutions-move-from-usdc-to-tokenized-money-market-funds-onchain",
	},
	{
		slug: "lucent",
		active: true,
		why: "On mainnet now: its contracts were written in the day to 2026-12-16 and starUSD has holders (owner, 2026-12-16).",
		source: "https://starusd.xyz/",
	},
	{
		slug: "range",
		active: true,
		why: "Released v1.7.55 of its Data and Risk APIs on 2026-12-15, with Stellar covered (owner, 2026-12-16).",
		source: "https://docs.range.org/resources/changelog.md",
	},
	// Anyone can move a token: holders moving a dead project's coin is not the
	// project acting.
	{
		slug: "brl",
		active: false,
		launched: true,
		rule: "token-move",
		why: "nTokens' own site says the BRL token is discontinued, with no redemption for reais after 1 Jan 2026; holders still move it.",
	},
	{
		slug: "fxdao",
		active: false,
		launched: true,
		rule: "token-move",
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
		rule: "inactive-wins",
		why: "Marked Inactive after a check; a contract event later does not reverse that.",
	},
	{
		slug: "orbitcdp",
		active: false,
		rule: "inactive-wins",
		why: "Marked Inactive after a check; a repo commit later does not reverse that.",
	},
	// From our notes, 2026-12-16. Owner calls on the FxDAO coins.
	{
		slug: "usdx",
		active: false,
		rule: "token-move",
		why: "Holders still move USDx; FxDAO is not operating (owner, 2026-12-15).",
	},
	{
		slug: "eurx",
		active: false,
		rule: "token-move",
		why: "Holders still move EURx; FxDAO is not operating (owner, 2026-12-15).",
	},
	{
		slug: "gbpx",
		active: false,
		rule: "token-move",
		why: "Holders still move GBPx; FxDAO is not operating (owner, 2026-12-15).",
	},
	// From our find-active check of 2026-12-15: each found by one model and
	// re-checked against its source by another. Asset-only finds count only when
	// the issuer itself sent an operation within 180 days.
	{
		slug: "alula",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-10-27: alula (Soroban contracts and SDK, linked from alula.finance footer).",
		source: "https://alula.finance/",
	},
	{
		slug: "balanced-network",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-11: bnUSD (Stellar).",
		source:
			"https://github.com/balancednetwork/balanced-network-interface/blob/c8bf2ed00012ddee2bf00c2e2116f004b4f95d7e/packages/xwagmi/src/constants/xChains.ts",
	},
	{
		slug: "boss-pay",
		active: true,
		why: "Our check of 2026-12-15 found release activity on 2026-11-30: BOSS Money Transfer (App Store id1169518032, IDT Global Processing Services).",
		source:
			"https://apps.apple.com/us/app/boss-money-transfer-send-cash/id1169518032",
	},
	{
		slug: "cara7",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-11-26: Cara7-on-Stellar (auto ABS tokenization platform on Stellar).",
		source:
			"https://github.com/CARA7org/Cara7-on-Stellar/blob/b61405edff3410ca8bbb3fcf29166862a7af4add/README.md",
	},
	{
		slug: "centrifuge",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-15: deJTRSY.",
		source: "https://centrifuge.io/.well-known/stellar.toml",
	},
	{
		slug: "clickspesa",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2022-12-19: ClickPesa SEP-6 demo.",
		source:
			"https://github.com/ClickPesa/sep-6-demo/blob/2fa411483be093d859b8e8027784b6b4b3ba8837/index.ts",
	},
	{
		slug: "coindisco",
		active: true,
		why: "Our check of 2026-12-15 found release activity on 2026-12-04: Coindisco: Buy & Sell Crypto (iOS id6445888906 and Android com.coindisco, seller Coindisco.",
		source: "https://coindisco.com/",
	},
	{
		slug: "coins-ph",
		active: true,
		why: "Our check of 2026-12-15 found release activity on 2026-12-10: Coins app (App Store id972324049, linked from coins.ph).",
		source: "https://www.coins.ph/",
	},
	{
		slug: "crebit-pay",
		active: true,
		why: "Our check of 2026-12-15 found release activity on 2026-09-09: Crebit: Fast Global Payments (iOS, id6755078024, seller Crebit Pay, Inc.).",
		source:
			"https://apps.apple.com/us/app/crebit-fast-global-payments/id6755078024",
	},
	{
		slug: "crypto-link",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-07-05: Crypto Link Discord bot (stellar-sdk 6.1.1), branch release-candidate/rc01.",
		source:
			"https://github.com/crypto-link-payments/crypto-link/tree/f66586fe4574c9e91fac492f848f41ec93d4e760",
	},
	{
		slug: "eara",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-12-11: Eara Stellar Suite (Soroban contracts, API, admin and investor apps).",
		source:
			"https://github.com/LUNARxy/Eara-Stellar-Suite/blob/2a5a6a9fe786783288020b73bab28be2ae334378/README.md",
	},
	{
		slug: "eurau",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-08: EURAU on Stellar (SEP-41), Mainnet Address.",
		source: "https://allunity.com/eurau",
	},
	{
		slug: "fermah-pay",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-10-21: fermah-pay-stellar.",
		source: "https://github.com/fermah-xyz/fermah-pay-stellar/tree/17e4d0a9b0",
	},
	{
		slug: "fewticket",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-10-23: fewticket-stellar-bridge (Stellar USDC payment bridge, stellar-sdk ^13.3.0).",
		source:
			"https://github.com/Few-Digital-Services/fewticket-stellar-bridge/blob/2e8be79144/package.json",
	},
	{
		slug: "figure",
		active: true,
		why: "Its issuer sent a invoke host function on 2026-12-11 (Horizon); found in our check of 2026-12-15.",
		source:
			"https://horizon.stellar.org/accounts/GAC7MOPTQLQUM3KC24AW4GHS3RLF72LPEZO54AH7EZ6TSMGRB5SOAVH3/operations?order=desc",
	},
	{
		slug: "glo-dollar",
		active: true,
		why: "Its issuer sent a payment on 2026-10-06 (Horizon); found in our check of 2026-12-15.",
		source:
			"https://horizon.stellar.org/accounts/GBBS25EGYQPGEZCGCFBKG4OAGFXU6DSOQBGTHELLJT3HZXZJ34HWS6XV/operations?order=desc",
	},
	{
		slug: "honey-coin",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-15: HoneyCoin Stellar account (ACCOUNTS and SIGNING_KEY in crypto.honeycoin.app stellar.toml).",
		source: "https://crypto.honeycoin.app/.well-known/stellar.toml",
	},
	{
		slug: "humantech",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-10-02: Relay ID mobile (Stellar native wallet and Stellar disbursements, @stellar/stellar-base 15.",
		source: "https://github.com/holonym-foundation/relay-id-mobile",
	},
	{
		slug: "legasi",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-07-03: Legasi Private On-Chain Audit Layer.",
		source:
			"https://github.com/legasicrypto/stellar-zk-private-audit/blob/f034ecbaeb273453f2ae1b9da922568c90a963d3/README.md",
	},
	{
		slug: "lend",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-11-13: op_token for the Stellar chain entry in Lend's app data (listed beside its Ethereum, Arbit.",
		source: "https://app.lend.xyz/",
	},
	{
		slug: "lightecho",
		active: true,
		rule: "eventless-use",
		why: "Our check of 2026-12-15 found contract activity on 2026-11-24: Lightecho oracle, PRODUCTION base XLM.",
		source:
			"https://github.com/bp-ventures/lightecho-stellar-oracle/blob/08a6e45605/README.md",
	},
	{
		slug: "linq",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-11-20: linq-stellar (Go service on github.com/stellar/go-stellar-sdk v0.7.1, SEP code).",
		source:
			"https://github.com/Rinku-Labs/linq-stellar/blob/563ea91246a96a2f631642d3bd52ce895fca08c4/go.mod",
	},
	{
		slug: "lucent",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-15: Lucent trove_manager (mainnet).",
		source: "https://app.starusd.xyz/assets/index-B9Z3gCNE.js",
	},
	{
		slug: "lumenswap",
		active: true,
		launched: true,
		rule: "operating-company",
		why: "Its swap app answers on lumenswap.io (read 2026-12-16). LSP trades do not count: anyone can trade a token.",
		source: "https://lumenswap.io/swap",
	},
	{
		slug: "matrixdock",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-09-04: RWA-Contracts (xaum-stellar folder, soroban-sdk 23 XAUm token and minter).",
		source:
			"https://github.com/matrixdock-rwa/RWA-Contracts/tree/c6eb71f5a87011a1a7c1fc5071f72cfbd08ea7e5/xaum-stellar",
	},
	{
		slug: "mgusd",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-15: MGUSD Stellar Asset Contract.",
		source: "https://mgusd.moneygram.com/.well-known/stellar.toml",
	},
	{
		slug: "ngnc",
		active: true,
		why: "Its issuer sent a payment on 2026-08-18 (Horizon); found in our check of 2026-12-15.",
		source:
			"https://horizon.stellar.org/accounts/GASBV6W7GGED66MXEVC7YZHTWWYMSVYEY35USF2HJZBLABLYIFQGXZY6/operations?order=desc",
	},
	{
		slug: "pagfinance",
		active: true,
		why: "Its issuer sent a payment on 2026-11-19 (Horizon); found in our check of 2026-12-15.",
		source:
			"https://horizon.stellar.org/accounts/GDD3ZAU3GHMI44VCMXED2JHJ6ZBO33GQGXAJPNMTASIC24ZMNSQYNPRF/operations?order=desc",
	},
	{
		slug: "pods",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-10-06: Deframe Privy integration (executes strategies as EVM, Solana or Stellar transactions, @st.",
		source:
			"https://github.com/pods-finance/deframe-privy-integration/blob/9624158c944594c53c868ce91c298aed1f6c1205/src/components/Strategies/executeStrategyTx.ts",
	},
	{
		slug: "prism",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-10-28: Prism USTRY DeFindex vault.",
		source:
			"https://github.com/HeylmStoned/ustry-hodl-strategy/blob/7c6ea9df85b584ed8ae03e5800c4dc9b690c6335/DEPLOYED.md",
	},
	{
		slug: "proofbridge",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-12-14: ProofBridge contracts (stellar/ Soroban workspace, soroban-sdk 30).",
		source:
			"https://github.com/Explore-Beyond-Innovations/proofbridge-contracts/tree/5739e742a7711c1a03a8bad4bdd2c898f28555bc/stellar",
	},
	{
		slug: "reapp",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-10-21: ackrate-protocol-contracts (REAPP Soroban contracts).",
		source:
			"https://github.com/ackrate/ackrate-protocol-contracts/blob/366a77e02cc40a71ea850e981d56667788d6b3aa/README.md",
	},
	{
		slug: "sentora",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-15: Sentora XLM vault (Stellar DeFi Hub, provider sentora).",
		source: "https://stellardefihub.com/assets/index-DqOYP1vN.js",
	},
	{
		slug: "solv-protocol",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-15: xSolvBTC.",
		source: "https://solv.finance/.well-known/stellar.toml",
	},
	{
		slug: "spiko",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-15: EUTBL token.",
		source:
			"https://github.com/spiko-tech/stellar-contracts/blob/776ed77c05b4e36eed1b9cfac3f7b896d594071e/address/production.json",
	},
	{
		slug: "stallion",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-11-10: Stallion frontend (stellar-sdk 15, stellar-wallets-kit, lib/stellar/contract.ts).",
		source:
			"https://github.com/stallionsassemble/stallion-frontend/tree/1d21477d866fd85a67be9e1dc031f20277b83e16",
	},
	{
		slug: "stbl",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-11-27: USST (Stellar Mainnet deployed contracts table).",
		source: "https://docs.stbl.com/llms-full.txt",
	},
	{
		slug: "trustswap",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-07-27: Team Finance Stellar staking contract.",
		source:
			"https://stellar.team.finance/_next/static/chunks/6391-98a8200767962b09.js",
	},
	{
		slug: "turbolong",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-10-27: Turbolong (Blend leverage strategy contracts, frontend, landing page).",
		source:
			"https://github.com/Dgetsylver/turbolong/tree/3543e37aa45a85cc1719f4925c149277079607f6",
	},
	{
		slug: "upesa",
		active: true,
		why: "Its issuer sent a clawback on 2026-11-11 (Horizon); found in our check of 2026-12-15.",
		source:
			"https://horizon.stellar.org/accounts/GCDNWCWHLMROXHK4ELDALCADJRBNRINS4PRBAFXVCVDD3YNRSWIIOQQP/operations?order=desc",
	},
	{
		slug: "usdt0",
		active: true,
		why: "Its issuer sent a set options on 2026-07-26 (Horizon); found in our check of 2026-12-15.",
		source:
			"https://horizon.stellar.org/accounts/GATISXX6BZ6NC7IKQBY37CJD4SOZL3CYZJWXEDG6JVIY4WBS6KXJHN6Q/operations?order=desc",
	},
	{
		slug: "vaquita",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-14: Vaquita badges (vaquita-badges).",
		source:
			"https://github.com/vaquita-labs/stellar/blob/3c5c41d/docs/deliverables/README.md",
	},
	{
		slug: "vottun",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-10-23: neutral-agent-pay (x402 payment rail and fiat settlement on Stellar, Soroban contracts pay.",
		source:
			"https://github.com/vottunio/neutral-agent-pay/blob/34f2078cf7fc09138def53cdca0ad463f660d302/contracts/payment-controls/Cargo.toml",
	},
	{
		slug: "xbull",
		active: true,
		why: "Our check of 2026-12-15 found release activity on 2026-12-01: xBull Wallet v2 web app (open beta, passkeys).",
		source:
			"https://github.com/Creit-Tech/Stellar-Wallets-Kit/blob/09b18918d7/packages/modules/wallets/xbull-v2.ts",
	},
	{
		slug: "zarf",
		active: true,
		why: "Our check of 2026-12-15 found contract activity on 2026-12-12: Zarf JWK Registry (mainnet).",
		source: "https://docs.zarf.to/resources/deployed-contracts/",
	},
	{
		slug: "zkella",
		active: true,
		why: "Our check of 2026-12-15 found repo activity on 2026-11-13: ZKELLA (Soroban confidential finance contracts, soroban-sdk 27, SDK).",
		source: "https://github.com/zkella-org/zkella",
	},
	// Newest evidence over 180 days old in the same check, or our availability
	// checks found the product gone.
	{
		slug: "agnostic",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-02-23 (repo: stellar-pipelines (Galexie to ClickHouse pipelines for ledgers, events, trades)), over 180 days old.",
		source:
			"https://github.com/agnosticeng/stellar-pipelines/blob/95888abbb8fa85da127110611ebd8f3eaa034c01/README.md",
	},
	{
		slug: "anchainai",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2024-06-26 (repo: AnChain.AI Stellar smart contracts catalog (Soroban NFT, SBT, auction, crowdfund), over 180 days old.",
		source: "https://github.com/anchainai/anchain-stellar-contracts",
	},
	{
		slug: "arcane",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-12-02 (contract: Arcane Stellar Pay private address registry (testnet)), over 180 days old.",
		source: "https://stellar-pay.arcane.finance/",
	},
	{
		slug: "beamable",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-01-22 (repo: Stellar-Project (Stellar integration for Beamable Unity, Unreal and HTML5 games)), over 180 days old.",
		source: "https://github.com/beamable/Stellar-Project/tree/2a19b89527",
	},
	{
		slug: "bigger",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-05-23 (repo: template-stellar-smart-contract), over 180 days old.",
		source: "https://github.com/bigger-tech/template-stellar-smart-contract",
	},
	{
		slug: "cash-abroad",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-08-06 (repo: public-cashabroad-hackathon-defindex-back), over 180 days old.",
		source:
			"https://github.com/CashAbroad/public-cashabroad-hackathon-defindex-back",
	},
	{
		slug: "chaincerts",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2024-05-08 (repo: chaincerts-smart-contracts (Soroban vault, VC issuance and deployer contracts)), over 180 days old.",
		source:
			"https://github.com/kommitters/chaincerts-smart-contracts/blob/3c47194aa2/README.md",
	},
	{
		slug: "clear",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2024-07-19 (repo: Clear liquidity pool contract (Soroban)), over 180 days old.",
		source:
			"https://github.com/borderless-payments/clear-liquidity-pool-contract",
	},
	{
		slug: "coala-pay",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-07-21 (repo: coala-pay-weather-oracle (Soroban weather oracle)), over 180 days old.",
		source:
			"https://github.com/pellartech/coala-pay-weather-oracle/tree/6b30585f45",
	},
	{
		slug: "decentrio",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-12-11 (repo: Sorobook (Soroban indexer)), over 180 days old.",
		source: "https://github.com/decentrio/sorobook",
	},
	{
		slug: "defa-invoicemate",
		active: false,
		rule: "tvl-alone",
		why: "The newest activity our check of 2026-12-15 found is 2026-05-06 (contract: DEFA_LP_M_TOKEN_CONTRACT_ID (Medium Risk Pool)), over 180 days old.",
		source: "https://app.imdefa.com/",
	},
	{
		slug: "elixir-stellar-sdk",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-06-03 (repo: Elixir Stellar SDK), over 180 days old.",
		source: "https://github.com/kommitters/stellar_sdk",
	},
	{
		slug: "equitx",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-12-11 (contract: EquitX asset admin contract (mainnet, set and upgrade asset contracts)), over 180 days old.",
		source: "https://app.equitx.com/",
	},
	{
		slug: "excellar",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-09-16 (repo: excellar-contracts (Soroban token and vault)), over 180 days old.",
		source: "https://github.com/excellar-labs/excellar-contracts",
	},
	{
		slug: "freelii",
		active: false,
		rule: "dead-site",
		why: "The newest activity our check of 2026-12-15 found is 2025-07-28 (repo: Freelii core (USDC business bank account)), over 180 days old.",
		source: "https://github.com/freelii/freelii-core",
	},
	{
		slug: "frost-implementation",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-12-11 (repo: threshold_stellar (FROST threshold signing for Stellar)), over 180 days old.",
		source:
			"https://github.com/Fiono11/threshold_stellar/commit/65f7df1ba958c915fa76ade4e80ab2ed507e41c0",
	},
	{
		slug: "governance-modules-library",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-05-15 (repo: gov-modules-demos), over 180 days old.",
		source:
			"https://github.com/BlockScience/gov-modules-demos/blob/571633df29918084abd0b5394e789c2e528ba127/README.md",
	},
	{
		slug: "grantpicks",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-03-10 (repo: GrantPicks), over 180 days old.",
		source: "https://github.com/PotLock/grantpicks",
	},
	{
		slug: "hedgepay",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-08-31 (repo: stellar_toml), over 180 days old.",
		source: "https://github.com/hedgepayapp/stellar_toml",
	},
	{
		slug: "hito-wallet",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-01-17 (repo: hito-firmware-rust (Hito hardware wallet firmware, has a Stellar signer module)), over 180 days old.",
		source:
			"https://github.com/mishabunte/hito-firmware-rust/tree/c2656bae96/rust-firmware/src/crypto/libcrypt0pro/stellar",
	},
	{
		slug: "infinity-wallet",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-09-25 (repo: infinitywallet (deprecation notice, the target of infinitywallet.io)), over 180 days old.",
		source: "https://github.com/infinitywallet/infinitywallet",
	},
	{
		slug: "investar",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-04-23 (repo: InveStar Wallet on Stellar (stellar-sdk, Horizon, DEX swap, anchor ramp)), over 180 days old.",
		source: "https://github.com/farihanrahman/investar/blob/2ff7dff/README.md",
	},
	{
		slug: "k3-labs",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-05-12 (repo: K3 Stellar data contract (oracle example used in K3 docs)), over 180 days old.",
		source:
			"https://docs.k3-labs.com/introduction/stellar-blockchain/deploying-and-writing-to-a-stellar-smart-contract-oracle-example",
	},
	{
		slug: "katagames",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2022-05-27 (repo: experimental-demos (holds a Stellar bridge console demo, tag009/niobe-essai.py)), over 180 days old.",
		source:
			"https://github.com/pyved-solution/experimental-demos/blob/6cfae21/tag009/niobe-essai.py",
	},
	{
		slug: "kwickbit",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-02-12 (repo: mercury-indexer-asset-price-estimator (Rust, Stellar token ids, Mercury indexer)), over 180 days old.",
		source: "https://github.com/kwickbit/mercury-indexer-asset-price-estimator",
	},
	{
		slug: "liquidsfi",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-05-18 (repo: liquidsfi-contracts), over 180 days old.",
		source: "https://github.com/liquidsfi/liquidsfi-contracts/tree/6a4f31af16",
	},
	{
		slug: "lumen-later",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-02-13 (repo: lumen-later), over 180 days old.",
		source: "https://github.com/lumenlater/lumen-later",
	},
	{
		slug: "outbounder",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-11-29 (repo: anchor-go (Stellar anchor protocol API client)), over 180 days old.",
		source: "https://github.com/tryoutbounder/anchor-go/tree/4c4934a34d",
	},
	{
		slug: "perun",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-01-20 (repo: perun-stellar-backend (go-perun backend for Stellar)), over 180 days old.",
		source:
			"https://github.com/perun-network/perun-stellar-backend/commit/d4f1eb0e52",
	},
	{
		slug: "php-anchor-sdk",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-03-29 (repo: PHP Anchor SDK), over 180 days old.",
		source:
			"https://github.com/argo-navis-dev/php-anchor-sdk/blob/03822cbc8ae5b46fe5f2208f93d1d6a7db7fac91/composer.json",
	},
	{
		slug: "poma",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2024-10-29 (repo: stellar-api-docs (docs for a Stellar API server: send-stellar and similar routes), over 180 days old.",
		source:
			"https://github.com/poma-protocol/stellar-api-docs/blob/30e2a62/README.md",
	},
	{
		slug: "reclaim",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-01-27 (repo: stellar-sdk-onchain-integration), over 180 days old.",
		source:
			"https://github.com/reclaimprotocol/stellar-sdk-onchain-integration/tree/d030400f41",
	},
	{
		slug: "rehoboth",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-04-30 (repo: Easy Escrow SDK), over 180 days old.",
		source: "https://github.com/Rehoboth-Finance/easy-escrow",
	},
	{
		slug: "renesis",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-03-17 (contract: TRADER_PUB in the dex.renesis.fi mainnet config (Renesis Stellar DEX Vaults)), over 180 days old.",
		source: "https://dex.renesis.fi/assets/index-CwOzhaAP.js",
	},
	{
		slug: "saw",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-05-15 (repo: formal-verso (Formal Verification for Soroban)), over 180 days old.",
		source: "https://github.com/GaloisInc/formal-verso",
	},
	{
		slug: "siborg",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-12-27 (repo: SiBorg Stellar contracts (Soroban dsponsor suite)), over 180 days old.",
		source: "https://github.com/siborg-ads/stellar-contracts",
	},
	{
		slug: "silicore",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2024-06-18 (repo: Stellar Anchor Directory (Silicore prototype)), over 180 days old.",
		source:
			"https://github.com/ilanklim/EasyA_Hackathon/blob/b3a362a1be0a365df685995f0db2a2311b569992/server.js",
	},
	{
		slug: "soroban-hub",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-09-04 (repo: SorobanHub-app (webapp to manage and monitor Soroban contracts)), over 180 days old.",
		source: "https://github.com/Creit-Tech/SorobanHub-app/commit/946dabb1e9",
	},
	{
		slug: "soroban-resource-usage-reporter",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-12-23 (repo: Stellar resource usage report (@stellar/stellar-sdk 14.4.3)), over 180 days old.",
		source: "https://github.com/57blocks/stellar-resource-usage-report",
	},
	{
		slug: "sorobanhooks",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-06-15 (repo: aptopia-wallet (Programmable Smart Wallet On Stellar, fork of stellar/freighter)), over 180 days old.",
		source: "https://github.com/sorobanhooks/aptopia-wallet/commit/c8c6d02742",
	},
	{
		slug: "spydra",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-03-18 (repo: OnchainID for Stellar (Soroban, ERC734/735 in Rust)), over 180 days old.",
		source: "https://github.com/spydra-tech/onchainid/blob/785e4b9/README.md",
	},
	{
		slug: "stellar-ai-agent-kit",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-03-26 (repo: stellar-mcp (MCP generator, SDK, agent templates for Soroban)), over 180 days old.",
		source: "https://github.com/JoseCToscano/stellar-mcp/tree/28d70bf039",
	},
	{
		slug: "stellar-metamask",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-07-08 (repo: StellarSnap (Stellar wallet snap for MetaMask)), over 180 days old.",
		source: "https://github.com/paulfears/StellarSnap/commit/5f367312c1",
	},
	{
		slug: "stellar-razor-and-blazor-suite",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-05-18 (repo: Pakana Stellar Razor Components), over 180 days old.",
		source: "https://github.com/lockb0x-llc/pakana-stellar-razor-components",
	},
	{
		slug: "stellot",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2026-03-02 (repo: Stellot), over 180 days old.",
		source:
			"https://github.com/stanbar/stellot/blob/1350c1d13bf425f91375bb9fc4ebb38e2142c65f/web/wrangler.toml",
	},
	{
		slug: "verseprop",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-12-05 (repo: soroban-sc), over 180 days old.",
		source: "https://github.com/The-Brookes-Project/soroban-sc",
	},
	{
		slug: "web3-antivirus",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2025-05-02 (release: Web3 Antivirus Chrome extension (linked from web3antivirus.io)), over 180 days old.",
		source:
			"https://chromewebstore.google.com/detail/web3-antivirus/inejiiekmjkmphgjjehhcmkpjncboodn",
	},
	{
		slug: "xycloans",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2024-12-09 (repo: xycloans), over 180 days old.",
		source: "https://github.com/xycloo/xycloans/tree/d9a7ae163e",
	},
	{
		slug: "zentra",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2024-01-20 (repo: tide-streaming), over 180 days old.",
		source: "https://github.com/tosinshada/tide-streaming",
	},
	{
		slug: "zilt",
		active: false,
		why: "The newest activity our check of 2026-12-15 found is 2024-10-13 (repo: Zilt (mobile money to USDC ramp, Next.js with stellar-sdk)), over 180 days old.",
		source: "https://github.com/tomrowbo/zilt/blob/27bcbaf/README.md",
	},
	{
		slug: "spatium",
		active: false,
		rule: "dead-site",
		why: "Our availability check of 2026-11-11: The operator's domain no longer resolves: spatium.net has no address record. Its last archived copy (2025-04-04), which links the record's X handle, offered a Bitcoin wallet and a wallet SDK and links no store listing.",
		source: "https://spatium.net/",
	},
	{
		slug: "sentit",
		active: false,
		why: "Our availability check of 2026-11-11: sentit.io now runs a waitlist for tokenized Nigerian government debt on ERC-20 tokens; it links no app and does not name Stellar.",
		source: "https://sentit.io/",
	},
	{
		slug: "freelii",
		active: false,
		why: "Our availability check of 2026-11-11: The operator's domain no longer resolves: freelii.app, the site its GitHub org names, is NXDOMAIN. The org links no app and its last push was 2025-07-28.",
		source: "https://freelii.app",
	},
	{
		slug: "bebop",
		active: false,
		why: "Our availability check of 2026-11-11: No website on record; x.com/bebopcash showed 'This account doesn't exist'; the linked repo (an escrow contract, last push 2024-11-14) links no app.",
		source: "https://x.com/bebopcash",
	},
	{
		slug: "ben-wallet",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Our availability check of 2026-11-11: The docs say early Android builds ship as APKs under GitHub Releases, and no wallet release is published there; myben.xyz is a pre-launch waitlist ('Almost there! .. we'll let you know when it's ready'), with no app yet.",
		source: "https://myben.gitbook.io/ben-platform/releases.md",
	},
	// The 11 rows Live on an unverified basis, read 2026-12-16.
	{
		slug: "sorosan",
		active: false,
		rule: "dead-site",
		why: "sorosan-dapp.vercel.app serves the Next.js starter page, and its repos were last pushed in Feb 2024 (read 2026-12-16).",
		source: "https://github.com/Sorosan",
	},
	{
		slug: "lumenshade",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Its website on record is its SCF page and its GitHub org has no public repos: no shipped product (read 2026-12-16).",
		source: "https://github.com/amonprivacy",
	},
	{
		slug: "posted-app",
		active: false,
		rule: "dead-site",
		why: "posted.app is a parked domain (read 2026-12-16).",
		source: "http://posted.app/",
	},
	{
		slug: "stellar-pulse",
		active: false,
		rule: "dead-site",
		why: "stellarpulse.app does not answer over https or http (read 2026-12-16).",
		source: "https://stellarpulse.app/",
	},
	{
		slug: "hi-fifo",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A YouTube education channel, not a project (owner, 2026-12-16).",
	},
	{
		slug: "roberto-sanz",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A YouTube education playlist, not a project (owner, 2026-12-16).",
	},
	{
		slug: "roberto-sanz-criptomonedas",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A Spanish-language YouTube education channel, not a project (owner, 2026-12-16).",
	},
	// Owner calls, 2026-12-16: live on Stellar, each measured its own way.
	{
		slug: "bitso",
		active: true,
		launched: true,
		rule: "operating-company",
		why: "Bitso offers USDC deposits and withdrawals on Stellar on its own page; a private exchange shows no code (owner, 2026-12-16).",
		source: "https://bitso.com/blog/usdc-stellar/",
	},
	{
		slug: "fireblocks",
		active: true,
		launched: true,
		rule: "operating-company",
		why: "Fireblocks supports Stellar for custody: its supported-assets page lists XLM (owner: live on Stellar, 2026-12-16).",
		source: "https://www.fireblocks.com/supported-assets",
	},
	{
		slug: "layerzero",
		active: true,
		launched: true,
		rule: "live-on-stellar",
		why: "LayerZero's endpoint on Stellar carries USDT0 and USDe across chains (owner: live on Stellar, 2026-12-16).",
		source: "https://metadata.layerzero-api.com/v1/metadata/deployments",
	},
	{
		slug: "ethena",
		active: true,
		launched: true,
		rule: "live-on-stellar",
		why: "About $605k of USDe on Stellar, with new supply bridged in on 2026-11-07, 2026-11-20 and 2026-11-21 (owner: live on Stellar, 2026-12-16).",
		source: "https://stablecoins.llama.fi/stablecoin/146",
	},
];
