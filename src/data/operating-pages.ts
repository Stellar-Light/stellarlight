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
		slug: "airtm",
		url: "https://help.airtm.com/en/support/solutions/articles/47001285570-how-to-transfer-usdc-from-billy-wallet-to-airtm-stellar-network-",
		match: "Network = Stellar",
		what: "Airtm help article: deposit USDC to Airtm on the Stellar network",
	},
	{
		slug: "ankr",
		url: "https://www.ankr.com/docs/rpc-service/chains/chains-api/stellar/",
		match: "Stellar API is available on",
		what: "Ankr RPC docs: its Stellar API",
	},
	{
		slug: "asgcard",
		url: "https://asgcard.dev/openapi.json",
		match: "x402 with USDC on Stellar mainnet",
		what: "ASG Card API spec: cards paid by x402 USDC on Stellar mainnet (find-active round 4, 2026-12-16).",
	},
	{
		slug: "axis",
		url: "https://axis.markets/",
		match: "Mainnet Live",
		what: "AXIS orderbook DEX home page: mainnet live (find-active round 4, 2026-12-16).",
	},
	{
		slug: "balance",
		url: "https://balance.ca/",
		match: "Stellar Assets",
		what: "Balance custody home page: Stellar and Stellar assets custodied (find-active round 4, 2026-12-16).",
	},
	{
		slug: "bim-exchange",
		url: "https://exchange.bim.finance/swap",
		match: "Stellar wallet",
		what: "BIM Exchange swap app: connect a Stellar wallet (false-positive audit, 2026-12-16).",
	},
	{
		slug: "bitso",
		url: "https://api.bitso.com/v3/ticker/?book=xlm_usd",
		match: '"book":"xlm_usd"',
		what: "Bitso's own API: the XLM/USD order book it runs today (audit 2026-12-16: a blog announcement is not the product).",
	},
	{
		slug: "blaze",
		url: "https://docs.blaze.money/",
		match: "USDC on Stellar, Ethereum, and Polygon",
		what: "Blaze docs: USDC on Stellar (false-positive audit, 2026-12-16).",
	},
	{
		slug: "cex-io",
		url: "https://trade.cex.io/api/spot/rest-public/get_currencies_info",
		match: '"currency":"XLM"',
		what: "CEX.IO spot currencies: XLM deposits and withdrawals",
	},
	{
		slug: "crebit-pay",
		url: "https://docs.crebitpay.com/openapi-partner.json",
		match: "polygon/base/stellar are opt-in",
		what: "Crebit Pay partner API: Stellar settlement (false-positive audit, 2026-12-16).",
	},
	{
		slug: "crypto-com",
		url: "https://api.crypto.com/exchange/v1/public/get-instruments",
		match: "XLM_USD",
		what: "Crypto.com Exchange instruments: XLM_USD (false-positive audit, 2026-12-16).",
	},
	{
		slug: "ctx",
		url: "https://cards402.com/",
		match: "Live on Stellar mainnet",
		what: "Cards402 by CTX: live on Stellar mainnet (find-active round 4, 2026-12-16).",
	},
	{
		slug: "digibank",
		url: "https://digibankar.com/api/v1/translations",
		match: "Activate Stellar Disbursement Platform for mass payments",
		what: "Digibank app strings: Stellar Disbursement Platform for mass payments (find-active round 4, 2026-12-16).",
	},
	{
		slug: "elementpay",
		url: "https://www.elementpay.net/",
		match: ">Stellar</span>",
		what: "Element Pay home page: Stellar among its networks (false-positive audit, 2026-12-16).",
	},
	{
		slug: "fiatsend",
		url: "https://developer.fiatsend.com/",
		match: "no Stellar wallet is connected for",
		what: "Fiatsend developer docs: Stellar wallet payouts (false-positive audit, 2026-12-16).",
	},
	{
		slug: "fireblocks",
		url: "https://www.fireblocks.com/supported-assets",
		match: "XLM",
		what: "Fireblocks' supported-assets page lists XLM as a native asset.",
	},
	{
		slug: "getblock",
		url: "https://getblock.io/nodes/xlm/",
		match: "Launch payment and remittance apps on Stellar",
		what: "GetBlock Stellar RPC node page (false-positive audit, 2026-12-16).",
	},
	{
		slug: "hana",
		url: "https://www.hanawallet.io/",
		match: "Every chain below is live in the Hana Chrome extension",
		what: "Hana Wallet home page: live chains, Stellar among them (false-positive audit, 2026-12-16).",
	},
	{
		slug: "ibis",
		url: "https://docs.usaibis.com/es/glosario/networks-and-stablecoins",
		match: "Stellar</td>",
		what: "Ibis docs: the networks its stablecoins run on, Stellar among them",
	},
	{
		slug: "interlinked",
		url: "https://inl.one/",
		match: "committed through a Soroban smart contract on the Stellar network",
		what: "Interlinked home page",
	},
	{
		slug: "k3-labs",
		url: "https://docs.k3-labs.com/introduction/stellar-blockchain",
		match: "Why Use Stellar on K3",
		what: "K3 Labs docs: Stellar on K3",
	},
	{
		slug: "kryptos",
		url: "https://kryptos.io/integrations/stellar",
		match: "Connect Stellar with Kryptos",
		what: "Kryptos Stellar integration page (false-positive audit, 2026-12-16).",
	},
	{
		slug: "lumen-loop",
		url: "https://lumenloop.com/",
		match: "Stellar Ecosystem News",
		what: "Lumen Loop home page (false-positive audit, 2026-12-16).",
	},
	{
		slug: "lumenswap",
		url: "https://lumenswap.io/swap",
		match: "Decentralized Exchange on Stellar",
		what: "Lumenswap's swap app answers on its own domain.",
	},
	{
		slug: "myaza",
		url: "https://docs.myaza.co/",
		match: "across Ethereum, Solana, Polygon, TRON, Stellar",
		what: "Myaza docs: Stellar among its networks (false-positive audit, 2026-12-16).",
	},
	{
		slug: "nownodes",
		url: "https://nownodes.io/nodes/stellar-xlm",
		match: "Stellar (XLM) nodes and RPC explorer",
		what: "NOWNodes Stellar node page (false-positive audit, 2026-12-16).",
	},
	{
		slug: "nulucre-agents",
		url: "https://agents.nulucre.com/.well-known/x402",
		match: "/v2/reputation/stellar/:address",
		what: "Nulucre agents x402 manifest: Stellar reputation endpoint (find-active round 4, 2026-12-16).",
	},
	{
		slug: "peerpesa",
		url: "https://docs.peerpesa.co/supported-currencies",
		match: "onramps and offramps on Stellar and Celo",
		what: "PeerPesa docs: ramps on Stellar (false-positive audit, 2026-12-16).",
	},
	{
		slug: "pretium",
		url: "https://docs.xwift.africa/networks",
		match: "STELLAR",
		what: "Pretium (Xwift) docs: supported networks (false-positive audit, 2026-12-16).",
	},
	{
		slug: "principal-protocol",
		url: "https://principalmarket.fi/",
		match: "Live on Stellar Mainnet",
		what: "Principal home page: live on Stellar mainnet (find-active round 4, 2026-12-16).",
	},
	{
		slug: "range",
		url: "https://stellar.range.org/",
		match: "Every transaction into the Stellar ecosystem",
		what: "Range's Stellar cross-chain explorer (false-positive audit, 2026-12-16).",
	},
	{
		slug: "ripio",
		url: "https://app.ripio.com/api/v3/public/rates/?country=AR",
		match: '"ticker":"XLM_ARS"',
		what: "Ripio public rates: XLM/ARS (false-positive audit, 2026-12-16).",
	},
	{
		slug: "sikadesk",
		url: "https://api.sikadesk.com/.well-known/stellar.toml",
		match: "Public Global Stellar Network ; September 2015",
		what: "Sikadesk anchor stellar.toml on mainnet (false-positive audit, 2026-12-16).",
	},
	{
		slug: "stable-sea",
		url: "https://www.stablesea.com/blog/stable-sea-terminal-adds-native-stellar-support-letting-institutions-move-from-usdc-to-tokenized-money-market-funds-onchain",
		match: "Stellar",
		at: "2026-12-15",
		what: "Stable Sea's announcement: Stable Sea Terminal supports Stellar, USDC into WisdomTree's tokenized funds and back.",
	},
	{
		slug: "stellarx",
		url: "https://www.stellarx.com/markets",
		match: "including Bitcoin, ETH, XLM",
		what: "StellarX markets page",
	},
	{
		slug: "velo",
		url: "https://www.velo.org/warp",
		match: "live on BSC and Stellar",
		what: "Velo Warp bridge page",
	},
	{
		slug: "volta-circuit",
		url: "https://voltacircuit.com",
		match: "Post-quantum ready on Stellar",
		what: "Volta Circuit home page (false-positive audit, 2026-12-16).",
	},
	{
		slug: "xbull",
		url: "https://wallet.xbull.io/",
		match: "The Stellar Pro Wallet",
		what: "xBull's web wallet (v2, passkeys) answers on its own domain; its build is dated 2026-12-01.",
	},
	// 2026-12-16 find-active round 2: found from each row's own site, docs,
	// store listing or ledger, then reproduced by a second reader.
	{
		slug: "21x",
		url: "https://21x.eu/21x-partners-with-utila-to-connect-institutional-wallets-to-its-regulated-onchain-venue/",
		match: "With Stellar already a live and important network on 21X",
		at: "2026-11-18",
		what: "21X press release: Utila partnership, initial use case on Stellar",
	},
	{
		slug: "21x",
		url: "https://21x.eu/technology/",
		match:
			"21X operates on the Polygon proof-of-stake network and the Stellar network",
		what: "21X technology page",
	},
	{
		slug: "21x",
		url: "https://21x.eu/21x-achieves-multi-chain-milestone-as-trading-and-settlement-system-goes-live-on-stellar/",
		match:
			"has today announced that it is officially live on the Stellar network",
		at: "2026-05-06",
		what: "21X goes live on Stellar (launch announcement)",
	},
	{
		slug: "akuna",
		url: "https://www.akunawallet.com/support",
		match: "directly from another Stellar-compatible digital wallet",
		what: "Akuna Wallet support FAQ",
	},
	{
		slug: "alchemy",
		url: "https://www.alchemy.com/docs/reference/stellar-api-quickstart",
		match: "How to get started building on Stellar and using the JSON-RPC API",
		what: "Stellar API Quickstart",
	},
	{
		slug: "allium",
		url: "https://docs.allium.so/historical-data/supported-blockchains/other-ecosystems/stellar",
		match: "Our Stellar data includes the following schemas and tables",
		what: "Allium Stellar data catalog",
	},
	{
		slug: "allium",
		url: "https://docs.allium.so/changelog/deprecated-stellar-v1",
		match:
			"Allium has re-built its Stellar raw and enriched datasets directly from the",
		at: "2026-07-10",
		what: "Allium changelog: Stellar Horizon to RPC migration (v2)",
	},
	{
		slug: "alterscope",
		url: "https://alterscope.org/",
		match: "Live on Stellar and Ethereum.",
		what: "Alterscope home page",
	},
	{
		slug: "amulets",
		url: "https://amulets.io/",
		match: "Polygon, Base, BNB Chain, and Stellar",
		what: "Amulets home FAQ: USDC on Stellar supported",
	},
	{
		slug: "amundi",
		url: "https://int.media.amundi.com/article/spiko-and-amundi-introduce-safo",
		match: "The shareholder register is hosted on Ethereum and Stellar",
		at: "2026-03-19",
		what: "Amundi press release: Spiko and Amundi introduce SAFO",
	},
	{
		slug: "anchorage-digital",
		url: "https://www.anchorage.com/assets-supported?a2765e42_page=7",
		match: "Stellar Lumens",
		what: "Anchorage Digital supported assets list",
	},
	{
		slug: "anchorage-digital",
		url: "https://www.anchorage.com/assets-supported?a2765e42_page=5",
		match: "MoneyGram on Stellar",
		what: "Anchorage supported assets, MoneyGram on Stellar",
	},
	{
		slug: "anchorage-digital",
		url: "https://www.anchorage.com/press-room/anchorage-digital-supports-custody-for-tokenized-cetes-etherfuses-tokenized-mexican-government-debt-on-stellar",
		match:
			"Anchorage Digital Supports Custody for Tokenized CETES, Etherfuse's Tokenized Mexican Government Debt on Stellar",
		at: "2026-06-15",
		what: "Custody for tokenized CETES on Stellar",
	},
	{
		slug: "archax",
		url: "https://archax.com/api/v1/blog/articles/archax-announces-govy-on-the-stellar-network-bringing-its-perpetual-tokenised-government-bill-product-to-the-eurozone",
		match:
			"today announced \u20acGOVY, a euro-denominated version of its perpetual tokenised government bill product, on the Stellar network",
		at: "2026-10-28",
		what: "Archax announces euro GOVY on the Stellar network",
	},
	{
		slug: "arrel",
		url: "https://arreltech.com/integrations",
		match: "DAPL supports Ethereum, Bitcoin, Stellar, Polygon, Tron",
		what: "Arrel integrations: Stellar marked Live in DAPL",
	},
	{
		slug: "arrel",
		url: "https://arreltech.com/newsroom/stellar-south-africa-spotlights-arrel",
		match: "Stellar South Africa spotlights Arrel",
		what: "Arrel newsroom: Stellar South Africa spotlight (2026)",
	},
	{
		slug: "ascend",
		url: "https://ascend.gl/blog/first-institutional-repo-on-stellar/",
		match:
			"Ascend Completes the First Institutional Repo on Stellar, with USDM1 as Collateral",
		at: "2026-10-23",
		what: "Ascend blog: first institutional repo on Stellar",
	},
	{
		slug: "astrolabe",
		url: "https://www.astrostellar.xyz/",
		match: "Astrolabe, a Stellar explorer",
		what: "Astrolabe live Stellar explorer",
	},
	{
		slug: "automated-finance",
		url: "https://automated.finance/",
		match:
			"compra de USDC por PIX e venda em real j\u00e1 funcionam em mainnet",
		what: "Automated Finance home (Stellar on mainnet)",
	},
	{
		slug: "bidali",
		url: "https://docs.bidali.com/payment-currencies",
		match: "usdt0stellar",
		what: "Bidali docs, Payment currencies",
	},
	{
		slug: "bidali",
		url: "https://giftcards.bidali.com/currencies",
		match: "Stellar",
		what: "Bidali storefront, supported currencies",
	},
	{
		slug: "binance",
		url: "https://www.binance.com/bapi/capital/v1/public/capital/getNetworkCoinAll",
		match:
			'"network":"XLM","networkDisplay":"XLM","coin":"XLM","name":"Stellar Network"',
		what: "Binance public network config (deposit and withdraw per network)",
	},
	{
		slug: "binance",
		url: "https://api.binance.com/api/v3/exchangeInfo?symbol=XLMUSDT",
		match: '"symbol":"XLMUSDT","status":"TRADING"',
		what: "Binance XLMUSDT market status",
	},
	{
		slug: "bingtellar",
		url: "https://app.bingtellar.com/assets/index-7iMgdIzj.js",
		match: '{name:"Stellar"}',
		what: "Bingtellar web app bundle: Stellar network option",
	},
	{
		slug: "bitgo",
		url: "https://www.bitgo.com/coins/stellar/",
		match:
			"BitGo custodies Stellar with multi-sig wallets across 9 regulated entities",
		what: "BitGo Stellar (XLM) coin page: custody and trading",
	},
	{
		slug: "bithumb",
		url: "https://api.bithumb.com/public/assetsstatus/XLM",
		match: '"withdrawal_status":1,"deposit_status":1',
		what: "Bithumb public API: XLM deposit and withdrawal status",
	},
	{
		slug: "bithumb",
		url: "https://api.bithumb.com/v1/ticker?markets=KRW-XLM",
		match: '"market":"KRW-XLM"',
		what: "Bithumb public API: KRW-XLM market ticker",
	},
	{
		slug: "bitstamp",
		url: "https://www.bitstamp.net/api/v2/currencies/",
		match:
			'"network": "stellar", "withdrawal_minimum_amount": "1", "withdrawal_decimals": 7, "deposit": "Enabled"',
		what: "Bitstamp public currency list (XLM and USDC on Stellar)",
	},
	{
		slug: "bitwage",
		url: "https://support.bitwage.com/which-local-currencies-or-digital-currencies-can-be-received-as-outputs",
		match: "USDC** on Stellar or Ethereum",
		what: "Bitwage support: payout currencies (USDC on Stellar)",
	},
	{
		slug: "bitwave",
		url: "https://www.bitwave.io/integrations/stellar",
		match: "Bitwave Payments supports Stellar as a payment network",
		what: "Streamlined Stellar accounting with Bitwave",
	},
	{
		slug: "bitwave",
		url: "https://www.bitwave.io/crypto-tax-integrations",
		match: "Blockchain for cross-border payments and remittances using lumens",
		what: "Bitwave integrations list",
	},
	{
		slug: "blink-labs",
		url: "https://useblinkapp.com/",
		match: "USDC on Stellar, Solana and Base",
		what: "Blink site: USDC on Stellar among supported chains",
	},
	{
		slug: "blockdaemon",
		url: "https://docs.blockdaemon.com/docs/stellar-relayer-channels-guide",
		match:
			"Submit Stellar and Soroban transactions in parallel through Blockdaemon's hosted Channels relayer",
		what: "Blockdaemon Stellar Relayer (Channels) guide",
	},
	{
		slug: "blockdaemon",
		url: "https://docs.blockdaemon.com/docs/access-stellar-rpc",
		match: "Mainnet Horizon Full History Full ledger history",
		what: "Blockdaemon Stellar RPC and Horizon access doc",
	},
	{
		slug: "blockdaemon",
		url: "https://www.blockdaemon.com/networks",
		match:
			"Dedicated node infrastructure and wallet connectivity for institutions operating in payments infrastructure",
		what: "Blockdaemon networks page, Stellar entry",
	},
	{
		slug: "blockedenxyz",
		url: "https://blockeden.xyz/api-marketplace/stellar",
		match: "Stellar JSON RPC",
		what: "BlockEden API Marketplace: Stellar JSON RPC",
	},
	{
		slug: "blox",
		url: "https://blox.global/en/treasury",
		match: "XDR inspector for Stellar",
		what: "Blox treasury page: Stellar in supported chains, XDR inspector for Stellar",
	},
	{
		slug: "bridge",
		url: "https://apidocs.bridge.xyz/get-started/guides/move-money/supported-blockchains",
		match: "For Stellar deposits, a memo is a required field",
		what: "Bridge API docs, Supported Blockchains",
	},
	{
		slug: "bvnk",
		url: "https://docs.bvnk.com/bvnk/references/currencies/",
		match: "USDC on Stellar",
		what: "BVNK supported currencies (docs)",
	},
	{
		slug: "bvnk",
		url: "https://docs.bvnk.com/layer1/references/supported-assets-and-protocols/",
		match: "<td>Stellar</td><td>When included in closed ledger</td>",
		what: "BVNK Layer1 supported assets and protocols",
	},
	{
		slug: "bybit",
		url: "https://api.bybit.com/v5/market/instruments-info?category=spot&symbol=XLMUSDT",
		match: '"symbol":"XLMUSDT","baseCoin":"XLM"',
		what: "Bybit spot market XLMUSDT (Bybit's own public API)",
	},
	{
		slug: "canary-protocol",
		url: "https://canary-1.gitbook.io/canary/integrate/supported-chains",
		match:
			"where Canary is live and is extending verification across Stellar pathways",
		what: "Canary supported chains and pathways",
	},
	{
		slug: "cashlink",
		url: "https://cashlink.de/en/press/",
		match: "Tokenization Infrastructure on the Stellar Blockchain",
		at: "2026-11-23",
		what: "Cashlink press release: Lang & Schwarz issues first DLT-based structured products on Stellar",
	},
	{
		slug: "catalyx",
		url: "https://www.catalyx.solutions/catalyx-blockchain-manager",
		match: "Deep on Canton. Fluent in Besu, Fabric, Stellar and other chains.",
		what: "CatalyX Blockchain Manager supported networks",
	},
	{
		slug: "catalyx",
		url: "https://docs.catalyx.solutions/catalyx-blockchain-manager/stellar/version-1.0.0/release-notes",
		match: "Release notes for CatalyX Blockchain Manager v1.0 for Stellar.",
		what: "CatalyX Blockchain Manager for Stellar docs",
	},
	{
		slug: "centiiv",
		url: "https://www.centiiv.io/",
		match: "Native on Stellar, Solana and Arc",
		what: "Centiiv homepage",
	},
	{
		slug: "centiiv",
		url: "https://c-vmch.readme.io/docs/proxy-chain-routing-cctp-v2",
		match: "core Stellar settlement engine",
		what: "Centiiv Proxy Chain Routing docs",
	},

	{
		slug: "chipper",
		url: "https://support.chippercash.com/en/articles/6127247-what-networks-does-chipper-cash-use-for-crypto-on-chain-transactions",
		match: "Arbitrum Network, Solana Network, and Stellar Network",
		what: "Chipper Cash support: networks used for on-chain crypto (USDC on Stellar)",
	},
	{
		slug: "chipper",
		url: "https://chippercash.com/blog/chipper-cash-stellar-and-moneygram-announce-strategic-integration-to-improve-cash-in-cash-out-services",
		match: "Chipper Cash, a Stellar-enabled anchor",
		at: "2024-10-03",
		what: "Chipper Cash, Stellar and MoneyGram integration announcement",
	},
	{
		slug: "cinko",
		url: "https://help.cinko.io/es/articles/11535336-como-agrego-fondos-usando-usd-coin-usdc",
		match: "Stellar (XLM) - No olvides agregar el Memo",
		what: "CiNKO help: add funds with USDC",
	},
	{
		slug: "cinko",
		url: "https://help.cinko.io/es/articles/9856565-como-retirar-usd-coin-usdc-de-mi-billetera-cinko",
		match: "(Base, Ethereum o Stellar)",
		what: "CiNKO help: withdraw USDC",
	},
	{
		slug: "cobo",
		url: "https://www.cobo.com/chains",
		match: "Stellar",
		what: "Cobo Supported Chains page lists Stellar",
	},
	{
		slug: "coinbase",
		url: "https://api.exchange.coinbase.com/currencies/XLM",
		match: '"id":"stellar","name":"Stellar","status":"online"',
		what: "Coinbase Exchange XLM currency (Stellar network)",
	},
	{
		slug: "coinbase",
		url: "https://api.exchange.coinbase.com/products/XLM-USD",
		match: '"trading_disabled":false',
		what: "Coinbase Exchange XLM-USD market",
	},
	{
		slug: "coinme",
		url: "https://coinme.com/stellar-usdc",
		match: "Create a free Coinme account and try USDC on Stellar today",
		what: "Coinme USDC on Stellar page",
	},
	{
		slug: "coinme",
		url: "https://coinme.com/",
		match: "Stellar Lumens (XLM), USDC (stablecoin)",
		what: "Coinme home page FAQ, supported cryptocurrencies",
	},
	{
		slug: "coinme",
		url: "https://coinme.com/buy-stellar-lumens/",
		match: "Connect your debit card to buy XLM in the Coinme app",
		what: "Buy Stellar Lumens with Coinme",
	},
	{
		slug: "coinone",
		url: "https://api.coinone.co.kr/public/v2/currencies/XLM",
		match: '"symbol":"XLM","deposit_status":"normal"',
		what: "Coinone public API: XLM deposit and withdrawal status",
	},
	{
		slug: "coinone",
		url: "https://api.coinone.co.kr/public/v2/ticker_new/KRW/XLM",
		match: '"target_currency":"xlm"',
		what: "Coinone KRW/XLM market ticker",
	},

	{
		slug: "dune",
		url: "https://dune.com/docs/data-catalog/stellar/overview",
		match: "Stellar blockchain data on Dune",
		what: "Dune data catalog: Stellar Data",
	},
	{
		slug: "earnbit",
		url: "https://back.earnbit.com/api/internal/v1/front-page/market",
		match: '"id":"XLM_USDT"',
		what: "EarnBIT front-page market data: XLM/USDT pair",
	},
	{
		slug: "elsa",
		url: "https://docs.borderlesspayments.xyz/",
		match: "receive USDC on Polygon or Stellar",
		what: "Borderless Payments Partner API (Elsa's successor product)",
	},
	{
		slug: "eurs",
		url: "https://stasis.net/",
		match: "XRPL, Algorand and Stellar",
		what: "STASIS home page: on and off ramp on six chains including Stellar",
	},
	{
		slug: "eurs",
		url: "https://stasis.net/transparency",
		match: "Stellar",
		what: "STASIS transparency page: EURS supply per chain, Stellar line",
	},
	{
		slug: "exaion",
		url: "https://crypto.exaion.com/protocols/stellar",
		match:
			"Exaion provides secure, institutional-grade access to Stellar full nodes and RPC endpoints",
		what: "Exaion Stellar Offering page",
	},
	{
		slug: "extractor",
		url: "https://www.extractor.live/",
		match:
			"Extractor covers 17+ major EVM and non-EVM chains, including Ethereum, Polygon, Arbitrum, Optimism, BNB Chain, Avalanche, Base, zkSync, Stellar",
		what: "Extractor by Hacken, supported networks FAQ",
	},
	{
		slug: "fordefi",
		url: "https://docs.fordefi.com/user-guide/work-with-dapps/stellar-dapps.md",
		match:
			"When connecting to Stellar DApps, only Stellar vaults will be available.",
		what: "Fordefi docs: connect to Stellar dApps",
	},
	{
		slug: "freedom-pay-wallet",
		url: "https://freedompaywallet.com/wallet/",
		match:
			"Instantly receive a ready-to-go Stellar Wallet Address in your FPW dashboard",
		what: "Freedom Pay Wallet: wallet page (Stellar wallet address, USDC, MoneyGram cash out)",
	},
	{
		slug: "gaian",
		url: "https://developer.gaian.network/v2/api-reference/payments/place-order",
		match: "All Stellar orders pay into one shared deposit address",
		what: "Gaian API docs: Paying on Stellar",
	},
	{
		slug: "gaian",
		url: "https://gaian.network/llms.txt",
		match: "USDC and USDT on Solana, Base and Stellar",
		what: "Gaian site facts: stablecoins on Stellar",
	},
	{
		slug: "gate-io",
		url: "https://api.gateio.ws/api/v4/spot/currencies/XLM",
		match:
			'"currency":"XLM","name":"Stellar","delisted":false,"withdraw_disabled":false,"withdraw_delayed":false,"deposit_disabled":false',
		what: "Gate API: XLM currency status",
	},
	{
		slug: "gate-io",
		url: "https://api.gateio.ws/api/v4/spot/currency_pairs/XLM_USDT",
		match: '"trade_status":"tradable"',
		what: "Gate API: XLM_USDT market",
	},
	{
		slug: "goldsky",
		url: "https://docs.goldsky.com/chains/stellar",
		match:
			"Goldsky provides real-time (under 5 seconds) streaming of Stellar datasets",
		what: "Goldsky docs: Stellar chain page",
	},
	{
		slug: "goldsky",
		url: "https://goldsky.com/changelog",
		match: "New Solana and Stellar datasets in Turbo visual pipeline editor",
		at: "2026-03-20",
		what: "Goldsky changelog, newest Stellar entry",
	},

	{
		slug: "houdiniswap",
		url: "https://docs.houdini.com/overview/coverage-and-economy/chain-tokens-partners",
		match: 'alt="Stellar Logo"',
		what: "Houdini supported chains table",
	},
	{
		slug: "htx",
		url: "https://api.huobi.pro/v2/reference/currencies?currency=xlm",
		match: '"depositStatus":"allowed"',
		what: "HTX XLM deposit and withdrawal status",
	},
	{
		slug: "htx",
		url: "https://www.htx.com/price/xlm/",
		match: "Get real-time XLM/USD updates on HTX",
		what: "HTX Stellar price page",
	},
	{
		slug: "humanitylink",
		url: "https://humanity.link/enable-pos-privacy-policy/",
		match:
			"Merchants use it to receive and make USDC payments on the Stellar network by QR code or NFC card",
		at: "2026-11-30",
		what: "Enable POS app privacy policy",
	},
	{
		slug: "humanitylink",
		url: "https://humanity.link/2026-investment-press-release/",
		match:
			"With support from the Stellar Development Foundation, Humanity Link is also building infrastructure for groups and communities",
		at: "2026-11-20",
		what: "Humanity Link 2026 investment press release",
	},
	{
		slug: "infstones",
		url: "https://infstones.com/api",
		match: "https://app.infstones.com/api/stellar",
		what: "InfStones API networks available now",
	},
	{
		slug: "jetpad",
		url: "https://jetpad.finance/",
		match:
			"Manage assets across Ethereum, Polygon, Base, Arbitrum, Optimism, BNB, Avalanche, and Stellar.",
		what: "JetPad home",
	},
	{
		slug: "kaiko",
		url: "https://www.kaiko.com/data-infrastructure/stellar",
		match: "Kaiko Reference Rates are available for free on Stellar chain",
		what: "Kaiko Rates for Mark-To-Market on Stellar",
	},
	{
		slug: "kaiko",
		url: "https://www.kaiko.com/news/kaiko-deploys-its-data-on-ramp-on-the-stellar-network",
		match:
			"Kaiko\u2019s Data On-Ramp is now live on the Stellar network\u2019s mainnet",
		at: "2026-08-31",
		what: "Kaiko Deploys Its Data On-Ramp on the Stellar Network",
	},
	{
		slug: "kenanga",
		url: "https://www.kenanga.com.my/news/media-releases/kenanga-group-launches-malaysias-first-tokenised-money-market-funds/",
		match: "a dedicated token platform that leverages the Stellar blockchain",
		at: "2026-02-26",
		what: "Kenanga Group launch release for Myrra",
	},
	{
		slug: "keystone",
		url: "https://keyst.one/supported-wallets-and-assets",
		match: "Stellar(XLM)",
		what: "Supported wallets and assets",
	},
	{
		slug: "klever",
		url: "https://klever.io/crypto-wallet/stellar-xlm/",
		match: "start managing Stellar (XLM) with ease",
		what: "Klever Stellar XLM Wallet page",
	},
	{
		slug: "kotani-pay",
		url: "https://documentation.kotanipay.com/v3/api-reference/onramp/create",
		match: '"BINANCE","STELLAR","TRON"',
		what: "Kotani Pay v3 onramp API, chain list",
	},
	{
		slug: "kotani-pay",
		url: "https://documentation.kotanipay.com/v3/essentials/offramp-refunds",
		match: "For non-Lightning chains (EVM, Solana, Stellar, Cardano, Tron)",
		what: "Kotani Pay offramp refunds guide",
	},
	{
		slug: "kraken",
		url: "https://api.kraken.com/0/public/Assets?asset=XLM",
		match: '"status":"enabled"',
		what: "Kraken XLM asset status",
	},
	{
		slug: "kraken",
		url: "https://www.kraken.com/prices/stellar",
		match: "Sign up and buy XLM",
		what: "Kraken Stellar price page",
	},
	{
		slug: "kucoin",
		url: "https://api.kucoin.com/api/v3/currencies/XLM",
		match: '"isWithdrawEnabled":true,"isDepositEnabled":true',
		what: "KuCoin public API: XLM on the Stellar chain, deposits and withdrawals enabled",
	},
	{
		slug: "kucoin",
		url: "https://api.kucoin.com/api/v1/market/stats?symbol=XLM-USDT",
		match: '"symbol":"XLM-USDT"',
		what: "KuCoin public API: XLM-USDT market stats",
	},
	{
		slug: "ledgerstax",
		url: "https://ledgers.tax/",
		match:
			"LedgersTax exports your Stellar transactions history for tax reporting",
		what: "LedgersTax web app",
	},
	{
		slug: "lightsail-network-quasar",
		url: "https://quasar.lightsail.network/",
		match: "Stellar RPC & Data Services by Lightsail Network",
		what: "Quasar Stellar RPC and data services",
	},
	{
		slug: "lumoscore",
		url: "https://lumoscore.com/.well-known/stellar.toml",
		match:
			"Lists the assets minted through the LumosCore launchpad on Stellar mainnet",
		what: "LumosCore stellar.toml",
	},
	{
		slug: "lumx",
		url: "https://docs.lumx.io/changelog",
		match: "Stellar network support",
		at: "2026-07-28",
		what: "Lumx API changelog, v2.14.0",
	},
	{
		slug: "lumx",
		url: "https://docs.lumx.io/get-started/coverage",
		match: "On-ramp only",
		what: "Lumx Coverage page",
	},
	{
		slug: "m1x-global",
		url: "https://m1xglobal.com/announcements/ascend-and-m1x-global-complete-first-institutional-repo-on-stellar-using-usdm1-secured-sovereign-bond",
		match:
			"Ascend and M1X Global complete first institutional repo on Stellar using USDM1 secured sovereign bond",
		at: "2026-10-23",
		what: "First institutional repo on Stellar using USDM1",
	},
	{
		slug: "manatee-wallet",
		url: "https://manateewallet.com/",
		match: "A Stellar wallet you open with a passkey",
		what: "Manatee Wallet site",
	},
	{
		slug: "marketnode",
		url: "https://www.marketnode.com/knowledge/marketnode-secures-investment-from-stellar-development-foundation",
		match:
			"access to tokenized real-world financial products on the Stellar network",
		at: "2026-10-29",
		what: "Marketnode Secures Investment from Stellar Development Foundation",
	},
	{
		slug: "marketnode",
		url: "https://www.marketnode.com/knowledge/marketnode-to-offer-bny-investments-funds-on-stellar-network",
		match: "Marketnode to Offer BNY Investments Funds on Stellar Network",
		at: "2026-07-31",
		what: "Marketnode to Offer BNY Investments Funds on Stellar Network",
	},
	{
		slug: "mercuryo",
		url: "https://api.mercuryo.io/v1.6/lib/currencies",
		match: '{"currency":"XLM","network":"STELLAR"',
		what: "Mercuryo widget currency config",
	},
	{
		slug: "merkl",
		url: "https://docs.merkl.xyz/merkl-mechanisms/non-evm/stellar",
		match: "Merkl supports Stellar through Soroban smart contracts",
		what: "Merkl Stellar Campaigns",
	},
	{
		slug: "merkl",
		url: "https://api.merkl.xyz/v4/chains/4",
		match: '"name":"Stellar"',
		what: "Merkl API, Stellar chain",
	},
	{
		slug: "merkle-science",
		url: "https://www.merklescience.com/platform/onchain-pulse",
		match: "Already integrated with Hedera, Stellar, Sui",
		what: "Merkle Science Onchain Pulse product page",
	},
	{
		slug: "meru",
		url: "https://getmeru.com/help/es/articles/14502213-que-criptomonedas-y-redes-puedo-usar-para-depositar-en-meru",
		match: "Actualmente puedes depositar USDC o USDT en las siguientes redes",
		at: "2026-04-09",
		what: "Meru help, which cryptos and networks you can deposit",
	},
	{
		slug: "mesh",
		url: "https://docs.meshconnect.com/resources/supported-tokens.md",
		match: "| **Stellar** | 3 | XLM, USDC, EURC |",
		what: "Mesh network and token support",
	},
	{
		slug: "metamask",
		url: "https://support.metamask.io/configure/networks/stellar",
		match: "MetaMask supports Stellar as a default network",
		what: "MetaMask Help Center: Navigate Stellar in MetaMask",
	},
	{
		slug: "mobula-labs",
		url: "https://docs.mobula.io/blockchains/stellar",
		match: "Mobula API supports Stellar.",
		what: "Mobula docs: Real-Time Data for Stellar API",
	},
	{
		slug: "mobula-labs",
		url: "https://docs.mobula.io/guides/stellar-indexer",
		match: "Both mainnet and testnet run in production.",
		what: "Mobula docs: How the Stellar Indexer Works",
	},
	{
		slug: "moonpay",
		url: "https://www.moonpay.com/buy/xlm",
		match: "MoonPay offers a fast and easy way to buy Stellar",
		what: "MoonPay buy XLM page",
	},
	{
		slug: "moonpay",
		url: "https://api.moonpay.com/v3/currencies",
		match: '"code":"usdc_xlm"',
		what: "MoonPay public currency list",
	},
	{
		slug: "mpcvault",
		url: "https://docs.mpcvault.com/guides/34-stellar-wallet",
		match: "MPCVault now supports the Stellar network",
		what: "MPCVault docs: Stellar Wallet guide",
	},
	{
		slug: "mpcvault",
		url: "https://mpcvault.com/",
		match: ">Stellar<",
		what: "MPCVault home: supported networks include Stellar",
	},
	{
		slug: "near-intents",
		url: "https://1click.chaindefuser.com/v0/tokens",
		match: '"blockchain":"stellar","symbol":"XLM"',
		what: "1Click API supported tokens",
	},
	{
		slug: "nobak",
		url: "https://nobak.net/.well-known/stellar.toml",
		match: "AI-powered financial coach and self-custody Stellar wallet",
		what: "Nobak stellar.toml",
	},
	{
		slug: "nodies",
		url: "https://docs.nodies.app/overview/supported-blockchains",
		match: "Stellar / Soroban",
		what: "Nodies supported blockchains table",
	},
	{
		slug: "novatti",
		url: "https://www.novatti.com/resources/18-11-2025-audd-passes-1b-in-transactions-on-stellar-blockchain",
		match: "AUDD passes $1b in transactions on Stellar blockchain",
		at: "2025-11-18",
		what: "Novatti release: AUDD passes $1b on Stellar",
	},
	{
		slug: "onboard",
		url: "https://docs.onboard.xyz/guides/product-features/supported-stablecoins",
		match: "Stellar works a little differently from the other networks",
		what: "Onboard docs: Supported Stablecoins and Networks",
	},
	{
		slug: "onfinality",
		url: "https://onfinality.io/en/networks/stellar",
		match:
			"OnFinality provides managed Stellar RPC endpoints and dedicated node infrastructure for developers building on the Stellar network",
		what: "Stellar RPC Endpoint and API",
	},
	{
		slug: "orion",
		url: "https://mainnet.g.orionhq.run/v1/health",
		match: '"status":"ok"',
		what: "Orion mainnet API health",
	},
	{
		slug: "orion",
		url: "https://orionhq.run/",
		match: "DeFi position data for Stellar",
		what: "Orion home: DeFi position data for Stellar",
	},
	{
		slug: "owlting",
		url: "https://anchor.owlpay.com/sep24/info",
		match: '"deposit":{"USDC":{"enabled":true',
		what: "OwlPay Harbor Anchor SEP-24 info",
	},
	{
		slug: "owlting",
		url: "https://developers.owlpay.com/docs/integrate-with-owlpay-harbor-stellar-anchor",
		match: "Integrate with OwlPay Harbor (Stellar Anchor)",
		what: "OwlPay developer guide: Integrate with OwlPay Harbor (Stellar Anchor)",
	},
	{
		slug: "payrit",
		url: "https://payrit.com/",
		match: "supported networks including Stellar, Base, Ethereum",
		what: "Payrit home, Digital dollar (Stablecoin) wallet",
	},
	{
		slug: "pen",
		url: "https://api.anclap.com/transfer24/info",
		match: '"PEN": {',
		what: "Anclap SEP-24 info (PEN deposit and withdraw)",
	},
	{
		slug: "piggy-wallet",
		url: "https://www.piggywallet.app/terms-conditions",
		match: "un protocolo de terceros en la red Stellar",
		what: "Piggy Wallet terms: earnings go to a DeFindex vault on Stellar",
	},
	{
		slug: "piggy-wallet",
		url: "https://www.piggywallet.app/piggy-blog/pesos-a-dolares-digitales-usdc",
		match: "De pesos a USDC: c\u00f3mo funciona tu saldo en Piggy",
		at: "2026-11-02",
		what: "Piggy blog: pesos to USDC balance",
	},
	{
		slug: "privy",
		url: "https://docs.privy.io/recipes/tempo/stellar-deposit-address",
		match: "fund it with USDC from a Privy Stellar wallet",
		what: "Privy recipe: deposit from Stellar to Tempo with a Privy Stellar wallet",
	},
	{
		slug: "privy",
		url: "https://docs.privy.io/recipes/tier-2-wallet-integration",
		match:
			"Stellar implements the EdDSA signing algorithm using the Ed25519 curve",
		what: "Privy tier 2 wallet integration recipe, Stellar section",
	},
	{
		slug: "public-node",
		url: "https://bootes-history.publicnode.org/.well-known/stellar-history.json",
		match: "stellar-core",
		what: "Public Node validator Bootes history archive (from stellar.toml VALIDATORS)",
	},
	{
		slug: "pyth",
		url: "https://docs.pyth.network/pro/use-prices-on-blockchain/stellar.mdx",
		match: "This guide covers steps to verify prices on Stellar",
		what: "Pyth docs: Use Prices on Stellar",
	},
	{
		slug: "quicknode",
		url: "https://www.quicknode.com/chains/stellar",
		match: "Stellar Mainnet and Testnet",
		what: "The leading Stellar RPC & Data Platform",
	},
	{
		slug: "quicknode",
		url: "https://www.quicknode.com/docs/stellar",
		match: "Stellar RPC | Quicknode Docs",
		what: "Stellar RPC | Quicknode Docs",
	},
	{
		slug: "rain",
		url: "https://www.rain.xyz/resources/moneygram-card-goes-live-on-rain",
		match: "funds move over Stellar",
		at: "2026-09-10",
		what: "Rain: MoneyGram Card goes live on Rain",
	},
	{
		slug: "rain",
		url: "https://www.rain.xyz/resources/rain-expands-support-to-solana-and-stellar-enabling-more-partners-to-launch-stablecoin-powered-card-programs",
		match: "today announced native support for Solana and Stellar",
		at: "2025-05-29",
		what: "Rain adds native Stellar support (launch announcement)",
	},

	{
		slug: "scorechain",
		url: "https://www.scorechain.com/blockchains/stellar",
		match: "Stellar (XLM) Blockchain Intelligence",
		what: "Scorechain: Stellar (XLM) Blockchain Intelligence",
	},
	{
		slug: "seevcash",
		url: "https://seevcash.com/features/stablecoins",
		match:
			"Send USDC on Stellar from any wallet or exchange and it lands in your dollar balance",
		what: "Seevcash USDC on Stellar deposits",
	},
	{
		slug: "sly",
		url: "https://docs.getsly.ai/settlement/stellar",
		match: "Governed x402 settlement on Stellar testnet and pubnet",
		what: "Sly docs, Settling on Stellar",
	},
	{
		slug: "sly",
		url: "https://docs.getsly.ai/resources/changelog",
		match: "including Stellar wallets a person can link in the dashboard",
		at: "2026-12-09",
		what: "Sly docs changelog, 2026-12-09",
	},
	{
		slug: "smol",
		url: "https://smol.xyz/about",
		match: "AI music platform on Stellar",
		what: "About SMOL",
	},
	{
		slug: "squid-router",
		url: "https://docs.squidrouter.com/api-and-sdk-integration/chain-integration-guides/stellar-integration",
		match: "Integrate cross-chain swaps from Stellar to EVM chains using Squid",
		what: "Squid docs: Stellar Integration guide",
	},
	{
		slug: "squid-router",
		url: "https://docs.squidrouter.com/chains-and-tokens/coral-intent-swaps.md",
		match:
			"| Stellar                       | \u2705             | \u274c         | \u2705      |",
		what: "Squid docs: Supported Chains by Bridge Type",
	},
	{
		slug: "stellarguard",
		url: "https://stellarguard.me/.well-known/stellar.toml",
		match: 'MULTISIG_SERVER="https://stellarguard.me/api/transactions"',
		what: "StellarGuard multisig service",
	},
	{
		slug: "stellarport",
		url: "https://stellarport.io/",
		match:
			"Discover hundreds of crypto assets, collectibles and NFT on Stellar",
		what: "Stellarport web wallet and DEX",
	},
	{
		slug: "syklo",
		url: "https://syklo.io/",
		match: "Syklo corre sobre Stellar",
		what: "Syklo home and FAQ: P2P USDC app running on Stellar",
	},
	{
		slug: "sytemap",
		url: "https://sytemap.com/land-tokenization/",
		match: "recorded on the Stellar blockchain through a SytePlot NFT",
		what: "Sytemap land tokenization page",
	},
	{
		slug: "tender",
		url: "https://anchor.tender.cash/sep24/info",
		match: '"withdraw":{"native":{"enabled":true',
		what: "Tender SEP-24 anchor info endpoint",
	},
	{
		slug: "tipper",
		url: "https://tipper.lat/assets/index-Dxj87-TG.js",
		match: "USDC sobre Stellar",
		what: "Tipper creator web app bundle (served by tipper.lat/creadores and /auth/login)",
	},
	{
		slug: "token-terminal",
		url: "https://tokenterminal.com/explorer/projects/stellar",
		match: "Stellar fees, revenue & active users",
		what: "Token Terminal Stellar project page",
	},
	{
		slug: "tokeshare",
		url: "https://tokeshare.co/stellar",
		match:
			"Buy fractional shares of tokenized assets, settled in USDC on the Stellar network",
		what: "Tokeshare Stellar marketplace",
	},
	{
		slug: "tradable",
		url: "https://tradable.xyz/post/victory-park-capital-and-tradable-launch-valts-tokenizing-access-to-asset-backed-credit",
		match:
			"The Fund will initially be available on the Stellar blockchain network",
		at: "2026-10-16",
		what: "VALTS launch press release",
	},
	{
		slug: "uniblock",
		url: "https://docs.uniblock.dev/reference/jsonrpc/stellar-soroban/stellar-overview.md",
		match: "Stellar is a non-EVM mainnet. Its ticker symbol is `XLM`.",
		what: "Uniblock Stellar JSON-RPC docs",
	},
	{
		slug: "upbit",
		url: "https://api.upbit.com/v1/market/all?is_details=true",
		match: "KRW-XLM",
		what: "Upbit public market list (KRW-XLM, BTC-XLM, USDT-XLM)",
	},
	{
		slug: "usdc-swap",
		url: "https://usdcswap.com/api/cctp/chains/",
		match: '"kind":"stellar"',
		what: "USDC Swap supported chains (its own API)",
	},
	{
		slug: "utoken",
		url: "https://upesa.app/",
		match: "Built on Stellar blockchain with multi-currency support",
		what: "Upesa home page (supported networks)",
	},
	{
		slug: "validation-cloud",
		url: "https://www.validationcloud.io/stellar",
		match:
			"Stellar RPC, full-history Stellar RPC v2 and Horizon from one Node API account",
		what: "Validation Cloud: Stellar RPC, RPC v2 and Horizon product page",
	},
	{
		slug: "validation-cloud",
		url: "https://docs.validationcloud.io/llms.txt",
		match: "Stellar RPC (formerly Soroban API), Horizon API, Wallet Backend",
		what: "Validation Cloud docs index: Node API, Chains, Stellar (83 pages)",
	},
	{
		slug: "veridise",
		url: "https://veridise.com/audits-archive/company/tokenforge/waterfall-distribution-2026-09-10/",
		match:
			"From Aug. 24, 2026 to Sep. 10, 2026, tokenforge GmbH engaged Veridise",
		at: "2026-09-10",
		what: "Veridise audit report: tokenforge Waterfall Distribution, network Stellar",
	},
	{
		slug: "veridise",
		url: "https://veridise.com/soroban-audit/",
		match: "Soroban smart contract audit services",
		what: "Veridise Soroban audit services page",
	},
	{
		slug: "vnx",
		url: "https://vnx.io/defi-access",
		match: "Stellar Asset",
		what: "VNX chain support table",
	},
	{
		slug: "walletconnect",
		url: "https://docs.walletconnect.com/payments/wallets/token-chain-support/stellar-support",
		match: "WalletConnect Pay supports Stellar payments with USDC",
		what: "WalletConnect Pay: Stellar (USDC) support guide",
	},
	{
		slug: "webacy-inc",
		url: "https://docs.webacy.com/supported-blockchains.md",
		match: "| Stellar | `stellar` | Full Support |",
		what: "Webacy supported blockchains",
	},
	{
		slug: "webacy-inc",
		url: "https://docs.webacy.com/stellar.md",
		match:
			"The Webacy API provides risk assessment for the Stellar blockchain ecosystem",
		what: "Webacy Stellar Support",
	},
	{
		slug: "whitebit",
		url: "https://whitebit.com/api/v4/public/assets",
		match: '"XLM":{"name":"Stellar"',
		what: "WhiteBIT public assets endpoint: XLM and USDC on Stellar",
	},
	{
		slug: "wirex-pay",
		url: "https://www.wirexapp.com/products/wallets/index.html",
		match:
			"The main EVM chains, Solana, Tron and Stellar, with USDC, USDT and more.",
		what: "Wirex wallets product page, supported chains",
	},
	{
		slug: "xlmsh",
		url: "https://xlm.sh/",
		match: "Gateway for .xlm websites",
		what: "xlm.sh gateway for .xlm sites",
	},
	{
		slug: "yellow-card",
		url: "https://help.yellowcard.io/articles/8827054084-supported-digital-assets-for-send",
		match: "ERC20 (ETH), XLM, SOL, BASE",
		what: "Yellow Card help: XLM among supported assets (false-positive audit, 2026-12-16).",
	},
	{
		slug: "yieldxyz",
		url: "https://docs.yield.xyz/documentation/earn/networks/stellar",
		match: "Lend USDC, XLM, and EURC through Blend.",
		what: "Yield.xyz Stellar network page",
	},
	{
		slug: "zebec",
		url: "https://zebec.io/blog/zebec-and-moneygram-expand-enterprise-payroll-with-global-fiat-off-ramp-access-on-the-stellar-network",
		match:
			"Zebec\u2019s native enterprise payroll deployment on the Stellar network integrates MoneyGram Ramps",
		at: "2026-09-09",
		what: "Zebec and MoneyGram: payroll off-ramp on Stellar",
	},
	{
		slug: "zynta",
		url: "https://zynta.com/",
		match: "across Solana, Stellar, and Ethereum",
		what: "Zynta homepage, settlement routing",
	},
	// find-active round 3, 2026-12-16: pages a plain fetch matched today.
	{
		slug: "fermah-pay",
		url: "https://docs.fermah.xyz/fermah-pay",
		match:
			"live on Stellar mainnet with Circle\u2019s USDC since December 2026",
		what: "Fermah Pay docs",
	},
	{
		slug: "fonbnk",
		url: "https://fonbnk.com/",
		match:
			"Settle stablecoins and native assets across Base, Ethereum, Solana, Polygon, TON, Celo, Stellar, BNB, Arbitrum, and more.",
		what: "Fonbnk stablecoin on/off-ramp",
	},
	{
		slug: "fonbnk",
		url: "https://docs.fonbnk.com/v1.5/endpoints/models.md",
		match: '"enum":["POLYGON","ETHEREUM","STELLAR"',
		what: "Fonbnk On-ramp API network enum",
	},
	{
		slug: "gami-labs",
		url: "https://gamilabsen.substack.com/p/stellar-research-paper",
		match: "launch of the earnUSDC and earnXLM vaults, curated by Gami Labs",
		at: "2026-09-14",
		what: "Gami Labs Stellar research paper (vault launch post)",
	},
	{
		slug: "minah",
		url: "https://minah.io/",
		match:
			"Blockchain-secured issuance and settlement, with every position and coupon recorded on-chain",
		what: "Minah home page",
	},
	{
		slug: "paychant",
		url: "https://developer.paychant.com/resources/supported-stablecoins",
		match: "stellar_usdc",
		what: "Paychant supported stablecoins (developer docs)",
	},
	{
		slug: "sentora",
		url: "https://sentora.com/research/articles/stellar-the-blockchain-wall-street-was-quietly-waiting-for",
		match: "The initial vault is now open for XLM",
		at: "2026-07-16",
		what: "Sentora article announcing Stellar-native vaults",
	},
	{
		slug: "shift-markets",
		url: "https://www.shiftmarkets.com/integrations-hub",
		match: "Stellar Logo",
		what: "Shift Markets' integrations hub lists Stellar among the chains it runs (audit 2026-12-16: a client case study is not its own product).",
	},
	{
		slug: "trustswap",
		url: "https://blog.team.finance/were-live-on-stellar-create-lock-vest-and-distribute-tokens-on-stellar-no-code-required/",
		match: "Team Finance now supports the Stellar network.",
		at: "2026-07-28",
		what: "Launch post: We're Live on Stellar",
	},
	{
		slug: "tucambio",
		url: "https://tucambio.app/",
		match:
			"Env\u00eda y recibe dinero en segundos usando USDC en la red Stellar.",
		what: "TuCambio home page and app text",
	},
	{
		slug: "upesa",
		url: "https://upesa.app/",
		match:
			"Built on Stellar blockchain with multi-currency support and enterprise payment rails.",
		what: "Upesa home page",
	},
];
