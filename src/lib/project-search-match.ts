/**
 * Project-search matching primitives — the retrieval half of
 * /api/projects/search, extracted so the admission/scoring rules are unit
 * testable (they decide whether a project is even a candidate, which is where
 * recall misses like Etherfuse and Sushi originated).
 *
 * The governing principle, learned from sls-018: STRUCTURED TRUTH (a project's
 * `types` and curated `coverage`) is stronger evidence of relevance than prose
 * token overlap, so it must drive INCLUSION — not just ranking. Before this,
 * a project was a candidate only if its name/description/category contained the
 * query words; a multi-product issuer whose prose is about its primary product
 * (Etherfuse → Stablebonds) never surfaced for its secondary capability (a
 * Mexico/MXN on-ramp) even though its `coverage` literally named the corridor.
 */

// Synonym + light-stem expansion so natural queries reach records described in
// adjacent vocabulary the literal `like` would miss: "game" → "gaming"/"GameFi",
// "dex" → "amm"/"swap", "pool" → "liquidity", "on-ramp" → "anchor". Each query
// token expands to a term set; a record matches the token if ANY term hits its
// text. Keeps recall high on single-word category queries without a vector pass.
import { RESOLVABLE_PROJECT_STATUSES } from "./project-status";
import { contentTokens, isContentStopword } from "./repo-search";
import {
	anchorTokens,
	CORE_SYNONYMS,
	GENERIC_QUERY_TOKENS,
	mergeVocabulary,
	SPELLING_CORRECTIONS,
} from "./search-vocabulary";

// Project-surface overlay. Core chain/vertical/region vocabulary lives in
// CORE_SYNONYMS (src/lib/search-vocabulary.ts) and is merged in below — add
// a lesson THERE when it applies to every surface, here only when it is
// project-specific (substring matching makes some repo-safe terms too loose
// for this surface, and coverage/ramp vocabulary only exists on projects).
const PROJECT_SYNONYM_OVERLAY: Record<string, string[]> = {
	wallet: ["wallet", "custody", "signer", "keystore"],
	lend: ["lend", "lending", "borrow", "loan"],
	borrow: ["borrow", "borrowing", "lend", "lending", "loan"],
	// "feed" bare is safe under substring matching here but too noisy for the
	// repo surface (RSS/event feeds) — stays project-side.
	oracle: ["oracle", "feed"],
	staking: ["staking", "stake", "yield", "apy", "earn"],
	yield: ["yield", "apy", "earn", "staking", "vault"],
	gaming: ["gaming", "game", "gamefi", "play-to-earn", "play2earn"],
	game: ["game", "gaming", "gamefi", "play-to-earn"],
	// Ramp direction/spelling variants beyond the shared anchor entry
	// (sls-018): coverage vocabulary only projects carry.
	"on-ramp": [
		"on-ramp",
		"onramp",
		"anchor",
		"ramp",
		"fiat",
		"cash-in",
		"deposit",
	],
	onramp: ["onramp", "on-ramp", "anchor", "ramp", "fiat", "deposit"],
	"off-ramp": [
		"off-ramp",
		"offramp",
		"anchor",
		"ramp",
		"fiat",
		"cash-out",
		"withdraw",
	],
	offramp: ["offramp", "off-ramp", "anchor", "ramp", "fiat", "withdraw"],
	ramp: ["ramp", "on-ramp", "off-ramp", "anchor", "fiat"],
	fiat: ["fiat", "anchor", "ramp", "on-ramp", "off-ramp"],
	remittance: [
		"remittance",
		"cross-border",
		"money transfer",
		"send money",
		"payout",
	],
	// Rename continuity (sls-050): SDF/Sunship's consumer USDC wallet rebranded
	// Vibrant → Vesseo (record slug `vesseo`, description carries "formerly
	// Vibrant"). Both names must resolve to the one canonical entity — mapped
	// BIDIRECTIONALLY so neither the old nor the new name depends on the
	// description text happening to contain the other.
	vibrant: ["vibrant", "vesseo"],
	// PG Award vocabulary: "goods" is the distinctive token ("public" is too
	// generic to expand). Rows match via the buildHaystack inclusion above.
	goods: ["goods", "public goods", "public good", "maintenance award"],
	vesseo: ["vesseo", "vibrant"],
	rpc: ["rpc", "node", "endpoint", "horizon"],
	explorer: ["explorer", "block explorer"],
	faucet: ["faucet", "friendbot"],
	governance: ["governance", "dao", "voting"],
	custody: ["custody", "custodial", "mpc", "multisig", "key management"],
	domains: ["domains", "domain", "name service", "naming"],
	// Machine/agent payments (x402). Expand to the phrases real records actually
	// use — ApiCharge says "pay-per-call"/"API monetization", Benkiko says
	// "micropayment" — never the literal "x402". Keep to specific phrases, not
	// bare "api"/"payment", to avoid pulling in generic infra/payments projects.
	x402: [
		"x402",
		"pay-per-call",
		"pay per call",
		"api monetization",
		"micropayment",
		"metered",
		"machine payment",
		"agentic payment",
		"agent payment",
	],
	micropayment: [
		"micropayment",
		"micro-payment",
		"pay-per-call",
		"x402",
		"metered",
	],
	mpp: [
		"mpp",
		"machine payment",
		"machine-to-machine",
		"x402",
		"agentic payment",
	],
	agentic: [
		"agentic",
		"agent payment",
		"agentic payment",
		"x402",
		"machine payment",
	],
	// ROSCA / rotating-savings. Lul's description says "ROSCA", Vaquita is a
	// rotating-savings product; the regional names (susu/chama/stokvel/…) appear
	// in queries but not descriptions, so map them onto the terms records use.
	rosca: [
		"rosca",
		"rotating savings",
		"savings group",
		"savings circle",
		"susu",
		"esusu",
		"chama",
		"stokvel",
		"tanda",
		"ajo",
	],
	chama: ["chama", "rosca", "rotating savings", "savings group"],
	susu: ["susu", "esusu", "rosca", "rotating savings"],
	esusu: ["esusu", "susu", "rosca", "rotating savings"],
	stokvel: ["stokvel", "rosca", "rotating savings", "savings group"],
	tanda: ["tanda", "rosca", "rotating savings", "savings circle"],
};

export const SYNONYMS: Record<string, string[]> = mergeVocabulary(
	CORE_SYNONYMS,
	PROJECT_SYNONYM_OVERLAY,
);

/** Every matchMode project search can serve, in ladder order. The spec
 * spreads this list, so the two cannot drift (sls-082/084: an enum the code
 * served was missing from the spec's hand-copied one, as `corrected` was). */
export const PROJECT_MATCH_MODES = [
	"strict",
	"loose-1",
	"majority",
	"corrected",
	"semantic",
	"all",
] as const;
export type ProjectMatchMode = (typeof PROJECT_MATCH_MODES)[number];

/** sls-076: does this row's admission DEPEND on a spelling correction?
 * True when at least one query token is a known misspelling whose literal
 * form (and ordinary stemming) misses the haystack while its corrected
 * expansion hits — i.e. remove the correction and the row no longer earns
 * that token. The caller downgrades matchMode to "corrected" so an agent
 * never reads a spelling neighbor as "all keywords matched". */
export function correctionMediated(hay: string, tokens: string[]): boolean {
	for (const t of tokens) {
		const corrected = SPELLING_CORRECTIONS[t];
		if (!corrected) continue;
		const withCorrection = termsForToken(t);
		const literalOnly = withCorrection.filter(
			(v) => !v.includes(corrected) && !corrected.includes(v),
		);
		const hitLiteral = literalOnly.some((v) => hasPositiveHit(hay, v));
		const hitCorrected = withCorrection.some((v) => hasPositiveHit(hay, v));
		if (!hitLiteral && hitCorrected) return true;
	}
	return false;
}

export function termsForToken(t: string): string[] {
	const out = new Set<string>([t]);
	// F2 (2026-07-09 audit root #2): light ITERATIVE stemming. Variants are
	// substring-matched against the haystack, so crude stems are safe —
	// "sav" matches save/saving/savings; "donat" matches donate/donations.
	// Each rule also applies to variants produced by earlier rules
	// (savings → saving → sav).
	const grow = (v: string) => {
		if (v.length > 4 && v.endsWith("s")) out.add(v.slice(0, -1)); // plural
		if (v.length > 5 && v.endsWith("ies")) out.add(`${v.slice(0, -3)}y`); // charities→charity
		if (v.length > 5 && v.endsWith("ing")) out.add(v.slice(0, -3)); // gerund (saving→sav)
		if (v.length > 6 && v.endsWith("tion")) out.add(v.slice(0, -3)); // donation→donat
	};
	grow(t);
	for (const v of [...out]) grow(v);
	for (const syn of SYNONYMS[t] ?? []) out.add(syn);
	return [...out];
}

/**
 * F2: generic query words that must never be the ONLY evidence a relaxed
 * match tier accepts. On loose-1/majority tiers a record must hit at least
 * one NON-generic ("anchor") token — the audit showed common verbs dominating
 * while the intent-bearing rare noun dropped out ("buy gold" matching every
 * record containing "buy"; "peruvian sol" → 113 rows via "sol"-substring).
 * STOPWORDS already remove pure filler; this set is the next ring out:
 * transactional verbs and container nouns that appear in half the corpus.
 */
// GENERIC_QUERY_TOKENS + anchorTokens moved to search-vocabulary.ts (shared
// with repo search so mention-vs-identity means the same thing on both
// surfaces); re-exported here for existing consumers/tests.
export { anchorTokens, GENERIC_QUERY_TOKENS } from "./search-vocabulary";

/** Does the record hit ANY of these tokens (via expanded terms)? */
export function hitsAnyToken(hay: string, tokens: string[]): boolean {
	return tokens.some((t) => termsForToken(t).some((v) => hay.includes(v)));
}

// Stopword-filtered tokenization SHARED with repo search (contentTokens):
// natural-question filler ("from", "to", "what", "best") must not score as
// query terms — it let a wallet whose description merely contains "from"
// outrank the actual bridges on "move tokens from Ethereum to Stellar".
// contentTokens keeps the raw tokens when a query is ALL stopwords.
export function tokenize(q: string): string[] {
	const tokens = contentTokens(q);
	// F2: currency NAMES map to the codes coverage.currencies actually stores
	// (audit: "kenyan shilling" retrieved nothing while q=KES hit #1). Bigram
	// detection on the raw query; the code joins the token list so both the
	// candidate query and the haystack score see it.
	const ql = q.toLowerCase();
	for (const [phrase, code] of Object.entries(CURRENCY_NAME_TO_CODE)) {
		if (ql.includes(phrase) && !tokens.includes(code)) tokens.push(code);
	}
	// Engine A run-1 catch (DeRisk): a single-word camelCase/punctuated query
	// splits into tokens and the RAW form never participates — q=DeRisk missed
	// the record named DeRisk while q=derisk hit top-1. Re-append the joined
	// raw form: the named record (whose haystack carries the joined name)
	// passes strict; token-soup matches that only hit the fragments drop a
	// tier. Space-containing queries are untouched.
	const rawWord = q.trim();
	if (!/\s/.test(rawWord) && rawWord) {
		const joined = rawWord.toLowerCase().replace(/[^a-z0-9]/g, "");
		// Fire whenever the joined identity form isn't already the sole token —
		// INCLUDING when tokenization collapsed to a single over-common fragment.
		// "StellarX" camelCase-splits to [stellar, x]; "x" is dropped (too short)
		// and "stellar" is a corpus stopword, so contentTokens fell back to the
		// bare ecosystem word ["stellar"] — which matches the whole directory and
		// floods the 500-candidate window, so the record literally named StellarX
		// never loads (q=stellarx worked, q=StellarX didn't). Rebuild around the
		// joined form as the discriminator.
		const alreadyJoined = tokens.length === 1 && tokens[0] === joined;
		if (joined.length > 2 && !alreadyJoined) {
			// Keep only fragments that add discrimination the joined form lacks:
			// ≥3 chars AND not a corpus stopword (stellar/protocol). Sub-3-char
			// fragments ('de','fi') and the ecosystem word substring-match half the
			// directory and flood the DB candidate window without adding signal.
			// 'DeRisk' → [risk, derisk]; 'DeFi' → [defi]; 'StellarX' → [stellarx].
			const kept = tokens.filter(
				(t) => t.length >= 3 && !isContentStopword(t) && t !== joined,
			);
			tokens.length = 0;
			tokens.push(...kept, joined);
		}
	}
	// Multi-word queries wrapping a camelCase NAME (2026-08-18 recall audit):
	// natural phrasing dead-ends because contentTokens splits the name into
	// fragments — "is idOS live" → [id, os, live]; the 2-char fragments flood
	// strict-AND while the joined identity is never rebuilt (that rebuild above
	// is single-word only). So idOS's own record can't match all tokens and the
	// page fills with prominence defaults (dia/band). Live proof: q="is idOS
	// live" → dia/band/alchemy, but q="is idos live" → idos #1. Rebuild the
	// joined form per camelCase word and drop the sub-3-char/stopword split
	// noise, exactly like the single-word path. Only fires when the query both
	// has spaces AND contains an internal-caps word, so all-lowercase and
	// no-name multi-word queries (e.g. "release escrow") are untouched.
	if (/\s/.test(q.trim())) {
		const joinedForms = q
			.trim()
			.split(/\s+/)
			.filter((w) => /[a-z][A-Z]/.test(w))
			.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ""))
			.filter((j) => j.length > 2);
		if (joinedForms.length) {
			const kept = tokens.filter(
				(t) =>
					t.length >= 3 && !isContentStopword(t) && !joinedForms.includes(t),
			);
			tokens.length = 0;
			tokens.push(...kept, ...joinedForms);
		}
	}
	return tokens;
}

// Names people type → the currency codes stored in coverage.currencies.
export const CURRENCY_NAME_TO_CODE: Record<string, string> = {
	"kenyan shilling": "kes",
	"tanzanian shilling": "tzs",
	"argentine peso": "ars",
	"argentinian peso": "ars",
	"mexican peso": "mxn",
	"colombian peso": "cop",
	"chilean peso": "clp",
	"philippine peso": "php",
	"peruvian sol": "pen",
	"nigerian naira": "ngn",
	"brazilian real": "brl",
	"ghanaian cedi": "ghs",
	"south african rand": "zar",
};

// Map a query token to the `types` value it implies, so ranking + admission can
// treat a record that IS the queried category as more relevant than one that
// merely mentions it. Prominence is global; this scopes it to intent.
export const INTENT_TYPE: Record<string, string> = {
	wallet: "Wallet",
	dex: "DEX",
	amm: "DEX",
	swap: "DEX",
	pool: "DEX",
	liquidity: "DEX",
	lending: "Lending",
	lend: "Lending",
	borrow: "Lending",
	bridge: "Bridge",
	payments: "Payments",
	payment: "Payments",
	remittance: "Payments",
	x402: "Payments",
	mpp: "Payments",
	micropayment: "Payments",
	// Raven #39: "what card services can I integrate" is a category question.
	// Without a type behind it the word "card" matched Yellow Card (a name
	// homonym), CyberBrawl (a card GAME) and gift-card shops, while Bridge —
	// on the playbook's own debit-cards page — never entered the pool because
	// its prose did not say "card". Structured truth drives inclusion.
	card: "Card Issuing",
	cards: "Card Issuing",
	debit: "Card Issuing",
	// Playbook battery: "which centralized exchanges list XLM" is a category.
	cex: "Exchange",
	centralized: "Exchange",
	// Truth battery 2026-08-27: the oracle vertical existed only as prose.
	oracle: "Oracle",
	oracles: "Oracle",
	// Guard-D 2026-09-01: "smart contract audit firms for Soroban" ranked
	// redstone-finance (an Oracle) #2 — its lifecycle note says "audited by
	// Veridise", and a passive audited-by mention ranked as if the project
	// WERE an auditor. Auditor questions are category questions; the category
	// is Security. NOTE: the F2 stemmer folds "audited" → "audit" upstream,
	// so property-questions ("is X audited?") also carry the category — fine,
	// because intent admission is additive recall and identity matches
	// dominate the ranking of the named X.
	audit: "Security",
	audits: "Security",
	auditor: "Security",
	auditors: "Security",
	// P4 untyped census 2026-08-31: the yield/asset-management vertical had no
	// enum member — "yield vaults on Stellar" browsed nothing while defindex,
	// cushion and the vault cohort sat untyped or approximated as Lending.
	yield: "Yield",
	vault: "Yield",
	vaults: "Yield",
	// sls-113 (2026-11-07): contracts on a price have their own type. "options"
	// is left out: SHOPPING (nameMatchScore) reads it as choices, as in "wallet
	// options". "futures" only plural: "the future of payments" is no market.
	derivative: "Derivatives",
	derivatives: "Derivatives",
	perp: "Derivatives",
	perps: "Derivatives",
	perpetual: "Derivatives",
	perpetuals: "Derivatives",
	futures: "Derivatives",
	// 2026-12-13: identity and credentials have their own type. "did" is left
	// out: it is a common English word ("did anyone build...").
	identity: "Identity",
	credential: "Identity",
	credentials: "Identity",
	anchor: "Anchor",
	"on-ramp": "Anchor",
	onramp: "Anchor",
	"off-ramp": "Anchor",
	offramp: "Anchor",
	ramp: "Anchor",
	sdk: "SDK",
	indexer: "Indexer",
	explorer: "Explorer",
	rpc: "RPC",
	node: "RPC",
	faucet: "Faucet",
	nft: "NFT",
	rwa: "RWA",
	gaming: "Gaming",
	game: "Gaming",
	stablecoin: "Stablecoin",
	// F1 (2026-07-09 full-surface audit): type-browse queries missed records
	// whose ONLY evidence is types[] — these tokens map browse vocabulary onto
	// the exact select values so candidates + ranking both see them.
	exchange: "DEX",
	education: "Education",
	bootcamp: "Education",
	analytics: "Analytics",
	dashboard: "Analytics",
	security: "Security",
	impact: "Social Impact",
	ai: "AI",
	infrastructure: "Infrastructure",
};

/**
 * Identity groups for camelCase/hyphenated words the tokenizer split.
 *
 * "is FlurboSwap live" tokenizes to [flurbo, swap, live, flurboswap] — and the
 * F2 anchor gate ("a relaxed-tier row must hit at least one anchor") was
 * satisfiable by the FRAGMENT "swap" alone, so a fabricated name containing a
 * real word returned that word's whole category at a keyword tier: soroswap,
 * sushi, alchemy for a project that does not exist, confidently, with every
 * semantic-mode honesty guard bypassed (2026-08-27 through-Raven battery).
 *
 * A split word is ONE identity, not a bag of independent anchors: a row
 * matches the identity only by carrying the joined form ("soroswap") or ALL
 * its fragments — never a single fragment. Queries with no split words return
 * [] and behave exactly as before.
 */
/**
 * Word-boundary hit for identity FRAGMENTS. hitsAnyToken is substring-based
 * (right for prose recall), but a split identity's fragments are evidence of
 * a NAME: "block" substring-hitting "blockchain" made every crypto row
 * satisfy the GetBlockCard group, so the gate excluded nothing. A fragment
 * counts only as a standalone word.
 */
export function hitsWordToken(hay: string, token: string): boolean {
	const esc = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	return new RegExp(`(?:^|[^a-z0-9])${esc}(?:[^a-z0-9]|$)`, "i").test(hay);
}

export function splitIdentityGroups(
	q: string,
): Array<{ joined: string; fragments: string[] }> {
	const groups: Array<{ joined: string; fragments: string[] }> = [];
	for (const raw of q.split(/\s+/)) {
		// Only camelCase words are identity-shaped. Hyphenated VOCABULARY
		// ("non-custodial", "cross-border", "on-ramp") also splits, but those
		// are topic words — grouping them would demand every fragment and cost
		// recall on ordinary queries.
		if (!/[a-z][A-Z]/.test(raw)) continue;
		const joined = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
		if (!joined) continue;
		const parts = tokenize(raw).filter((t) => t !== joined);
		if (parts.length >= 2) groups.push({ joined, fragments: parts });
	}
	return groups;
}

export function intentTypesFor(tokens: string[]): Set<string> {
	const s = new Set<string>();
	for (const raw of tokens) {
		// Raven #39 battery (2026-08-21): category questions come plural —
		// "which DEXes / AMMs / bridges / oracles / wallets / indexers can I
		// integrate" — and every plural missed the singular intent key, so the
		// question lost its category and degraded to word-matching (DEXes →
		// only 10 candidates corpus-wide). Try the singular forms too.
		const forms = new Set<string>([raw]);
		if (raw.length > 3) {
			if (raw.endsWith("ies")) forms.add(`${raw.slice(0, -3)}y`);
			if (raw.endsWith("es")) forms.add(raw.slice(0, -2));
			if (raw.endsWith("s")) forms.add(raw.slice(0, -1));
		}
		for (const t of forms) {
			if (INTENT_TYPE[t]) s.add(INTENT_TYPE[t]);
			for (const syn of SYNONYMS[t] ?? [])
				if (INTENT_TYPE[syn]) s.add(INTENT_TYPE[syn]);
		}
	}
	return s;
}

/**
 * Candidate-inclusion clauses for STRUCTURED select fields (F1, 2026-07-09
 * audit root #1). `types` and `coverage.seps` are select fields — `like` is
 * not safe on them across Payload versions, but `contains` (exact array
 * membership) is, and the INTENT_TYPE map gives us the exact select values a
 * query token implies. Without these clauses a record whose ONLY match is its
 * type (Social Impact: 3/15 retrievable) or its SEP list never becomes a
 * candidate, no matter what the in-memory haystack would score — the sls-018
 * class at the type/sep level.
 */
export function structuredSelectClauses(
	tokens: string[],
): Array<Record<string, { contains: string } | { in: string[] }>> {
	const out: Array<Record<string, { contains: string } | { in: string[] }>> =
		[];
	// `in`, never `contains`: on a hasMany select, contains is case-
	// insensitive SUBSTRING per element — an intent type of "DEX" would
	// admit every Indexer as a candidate (2026-08-28 audit).
	for (const tv of intentTypesFor(tokens)) out.push({ types: { in: [tv] } });
	for (const t of tokens) {
		const m = t.match(/^sep-?(\d{1,3})$/);
		if (m) out.push({ "coverage.seps": { contains: `sep-${m[1]}` } });
	}
	return out;
}

/**
 * Status + lineage half of the candidate where-clause — "which rows may this
 * search even look at". The default pool is the shared RESOLVABLE tier
 * (src/lib/project-status.ts): everything with a public page, Inactive
 * included (a name lookup must still find a project we record as dead) and
 * Draft — hidden pending approval — excluded.
 *
 * ONE OWNER, ONE STATUS FOR A DUPLICATE (2026-09-05). Two lanes hide a
 * duplicate and they used to disagree: the dedup lane parks the lower-ranked
 * twin as Draft, curate's DUPE_MERGES re-marked the same row Inactive 30
 * minutes later, and Inactive is a DEATH VERDICT a consumer reads as "this
 * project shut down". The reason curate chose Inactive was here: a lineage
 * shadow must stay a FOLD CANDIDATE so a lookup of the old name still resolves
 * to the canonical, and the default pool below excludes Draft — so a Draft
 * shadow would have gone dark and broken name continuity.
 *
 * So a shadow (canonicalSlug set) is admitted in query mode REGARDLESS of its
 * status, Draft included. It is never SERVED as itself: the shadow-fold swaps
 * it for its canonical, and the route drops any Draft row that survives the
 * fold. An explicit ?status= stays a hard contract (it already excluded
 * off-status shadows), and browse mode still excludes shadows outright so
 * counts.total and page sizes stay exact.
 */
export function statusAdmissionWhere(
	hasQuery: boolean,
	statusParam: string | null,
): Record<string, unknown> {
	const status = statusParam
		? { equals: statusParam }
		: { in: [...RESOLVABLE_PROJECT_STATUSES] };
	// Browse mode (no query): shadows are merged-away dupes, not real records
	// — excluded in the DB so counts.total and page sizes are exact
	// (re-measure 2026-07-11: ?status=Inactive said total=82 while only 42
	// real rows survived the fold).
	if (!hasQuery) return { status, canonicalSlug: { equals: null } };
	// Explicit ?status= overrides the pool — including for shadows, so a status
	// browse can never be widened by a fold candidate of another status.
	if (statusParam) return { status };
	// Query mode, default pool: status OR shadow. `and` (not a second `or`) —
	// the caller owns top-level `or` for the token clauses, and Payload ANDs
	// every top-level key. `exists` on a text field means set, non-null and
	// non-empty, which is exactly "is a shadow".
	return {
		and: [{ or: [{ status }, { canonicalSlug: { exists: true } }] }],
	};
}

// Ramp/anchor/corridor intent vocabulary. A query carrying any of these (direct
// or via synonym) is asking about fiat ramps/anchors, which is when curated
// `coverage` becomes a first-class retrieval signal (vs. a topic query where a
// stray "usd" shouldn't drag in every anchor).
export const RAMP_VOCAB = new Set([
	"anchor",
	"on-ramp",
	"off-ramp",
	"onramp",
	"offramp",
	"ramp",
	"ramps",
	"fiat",
	"cash-in",
	"cash-out",
	"cashin",
	"cashout",
	"deposit",
	"withdraw",
	"withdrawal",
	"sep-6",
	"sep6",
	"sep-24",
	"sep24",
	"sep-31",
	"sep31",
	"corridor",
]);

export function isRampIntent(tokens: string[]): boolean {
	return tokens.some(
		(t) => RAMP_VOCAB.has(t) || termsForToken(t).some((v) => RAMP_VOCAB.has(v)),
	);
}

// Coverage/type-carrying shape shared by keyword rows. Kept loose so callers can
// pass raw Payload docs or mapped rows.
export interface MatchableProject {
	name?: string | null;
	slug?: string | null;
	shortDescription?: string | null;
	category?: string | null;
	types?: string[] | null;
	supportedNetworks?: string[] | null;
	coverage?: {
		countries?: string[] | null;
		currencies?: string[] | null;
		seps?: string[] | null;
	} | null;
	publicGoods?: { awardRounds?: string[] | null } | null;
}

function covValues(p: MatchableProject): string[] {
	const c = p.coverage;
	if (!c || typeof c !== "object") return [];
	const arr = (v: unknown): string[] =>
		Array.isArray(v)
			? v.filter((x): x is string => typeof x === "string" && !!x)
			: [];
	return [...arr(c.countries), ...arr(c.currencies), ...arr(c.seps)];
}

// The searchable text for a project. Beyond prose (name/description/category) it
// folds in STRUCTURED truth — `types`, `supportedNetworks`, and curated coverage
// values — so a record surfaces for a query its prose doesn't literally contain
// but its structured data does. Coverage PRESENCE additionally implies anchor/
// ramp capability (coverage is only synced onto records that matched an anchor
// partner), so we inject the ramp identity vocabulary for any covered project —
// that is what lets a multi-product issuer answer a generic ramp query.
const COVERAGE_IMPLIES = [
	"anchor",
	"on-ramp",
	"off-ramp",
	"ramp",
	"fiat",
	"deposit",
	"withdraw",
];
export function buildHaystack(p: MatchableProject): string {
	const cov = covValues(p);
	const covText = cov.length ? [...cov, ...COVERAGE_IMPLIES].join(" ") : "";
	const types = Array.isArray(p.types) ? p.types.join(" ") : "";
	const nets = Array.isArray(p.supportedNetworks)
		? p.supportedNetworks.join(" ")
		: "";
	// Structured truth drives INCLUSION (F1): PG-award recipients' prose
	// rarely says "public goods" — the confirmed award itself is what makes
	// the row match the query.
	const pg = p.publicGoods?.awardRounds?.length
		? "scf public goods award maintenance pilots"
		: "";
	// The slug IS identity vocabulary. Without it, a row whose slug differs
	// from its display name is unfindable by its own slug: q="gate-io" scored
	// 1 of 3 tokens against name "Gate" and fell through to semantic
	// neighbours (posted-app, steexp) — while q="gate" found it fine. Both the
	// hyphenated form and its space-split words are included so "gate-io" and
	// "gate io" phrasings match.
	const slug = p.slug ? `${p.slug} ${p.slug.replace(/-/g, " ")}` : "";
	// Dotted/punctuated names are the joined-form's blind side (engine-A
	// P-KNOWN + P-PHRASE, crediolabs-ai): the query rebuild appends
	// "crediolabsai" for q="CredioLabs.AI", but no haystack field carried that
	// form — the name word-splits at the dot — so the record missed its OWN
	// name and both probes fell to semantic neighbours, while every fragment
	// query hit. Carry the canon-joined name and slug as identity vocabulary,
	// the same move the slug line above makes for hyphens. Same class covers
	// coins.ph, arka.fund, stellars.finance and every future dotted seed.
	const joinedName = (p.name ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
	const joinedSlug = (p.slug ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
	// Only forms the hay doesn't already carry verbatim — a plain name's
	// joined form IS the name, and re-adding it would just pad occurrences.
	const baseForms = new Set([(p.name ?? "").toLowerCase(), p.slug ?? ""]);
	const joinedForms = [...new Set([joinedName, joinedSlug])]
		.filter((j) => j.length > 2 && !baseForms.has(j))
		.join(" ");
	return `${p.name ?? ""} ${slug} ${joinedForms} ${p.shortDescription ?? ""} ${p.category ?? ""} ${types} ${nets} ${covText} ${pg}`.toLowerCase();
}

// Negation guard (2026-07-11 audit): substring matching means "custodial"
// hits inside "NON-custodial" — the OPPOSITE meaning — so "custody with
// staking" surfaced three non-custodial products as custody matches. A
// variant occurrence preceded by "non-"/"non " does not count as a hit…
function hasPositiveHit(hay: string, v: string): boolean {
	let i = hay.indexOf(v);
	while (i !== -1) {
		const before = hay.slice(Math.max(0, i - 6), i);
		// "self-custodial" contradicts custody-seeking exactly like
		// "non-custodial" does (re-measure 2026-07-11: sava leaked through on
		// the self- prefix hours after the non- guard shipped).
		if (!/(non|self)[-\s]?$/.test(before)) return true;
		i = hay.indexOf(v, i + 1);
	}
	return false;
}

// The query tokens that hit the haystack (each token once, via any of its
// expanded terms), read together: a token is judged in the whole query's
// context, so ask which idea words a row matched here, never one token at a
// time ("custodial" alone reads "non-custodial" as the opposite).
export function tokenHits(hay: string, tokens: string[]): string[] {
	// …unless the QUERY is itself negation-seeking ("non custodial wallet"):
	// then negated prose is exactly what it's asking for.
	const negSeeking = tokens.some((t) => t.startsWith("non") || t === "self");
	return tokens.filter((t) =>
		termsForToken(t).some((v) =>
			negSeeking ? hay.includes(v) : hasPositiveHit(hay, v),
		),
	);
}

// Prose+structured keyword score: how many query tokens hit the haystack.
export function scoreTokens(hay: string, tokens: string[]): number {
	if (!tokens.length) return 1;
	return tokenHits(hay, tokens).length;
}

/**
 * Mention-vs-identity (2026-07-19 re-measure of the 07-11 audit's item 1):
 * token-coverage scoring read "tokens held in qualified custody" as a 0.97
 * custody match while the actual custody provider sat 5th — a record whose
 * prose merely MENTIONS the query's anchor noun mid-sentence is not the
 * thing the query asks for. The identity zone is where a record states what
 * it IS: name, category, types, supportedNetworks, coverage vocabulary, and the
 * leading clause of the description (the "what-it-is" position).
 */
export function identityZone(p: MatchableProject): string {
	const cov = covValues(p);
	const types = Array.isArray(p.types) ? p.types.join(" ") : "";
	// P-ATTR (F1, 2026-07-21): a project's declared chain support is identity, not
	// mere prose. band/gami-labs/warpdrive carry supportedNetworks=[stellar, evm]
	// with no "evm" in their description, so q=evm ranked them below bridges that
	// merely say "EVM" (band was #19) — anchorIdentity keyed on this zone and they
	// weren't in it. A chain a project structurally supports says what it IS, just
	// like `types`, so it joins the zone. Chain values are specific tokens
	// (evm/solana/xrpl…), so this fires only for chain-named queries.
	const nets = Array.isArray(p.supportedNetworks)
		? p.supportedNetworks.join(" ")
		: "";
	const lead = (p.shortDescription ?? "").slice(0, 60);
	return `${p.name ?? ""} ${p.category ?? ""} ${types} ${nets} ${cov.join(" ")} ${lead}`.toLowerCase();
}

/**
 * Does any anchor (non-generic) token hit the record's identity zone?
 * Negation-guarded like all matching ("non-custodial" in the lead clause is
 * not a custody identity). All-generic queries return true — the rule only
 * discriminates when the query names a real anchor noun.
 */
export function anchorIdentityHit(
	p: MatchableProject,
	tokens: string[],
): boolean {
	const anchors = anchorTokens(tokens);
	if (!anchors.length) return true;
	const zone = identityZone(p);
	return anchors.some((t) =>
		termsForToken(t).some((v) => hasPositiveHit(zone, v)),
	);
}

// Does the record's own `types` match the query's implied category?
export function typeMatch(
	p: MatchableProject,
	intentTypes: Set<string>,
): boolean {
	return (
		intentTypes.size > 0 && (p.types ?? []).some((t) => intentTypes.has(t))
	);
}

// Does the project's curated coverage serve a queried country / currency / SEP?
// High-precision: true only when a query token literally matches a structured
// coverage value. This is what admits a corridor match prose scoring misses.
export function corridorMatch(p: MatchableProject, tokens: string[]): boolean {
	const vals = new Set(covValues(p).map((s) => s.toLowerCase()));
	if (!vals.size) return false;
	return tokens.some((t) => termsForToken(t).some((v) => vals.has(v)));
}

// ── Chain-corridor discriminator (2026-07-21 persona battery) ──
// The bridge analog of corridorMatch. "solana → stellar bridge" surfaced
// spacewalk (a Polkadot↔Stellar bridge) in the top results: every Bridge-type
// record matches "bridge" AND the chain-name synonyms all expand to
// "cross-chain", so the chain token carried no discriminating signal — a
// bridge for the WRONG chain ranked beside the right ones. Bridges carry the
// truth in `supportedNetworks` (spacewalk = [stellar, polkadot, kusama];
// allbridge = [stellar, evm, solana, tron, sui]), so a chain-named bridge
// query must prove the corridor, exactly as a country-named ramp query does.
//
// Canonical query-chain → the supportedNetworks values that PROVE it. EVM-
// family chains are proven by the generic "evm" tag most bridges store, or by
// their own name when a record is chain-specific.
const CHAIN_PROOF: Record<string, string[]> = {
	solana: ["solana"],
	ethereum: ["ethereum", "evm"],
	polygon: ["polygon", "evm"],
	arbitrum: ["arbitrum", "evm"],
	optimism: ["optimism", "evm"],
	avalanche: ["avalanche", "evm"],
	bnb: ["bnb", "bsc", "evm"],
	evm: [
		"evm",
		"ethereum",
		"polygon",
		"arbitrum",
		"optimism",
		"avalanche",
		"bnb",
		"bsc",
		"base",
	],
	polkadot: ["polkadot"],
	kusama: ["kusama"],
	tron: ["tron"],
	xrpl: ["xrpl"],
	sui: ["sui"],
	aptos: ["aptos"],
	starknet: ["starknet"],
	bitcoin: ["bitcoin"],
};
// Raw query token → canonical chain. DELIBERATELY excludes chain tokens that
// are also common English words or ambiguous tickers (sol, base, near, dot,
// op, noble, btc-as-"bit") — a false chain detection would wrongly down-rank a
// legitimate bridge, and the discriminator's whole value is precision. Only
// unambiguous chain names/tickers gate.
const CHAIN_ALIASES: Record<string, string> = {
	solana: "solana",
	ethereum: "ethereum",
	erc20: "ethereum",
	polygon: "polygon",
	matic: "polygon",
	arbitrum: "arbitrum",
	optimism: "optimism",
	avalanche: "avalanche",
	avax: "avalanche",
	bnb: "bnb",
	bsc: "bnb",
	binance: "bnb",
	evm: "evm",
	polkadot: "polkadot",
	kusama: "kusama",
	tron: "tron",
	trx: "tron",
	xrpl: "xrpl",
	xrp: "xrpl",
	ripple: "xrpl",
	sui: "sui",
	aptos: "aptos",
	starknet: "starknet",
	bitcoin: "bitcoin",
};

/** External (non-Stellar) chains the query names, canonicalized. Empty when
 *  the query names none — the discriminator is then inert. */
export function namedChains(tokens: string[]): Set<string> {
	const out = new Set<string>();
	for (const t of tokens) {
		const c = CHAIN_ALIASES[t];
		if (c) out.add(c);
	}
	return out;
}

/**
 * Does this record satisfy the query's chain corridor? True unless the query
 * names an external chain AND the record is a bridge that demonstrably does
 * NOT serve it. Only BRIDGE records are discriminated — a wallet or oracle
 * that merely mentions a chain isn't making a corridor claim. When
 * supportedNetworks is populated it is the authority; an unenriched bridge
 * falls back to a prose mention so we never penalize a record we simply
 * haven't enriched. No chain named / non-bridge record → true (inert), like
 * anchorIdentityHit's all-generic case.
 */
export function chainCorridorHit(
	p: MatchableProject,
	tokens: string[],
): boolean {
	const named = namedChains(tokens);
	if (!named.size) return true;
	const isBridge =
		(p.types ?? []).includes("Bridge") ||
		/\bbridge\b|\bcross[-\s]?chain\b|\binteroperab/i.test(
			`${p.name ?? ""} ${p.shortDescription ?? ""} ${p.category ?? ""}`,
		);
	if (!isBridge) return true;
	const nets = Array.isArray(p.supportedNetworks)
		? p.supportedNetworks.map((s) => s.toLowerCase())
		: [];
	const proves = (c: string): boolean =>
		(CHAIN_PROOF[c] ?? [c]).some((v) => nets.includes(v));
	if (nets.length) return [...named].some(proves);
	// Unenriched supportedNetworks — fall back to a prose/identity mention.
	const hay = buildHaystack(p);
	return [...named].some((c) =>
		(CHAIN_PROOF[c] ?? [c]).some((v) => hay.includes(v)),
	);
}

// A structured relevance hit: the record IS the queried category, OR its
// coverage serves a queried corridor under ramp intent. Structured truth is
// stronger evidence than one extra prose word, so callers admit a structured
// hit one match-tier looser than prose-token-count alone (fixes Sushi's
// strict-AND near-miss and Etherfuse's corridor miss in one rule).
export function structuredHit(
	p: MatchableProject,
	intentTypes: Set<string>,
	tokens: string[],
	rampIntent: boolean,
): boolean {
	if (rampIntent) {
		// Corridor-DISCRIMINATING query (carries a non-ramp token — a country/
		// currency/etc.): bare Anchor-type is NOT enough for looser-tier
		// admission. Every covered anchor scores on the ramp token (its haystack
		// carries the implied ramp vocabulary), so type-only admission made the
		// discriminator optional — "mexico on-ramp" admitted 28 wrong-country
		// anchors at matchMode "strict" (2026-07-08 review, finding 1). The
		// looser tier must prove the CORRIDOR, not the category.
		const hasNonRampToken = tokens.some(
			(t) =>
				!RAMP_VOCAB.has(t) && !termsForToken(t).some((v) => RAMP_VOCAB.has(v)),
		);
		if (hasNonRampToken) return corridorMatch(p, tokens);
		// Pure ramp query ("on-ramp anchors") — listing the category IS the intent.
		return typeMatch(p, intentTypes) || corridorMatch(p, tokens);
	}
	return typeMatch(p, intentTypes);
}

// Name-lookup rank (sls-009): the standard directory-search contract — a
// query that IS a project's name must return that project first, regardless
// of how much authority (prominence/SCF/stars) other keyword matches carry.
export function nameMatchScore(
	name: string,
	slug: string,
	q: string,
	aliases?: string[] | null,
	tokens?: string[],
): number {
	const qq = q.trim().toLowerCase();
	if (!qq) return 0;
	const n = name.trim().toLowerCase();
	const sl = slug.toLowerCase();
	const alias = (v: string) =>
		(aliases ?? []).some((a) => a.trim().toLowerCase() === v);
	if (n === qq || sl === qq || alias(qq)) return 3;
	// The exact-name signal is the FIRST key in the result sort, but it was
	// computed against the RAW query, so ordinary phrasing destroyed it:
	// q="tell me about Bridge" never equals "bridge", so the project literally
	// named Bridge scored 0 here and lost to allbridge/axelar, which merely
	// MENTION bridging. Asking a natural question should not cost a record its
	// own identity. The stopword-stripped tokens are the query's real subject,
	// so an exact hit on those is an exact identity hit too — compared both as
	// written and slug-shaped, since our slugs hyphenate ("blue orion" ->
	// "blue-orion"). Deliberately only promotes to 3 (exact); it never
	// manufactures a weaker prefix/word-boundary match, which is what made
	// nameRank 2/1 a late tiebreaker rather than a primary key.
	// The query's SUBJECT is its anchors, not all its tokens: "is Bridge live"
	// tokenizes to ["bridge","live"], and "bridge live" matches nothing. Generic
	// words were already demoted out of anchor status (#1041), so reusing that
	// same vocabulary here keeps one definition of "what this query is about".
	// Shared mention vetoes for BOTH identity-promotion branches below. The
	// second audit round proved these must sit here, not only on containment:
	// "best hot wallet for stellar" reduces through anchors to exactly "hot
	// wallet", so the equality branch handed the category question to the
	// project named like the category — same defect, older door.
	//
	// AN ARTICLE NEVER PRECEDES A NAME: "what is a hot wallet" asks about the
	// category; a/an in front of the matched span means the words, not the
	// project ("the" stays legal — The Signal). SHOPPING WORDS MEAN THE
	// CATEGORY: a superlative/comparison query wants the category ranked, and
	// rank-1 identity for the like-named project answers a different question.
	const SHOPPING =
		/\b(best|top|cheapest|fastest|safest|easiest|good|better|recommended?|recommendations?|compare|comparison|alternatives?|options?|vs)\b/i;
	const mentionVeto = (needle: string): boolean => {
		if (SHOPPING.test(qq)) return true;
		const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		const flexible = esc.replace(/[\s-]+/g, "[\\s-]+");
		return new RegExp(`\\ban?\\s+${flexible}([^a-z0-9]|$)`, "i").test(qq);
	};
	// A camelCase split leaves its FRAGMENTS beside the joined form ("0xAuth"
	// → ["auth","0xauth"]), and the joined anchors "auth 0xauth" can never
	// equal the name. The tokenizer already treats fragments as subordinate to
	// the joined word; do the same here for the equality test only: drop an
	// anchor that is a substring of another anchor. Names that start with a
	// digit cannot reach the proper-noun rescue below (it requires a capital),
	// so this was the only door left for them — "what is 0xAuth" scored 0 for
	// the record named 0xAuth and ranked it #4 behind three "auth" mentions
	// (engine-a recall miss, 2026-09-13). Mention vetoes still see every token.
	const anchorsAll = anchorTokens(tokens ?? []);
	const anchorsNoFragments = anchorsAll.filter(
		(a) => !anchorsAll.some((b) => b !== a && b.includes(a)),
	);
	let joined = anchorsNoFragments.join(" ").trim();
	// A single content token IS the query's subject even when anchor vocabulary
	// drops it for length: "what is DD" tokenizes to ["dd"], and anchorTokens'
	// sub-3-char guard (right for fragment noise in multi-token queries) left
	// the subject empty, so the record literally named DD could never win its
	// own phrase while prominent rows filled the page (engine-a P-PHRASE miss,
	// open since 07-22). Equality-only promotion preserves the guard's purpose:
	// a 2-char token still has to EQUAL a name/slug/alias to score anything.
	// Cross-vendor audit (2026-08-31): anchorTokens also drops tokens for
	// GENERICITY, and this rescue was re-promoting those — "what is sol"
	// scored 3 against a row named Sol, bypassing the vocabulary's own
	// design note that sol is never a lone anchor (Solana ambiguity). Only a
	// LENGTH-dropped token is rescued; a generic word stays a category
	// mention, exactly what its demotion decided.
	if (
		!joined &&
		(tokens ?? []).length === 1 &&
		!GENERIC_QUERY_TOKENS.has(tokens?.[0] ?? "")
	)
		joined = tokens?.[0] ?? "";
	if (joined && joined !== qq && !mentionVeto(joined)) {
		const hyphen = joined.replace(/\s+/g, "-");
		if (n === joined || sl === joined || sl === hyphen || alias(joined))
			return 3;
	}
	// THE NAME APPEARS VERBATIM IN THE QUERY (the 2026-08-30 recall-miss class).
	//
	// The path above reduces the QUERY through anchorTokens and then compares it
	// to the UNREDUCED name — so any name containing a word that reduction
	// strips can never match itself. "is Stellar Tools live" reduces to "tools",
	// which is not "stellar tools"; the project literally named Stellar Tools
	// scored 0 for its own name. Reproduced live before the fix, top-3 for each:
	//   "is Stellar Tools live"       -> beamable, trustswap, trustline
	//   "is Stellar Wallets Kit live" -> hot-wallet, hana, albedo
	//   "tell me about Rise In"       -> scorechain, alchemy, xoxno
	//   "is Block by Block live"      -> exaion, fastbuka, nethermind
	// This score is the FIRST sort key, so the record lost on its own identity
	// and unrelated rows won. 26 of the 56 open ledger findings are this.
	//
	// The fix compares against the RAW query instead, which needs no reduction
	// to stay honest: if the full name occurs in the question as WHOLE WORDS,
	// the question is about that record. Word boundaries are load-bearing — a
	// bare substring test would match "dd" inside "sudden" and promote a
	// two-letter name onto half the corpus.
	// MULTI-WORD ONLY, and that restriction is the whole safety argument.
	//
	// A single word appearing in a question is a MENTION, not an identity
	// claim: the project named "Bridge" must not own "cross-chain bridge to
	// stellar", and slug "stellar" must not own "payments on Stellar today".
	// Single-word identity already has a path — the proper-noun promotion
	// below, which requires capitalisation MID-SENTENCE, so sentence case
	// cannot fake it. This containment test deliberately does not duplicate
	// that judgement; it only handles what that path structurally cannot see:
	// a multi-word name, whose co-occurrence in order is not a coincidence.
	// "Stellar Wallets Kit" appearing intact in a question is about that
	// record; "bridge" appearing in one is not.
	const distinctive = (needle: string): boolean =>
		needle.split(/[\s-]+/).filter(Boolean).length > 1;
	// THE QUERY MUST BE ABOUT NOTHING BUT THE NAME. Containment alone turned
	// out to promote ordinary English: an adversarial audit ran the exported
	// scorer against the live directory and found "what is the rise in TVL on
	// Stellar" handing rank-1 identity to the project named Rise In, "give
	// credit to the auditors" to Give Credit, "walk through the transaction
	// block by block" to Block by Block — confirmed live before this fix
	// ("best protocol for yield on stellar" returned for-yield at #1). A
	// multi-word name appearing in order is not a coincidence, but it IS how
	// English works; the difference between naming a project and using its
	// words is whether the query carries any OTHER subject.
	//
	// So: strip the query to content tokens, remove the name's own tokens, and
	// require everything left to be generic question-scaffolding ("live",
	// "maintained", "tools"). "is Stellar Wallets Kit live" leaves {live} —
	// generic, promote. "what is the rise in TVL" leaves {tvl} — a real
	// subject, reject. This also stops a SHORTER name shadowing a longer one:
	// a project named "Stellar Wallets" leaves {kit, live} for the Kit query,
	// and kit is not generic.
	//
	// Known residual, deliberate: a query that IS the name plus scaffolding
	// ("best dex tools on stellar" for a project named DEX Tools) still
	// promotes — after stripping, nothing distinguishes it from asking about
	// the project, and refusing it would reopen the recall class this branch
	// exists to fix.
	const queryIsOnlyAbout = (needle: string): boolean => {
		const nameToks = new Set(needle.split(/[\s-]+/).filter(Boolean));
		// contentTokens keeps a hyphenated compound whole ("stellar-wallets-kit")
		// and splits camelCase into fragments ("DeFi" -> de, fi; "iOS" -> os), so
		// a token also counts as the name's own when every hyphen part is — or
		// when it is a fragment of the name's compact form. Without the fragment
		// check, "what is Stellar DeFi Hub" left {de, fi} uncovered and the rule
		// rejected the exact recall probe this branch exists to serve.
		const compact = needle.replace(/[^a-z0-9]/g, "");
		const covered = (t: string): boolean =>
			nameToks.has(t) ||
			GENERIC_QUERY_TOKENS.has(t) ||
			(t.length >= 2 && compact.includes(t)) ||
			t
				.split("-")
				.every((p) => !p || nameToks.has(p) || GENERIC_QUERY_TOKENS.has(p));
		return contentTokens(q).every(covered);
	};
	const bounded = (needle: string): boolean => {
		if (needle.length < 2) return false;
		if (!distinctive(needle)) return false;
		const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		// slugs hyphenate what the query spaces: match either separator
		const flexible = esc.replace(/[\s-]+/g, "[\\s-]+");
		if (!new RegExp(`(^|[^a-z0-9])${flexible}([^a-z0-9]|$)`, "i").test(qq))
			return false;
		if (mentionVeto(needle)) return false;
		return queryIsOnlyAbout(needle);
	};
	if (
		bounded(n) ||
		bounded(sl) ||
		(aliases ?? []).some((a) => bounded(a.trim().toLowerCase()))
	)
		return 3;
	// Proper-noun promotion (wave-5, the Hermes case): "what happened to
	// Hermes exchange on Stellar" carries ONE capitalized proper noun
	// mid-sentence, and that word exactly equalling a record's name or
	// alias is an identity signal the joined-anchors path cannot see (the
	// join is "happened hermes exchange"). Promote ONLY a word the user
	// CAPITALIZED mid-query (never the first word — sentence case is not a
	// signal — and never network names, which appear capitalized in nearly
	// every query). Lowercase category words ("bridge to stellar") never
	// fire this, so category queries keep their ranking.
	const NETWORK_WORDS = new Set(["stellar", "soroban", "lumens", "xlm"]);
	const capitalized = qq.length
		? (q.trim().match(/(?<=\s)[A-Z][A-Za-z0-9-]{2,}/g) ?? [])
		: [];
	// A capital INSIDE a word is a casing nobody produces by accident. That
	// makes it a stronger identity signal than the rule above, and it needs
	// neither of that rule's two conditions: sentence case cannot capitalise a
	// letter mid-word, so the first-word exclusion is unnecessary, and the
	// capital need not come first. "is zkCross live" matched nothing precisely
	// because the regex above wants the capital in position 0 and zkCross's is
	// in position 2.
	//
	// A lowercase letter must PRECEDE the capital, which is what separates
	// "zkCross" from "DEX". Acronyms are how people write categories — a
	// question about "NFT tooling" is not a claim about a project named NFT —
	// and GENERIC_QUERY_TOKENS holds 44 words, none of them acronyms, so there
	// is nothing here to gate them on. They stay out.
	const intercaps = (q.trim().match(/[A-Za-z][A-Za-z0-9-]*/g) ?? []).filter(
		(w) => {
			const upper = w.slice(1).search(/[A-Z]/);
			return upper >= 0 && /[a-z]/.test(w.slice(0, upper + 1));
		},
	);
	// Both branches promote only on EXACT equality to a name, slug or alias —
	// this is not the containment test above, so a false positive requires the
	// user to have typed the whole name.
	for (const w of [...capitalized, ...intercaps]) {
		const lw = w.toLowerCase();
		if (NETWORK_WORDS.has(lw)) continue;
		if (n === lw || sl === lw || alias(lw)) return 3;
	}
	// A camelCase word is its own subject: "tell me about GetBlockCard" -> the
	// group's joined form "getblockcard" IS the identity being asked about,
	// but the flat anchor join above ("block card getblockcard") matches
	// nothing. Try each group's joined form directly — again promoting only
	// to exact.
	for (const g of splitIdentityGroups(q)) {
		const nj = n.replace(/[^a-z0-9]/g, "");
		if (nj === g.joined || sl.replace(/-/g, "") === g.joined || alias(g.joined))
			return 3;
	}
	if (n.startsWith(qq)) return 2;
	const esc = qq.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	return new RegExp(`\\b${esc}\\b`).test(n) ? 1 : 0;
}

/**
 * Query mode keeps a lineage shadow (canonicalSlug set) as a NAME proxy only:
 * the old name must still resolve to the canonical (statusAdmissionWhere), so
 * a shadow lends the canonical its rank when the query matched its name /
 * slug / aliases — never when it matched stale types or prose the canonical
 * may not carry. q=education served stellar-passport #1 above 32 typed rows
 * (2026-09-13): its Draft shadow `passport` still said types [Wallet,
 * Education] plus the SDF/SCF boosts, ranked first, and the fold swapped in a
 * canonical that is neither. Non-shadows always keep their rank.
 */
export function shadowEarnedRank(
	p: MatchableProject & {
		canonicalSlug?: string | null;
		identity?: { aliases?: string[] | null } | null;
	},
	q: string,
	tokens: string[],
): boolean {
	if (!p.canonicalSlug || p.canonicalSlug === p.slug) return true;
	return (
		nameMatchScore(p.name ?? "", p.slug ?? "", q, p.identity?.aliases, tokens) >
		0
	);
}
