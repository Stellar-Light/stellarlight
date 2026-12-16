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
		"Education programs, community groups, agencies, investors and content channels are not projects: listed under Community or Content, never launched or active. (Hi Fifo, Roberto Sanz, Rise In, Block by Block.)",
	"operating-company":
		"A company running its Stellar product without public code or contracts of its own (an exchange, a custodian, a neobank, an app on others' contracts) is active while its own pages offer the product. Looking only at repos and contracts missed them. (Bitso, Fireblocks.)",
	"live-on-stellar":
		"No proof on record does not mean not on Stellar: a big protocol or company live on Stellar is launched, and the work is finding its proof. (Curve, Ethena, LayerZero, Fireblocks.)",
	"eventless-use":
		"Use that emits no event still writes contract state. (Lightecho.)",
	"releases-count":
		"A project shipping releases is active even when its main branch is quiet: the work can live on branches. (Stellar Qt SDK shipped 1.1.0 on 2026-11-03 while master stopped in April 2025.)",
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

/**
 * find-active round 2 (2026-12-16): 470 Live rows nothing showed as active,
 * each measured the way its kind of project shows use, found from its own
 * site, docs, store listing, repo or ledger, and reproduced by a second
 * reader (Fable). Kind is the strongest evidence found; source is where.
 */
const ROUND_2_ACTIVE: Array<[slug: string, kind: string, source: string]> = [
	[
		"21x",
		"operating-page",
		"https://21x.eu/21x-partners-with-utila-to-connect-institutional-wallets-to-its-regulated-onchain-venue/",
	],
	[
		"57blocks",
		"repo",
		"https://github.com/57blocks/soroban-verification-service",
	],
	["agentsmith", "repo", "https://github.com/57blocks/agentsmith-contracts"],
	["agtrail", "release", "https://agtrail.agrolinking.com/web-api/version"],
	[
		"airtm",
		"operating-page",
		"https://help.airtm.com/en/support/solutions/articles/47001299341-direct-cryptocurrency-deposits",
	],
	[
		"akuna",
		"release",
		"https://apps.apple.com/gh/app/akuna-wallet/id6748705575",
	],
	[
		"alchemy",
		"repo",
		"https://github.com/alchemyplatform/docs/tree/ea51485d541936ad087fd2c6cf600d97b975d5bc/content/api-reference/stellar",
	],
	[
		"allium",
		"operating-page",
		"https://docs.allium.so/historical-data/supported-blockchains/other-ecosystems/stellar",
	],
	["alloy", "repo", "https://github.com/0xdanomite/alloy-stellar"],
	["allunity", "contract", "https://allunity.com/eurau"],
	["alterscope", "operating-page", "https://alterscope.org/"],
	["amulets", "operating-page", "https://amulets.io/"],
	["amundi", "contract", "https://public-api.spiko.io/v0/share-classes/"],
	[
		"anchorage-digital",
		"operating-page",
		"https://www.anchorage.com/assets-supported",
	],
	["anclap", "own-account", "https://api.anclap.com/.well-known/stellar.toml"],
	[
		"ankr",
		"operating-page",
		"https://www.ankr.com/docs/rpc-service/chains/chains-api/stellar/",
	],
	["archax", "contract", "https://govy.finance/"],
	["arculus", "operating-page", "https://www.getarculus.com/coin-support/"],
	["arrel", "operating-page", "https://arreltech.com/integrations"],
	["ars", "own-account", "https://api.anclap.com/.well-known/stellar.toml"],
	[
		"ascend",
		"operating-page",
		"https://ascend.gl/blog/first-institutional-repo-on-stellar/",
	],
	[
		"assay",
		"repo",
		"https://github.com/Garkuwa-Studio/assay/blob/3219c51efe04d79e270f25b20c566f222abc4b13/README.md",
	],
	["astrolabe", "repo", "https://github.com/codemelt-dev/astrolabe-be"],
	["audd", "asset", "https://audd.digital/.well-known/stellar.toml"],
	["automated-finance", "operating-page", "https://automated.finance/"],
	[
		"azza",
		"repo",
		"https://github.com/Blocverse01/azza-stellar-modules/blob/c57c9ad7e39a475f9d4d1e8dfebd0387d35c957a/README.md",
	],
	[
		"band",
		"repo",
		"https://github.com/bandprotocol/falcon/blob/e94eafcc56/relayer/chains/soroban/client.go",
	],
	["bidali", "operating-page", "https://docs.bidali.com/payment-currencies"],
	[
		"binance",
		"operating-page",
		"https://www.binance.com/bapi/capital/v1/public/capital/getNetworkCoinAll",
	],
	["bingtellar", "operating-page", "https://app.bingtellar.com/"],
	["bitgo", "operating-page", "https://www.bitgo.com/coins/stellar/"],
	[
		"bithumb",
		"operating-page",
		"https://api.bithumb.com/public/assetsstatus/XLM",
	],
	["bitstamp", "operating-page", "https://www.bitstamp.net/api/v2/currencies/"],
	[
		"bitwage",
		"operating-page",
		"https://support.bitwage.com/which-local-currencies-or-digital-currencies-can-be-received-as-outputs",
	],
	["bitwave", "operating-page", "https://www.bitwave.io/integrations/stellar"],
	["blink-labs", "release", "https://useblinkapp.com/"],
	[
		"blnt",
		"contract",
		"https://github.com/blnt-protocol/blnt-contracts-v3/blob/76901dac54db5792b8e0dc63e8be595e3a1e4388/README.md",
	],
	[
		"blockdaemon",
		"operating-page",
		"https://docs.blockdaemon.com/docs/stellar-relayer-channels-guide",
	],
	[
		"blockedenxyz",
		"operating-page",
		"https://blockeden.xyz/api-marketplace/stellar",
	],
	["blox", "operating-page", "https://blox.global/en/treasury"],
	[
		"bridge",
		"operating-page",
		"https://apidocs.bridge.xyz/get-started/guides/move-money/supported-blockchains",
	],
	[
		"bvnk",
		"operating-page",
		"https://docs.bvnk.com/bvnk/references/currencies/",
	],
	[
		"bybit",
		"operating-page",
		"https://api.bybit.com/v5/market/instruments-info?category=spot&symbol=XLMUSDT",
	],
	[
		"canary-protocol",
		"operating-page",
		"https://canary-1.gitbook.io/canary/integrate/supported-chains",
	],
	[
		"cashlink",
		"operating-page",
		"https://cashlink.de/wp-content/uploads/2026/11/PM_-Lang-Schwarz-AG-Issues-First-DLT-Based-Structured-Products-Powered-by-Cashlink-EN.pdf",
	],
	[
		"catalyx",
		"operating-page",
		"https://www.catalyx.solutions/catalyx-blockchain-manager",
	],
	["centiiv", "operating-page", "https://www.centiiv.io/"],
	[
		"cex-io",
		"operating-page",
		"https://trade.cex.io/api/spot/rest-public/get_currencies_info",
	],
	[
		"chainless",
		"operating-page",
		"https://docs.notus.team/docs/guides/bitcoin-stellar-solana.mdx",
	],
	[
		"chipper",
		"operating-page",
		"https://support.chippercash.com/en/articles/6127247-what-networks-does-chipper-cash-use-for-crypto-on-chain-transactions",
	],
	[
		"cinko",
		"operating-page",
		"https://help.cinko.io/es/articles/11535336-como-agrego-fondos-usando-usd-coin-usdc",
	],
	["cobo", "operating-page", "https://www.cobo.com/chains"],
	[
		"coca",
		"operating-page",
		"https://www.coca.xyz/post/coca-monthly-update-october-2026",
	],
	[
		"coinbase",
		"operating-page",
		"https://api.exchange.coinbase.com/currencies/XLM",
	],
	["coinme", "operating-page", "https://coinme.com/stellar-usdc"],
	[
		"coinone",
		"operating-page",
		"https://api.coinone.co.kr/public/v2/currencies/XLM",
	],
	["cosmos-pay", "repo", "https://github.com/CosmosPay/CosmosPay-Wallet"],
	[
		"crediolabs-ai",
		"repo",
		"https://github.com/untangledfinance/oz-policy-builder",
	],
	["creit-tech", "repo", "https://github.com/creit-tech"],
	[
		"cv-labs",
		"operating-page",
		"https://www.cvlabs.com/press-releases/cv-labs-unveils-elite-global-cohort-transforming-cross-border-finance",
	],
	[
		"cyberbrawl",
		"own-account",
		"https://cyberbrawl.io/.well-known/stellar.toml",
	],
	[
		"cyphras",
		"repo",
		"https://github.com/cyphras/cyphras-extension/tree/fced7763c9b7a243b1d8249626303bdcf9fa4e64",
	],
	[
		"decaf",
		"release",
		"https://apps.apple.com/us/app/decaf-wallet/id1616564038",
	],
	["digitpay-finance", "operating-page", "https://digitpay.finance/"],
	["dogstar", "operating-page", "https://dogstarcoin.com/"],
	["dune", "operating-page", "https://docs.dune.com/llms.txt"],
	["earnbit", "operating-page", "https://earnbit.com/"],
	["ebioro", "release", "https://ebioro.com/"],
	["elsa", "operating-page", "https://docs.borderlesspayments.xyz/"],
	["empowch", "own-account", "https://shaheen.money/.well-known/stellar.toml"],
	["eurckobo", "own-account", "https://mykobo.co/.well-known/stellar.toml"],
	["eurs", "operating-page", "https://stasis.net/"],
	["exaion", "operating-page", "https://crypto.exaion.com/protocols/stellar"],
	["extractor", "operating-page", "https://www.extractor.live/"],
	[
		"fastbuka",
		"release",
		"https://apps.apple.com/ng/app/choppaddi/id6761775761",
	],
	["figo", "operating-page", "https://spendfigo.com/fund-with-crypto"],
	["flashback", "repo", "https://github.com/flashbacknetwork/FlashbackClient"],
	[
		"fordefi",
		"operating-page",
		"https://docs.fordefi.com/user-guide/work-with-dapps/stellar-dapps.md",
	],
	["freedom-pay-wallet", "release", "https://freedompaywallet.com/"],
	["friendbot", "operating-page", "https://friendbot.stellar.org/"],
	["fystack", "repo", "https://github.com/fystack/stellar-wallet"],
	[
		"gaian",
		"repo",
		"https://github.com/Gaian-Network/gaian-stellar-integration/tree/1f623762ebc5e27fd6bf166c2c865c6e3a73f6a8",
	],
	[
		"gate-io",
		"operating-page",
		"https://api.gateio.ws/api/v4/spot/currencies/XLM",
	],
	["goldsky", "operating-page", "https://docs.goldsky.com/chains/stellar"],
	["greeppay", "release", "https://apps.apple.com/app/id6748326073"],
	[
		"halborn",
		"operating-page",
		"https://www.halborn.com/audits?ecosystem=Stellar",
	],
	[
		"hitz-protocol",
		"contract",
		"https://github.com/skyhitz/hitz-gravity/blob/991a77a9b8/README.md",
	],
	[
		"horizon-as-a-service",
		"repo",
		"https://github.com/withObsrvr/stellar-ingest",
	],
	[
		"hot-protocol",
		"contract",
		"https://github.com/hot-dao/omni-sdk/blob/ead5c13236a03a911f77a6c7b383482872b88ce7/src/bridge-stellar/index.ts",
	],
	[
		"houdiniswap",
		"release",
		"https://docs.houdini.com/changelog/release-notes",
	],
	[
		"htx",
		"operating-page",
		"https://api.huobi.pro/v2/reference/currencies?currency=xlm",
	],
	["hubble", "repo", "https://github.com/stellar/stellar-dbt-public"],
	[
		"humanitylink",
		"operating-page",
		"https://humanity.link/enable-pos-privacy-policy/",
	],
	[
		"ibis",
		"operating-page",
		"https://docs.usaibis.com/es/glosario/networks-and-stablecoins",
	],
	[
		"inferara",
		"repo",
		"https://github.com/inferara/soroban-ret/tree/46616e1c3e",
	],
	["infstones", "operating-page", "https://infstones.com/api"],
	["interlinked", "operating-page", "https://inl.one/"],
	["janus-henderson", "contract", "https://docs.centrifuge.io/llms-full.txt"],
	["jetpad", "release", "https://jetpad.finance/"],
	["k2-lend", "contract", "https://docs.k2lend.com/contracts.md"],
	["kaiko", "contract", "https://onchain.kaiko.com/api/stellar/data"],
	["kalien", "repo", "https://github.com/kalepail/kalien/tree/032c6222b8"],
	[
		"kenanga",
		"operating-page",
		"https://kenangainvestors.com.my/data/editor/2026/Article%20-%204E%20Journazine%20-%20Tokens%20of%20Trust.pdf",
	],
	[
		"keystone",
		"repo",
		"https://github.com/KeystoneHQ/keystone3-firmware/commit/2b007a299b",
	],
	[
		"klever",
		"release",
		"https://play.google.com/store/apps/details?id=finance.klever.bitcoin.wallet",
	],
	[
		"kotani-pay",
		"operating-page",
		"https://documentation.kotanipay.com/v3/api-reference/onramp/create",
	],
	[
		"kraken",
		"operating-page",
		"https://api.kraken.com/0/public/Assets?asset=XLM",
	],
	["kucoin", "operating-page", "https://api.kucoin.com/api/v3/currencies/XLM"],
	[
		"kuvarsend",
		"repo",
		"https://github.com/KuvarPay/kuvarsend-stellar/blob/32709c4ec53a30e0d56516142ae3e2751560003a/README.md",
	],
	["ledgerstax", "operating-page", "https://ledgers.tax/"],
	[
		"lemon",
		"operating-page",
		"https://help.lemon.me/es/articles/5579116-que-red-selecciono-para-recibir-crypto",
	],
	[
		"lightsail-network-quasar",
		"operating-page",
		"https://quasar.lightsail.network/",
	],
	["lomi", "repo", "https://github.com/lomiafrica/stellar"],
	[
		"loop",
		"own-account",
		"https://loopfinance.io/_expo/static/js/web/__common-914c179cd19e7c5863d5c262f3fe9f56.js",
	],
	["lumexo", "release", "https://lumexo.io/"],
	["lumoscore", "repo", "https://github.com/razarizv1/lumoscore"],
	["lumx", "operating-page", "https://docs.lumx.io/changelog"],
	["m1x-global", "asset", "https://usdm1.com/.well-known/stellar.toml"],
	[
		"manatee-wallet",
		"repo",
		"https://github.com/lightsail-network/manatee-wallet/commit/d0c21e3f6f7a286551bcb6e1cbb873303cc723c5",
	],
	[
		"marketnode",
		"operating-page",
		"https://www.marketnode.com/knowledge/marketnode-secures-investment-from-stellar-development-foundation",
	],
	["mercuryo", "operating-page", "https://api.mercuryo.io/v1.6/lib/currencies"],
	[
		"merkl",
		"operating-page",
		"https://docs.merkl.xyz/merkl-mechanisms/non-evm/stellar",
	],
	[
		"merkle-science",
		"operating-page",
		"https://www.merklescience.com/platform/onchain-pulse",
	],
	[
		"meru",
		"operating-page",
		"https://getmeru.com/help/es/articles/14502213-que-criptomonedas-y-redes-puedo-usar-para-depositar-en-meru",
	],
	[
		"mesh",
		"operating-page",
		"https://docs.meshconnect.com/resources/supported-tokens.md",
	],
	["metamask", "release", "https://github.com/MetaMask/connect-stellar"],
	[
		"mobula-labs",
		"operating-page",
		"https://docs.mobula.io/blockchains/stellar.md",
	],
	["moonpay", "operating-page", "https://www.moonpay.com/buy/xlm"],
	[
		"mpcvault",
		"repo",
		"https://github.com/mpcvault/mpcvaultapis/tree/595147ae16d1023ac40d298255ae51be02671b15",
	],
	[
		"near-intents",
		"own-account",
		"https://docs.near-intents.org/llms-full.txt",
	],
	["neftwerk", "repo", "https://github.com/Neftwerk/mpg-web.neftwerk"],
	["nirium", "repo", "https://github.com/nirium-protocol/nirium"],
	[
		"nobak",
		"release",
		"https://nobak-desktop-updates.hacksur.workers.dev/latest",
	],
	[
		"nodies",
		"operating-page",
		"https://docs.nodies.app/overview/supported-blockchains",
	],
	["novatti", "asset", "https://www.audd.digital/.well-known/stellar.toml"],
	[
		"onboard",
		"operating-page",
		"https://docs.onboard.xyz/guides/product-features/supported-stablecoins",
	],
	[
		"onekey",
		"repo",
		"https://github.com/onekeyhq/app-monorepo/tree/923d2f36b8/packages/kit-bg/src/vaults/impls/stellar",
	],
	["onfinality", "operating-page", "https://onfinality.io/en/networks/stellar"],
	[
		"orion",
		"repo",
		"https://github.com/lightgatehq/lidapters/tree/0c186214e9655cd627bb6e0c220f186e702999ab",
	],
	["ottersec", "operating-page", "https://osec.io/audits/"],
	[
		"owlting",
		"operating-page",
		"https://anchor.owlpay.com/.well-known/stellar.toml",
	],
	["palremit", "operating-page", "https://www.palremit.com/"],
	[
		"paltalabs",
		"repo",
		"https://github.com/paltalabs/the-strategists/tree/c1de13430f07c68a1e7d898bf4b777cd45de9cfe",
	],
	[
		"para",
		"release",
		"https://github.com/getpara/examples-hub/blob/fbd1922ee7bb91bc627092112b1700b972cc02bd/web/with-react-nextjs/signer-stellar-sdk/package.json",
	],
	["paxos", "asset", "https://docs.paxos.com/guides/stablecoin/pyusd/mainnet"],
	["payqin", "release", "https://apps.apple.com/app/id1397872810"],
	["payrit", "operating-page", "https://payrit.com/"],
	["pen", "own-account", "https://api.anclap.com/.well-known/stellar.toml"],
	[
		"piggy-wallet",
		"operating-page",
		"https://www.piggywallet.app/terms-conditions",
	],
	[
		"predicate",
		"repo",
		"https://github.com/predicatelabs/predicate-contracts/tree/01a52d4dac577b19896f083cf8f436906f42bce5/soroban",
	],
	[
		"principal",
		"contract",
		"https://github.com/principal-protocol-org/dapp/blob/d063ccc09d9c7a42af1c04c2594884697af39d0e/config/manifests/mainnet.json",
	],
	[
		"privy",
		"operating-page",
		"https://docs.privy.io/recipes/tempo/stellar-deposit-address",
	],
	[
		"public-node",
		"operating-page",
		"https://publicnode.org/.well-known/stellar.toml",
	],
	["pyth", "contract", "https://docs.pyth.network/pro/contract-addresses.mdx"],
	["quicknode", "operating-page", "https://www.quicknode.com/chains/stellar"],
	["rahat", "repo", "https://github.com/rahataid/rahat-platform"],
	[
		"rain",
		"operating-page",
		"https://www.rain.xyz/resources/moneygram-card-goes-live-on-rain",
	],
	["reyts", "asset", "https://reyts.com/.well-known/stellar.toml"],
	[
		"rubic",
		"repo",
		"https://github.com/Cryptorubic/rubic-app/commit/17a5d23a274963f32b504edab4f411825f85922c",
	],
	[
		"sava",
		"release",
		"https://play.google.com/store/apps/details?id=app.getsava.mobile",
	],
	["scorechain", "operating-page", "https://www.scorechain.com/sitemap.xml"],
	[
		"script3",
		"repo",
		"https://github.com/script3/auctioneer-bot/tree/717bd62929493bb5d77800096f7da9d8fde4995e",
	],
	[
		"seevcash",
		"release",
		"https://apps.apple.com/gh/app/seevcash-pay-request-money/id6444502519",
	],
	[
		"seidar",
		"repo",
		"https://github.com/seidar-hq/seidar/tree/1cd602dc65ee3567611b7be7da2aba740ccef7f9",
	],
	["sly", "operating-page", "https://docs.getsly.ai/settlement/stellar"],
	["smol", "release", "https://smol.xyz/"],
	["soneso", "repo", "https://soneso.com"],
	[
		"soroban-domains",
		"contract",
		"https://app.sorobandomains.org/chunk-2GV6BX2U.js",
	],
	[
		"soroban-governor",
		"contract",
		"https://github.com/script3/soroban-governor-ui/blob/0e23b7690d74957d718ef27e08fb5c3c5348b1d5/public/governors/governors-mainnet.json",
	],
	[
		"sorobuild",
		"repo",
		"https://github.com/SoroBuild/sorobuild-ide/commit/26bbc92670fe75f69681369f78f5beee13804a29",
	],
	[
		"sorted",
		"release",
		"https://apps.apple.com/hk/app/sorted-wallet/id6802289348",
	],
	[
		"space-and-time",
		"operating-page",
		"https://www.spaceandtime.io/blog/scan-and-analyze-stellar-blockchain-data-with-space-and-time",
	],
	[
		"squid-router",
		"operating-page",
		"https://docs.squidrouter.com/api-and-sdk-integration/chain-integration-guides/stellar-integration.md",
	],
	[
		"steexp",
		"repo",
		"https://github.com/chatch/stellarexplorer/tree/ede03138bf9a2c4656114042242f475bb131eeaf",
	],
	["stellar-atlas", "repo", "https://github.com/stellar-atlas/StellarAtlas"],
	[
		"stellar-dashboard",
		"repo",
		"https://github.com/stellar/dashboard/tree/ef63509883",
	],
	[
		"stellar-defi-dune-dashboards",
		"repo",
		"https://github.com/paltalabs/stellar-defi-dune-dashboard",
	],
	[
		"stellar-defi-hub",
		"contract",
		"https://stellardefihub.com/assets/index-DqOYP1vN.js",
	],
	[
		"stellar-disbursement-platform-sdp",
		"repo",
		"https://github.com/stellar/stellar-disbursement-platform-backend",
	],
	["stellar-harness", "repo", "https://github.com/devodii/stellar-harness"],
	["stellar-index", "repo", "https://github.com/Stellar-Index/StellarIndex"],
	[
		"stellar-oracle-shield",
		"repo",
		"https://github.com/sunzu-lab/stellar-oracle-shield",
	],
	["stellar-scaffold", "repo", "https://github.com/stellar-scaffold/cli"],
	[
		"stellarbeat",
		"repo",
		"https://github.com/withObsrvr/stellarbeat/blob/0ef5774cdeea7c72eda99fb28049d67359d25273/README.md",
	],
	[
		"stellarguard",
		"operating-page",
		"https://stellarguard.me/.well-known/stellar.toml",
	],
	["stellarport", "operating-page", "https://stellarport.io/"],
	["stronghold", "contract", "https://gateway.stronghold.co/bridge"],
	["sub-rosa", "repo", "https://github.com/karagozemin/Sub-Rosa"],
	["surgepay", "own-account", "https://surgepay.tech/.well-known/stellar.toml"],
	["syklo", "operating-page", "https://syklo.io/"],
	["synced", "release", "https://synced.to/"],
	["sytemap", "own-account", "https://sytemap.com/land-tokenization/"],
	["tender", "own-account", "https://tender.cash/.well-known/stellar.toml"],
	[
		"tinkazo",
		"contract",
		"https://github.com/nema1502/tinkazo/blob/10b1917a26c08aa311fd8203bf2dba6359b3278f/src/stellar/deployments.json",
	],
	["tipper", "operating-page", "https://tipper.lat/creadores"],
	[
		"token-terminal",
		"operating-page",
		"https://tokenterminal.com/explorer/projects/stellar",
	],
	["tokeshare", "contract", "https://tokeshare.co/stellar/metrics"],
	[
		"tradable",
		"contract",
		"https://doc.tradable.xyz/product-docs/smart-contract-addresses",
	],
	[
		"trezor",
		"repo",
		"https://github.com/trezor/trezor-firmware/tree/b1772fd96069ce272fa4d1f07596a09ec94a5979/core/src/apps/stellar",
	],
	["txbfi", "operating-page", "https://txbfi.com/"],
	["ultra-stellar", "release", "https://apps.apple.com/app/id1404357892"],
	[
		"uniblock",
		"operating-page",
		"https://docs.uniblock.dev/reference/jsonrpc/stellar-soroban/stellar-overview.md",
	],
	[
		"upbit",
		"operating-page",
		"https://api.upbit.com/v1/market/all?is_details=true",
	],
	["usdc-swap", "operating-page", "https://usdcswap.com/api/cctp/chains/"],
	["usdm1", "asset", "https://usdm1.com/.well-known/stellar.toml"],
	["usdy", "asset", "https://ondo.finance/.well-known/stellar.toml"],
	[
		"utoken",
		"release",
		"https://play.google.com/store/apps/details?id=network.utoken.app",
	],
	[
		"validation-cloud",
		"operating-page",
		"https://www.validationcloud.io/stellar",
	],
	["varial", "repo", "https://github.com/stellar/freighter"],
	[
		"veridise",
		"operating-page",
		"https://veridise.com/audits-archive/company/tokenforge/waterfall-distribution-2026-09-10/",
	],
	["vesseo", "release", "https://apps.apple.com/app/id1514223107"],
	["vnx", "asset", "https://vnx.io/transparency"],
	[
		"walletconnect",
		"operating-page",
		"https://docs.walletconnect.com/payments/wallets/token-chain-support/stellar-support",
	],
	[
		"webacy-inc",
		"operating-page",
		"https://docs.webacy.com/supported-blockchains.md",
	],
	[
		"whalehub",
		"own-account",
		"https://whalehub-1.gitbook.io/whalehub/technical/chain-information",
	],
	["whitebit", "operating-page", "https://whitebit.com/api/v4/public/assets"],
	[
		"wirex-pay",
		"contract",
		"https://docs.wirexapp.com/docs/retail-environments.md",
	],
	[
		"wowmax",
		"repo",
		"https://github.com/wowmax-exchange/wowmax-stellar-contracts",
	],
	[
		"xbid-ai",
		"contract",
		"https://github.com/xbid-ai/xbid-ai-escrow/blob/cd1c5ad89fe498cccb2e330ee5f9b290770262d9/README.md",
	],
	["xlmsh", "operating-page", "https://xlm.sh/"],
	[
		"xycloo-labs",
		"repo",
		"https://github.com/xycloo/zephyr-vm/commit/a2c742e7ab4aa3e2aa1ee7e1fd52c9720a7da776",
	],
	[
		"yieldxyz",
		"repo",
		"https://github.com/stakekit/widget/tree/1d3fa2d3c0/packages/widget/src/services/wallet/internal/adapters/stellar",
	],
	["ylds", "asset", "https://www.ylds.com/.well-known/stellar.toml"],
	[
		"zebec",
		"release",
		"https://docs.zebec.io/developer-docs/sdks/streaming-sdk/stellar-streaming-sdk",
	],
	[
		"zenith-protocols",
		"contract",
		"https://github.com/zenith-protocols/zenex-docs/blob/f7c5d50c19b404b375c2104036e7f7ff3bfee97f/docs/deployments.md",
	],
	["zynta", "operating-page", "https://zynta.com/"],
];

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
	{
		slug: "stellar-qt-sdk",
		active: true,
		launched: true,
		rule: "releases-count",
		why: "Releases 1.0.5 (2026-10-26) and 1.1.0 (2026-11-03) on its own GitHub releases page, cut from work branches; master's last commit is 2025-04-11. Our 2026-12-16 Inactive call read master only and was wrong.",
		source: "https://github.com/bnogalm/stellarqtsdk/releases",
	},
	{
		slug: "baf",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Education and community organization, not a product on Stellar. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "block-by-block",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Only link is a Spotify show page (title read today: Block by Block). It is a podcast hosted by the SDF CEO, content not a product. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "cryptoconexin",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "CryptoConexion is a crypto media and education outlet. StellarEdu is a course for developers, not a product on Stellar. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "dapp-world",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "An education platform; its Stellar entry is a learning track (course content), not a product on Stellar. The site also no longer resolves. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "dfs-ventures",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "dfs.vc home, portfolio and lab pages read 2026-12-15: a venture firm and research lab, no Stellar product offered. GitHub org dfsventures: duluth (newest commit 2026-12-11) is a portfolio management. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "easya",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Education and hackathon organizer, not a Stellar product. If Stellar Light wants to keep it, its Stellar content is the challenges track, not an app. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "encode-club",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Encode Club is an education and hackathon community. The listed item is a course series, not a product on Stellar. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "galactictalk",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A community discussion forum, which is content, not a product. It is still online with a few user posts a year. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "guava",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Guava Global is a service agency, not a product on Stellar. Its own site names no Stellar work today. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "haciendo-stellar",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Media and education, not a product. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "myosin",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Myosin is a growth agency that has done work for Stellar, not a product on Stellar. The site is current but names Stellar only in passing. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "noticias-trading",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Education and content, not a product on Stellar. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "rise-in",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Rise In is a developer education and hackathon platform. It is busy with Stellar programs right now, but it is education, not a product on Stellar. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "rwa-foundation",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Nonprofit education, research and news site about real-world assets across all chains. Its only product, the WALLY NFT collection, says it is still in development and names no chain. No Stellar. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "soroban-academy",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "An online course platform (Soroban smart contract courses by Creit Tech). Education, not a product. It also looks taken down. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "starmaker-latam",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A community and ambassador group, not a product. It should not count toward Live project activity. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "stellar-ambassador-program",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A community and education program, not a product. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "stellar-global",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A community Discord server, not a product on Stellar. It is alive as a community. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "stellarprodev",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "An education platform, which is content, and it has not launched either. No Stellar product or code of its own. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "stellarx-ph",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Row describes a developer education and community program (workshops, roadshows, demo nights) in the Philippines. Only link is an X account. Education and community, not a product. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "teachmedefi",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A crypto news and education account, not a Stellar product. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "tellus-cooperative",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Tellus is a community and education cooperative for Latin America (newsletter, Stellar Academy, workshops). Its newsletter is current and it has a testnet-only open source tool updated 2026-09-12. It. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "the-starship-soroban",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "An education course (gamified Soroban lessons in Turkish and English), not a product. Nothing to read for activity. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "venalabs",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "An education platform with Stellar and Soroban courses. Content, not a Stellar product. The site itself is live. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "web3dev",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "A study group on Discord is education, not a project. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "womenbiz",
		active: false,
		launched: false,
		notAProject: true,
		rule: "not-a-project",
		why: "Education community that ran a Stellar bootcamp. Not a product. (owner: list under Community or Content, 2026-12-16)",
	},
	{
		slug: "ballast-re",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Development is recent, but no mainnet product has shipped. If the directory counts testnet builds with fresh commits as active, this row flips to active on the repo item. (owner-approved, 2026-12-16)",
	},
	{
		slug: "bluechip",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Bluechip rates stablecoins in general, but its Stellar product (Stellar stablecoin ratings, wallet rating tool) exists only as an SCF award. SCF money is not activity. (owner-approved, 2026-12-16)",
	},
	{
		slug: "bullring-finance",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "The trade payments business is live, but none of its own readable pages name Stellar. The Anchor Platform and USDC-on-Stellar claim in the listing is not backed by anything Bullring publishes today.. (owner-approved, 2026-12-16)",
	},
	{
		slug: "cryptomate",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "The company runs other products, but its Stellar product (MoneyGram cash to card via USDC) is still in build. Its own toml, updated 2026-12-10, says the mainnet wallet does not exist yet. Recheck. (owner-approved, 2026-12-16)",
	},
	{
		slug: "domipago",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "The fiat remittance service runs, but its Stellar product was only ever a pitch in a README. No Stellar code or Stellar feature shipped that we can see. (owner-approved, 2026-12-16)",
	},
	{
		slug: "forestio",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Our description says it plans to tokenize forestry data. Nothing on its site shows a Stellar product. (owner-approved, 2026-12-16)",
	},
	{
		slug: "gladius",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Gladius only ever deployed to testnet: the mainnet deployment ids are empty, the site offers sandbox demos and a waitlist, and code stopped in July 2024. (owner-approved, 2026-12-16)",
	},
	{
		slug: "koul",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Koul runs on Stellar testnet only. No mainnet product has shipped. Development looks recent. (owner-approved, 2026-12-16)",
	},
	{
		slug: "latch",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Heavy development, but the product has not shipped. The site FAQ says 'We are preparing Latch for mainnet' and asks visitors to join the waitlist. Repos are active (commits this week), so it is. (owner-approved, 2026-12-16)",
	},
	{
		slug: "metafyed",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Metafyed runs RWA deals elsewhere, but its Stellar product was announced as in development in Oct 2025 and no own source shows it shipped. Marketplace could not be read (502). (owner-approved, 2026-12-16)",
	},
	{
		slug: "metrik",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Only link is a Vercel demo whose bundle points at Stellar testnet only; no mainnet contract or public repo found. (owner-approved, 2026-12-16)",
	},
	{
		slug: "movantis",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Movantis is a working payments company, but its Stellar rail is announced as planned (2026-10-28), not shown live. If an integration announcement inside 180 days is enough, this flips to active;. (owner-approved, 2026-12-16)",
	},
	{
		slug: "muney",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Muney's live product runs on Polygon; its own page says the Stellar corridor is not live yet. Ibis's front-end names MUNEY as a provider, but that is Ibis's code. (owner-approved, 2026-12-16)",
	},
	{
		slug: "nebulavrf",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Testnet only, no mainnet deployment named, and no commit in the last 10 months. (owner-approved, 2026-12-16)",
	},
	{
		slug: "nuvant-technologies",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Developer docs exist and a sandbox (sandbox.nuvante.io) is offered, but the Stellar side is testnet only. The Stellar setup guide (client-rendered at nuvante.io/developers/docs/guides/chains/stellar). (owner-approved, 2026-12-16)",
	},
	{
		slug: "paystreme",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Paystreme is an unreleased product of MyWalletGuru LLC (same company as the wallet-guru row). (owner-approved, 2026-12-16)",
	},
	{
		slug: "paywit",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Its own docs say today: Paywit is on sandbox, on the Stellar testnet with test USDC, and mainnet is coming. No mainnet product has shipped, so the Live label does not hold yet. (owner-approved, 2026-12-16)",
	},
	{
		slug: "satellite",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Still a beta waitlist with no live app found and no Stellar product named. (owner-approved, 2026-12-16)",
	},
	{
		slug: "sorostarter",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Only test-network builds were ever published: the dapp and contracts point at Futurenet and name no mainnet contract. Work stopped in April 2025 and every domain is down, so no product appears to. (owner-approved, 2026-12-16)",
	},
	{
		slug: "tracee",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "A consulting firm. Its only Stellar product is a testnet build its own page calls not in production. No mainnet product found. The firm itself is operating and the testnet work is recent. (owner-approved, 2026-12-16)",
	},
	{
		slug: "warmancer",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "The Warmancer web game is live but plays off-chain; its Stellar side was only ever shown on testnet. The developer is still writing Stellar code (Unity toolkit, 2026-09-17), but that is a separate. (owner-approved, 2026-12-16)",
	},
	{
		slug: "ziriz",
		active: false,
		launched: false,
		rule: "launch-needs-product",
		why: "Only an alpha on Stellar testnet has ever been offered (backend api-ziriz-testnet-v2.paras.id). No mainnet contract or product is named anywhere, and contract work stopped in August 2024. (owner-approved, 2026-12-16)",
	},
	...ROUND_2_ACTIVE.map(
		([slug, kind, source]): ActiveGoldenCase => ({
			slug,
			active: true,
			why: `find-active round 2, 2026-12-16: ${kind}, reproduced by a second reader.`,
			source,
		}),
	),
];
