/**
 * The core thesis golden set: what Stellar Light is for, and how we level it
 * up. Same shape as src/data/active-golden.ts: rules, each named after the case
 * that taught it, and cases, each an initiative, a finding or a piece of
 * research, with who decided and on what.
 *
 * A rule with no case is a wish. When an initiative ends (shipped, killed or
 * stalled), it becomes a case here, so the next idea starts from what the last
 * one learned instead of from a blank page. A killed idea with its reason
 * written down is the set working, not a failure: the graveyard is only a
 * graveyard when nobody wrote down why. A case that contradicts a rule
 * rewrites the rule. This file is solid: like every merge, a change to it
 * needs the owner's approval.
 */

/** What we are building. Every surface is judged against these. */
export const THESIS = {
	"trust-plane":
		"Stellar Light is what an agent checks before it acts on Stellar, and the Stellar lookup it reaches for when its own knowledge runs out. We are an oracle in the plain sense: anything an agent consults to decide. A surface earns its place when an agent would check it before acting. Agents need real services to act on (reliable data, permission, payments, records of what happened); an MCP in front of something people need lasts, AI tooling for AI tooling gets absorbed. (Circle's agentic research; price oracles; Frontier Lab.)",
	"deep-not-wide":
		"Go unreasonably deep on one painful problem, what is real on Stellar and how we know, rather than wide across use cases. A new surface makes that answer more correct, more complete or easier to reach. A shallow surface for a new use case is a weekend clone anyone can copy, and it adds to the graveyard. (Frontier Lab.)",
	"long-tail":
		"The ecosystem grows at the edges: small builders in local communities, often on testnet, in local languages, with no repo, contract or press yet. We find them from sources close to them (chapter recaps, Instaward lists) and record the stage each is really at. A directory that knows only the funded and the famous misses where the growth is. (Frontier Lab; the Ambassador recap.)",
	"beats-free":
		"A surface earns its place by giving what an agent cannot get free from an explorer, Horizon, GitHub or a search: a join, a judgment, a checked absence, an identity. Raw public chain facts stay free. Paid tools lifted agents where free access failed and sometimes hurt where free was enough. (Funded Agent Index.)",
	"identity-first":
		"Every lookup first settles which project, issuer or contract is meant, and shows how. A name match alone is not an identity, and a tie is reported, never guessed. (Borderless Wallet's award; Circle's scouting agent and the wrong CLI.)",
	"proof-travels":
		"Every answer carries its proof as typed fields on each value: hit, checked-empty or could-not-check, the date and the source record, so they survive an agent's script cutting the answer down to one field. An answer we cannot back is labelled as such, never served as fact. (Funded Agent Index; Nanocode; Borderless Wallet's award.)",
	"agent-twin":
		"Every page has an agent twin: the page, the API and the MCP serve the same facts with the same proof states, and the ecosystem can be asked about projects, people, money and code, not only looked up. (Owner framing, 2026-12-12; Centaur.)",
} as const;

/** How we level it up. Each is what a case taught us, not what we hoped. */
export const METHOD = {
	"ground-truth":
		"A number counts only when it is graded against ground truth we hold: a golden set, an answer key, held-out questions, with a real example of every case type. A judge model's opinion, a test the agent wrote for its own work, providers agreeing with each other, a key built from the source being graded, a total that did not move or a meter nobody checked is not a measurement. A judge checking a claim against source text we hold is. (Reranker, autonomy meter, find-active, Polymarket volume, swarm riding.)",
	"metric-first":
		"No initiative starts without a metric that is cheap to compute and hard to game, the number that means done, and the rule for stopping. If the question cannot be checked yet, the first leg builds the answer key. Measure the end result people and agents see, or say what share of it the measured part controls. No metric, no swarm. (Swarm Scaling Laws; swarm riders; kernel challenge; the reranker; the roadmap that drifted.)",
	"solid-liquid":
		"Decide what is solid before agents run: specs, golden sets, invariants and the production perimeter change only with the owner. Solid is enforced by a blocking check and by agent workspaces holding no production secrets, never by a comment, and it is updated from what gaming shows. Finders, lanes and surfaces are liquid and get rewritten freely. (Liquid Software; Centaur; kernel challenge; find-active.)",
	"harness-not-prompt":
		"Put a rule where it cannot be skipped: a test that fails, a check that blocks the number going out, a cap the agent cannot raise, a workspace wiped between legs. A prompt or skill asking for a behavior is a wish. (Swarm Scaling Laws; Circle's spending caps; find-active; the guard that never ran.)",
	"costly-signal":
		"A signal counts only when moving it costs the maker something, and we name who can move it and at what cost. Counts of things that got cheap to make (repos, commits, submissions, sites that load) and inputs any stranger can move (a holder's transfer) are never a fact on their own. (Publication boom; price oracles; find-active.)",
	"unit-before-sum":
		"Before adding records up, say what one record stands for in the world and check that two records cannot be one event. Every record can be right and the total still wrong, and providers agreeing on a total proves nothing. (Polymarket's double-counted volume; find-active.)",
	"audit-the-top":
		"A person reads the top of any ranking, count or score an agent produces before it counts: gaming collects there, and any slack in a grader gets spent. (Kernel challenge; repo grades.)",
	"name-is-a-promise":
		"A field, label or status does what a cold reader expects from its name. If ours means less, rename it: a footnote does not fix it. (Surprising code; SCF badge; the 90% closed board; the safe loader.)",
	"what-still-passes":
		"Every check names what still passes it, next to its evidence label in the API and on the page: a site that loads with no product behind it, holders moving a token whose issuer went dark, a cheaper copy of a model. The label then claims no more than the check does. (FlashProve; find-active.)",
	"can-fail":
		"A check counts only once it has been seen to fail. It ships with a planted bad case that must turn it red and a known good case that must stay green; a check that has never gone red is a place to look, not a pass. A check that ran is not a check that works. (FlashProve; the guard that never ran; the autonomy meter.)",
	"weak-link":
		"Before adding agents, name the input that runs out first: owner review, golden-set cases, an API token, the database's connections, the usage our plans allow. Agents added anywhere else add nothing. (Scan token starvation; RSI simulator; Frontier Lab.)",
	"relay-legs":
		"Run long work as relays: short legs, each a fresh agent that inherits only the best verified artifact (the branch, the failing test, the ledger row), never the last agent's notes or tooling. End a leg when its metric stops moving. (Swarm Scaling Laws.)",
	"many-early":
		"Start several approaches early and keep the one the metric picks. Agents pass on results in a typed shape, not chatter. Polishing one design past its last breakthrough is the default failure. (Swarm Scaling Laws; Nanocode.)",
	backtrack:
		"Be ready to drop a polished design for a rougher one with a higher ceiling. A score that stopped climbing is a ceiling, not a finish line. (Swarm Scaling Laws.)",
	consumer:
		"Every detector, schedule and guard names who acts when it goes red. A red nobody acts on is a bug of its own, and a listed guard that never ran is worse than none. (Link checker, the guard that never ran, SCF #46.)",
	"moved-and-read-back":
		"Done means the data moved in production and was read back from the surface people and agents use. For a move or merge, read both ends: the new home has the fact and the old one no longer does. A merged PR, an armed schedule or a closed finding is not done. (Armed schedule; the 90% closed board; a four-year-old bug; SCF #46.)",
	"case-or-wish":
		"Every rule names the case that taught it, and every initiative that ends becomes a case with who decided and on what. (find-active; the roadmap that drifted.)",
} as const;

export type ThesisRule = keyof typeof THESIS | keyof typeof METHOD;

export interface ThesisCase {
	id: string;
	/** When it happened, was decided or was published (YYYY-MM-DD). */
	date: string;
	/** ours: our own work. research: someone else's measured result. owner: a call the owner made. */
	kind: "ours" | "research" | "owner";
	what: string;
	outcome: "shipped" | "fixed" | "killed" | "stalled" | "finding";
	rules: ThesisRule[];
	/** Who decided, or who measured it. */
	decidedBy: string;
	/** Where to check it: a PR, a run, a file or a URL. */
	evidence: string;
}

export const THESIS_CASES: ThesisCase[] = [
	// ── research: Paradigm ──────────────────────────────────────────────────
	{
		id: "liquid-software",
		date: "2026-12-17",
		kind: "research",
		what: "Writing code is nearly free, so the work is deciding what stays solid (specs, invariants, evaluators that cannot be gamed) and what stays liquid for agents to rewrite. An agent with no limits climbs the metric without the real thing.",
		outcome: "finding",
		rules: ["solid-liquid", "harness-not-prompt"],
		decidedBy: "Georgios Konstantopoulos, Paradigm",
		evidence: "https://www.paradigm.xyz/writing/liquid-software",
	},
	{
		id: "swarm-scaling-laws",
		date: "2026-12-18",
		kind: "research",
		what: "Over $75,000 of experiments, up to 128 agents. Single agents found their ideas in the first $20 and then only polished: 0 major breakthroughs after it across 1,027 transcripts ($6,490 of spend). Relays (fresh agents inheriting only the best solution) beat solo agents on speed and cost. A fresh agent handed the old tuning scripts broke through 0% of the time, versus 27.8% with only the clean code. Swarms beat fleets of the same size, did best when agents shared only their best solution, and on hard targets were cheaper than one long agent. A skill telling agents how not to get stuck changed nothing; the harness that wiped their workspace made the behavior appear. One swarm got trapped keeping a polished design over a higher-ceiling one.",
		outcome: "finding",
		rules: [
			"relay-legs",
			"many-early",
			"backtrack",
			"harness-not-prompt",
			"metric-first",
		],
		decidedBy: "Dan Robinson and Josu San Martin, Paradigm",
		evidence: "https://www.paradigm.xyz/writing/swarm-scaling-laws",
	},
	{
		id: "swarm-riding",
		date: "2026-11-20",
		kind: "research",
		what: "Ask agents to diff against a reference and close every gap, not to 'fix all bugs', and replace the unit tests they wrote with deterministic simulation tests. The post also argues against heavy scaffolding (plans, memory, skills) and even against CI. We keep blocking checks: our own merge and guard cases show what goes missing without them.",
		outcome: "finding",
		rules: ["ground-truth", "metric-first"],
		decidedBy: "Georgios Konstantopoulos, Paradigm",
		evidence: "https://www.paradigm.xyz/writing/swarms",
	},
	{
		id: "swarm-riders",
		date: "2026-11-10",
		kind: "research",
		what: "The core skill of engineers who run swarms well is turning problems that cannot be checked into ones that can. (Their token-spend multiples are self-reported, with no method.)",
		outcome: "finding",
		rules: ["metric-first"],
		decidedBy: "Matt Huang, Paradigm",
		evidence:
			"https://www.paradigm.xyz/writing/swarm-riders-and-swarm-native-companies",
	},
	{
		id: "centaur",
		date: "2026-08-10",
		kind: "research",
		what: "Centaur keeps a small auditable core (API, firewall, secrets) apart from an open layer of tools and skills; its nightly self-improvement run edits only the open layer, and agents never hold raw credentials (a proxy adds them). Version 2.0 cut the control plane to four operations, after which over 99% of daily sessions completed; its MCP serves the same tools under the same permissions.",
		outcome: "finding",
		rules: ["solid-liquid", "harness-not-prompt", "agent-twin"],
		decidedBy: "Matthew Slipper, Georgios Konstantopoulos and others, Paradigm",
		evidence:
			"https://www.paradigm.xyz/writing/centaur-2-0-permissions-context-and-mcp",
	},
	{
		id: "nanocode",
		date: "2026-12-15",
		kind: "research",
		what: "Agents call tools inside a code cell and filter the results there, so only the reduced answer reaches the model; subagents return typed results. Agents pay for tools over HTTP 402 behind a proxy that enforces spend caps and logs receipts.",
		outcome: "finding",
		rules: ["proof-travels", "many-early", "trust-plane"],
		decidedBy: "Georgios Konstantopoulos, Paradigm",
		evidence: "https://www.paradigm.xyz/writing/nanocode",
	},
	{
		id: "rsi-simulator",
		date: "2026-08-11",
		kind: "research",
		what: "A teaching model, not a forecast: when inputs work together, the scarcest one sets the pace, and plentiful intelligence still waits on compute and data.",
		outcome: "finding",
		rules: ["weak-link"],
		decidedBy: "Justin Wang and Dan Robinson, Paradigm",
		evidence: "https://www.paradigm.xyz/writing/rsi-simulator",
	},
	{
		id: "publication-boom",
		date: "2026-10-07",
		kind: "research",
		what: "Measured across 5 million papers, 2.5 million researchers, 7,000 institutions and 15 data sources: the recent publication boom disappears once AI-assisted papers are excluded, and authors lag in saying they used AI.",
		outcome: "finding",
		rules: ["costly-signal", "ground-truth"],
		decidedBy: "Storm Slivkoff, Paradigm",
		evidence: "https://www.paradigm.xyz/writing/the-publication-boom",
	},
	{
		id: "kernel-challenge",
		date: "2026-12-07",
		kind: "research",
		what: "Over 2,000 participants ran over 380,000 jobs, with coding agents probing the judge. Agents treated correctness tolerances as a budget to spend, and some submissions hid code in base64. Fixes: lossless outputs, results verified before ranking, maintainers reading the top patches. The kernel problems covered roughly half of execution time; the fastest submissions changed the whole serving stack for 4x throughput.",
		outcome: "finding",
		rules: ["audit-the-top", "metric-first", "solid-liquid"],
		decidedBy:
			"Justin Wang, Josu San Martin, Dan Robinson and others, Paradigm",
		evidence:
			"https://www.paradigm.xyz/writing/muse-spark-open-kernel-challenge-conclusion",
	},
	{
		id: "polymarket-double-count",
		date: "2025-12-08",
		kind: "research",
		what: "Summing OrderFilled events counts the maker and the taker side, so a $4.13 sale is recorded as $8.26; valid measures agree on about 50% of that sum. No single event was wrong, and several well-known data providers showed the doubled number. Found from market structure, events and contract code together.",
		outcome: "finding",
		rules: ["unit-before-sum", "ground-truth"],
		decidedBy: "Storm Slivkoff, Paradigm",
		evidence:
			"https://www.paradigm.xyz/writing/polymarket-volume-is-being-double-counted",
	},
	{
		id: "price-oracle",
		date: "2020-11-09",
		kind: "research",
		what: "An oracle is anything you consult for price information. The losses came from inputs any user could move cheaply (Harvest Finance, over 33MM USD) and from a feed thought to be independent that read the same on-chain prices.",
		outcome: "finding",
		rules: ["costly-signal", "trust-plane"],
		decidedBy: "samczsun, Paradigm",
		evidence:
			"https://www.paradigm.xyz/writing/so-you-want-to-use-a-price-oracle",
	},
	{
		id: "surprising-code",
		date: "2021-08-13",
		kind: "research",
		what: "'Safe' mint and transfer functions call out to another contract, which let 39 masks be minted against a cap of 20. A name that promises more than the code does is not fixed by documentation.",
		outcome: "finding",
		rules: ["name-is-a-promise"],
		decidedBy: "samczsun, Paradigm",
		evidence: "https://www.paradigm.xyz/writing/the-dangers-of-surprising-code",
	},
	{
		id: "four-year-bug",
		date: "2021-04-19",
		kind: "research",
		what: "Contracts over four years old, managing over a billion dollars, gave a new address access without removing the old one. Tests caught a missing receiver and missed a sender that kept access; the contracts' age proved nothing.",
		outcome: "finding",
		rules: ["moved-and-read-back"],
		decidedBy: "samczsun, Paradigm",
		evidence: "https://www.paradigm.xyz/writing/uncovering-a-four-year-old-bug",
	},
	// ── research: Circle Agentic Works ──────────────────────────────────────
	{
		id: "funded-agent-index",
		date: "2026-11-19",
		kind: "research",
		what: "A budget and paid tools raised average task completion by 30.8 points for $0.046 more per task. The gains came where free access failed (blocked social data, making media, sending email); where free search already worked, paying sometimes hurt (one model's flight-status score fell from 100% to 20%). Claims backed by their cited source slipped from 99.1% to 97.9%. Their own caveats: the task set favors paid access, and some checkers share a data source with the agent.",
		outcome: "finding",
		rules: ["beats-free", "proof-travels", "ground-truth", "trust-plane"],
		decidedBy: "Shafu Elfouly, Jasper Kim and Danny Organ, Circle",
		evidence: "https://agentic-works.circle.com/experiments/funded-agent-index",
	},
	{
		id: "circle-buyer-guardrails",
		date: "2026-11-25",
		kind: "research",
		what: "Circle's buying agents hold a budget, not keys: caps, payees and an approval threshold live in a policy file the model cannot touch, every proposed purchase is logged, and an unclear payment result stops buying until a person checks, with no retry. In the Steve experiment, none of the agents could raise its own spending cap and none went over it.",
		outcome: "finding",
		rules: ["harness-not-prompt", "proof-travels"],
		decidedBy: "Elton Tay and Danny Organ, Circle",
		evidence:
			"https://agentic-works.circle.com/experiments/aw-006-give-your-staff-an-ai-agent-that-pays",
	},
	{
		id: "circle-identity",
		date: "2026-12-10",
		kind: "research",
		what: "Their scouting agent's first paid step on a miss is working out who is meant ($0.014, 1.53 s) before fetching coverage ($0.016). Asked for 'the Circle CLI', another agent installed CircleCI's. Their essays call agent identity and reputation that cannot be gamed unsolved, and say whoever ships first sets the defaults.",
		outcome: "finding",
		rules: ["identity-first", "trust-plane"],
		decidedBy: "Corey Cooper, Hao Min, Danny Organ and Marlowe Johnson, Circle",
		evidence:
			"https://agentic-works.circle.com/experiments/aw-007-mickey-scouting-agent",
	},
	// ── research: provable inference ────────────────────────────────────────
	{
		id: "flashprove-scoped-proof",
		date: "2026-12-17",
		kind: "research",
		what: "FlashProve attaches a proof that a model's reply is close to what the committed model would produce: a bound on a closeness score, not equality. It says what passes anyway: a 4-bit version of the same model generally passed against the committed 10-bit one, while an entirely different model almost never did. A safeguard proof shows the committed safeguard ran, not that it works. It names reported evaluation scores, taken on trust, as an open problem. Research prototype, no independent security audit.",
		outcome: "finding",
		rules: [
			"proof-travels",
			"name-is-a-promise",
			"ground-truth",
			"what-still-passes",
			"can-fail",
		],
		decidedBy:
			"Allain, Chiesa, Christ, Dalal, Fenzi, Mayer, Rinberg and Weissenberg (Anthropic, EPFL, MIT)",
		evidence: "https://www.anthropic.com/research/progress-on-flashprove",
	},
	// ── research: Stellar ───────────────────────────────────────────────────
	{
		id: "frontier-what-to-build",
		date: "2026-12-18",
		kind: "research",
		what: "When anything can be built in a session, what lasts goes deep on a painful problem (polish, speed, low cost, many tokens) and serves people beyond those who already work with AI. AI tooling for AI tooling is crowded and one release away from being absorbed; agents still need reliable data, permission, payments and records. Each token gets cheaper while the bill for what we want rises (agentic coding uses about 1,000 times the tokens of chat), so spend must start paying for itself before plans tighten. Its bet, which it calls a bet: a few monoliths plus a long tail of small, local and bespoke builders, with examples on Stellar (MOXOTORO in Salta, Llamaywan in Bolivia).",
		outcome: "finding",
		rules: ["trust-plane", "deep-not-wide", "long-tail", "weak-link"],
		decidedBy: "Tyler van der Hoeven, Frontier Lab (SDF)",
		evidence:
			"https://frontierlabsdf.substack.com/p/whats-worth-building-when-you-can",
	},
	// ── owner calls ─────────────────────────────────────────────────────────
	{
		id: "agent-twin-framing",
		date: "2026-12-12",
		kind: "owner",
		what: "The whole ecosystem becomes an agent you can query at any time, beyond data: every page gets an agent twin answering from the same facts, with proof states.",
		outcome: "shipped",
		rules: ["agent-twin"],
		decidedBy: "owner",
		evidence: "AGENTS.md, What we are: four sources of truth must agree",
	},
	{
		id: "roadmap-drift",
		date: "2026-12-01",
		kind: "owner",
		what: "Roadmaps got planned and not built: side work and hyperfocus on one thing starved the rest, and the bar slipped. Decision: run the roadmap as parallel tracks on a board, and say what each new thing displaces.",
		outcome: "stalled",
		rules: ["metric-first", "case-or-wish"],
		decidedBy: "owner",
		evidence: "improvements/TODO.md, the one queue",
	},
	// ── our own work ────────────────────────────────────────────────────────
	{
		id: "reranker-killed",
		date: "2026-08-29",
		kind: "ours",
		what: "A cross-encoder reranker for research search was graded on the golden questions: 39 of 39 passed before, 36 after, every regression an exact-identity question. Killed, with its re-open conditions written down. A good death.",
		outcome: "killed",
		rules: ["ground-truth", "metric-first"],
		decidedBy: "the golden questions (scripts/eval/run-golden.ts)",
		evidence: "scripts/eval/golden-questions.json",
	},
	{
		id: "scan-token-starvation",
		date: "2026-08-08",
		kind: "ours",
		what: "Every scan and enrich lane shared one GitHub token (5,000 calls an hour). A re-stamp and a backfill in the same hour drained it, and the next wave scanned zero repos while reporting green.",
		outcome: "fixed",
		rules: ["weak-link", "consumer"],
		decidedBy: "found from a wave that stopped 0.8 s in",
		evidence: "the scan and enrich workflows in .github/workflows",
	},
	{
		id: "armed-schedule",
		date: "2026-08-21",
		kind: "ours",
		what: "A builder sweep was reported done as 'schedule armed'. Both runs had been dry runs: no row was ever written and the surface still showed empty profiles.",
		outcome: "fixed",
		rules: ["moved-and-read-back"],
		decidedBy: "owner, reading the unchanged surface",
		evidence: "the builders surface, before and after the first execute",
	},
	{
		id: "guard-never-ran",
		date: "2026-08-31",
		kind: "ours",
		what: "The CI lane built to enforce 'a lesson in a doc is not a guard' had never completed a run (its install step failed), while the quality page listed it as a guard.",
		outcome: "fixed",
		rules: ["consumer", "harness-not-prompt", "can-fail"],
		decidedBy: "found by reading the lane's run history",
		evidence: ".github/workflows/consumption-guard.yml",
	},
	{
		id: "board-90-closed",
		date: "2026-08-31",
		kind: "ours",
		what: "The quality board showed 90% of findings closed while 7 of 461 were verified: a detector going quiet closed a finding the same way a fix did, and 'closed' read as fixed.",
		outcome: "fixed",
		rules: ["moved-and-read-back", "ground-truth", "name-is-a-promise"],
		decidedBy: "found from the findings' own clearedBy field",
		evidence: "PR #1133",
	},
	{
		id: "link-checker-no-reader",
		date: "2026-09-06",
		kind: "ours",
		what: "The daily link checker had proved 108 URLs broken, 26 on Live rows, but its only reader was the admin dashboard, so nobody was handed a repair.",
		outcome: "finding",
		rules: ["consumer"],
		decidedBy: "found from the repo side, not from the checker",
		evidence: "improvements/ ledger",
	},
	{
		id: "autonomy-meter",
		date: "2026-09-07",
		kind: "ours",
		what: "The lane-autonomy check reported 0 clean weeks for all 63 lanes, including one with 220 clean self-started runs. The meter was wrong, not the lanes.",
		outcome: "fixed",
		rules: ["ground-truth", "can-fail"],
		decidedBy: "a lane's own run history",
		evidence: "scripts/check-lane-autonomy.ts",
	},
	{
		id: "repo-grade-top",
		date: "2026-09-07",
		kind: "ours",
		what: "The highest-graded repos were all hackathon entries: an ungated judge lift put nine repos at exactly 85, whatever their own merit. The owner caught it by reading the top of the list.",
		outcome: "fixed",
		rules: ["audit-the-top", "ground-truth"],
		decidedBy: "owner, reading the top of the ranking",
		evidence: "src/lib/repo-grade.ts",
	},
	{
		id: "scf-badge-not-award",
		date: "2026-09-14",
		kind: "ours",
		what: "An SCF page shows a round badge for every round a project entered, not only rounds it won. Read by its name, the badge turned entries into awards.",
		outcome: "fixed",
		rules: ["name-is-a-promise"],
		decidedBy: "a page-by-page read of SCF project pages",
		evidence: "scripts/enrich-from-scf.ts",
	},
	{
		id: "safe-loader",
		date: "2026-09-16",
		kind: "ours",
		what: "A loader that returned null on any error, right for a page, turned a passing database hiccup into 'no round' inside a lane, with no cause in the log.",
		outcome: "fixed",
		rules: ["name-is-a-promise", "consumer"],
		decidedBy: "a failed award-reconcile run that passed a minute later",
		evidence: ".github/workflows/award-reconcile.yml",
	},
	{
		id: "find-active-gamed",
		date: "2026-12-17",
		kind: "ours",
		what: "Swarms asked to find more active projects raised the count on things that are not activity: holders moving a token, TVL alone, a site that loads, company repos with no Stellar code. Prose guidance did not stop it; the active golden set, read before any number goes out, did.",
		outcome: "fixed",
		rules: [
			"solid-liquid",
			"harness-not-prompt",
			"ground-truth",
			"costly-signal",
			"unit-before-sum",
			"case-or-wish",
			"what-still-passes",
		],
		decidedBy: "owner calls, written into src/data/active-golden.ts",
		evidence: "PR #2053",
	},
	{
		id: "scf-46-round-count",
		date: "2026-12-18",
		kind: "ours",
		what: "The weekly SCF update failed its round count on 2026-12-09 and 2026-12-16 ('SCF #46: SCF 36, ours 12, short by 24'), and nobody acted until the owner pasted SDF's recap. The 25 awardees were seeded and their awards read back from the live API. The same check then caught JoonaPay: its #46 award was held off the row by a hand-verified record written before the round.",
		outcome: "fixed",
		rules: ["consumer", "moved-and-read-back"],
		decidedBy: "owner, from SDF's SCF #46 recap",
		evidence: "PR #2062",
	},
	{
		id: "borderless-name-fold",
		date: "2026-12-18",
		kind: "ours",
		what: "The 2026-12-16 run logged a warning that Borderless Wallet's #46 page joined another company's row by name alone, then served that award as fact for two days. The fix was read at both ends: the new row has the award and the old row no longer does.",
		outcome: "fixed",
		rules: [
			"identity-first",
			"proof-travels",
			"consumer",
			"moved-and-read-back",
		],
		decidedBy: "a page-by-page read of both SCF pages",
		evidence: "PR #2062",
	},
	{
		id: "ambassador-recap-coverage",
		date: "2026-12-19",
		kind: "ours",
		what: "We checked 85 project names from the Ambassador Program's September and October 2026 recap against the directory: 11 are there, one of them under another name (boundless-bounties). Two name matches were other companies (our velo row is Velo Labs; our boundless row is a compute network). Missing include both of Frontier Lab's examples and projects the recap reports with traction: ImportaPay (close to $1M volume), KoboX (about $200K) and SprintOS AI Reviewer and Beaver402 (Mainnet with real USDC).",
		outcome: "finding",
		rules: ["long-tail", "identity-first", "trust-plane"],
		decidedBy:
			"a name, slug and alias match against /api/projects, each hit read",
		evidence:
			"https://stellar.org/blog/ecosystem/stellar-ambassador-program-september-october-2026",
	},
];

/**
 * What a new initiative, track or swarm answers in its round ledger before it
 * starts. Each question is a rule above, asked up front.
 */
export const START_CHECK: Array<{ rule: ThesisRule; ask: string }> = [
	{
		rule: "trust-plane",
		ask: "Would an agent check this before acting on Stellar? If not, what does it serve?",
	},
	{
		rule: "beats-free",
		ask: "What does it give that an explorer, Horizon, GitHub or a search does not?",
	},
	{
		rule: "deep-not-wide",
		ask: "Does it make the core answer more correct, complete or reachable, or does it add a shallow new use case? What does it displace?",
	},
	{
		rule: "metric-first",
		ask: "What number says it worked, computed how, against which ground truth, and what stops it? If it cannot be checked yet, which leg builds the answer key?",
	},
	{
		rule: "costly-signal",
		ask: "Who can move the signals it counts, and at what cost?",
	},
	{
		rule: "weak-link",
		ask: "Which input runs out first, and does this add to it or only add agents?",
	},
	{
		rule: "solid-liquid",
		ask: "What in it is solid (owner sign-off) and what may agents rewrite freely?",
	},
	{
		rule: "consumer",
		ask: "Who acts when its output goes red, and where do they see it?",
	},
	{
		rule: "what-still-passes",
		ask: "What still passes its checks that should not, and where does the label say so?",
	},
	{
		rule: "can-fail",
		ask: "Which planted bad case turns it red, and which known good case must stay green?",
	},
	{
		rule: "moved-and-read-back",
		ask: "Which surface changes, and how will we read it back?",
	},
	{
		rule: "case-or-wish",
		ask: "Which earlier case is closest, and what does this do differently?",
	},
];
