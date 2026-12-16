/**
 * Rows whose linked repositories are the company's, not its Stellar
 * product's: no Stellar or Soroban code, another chain's tools, a gone repo
 * or one last touched before the window. Their commits show the company
 * working, so the snapshot does not date these rows' activity from them.
 * From the false-positive audit of 2026-12-16 (each drop reproduced by a
 * second reader). Remove an entry once the row links its Stellar code.
 */
export const REPO_NOT_STELLAR: Record<string, { source: string; why: string }> =
	{
		chainpatrol: {
			source: "https://github.com/chainpatrol",
			why: "Cloned chainpatrol/docs and discord-bot: no file names Stellar or Soroban. Other org repos are forks for other chains. chainpatrol.com names Stellar only in a Stellar Foundation testimonial, and its sitemap has no Stellar URL. No other dated Stellar evidence was found.",
		},
		coinspect: {
			source: "https://github.com/coinspect",
			why: "Reproduced. GitHub code search over the whole coinspect org returns 0 hits for stellar and 0 for soroban. Its active repos are dappfence and wallet security tools for EVM. Looked once more: no Stellar product repo, release or page of its own. Its Stellar work is audits for others, which do not count.",
		},
		dapplooker: {
			source: "https://github.com/dapplooker",
			why: "Cloned graphprotocol-docker and openclaw-skills: no Stellar or Soroban text. dapplooker.com/stellar returns the generic 5 KB app shell, the sitemap and docs.dapplooker.com have no Stellar entry, and the homepage shows only a Stellar partner logo. No other dated Stellar evidence was found.",
		},
		flutterwave: {
			source: "https://github.com/Flutterwave",
			why: "Reproduced, and found stronger proof. Code search over the Flutterwave org returns 0 hits for stellar. Flutterwave's own developer docs page on stablecoin payouts (updated 19 October 2026) lists its supported networks and states that transfers to wallets on Tron, Stellar or similar networks will fail. So its current stablecoin product does not run on Stellar.",
		},
		noir: {
			source: "https://github.com/noir-lang/noir",
			why: "Reproduced. GitHub code search for soroban and for stellar in noir-lang/noir returns 0. Across the noir-lang org the only Soroban hit is awesome-noir/README.md, a link list. Noir is a chain-neutral ZK language by Aztec with no Stellar product, account or page of its own. Soroban verifiers for Noir proofs belong to the teams that build them.",
		},
		"pathpulse-ai": {
			source: "https://pathpulse.ai/",
			why: "Cloned all three org repos: no Stellar or Soroban text. pathpulse.ai, its Scout and PulseGen pages and llms-full.txt name Stellar once, in a partner list next to Aptos. The Scout app was released 2026-11-24 but its listing names no Stellar, wallet or token feature. The company is live; nothing ties its product to Stellar.",
		},
		rarible: {
			source: "https://github.com/rarible",
			why: "No rarible repo matches stellar or soroban. Recent repos are EVM, SVM and Flow. rarible.com and docs.rarible.org home pages carry no Stellar text. GitHub code search was rate limited, so the code-level check is from repo names and the audit only.",
		},
		splito: {
			source: "https://github.com/Splitoio",
			why: "Reproduced. Splitoio/web-app returns 404, and the org now holds only website and .github. splito.io and app.splito.io both resolve to 91.195.240.94 and fail TLS. The landing at new-landing-alpha.vercel.app is up and offers USDC or XLM on Stellar, but its only app link goes to the parked app.splito.io.",
		},
		tala: {
			source: "https://github.com/inventure",
			why: "Reproduced. The inventure org has only a 2023 stellar-go fork and unrelated Scala and test repos. tala.co has no stellar.toml. Its own Stellar pages are press releases outside the window: the Visa, Circle, Stellar partnership and the 2024-10-15 launch of a self-custodial wallet 'powered by the Stellar network' in Peru.",
		},
		teken: {
			source: "https://github.com/moonbite-gmbh",
			why: "moonbite-gmbh/multisig-ui returns 404. The org's only public repo, soroban-multisig-contracts, last changed 2026-06-17, two days before the window opens on 2026-06-19. teken.app serves a parked domain page. A repo search for teken soroban finds nothing else. The product's site is gone and no dated evidence is left.",
		},
		tricorn: {
			source: "https://github.com/BoostyLabs",
			why: "Reproduced. BoostyLabs/hotpot-sdk-go has no Stellar code, and no BoostyLabs repo name or description points to a Stellar bridge. tricorn.network redirects to bridge.utexo.com, which does not answer. Looked again: of the 48 UTEXO-Protocol repos none is named for Stellar or Soroban, and bridge-smart-contracts and usdt0-smart-contracts hold only ethereum and tron folders.",
		},
	};
