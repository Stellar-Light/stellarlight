/**
 * Improvement-ledger orchestrator — the FEEDER wiring for src/lib/improvement-ledger.ts.
 *
 * Reads every quality detector's committed artifact (the weekly engine JSONs +
 * the dated raven-drift run), normalizes each finding-array into one shape
 * tagged with its SURFACE, and upserts into the status-tracked ledger. Prior
 * status (in-wave / fixed / verified / lesson) is preserved; a prior `open`
 * finding a detector stops reporting is auto-`cleared`. Emits the /quality
 * summary row.
 *
 *   pnpm exec tsx scripts/improvement-ledger.ts        # write the ledger
 *   pnpm exec tsx scripts/improvement-ledger.ts --dry  # print, don't write
 *
 * No DB / network / token — pure repo-file read, so this is CI-safe (unlike the
 * through-Raven feeder, whose token can't live in CI). Run it after any
 * detector's weekly artifact refreshes; commit ledger/findings.json +
 * engine/weekly/improvement-ledger-latest.json (git history = the dated archive).
 */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
	applyWaves,
	countByKind,
	type Finding,
	findingId,
	isKindMapped,
	isSyntheticQuery,
	kindOf,
	RAVEN_DRIFT_ARTIFACT,
	ravenDriftFindings,
	type Severity,
	SURFACES,
	type Surface,
	summarizeLedger,
	upsertFindings,
	type WaveManifest,
} from "../src/lib/improvement-ledger";
import { ledgerMode } from "../src/lib/repo-takeover";
import { isFabricatedProbe } from "./eval/battery-banks";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEEKLY = join(ROOT, "improvements/engine/weekly");
const ENGINE = join(ROOT, "improvements/engine");
const AUDITS = join(ROOT, "improvements/audits");
const LEDGER_FILE = join(ROOT, "improvements/ledger/findings.json");
const SUMMARY_FILE = join(WEEKLY, "improvement-ledger-latest.json");
// Wave manifests — the deliberate detect→verified transitions (slice 3).
const WAVES_DIR = join(ROOT, "improvements/waves/ledger");
const NIGHTLY = join(ROOT, "improvements/engine/nightly");

// biome-ignore lint/suspicious/noExplicitAny: detector artifacts are heterogeneous JSON
type Row = any;

interface ArraySpec {
	key: string;
	/**
	 * Surface and severity may be a function of the row: one detector can raise
	 * findings that belong to different kinds of work. Engine D is the case that
	 * forced this — "we ranked badly" and "we don't hold this record" both arrive
	 * in `misses`, but one is a retrieval bug and the other is curation, and
	 * filing them identically means the backlog can never distinguish a fire
	 * from a shopping list.
	 */
	surface: Surface | ((r: Row) => Surface);
	mode: string | ((r: Row) => string);
	severity: Severity | ((r: Row) => Severity);
	/** keep only rows that are genuine findings (some arrays mix ok+fail) */
	keep?: (r: Row) => boolean;
	/** pull a stable, human probe string from a row */
	probe: (r: Row) => string | undefined;
	/** When the finding cannot be acted on from this repo — an upstream
	 *  consumer's stale catalog or its scorer — name the blocker. The board
	 *  counts these apart from the defect backlog; they are never dropped. */
	blockedOn?: (r: Row) => string | undefined;
}

const resolve = <T>(v: T | ((r: Row) => T), r: Row): T =>
	typeof v === "function" ? (v as (r: Row) => T)(r) : v;

interface SourceSpec {
	source: string;
	file: string; // relative to WEEKLY unless absolute-ish handled below
	dir?: string; // override dir
	arrays: ArraySpec[];
}

const str = (v: unknown): string | undefined =>
	typeof v === "string" && v.trim() ? v.trim() : undefined;

// Contract findings need the op for uniqueness — `note` in one op ≠ `note` in
// another. Qualifies the field/param with its op when both are present.
const opField = (r: Row, key: string): string | undefined => {
	const op = str(r?.op);
	const f = str(r?.[key]);
	if (op && f) return `${op} · ${f}`;
	return f ?? op;
};

// Each detector's finding-arrays, tagged with the surface they belong to.
// Supersession freshness (P5): an archived curated-pool repo with no entry in
// REPO_SUPERSESSIONS. The weekly check reads the public repos API, so a miss
// is a curation refresh queued for a human/agent read of the archive banner.
/** Weak-basis liveness (check-weak-basis-liveness, weekly). A Live row on a
 *  weak basis whose product URL now contradicts the claim is OUR error — the
 *  directory asserts something the product itself denies — so it files as a
 *  real defect, not a maintenance refresh. Rows the probe could not read never
 *  reach the artifact's contradicted list. */
const WEAK_BASIS_LIVENESS_SPEC: SourceSpec = {
	source: "weak-basis-liveness",
	file: "weak-basis-liveness-latest.json",
	dir: join(ROOT, "improvements/audits"),
	arrays: [
		{
			key: "rows",
			surface: "directory",
			mode: "status-contradicted",
			severity: "medium",
			keep: (r) => str(r?.verdict) === "CONTRADICTED",
			probe: (r) => str(r?.slug),
		},
	],
};

const SUPERSESSION_FRESHNESS_SPEC: SourceSpec = {
	source: "supersession-freshness",
	file: "supersession-freshness-latest.json",
	dir: join(ROOT, "improvements/audits"),
	arrays: [
		{
			key: "missing",
			surface: "code",
			mode: "supersession-unrecorded",
			severity: "low",
			probe: (r) => str(r?.fullName),
		},
	],
};

/** Proven-broken external URLs (check-links, daily). A dead citation is a
 *  curation refresh — relink the record or retire it — not a served bug, so it
 *  files under a maintenance mode and is counted in the refresh queue rather
 *  than the "ours, still reproducing" backlog. The probe is trinary upstream:
 *  only PROVEN-broken URLs reach the artifact, so a bot wall never files. */
const LINK_HEALTH_SPEC: SourceSpec = {
	source: "link-health",
	file: "link-health-latest.json",
	dir: join(ROOT, "improvements/audits"),
	arrays: [
		{
			key: "broken",
			surface: "directory",
			mode: "broken-link",
			severity: "medium",
			probe: (r) => str(r?.url),
		},
		// A URL that answers 200 but now reads as another business or a parked
		// domain (page-verdict.ts): the same repair as a dead link, relink or
		// retire the record (stabble.org, 2026-11-04).
		{
			key: "notTheProduct",
			surface: "directory",
			mode: "link-not-the-product",
			severity: "medium",
			probe: (r) => str(r?.url),
		},
	],
};

/** Ambassador recap intake (check-ambassador-recaps, monthly). Projects an
 *  SDF Ambassador Program recap names that the directory does not hold, and
 *  names that match a row whose links say it is another project. Unlisted is
 *  a curation add for a person to review (a recap does not make a project
 *  Live), so it files in the refresh queue. A name conflict files as a
 *  defect: a name-only join there would serve one company as another. */
const AMBASSADOR_RECAP_SPEC: SourceSpec = {
	source: "ambassador-recap",
	file: "ambassador-recap-latest.json",
	dir: join(ROOT, "improvements/audits"),
	arrays: [
		{
			key: "missing",
			surface: "directory",
			mode: "recap-project-unlisted",
			severity: "low",
			probe: (r) => str(r?.name),
		},
		{
			key: "conflicts",
			surface: "directory",
			mode: "recap-name-conflict",
			severity: "medium",
			probe: (r) =>
				str(r?.name) && str(r?.slug)
					? `${str(r?.name)} vs ${str(r?.slug)}`
					: undefined,
		},
	],
};

/** Repo-ranking answer key (check-repo-ranking, daily). A written ordering
 *  claim that the LIVE index contradicts. This is a served defect, not a
 *  refresh: an agent asking for the reference implementation is handed the
 *  wrong repo. Pairs the guard could not read never reach `INVERTED`. */
const REPO_RANKING_SPEC: SourceSpec = {
	source: "repo-ranking",
	file: "repo-ranking-latest.json",
	dir: join(ROOT, "improvements/audits"),
	arrays: [
		{
			key: "rows",
			surface: "retrieval",
			mode: "ranking-inverted",
			severity: "high",
			keep: (r) => str(r?.verdict) === "INVERTED",
			probe: (r) => {
				const h = str(r?.higher);
				const l = str(r?.lower);
				return h && l ? `${h} > ${l}` : (h ?? l);
			},
		},
	],
};

/** Endpoint agreement (check-endpoint-agreement, daily). A resolution fact —
 *  is this alive, what replaced it — served on one agent-reachable path and
 *  withheld on another. A defect: the answer an agent gets depends on which
 *  door it came through. */
const ENDPOINT_AGREEMENT_SPEC: SourceSpec = {
	source: "endpoint-agreement",
	file: "endpoint-agreement-latest.json",
	dir: join(ROOT, "improvements/audits"),
	arrays: [
		{
			key: "rows",
			surface: "contract",
			mode: "endpoint-disagreement",
			severity: "medium",
			keep: (r) => str(r?.verdict) === "missing",
			probe: (r) => str(r?.repo),
		},
	],
};

/** Gone repos (check-gone-repos, daily). A row we SERVE whose repository
 *  GitHub 404s — three of them ranked first for their own name on 2026-09-14.
 *  That is ours and served, not a maintenance refresh, so it files as a real
 *  defect. Only rows the probe got a 404 status for reach `rows` with
 *  verdict "gone"; unchecked rows carry their own verdict and never file. */
const GONE_REPOS_SPEC: SourceSpec = {
	source: "gone-repos",
	file: "gone-repos-latest.json",
	dir: join(ROOT, "improvements/audits"),
	arrays: [
		{
			key: "rows",
			surface: "code",
			mode: "repo-gone",
			severity: "high",
			keep: (r) => str(r?.verdict) === "gone" && str(r?.was) !== "gone",
			probe: (r) => str(r?.fullName),
		},
	],
};

const SPECS: SourceSpec[] = [
	GONE_REPOS_SPEC,
	REPO_RANKING_SPEC,
	ENDPOINT_AGREEMENT_SPEC,
	WEAK_BASIS_LIVENESS_SPEC,
	SUPERSESSION_FRESHNESS_SPEC,
	LINK_HEALTH_SPEC,
	AMBASSADOR_RECAP_SPEC,
	{
		source: "golden-eval",
		file: "golden-eval-latest.json",
		arrays: [
			{
				key: "graded",
				surface: "retrieval",
				mode: "golden-fail",
				severity: "high",
				keep: (r) => r?.status && r.status !== "PASS" && r.status !== "N/A",
				probe: (r) => str(r?.question) ?? str(r?.id),
			},
		],
	},
	{
		source: "engine-d-demand",
		file: "engine-d-demand-latest.json",
		arrays: [
			{
				key: "misses",
				// A demand miss is one of two different jobs and they were being
				// filed as one. "We ranked badly for a thing we HOLD" is a
				// retrieval bug — code. "We hold no record of the thing asked
				// for" is a coverage gap — curation. Engine D emits GAP for the
				// latter (a semantic page whose advisory states plainly that no
				// project matches the name, since openapi@1.8.27), so route it to
				// the directory surface at medium.
				//
				// This is not softening the number. It is refusing to let a
				// shopping list sit at the top of the fire list where no
				// retrieval fix can ever close it — the only way to "fix"
				// `octoplace` as a retrieval finding is to invent a project.
				surface: (r) => (str(r?.class) === "GAP" ? "directory" : "retrieval"),
				mode: (r) => (str(r?.class) === "GAP" ? "coverage-gap" : "demand-miss"),
				severity: (r) => (str(r?.class) === "GAP" ? "medium" : "high"),
				// Drop synthetic/test noise — a `zzzznonexistent…` smoke query or a
				// fat-finger `test` returning 0 is CORRECT, not a demand gap. Mining
				// it as a HIGH fire manufactures a finding on our own probe traffic.
				keep: (r) => {
					const q = str(r?.query) ?? str(r?.q) ?? str(r?.question);
					// Also drop our OWN fabricated canaries. isSyntheticQuery cannot
					// see them: it matches literal-nonsense shapes, and the absent-
					// banks are built to read as real Stellar projects. The battery
					// fires them through Raven, whose adapter sends no User-Agent, so
					// engine-d counts them as genuine Raven demand. Six such rows sat
					// open on the board — findings whose only possible fix was to
					// invent a fake project.
					return !!q && !isSyntheticQuery(q) && !isFabricatedProbe(q);
				},
				probe: (r) => str(r?.query) ?? str(r?.q) ?? str(r?.question),
			},
		],
	},
	{
		source: "engine-a-recall",
		file: "engine-a-recall-latest.json",
		arrays: [
			{
				key: "failures",
				surface: "retrieval",
				// MEDIUM not high: these are answer-key long-tail misses; the
				// bucket-level recall SLA (the green /quality "Recall N/N" row)
				// still passes above its floor. 226 highs would swamp genuine
				// fires (contract gaps, scf overclaims). The ledger's job is to
				// surface this tail; its severity is "work it down", not "on fire".
				mode: "recall-miss",
				severity: "medium",
				// expected is the human-readable intent ("idos in top-3 for …");
				// falls back to the raw probe URL.
				probe: (r) => str(r?.expected) ?? str(r?.probe) ?? str(r?.name),
			},
		],
	},
	{
		source: "scf-crosscheck",
		file: "scf-crosscheck-latest.json",
		arrays: [
			{
				key: "overstated",
				surface: "scf",
				mode: "scf-overstated",
				severity: "high",
				probe: (r) => str(r?.slug) ?? str(r),
			},
			{
				key: "understated",
				surface: "scf",
				mode: "scf-understated",
				severity: "high",
				probe: (r) => str(r?.slug) ?? str(r),
			},
			{
				key: "roundsOverstated",
				surface: "scf",
				mode: "scf-round-overclaim",
				severity: "medium",
				probe: (r) => str(r?.slug) ?? str(r),
			},
		],
	},
	{
		source: "corpus-health",
		file: "corpus-health-latest.json",
		arrays: [
			{
				key: "s5_junk_urls",
				surface: "corpus",
				mode: "junk-url",
				severity: "low",
				probe: (r) => str(r?.url) ?? str(r),
			},
			{
				key: "s6_bad_titles",
				surface: "corpus",
				mode: "bad-title",
				severity: "low",
				probe: (r) => str(r?.url) ?? str(r?.title) ?? str(r),
			},
			{
				key: "s7_stalled",
				surface: "corpus",
				mode: "stalled-source",
				severity: "medium",
				probe: (r) => str(r?.source) ?? str(r),
			},
			{
				key: "s8_mirrors",
				surface: "corpus",
				mode: "mirror-dupe",
				severity: "low",
				probe: (r) => str(r?.url) ?? str(r),
			},
		],
	},
	{
		source: "engine-b-sweeps",
		file: "engine-b-sweeps-latest.json",
		arrays: [
			{
				key: "s3_duplicates",
				surface: "directory",
				mode: "dupe",
				severity: "medium",
				probe: (r) => str(r?.slug) ?? str(r?.name) ?? str(r),
			},
			{
				key: "s3b_domain_duplicates",
				surface: "directory",
				mode: "domain-dupe",
				severity: "medium",
				probe: (r) => str(r?.domain) ?? str(r?.slug) ?? str(r),
			},
			{
				key: "s4_staleness",
				surface: "directory",
				mode: "stale-record",
				severity: "low",
				probe: (r) => str(r?.slug) ?? str(r),
			},
		],
	},
	{
		source: "engine-e-contract",
		file: "engine-e-contract-latest.json",
		arrays: [
			{
				key: "silentParams",
				surface: "contract",
				mode: "silent-param",
				severity: "medium",
				probe: (r) => opField(r, "param"),
			},
			{
				key: "invalidAccepted",
				surface: "contract",
				mode: "invalid-accepted",
				severity: "medium",
				probe: (r) => opField(r, "param"),
			},
			{
				key: "missingFields",
				surface: "contract",
				mode: "missing-field",
				severity: "high",
				probe: (r) => opField(r, "field"),
			},
			{
				key: "ambiguous",
				surface: "contract",
				mode: "ambiguous-contract",
				severity: "low",
				probe: (r) => opField(r, "param"),
			},
		],
	},
];

// ── Nightly detectors (lessons/2026-08-12: this layer used to file an issue
// and vanish — the sdkCapabilities hole had no ledger row because nothing
// nightly fed the spine). nightly-health.yml writes these via
// scripts/nightly-findings.ts and commits them; an artifact with an empty
// failures array is the auto-clear signal, so specs read committed files
// exactly like the weeklies. All share the artifact shape
// { generatedAt, detector, failures: [{probe, note?, surface?, known?}] }.
const NIGHTLY_SPECS: SourceSpec[] = [
	{
		source: "nightly-note-freshness",
		file: "note-freshness-latest.json",
		dir: NIGHTLY,
		arrays: [
			{
				key: "failures",
				surface: "code",
				mode: "note-stale",
				// Low: the note was true on its asOf date; the registry moved since.
				// Closes when the note is re-verified (asOf advanced) or removed.
				severity: "low",
				probe: (r) => str(r?.probe),
			},
		],
	},
	{
		source: "nightly-drift",
		file: "api-drift-latest.json",
		dir: NIGHTLY,
		arrays: [
			{
				key: "failures",
				surface: "contract",
				mode: "api-drift",
				// High: drift means the spec/docs LIE about live behaviour.
				severity: "high",
				probe: (r) => str(r?.probe),
			},
		],
	},
	{
		source: "nightly-field-population",
		file: "field-population-latest.json",
		dir: NIGHTLY,
		arrays: [
			{
				key: "failures",
				// The detector stamps the surface from the probed path
				// (repos→code, research→corpus, partners→anchors, else directory);
				// validate against the closed set so a typo can't mint a surface.
				surface: (r) =>
					SURFACES.includes(str(r?.surface) as Surface)
						? (str(r?.surface) as Surface)
						: "directory",
				mode: "population-miss",
				// knownFailing-marked probes are acknowledged open work (low);
				// an unmarked pinned probe going empty is a fire (high).
				severity: (r) => (r?.known ? "low" : "high"),
				probe: (r) => str(r?.probe),
			},
		],
	},
	{
		source: "nightly-claims",
		file: "verify-claims-latest.json",
		dir: NIGHTLY,
		arrays: [
			{
				key: "failures",
				surface: "contract",
				mode: "claim-blocker",
				severity: "high",
				probe: (r) => str(r?.probe),
			},
		],
	},
	{
		source: "nightly-battery",
		file: "battery-coverage-latest.json",
		dir: NIGHTLY,
		arrays: [
			{
				key: "failures",
				surface: "corpus",
				mode: "battery-coverage-weak",
				// Low: the external referee's question set is a backlog COMPASS,
				// not a fire — weak cases rank the ingest/curation queue.
				severity: "low",
				probe: (r) => str(r?.probe),
			},
		],
	},
	{
		source: "nightly-completeness",
		file: "record-completeness-latest.json",
		dir: NIGHTLY,
		arrays: [
			{
				key: "failures",
				surface: "directory",
				mode: "completeness-residual",
				// Medium: residual lists are work-down inventory, not fires —
				// same reasoning as engine-a's long tail. Outage rows ride along;
				// the workflow's red issue is the fire path for those.
				severity: "medium",
				probe: (r) => str(r?.probe),
			},
		],
	},
];

// The through-Raven feeder (scripts/raven-loop.ts) — golden questions graded via
// the REAL gateway. Its misses are consumer-path failures our direct-API evals
// can't see. Lives in improvements/engine/ (local-run, committed as evidence).
const RAVEN_LOOP_SPEC: SourceSpec = {
	source: "raven-loop",
	file: "raven-loop-latest.json",
	dir: ENGINE,
	arrays: [
		{
			key: "misses",
			surface: "consumer",
			mode: "raven-consumer-miss",
			// A canonical question the SDF gateway can't answer through the real
			// path is serious — the consumer sees it directly.
			severity: "high",
			probe: (r) => str(r?.query),
		},
		{
			key: "demandDeadends",
			surface: "consumer",
			mode: "consumer-demand-deadend",
			// A REAL demand query the API answers RIGHT NOW but the through-Raven
			// path drops to zero — a consumer-path loss (routing/envelope), not a
			// data gap. Medium: the underlying rows are already fallback-quality
			// (engine-d flagged them WEAK/FALLBACK); work it down, not on fire.
			severity: "medium",
			probe: (r) => str(r?.query),
		},
		{
			key: "codeMisses",
			surface: "code",
			mode: "consumer-code-shallow",
			// explainRepo returned no file-level depth (or errored) for a code
			// question — the repos + DeepWiki were indexed exactly to prevent that.
			severity: "medium",
			probe: (r) => str(r?.query),
		},
	],
};

// The routing-accuracy eval (scripts/raven-routing.ts) — asks Raven's `search`
// tool a real user's NATURAL question and checks the RIGHT scout op ranks. Only
// misses on ALREADY-cataloged ops are emitted (the eval skips lagging ops), so
// a finding here means the op exists in Raven's index but the question doesn't
// reach it — a description/ranking gap on the consumer path.
const RAVEN_ROUTING_SPEC: SourceSpec = {
	source: "raven-routing",
	file: "raven-routing-latest.json",
	dir: ENGINE,
	arrays: [
		{
			key: "misses",
			surface: "consumer",
			mode: "routing-miss",
			// Medium: the user still gets an answer (from a fallback op), just not
			// our purpose-built one; and a stale cataloged description can still be
			// awaiting re-baseline. Work it down, not on fire.
			severity: "medium",
			probe: (r) => str(r?.query),
			// The detector classifies every miss with evidence (missClass). Two of
			// the classes are not ours to fix: Raven has not re-read our text
			// (catalog-lag), or its scorer decides the outcome regardless of our
			// text (stopword scoring, id-noun exclusion, bare names with no field
			// to carry them). 2026-09-05: 16 of 17 open routing misses were these,
			// and the board called all 17 "still reproducing" as if they were ours.
			blockedOn: (r) => {
				const c = str(r?.missClass);
				if (c === "catalog-lag") return "raven-catalog-lag";
				if (
					c === "outscored" ||
					c === "id-noun-exclusion" ||
					c === "no-scout-op" ||
					c === "named-entity"
				)
					return "raven-scorer";
				return undefined;
			},
		},
		{
			key: "demandMisses",
			surface: "consumer",
			mode: "demand-routing-miss",
			// A question REAL users ask often (Engine D telemetry) whose answer
			// isn't OUR directory through Raven — high-signal because it's weighted
			// by real frequency. Medium (same lag caveat), ranked by the ledger's
			// age/severity; the probe carries the query so waves can target them.
			severity: "medium",
			probe: (r) => str(r?.query),
		},
	],
};

// The weekly packet-stamp re-check (scripts/check-packet-stamps.ts), whose
// artifact lives in improvements/audits/ with the other check-* guards. Only
// the two decided verdicts become findings: a COULD-NOT-CHECK row is a page we
// failed to read, and filing it would put our own instrument's blindness on
// the backlog as if it were a broken stamp.
const PACKET_STAMPS_SPEC: SourceSpec = {
	source: "packet-recheck",
	file: "packet-stamps-latest.json",
	dir: AUDITS,
	arrays: [
		{
			key: "rows",
			surface: "directory",
			// A stamp whose own deciding page no longer supports it — the
			// orbitcdp/skyhitz class — is a false claim served on a project row.
			mode: (r) =>
				str(r?.verdict) === "REVIVED" ? "stamp-revived" : "stamp-contradicted",
			// A revival is a project we called dead that is answering again: worth
			// a human re-grade, but nobody is being told something false today.
			severity: (r) => (str(r?.verdict) === "REVIVED" ? "medium" : "high"),
			keep: (r) =>
				str(r?.verdict) === "CONTRADICTED" || str(r?.verdict) === "REVIVED",
			probe: (r) => {
				const slug = str(r?.slug);
				const reason = str(r?.reason);
				return slug && reason ? `${slug} — ${reason}` : slug;
			},
		},
	],
};

// The weekly SDK facts check (scripts/check-sdk-facts.ts): a source that
// moved past src/data/sdk-facts.ts. Unread sources sit in `unchecked` and
// never become rows. An unlisted or changed advisory is a security fact the
// lists get wrong, and so is a wrong inherited range (alsoAffects): both are
// defects; the rest are refreshes of the table. Rows a run carried forward
// from an unread source stay findings: an unread week is not a repair.
const SDK_FACTS_SPEC: SourceSpec = {
	source: "sdk-facts",
	file: "sdk-facts-latest.json",
	dir: AUDITS,
	arrays: [
		{
			key: "rows",
			surface: "code",
			mode: (r) => `sdk-${str(r?.kind) ?? "drift"}`,
			severity: (r) =>
				str(r?.kind)?.startsWith("advisory-") ||
				str(r?.kind) === "also-affects-changed"
					? "high"
					: str(r?.kind)?.startsWith("deprecation-") ||
							str(r?.kind)?.startsWith("withdrawn-")
						? "medium"
						: "low",
			probe: (r) => {
				const kind = str(r?.kind);
				const subject = str(r?.subject);
				return kind && subject ? `${kind} ${subject}` : undefined;
			},
		},
	],
};

// enrich-repos' redirect check (src/lib/repo-takeover.ts), written on each
// full run. A claim whose path now redirects into another owner's empty repo
// is curation: remove the claim, or claim the new path directly. A redirect
// GitHub answered in part is our read failing. A denied row is a decision
// already made and never a finding.
const REPO_REDIRECTS_SPEC: SourceSpec = {
	source: "repo-redirects",
	file: "repo-redirects-latest.json",
	dir: AUDITS,
	arrays: [
		{
			key: "rows",
			surface: (r) =>
				ledgerMode(r) === "redirect-taken" ? "directory" : "code",
			mode: (r) => ledgerMode(r) ?? "redirect-taken",
			// A refusal already keeps the repo off the project; what is left is
			// a stale claim. A redirect not judged is retried next run.
			severity: (r) => (ledgerMode(r) === "redirect-taken" ? "medium" : "low"),
			keep: (r) => ledgerMode(r) !== null,
			probe: (r) => {
				const claimed = str(r?.claimed);
				const to = str(r?.to);
				return claimed && to ? `${claimed} redirects to ${to}` : undefined;
			},
		},
	],
};

function readJson(path: string): Row | null {
	try {
		return JSON.parse(readFileSync(path, "utf8"));
	} catch {
		return null;
	}
}

/**
 * When did the run behind this artifact actually happen?
 *
 * NOT when we read the file. The orchestrator can run daily against an
 * artifact whose detector last ran a week ago — and did: on 2026-07-26 every
 * open high-severity finding traced to an engine-d artifact 5 days past its
 * weekly refresh, ranked top of the backlog because ranking rewarded age.
 * Only the artifact's own stamp can tell those apart, so an unstamped
 * artifact returns undefined and its findings count as UNCONFIRMED rather
 * than being credited with a run they can't evidence.
 */
function evidenceStamp(data: Row): string | undefined {
	const raw = data?.generatedAt ?? data?.ranAt ?? data?.meta?.generatedAt;
	const s = typeof raw === "string" ? raw.trim() : "";
	return s && !Number.isNaN(Date.parse(s)) ? s : undefined;
}

function extractFromSpecs(): { detected: Finding[]; sources: string[] } {
	const nowIso = new Date().toISOString();
	const detected: Finding[] = [];
	const sources: string[] = [];

	for (const spec of [
		...SPECS,
		...NIGHTLY_SPECS,
		RAVEN_LOOP_SPEC,
		RAVEN_ROUTING_SPEC,
		PACKET_STAMPS_SPEC,
		SDK_FACTS_SPEC,
		REPO_REDIRECTS_SPEC,
	]) {
		const path = join(spec.dir ?? WEEKLY, spec.file);
		const data = readJson(path);
		if (!data) {
			console.warn(`  · skip ${spec.source} — artifact missing (${spec.file})`);
			continue;
		}
		sources.push(spec.source);
		const evidenceAt = evidenceStamp(data);
		let n = 0;
		for (const a of spec.arrays) {
			const arr = data[a.key];
			if (!Array.isArray(arr)) continue;
			for (const row of arr) {
				if (a.keep && !a.keep(row)) continue;
				const probe = a.probe(row);
				if (!probe) continue;
				detected.push({
					id: findingId(spec.source, probe),
					source: spec.source,
					surface: resolve(a.surface, row),
					probe,
					failureMode: resolve(a.mode, row),
					...(a.blockedOn?.(row) ? { blockedOn: a.blockedOn(row) } : {}),
					severity: resolve(a.severity, row),
					firstSeen: nowIso,
					lastSeen: nowIso,
					status: "open",
					evidenceAt,
				});
				n++;
			}
		}
		const age = evidenceAt
			? `evidence ${new Date(evidenceAt).toISOString().slice(0, 10)}`
			: "UNSTAMPED — findings count as unconfirmed";
		console.log(`  · ${spec.source}: ${n} finding(s) · ${age}`);
	}

	// raven-drift (consumer surface): only ops MISSING beyond grace are findings;
	// lagging-within-grace is expected, not a finding (catalog-lag is not drift).
	// It reads the artifact the daily workflow writes; a run that could not
	// look files a could-not-check finding and does not count as coverage.
	const rd = readJson(join(ROOT, RAVEN_DRIFT_ARTIFACT));
	if (rd) {
		const { covered, findings } = ravenDriftFindings(rd, nowIso);
		if (covered) sources.push("raven-drift");
		detected.push(...findings);
		console.log(
			`  · raven-drift: ${covered ? `${findings.length} missing op(s)` : "could not check"} · ${RAVEN_DRIFT_ARTIFACT}`,
		);
	}

	return { detected, sources };
}

/** Every wave manifest under improvements/waves/ledger/*.json. */
function readWaveManifests(): WaveManifest[] {
	let files: string[];
	try {
		files = readdirSync(WAVES_DIR).filter((f) => f.endsWith(".json"));
	} catch {
		return [];
	}
	const out: WaveManifest[] = [];
	for (const f of files) {
		const m = readJson(join(WAVES_DIR, f)) as WaveManifest | null;
		if (m && Array.isArray(m.findings)) out.push(m);
	}
	return out;
}

function main() {
	const dry = process.argv.includes("--dry");
	console.log("improvement-ledger: ingesting detector artifacts…");

	const prior: Finding[] = (readJson(LEDGER_FILE) as Finding[] | null) ?? [];
	const { detected, sources } = extractFromSpecs();
	const nowIso = new Date().toISOString();
	const upserted = upsertFindings(prior, detected, sources, nowIso);

	// Slice 3: overlay the deliberate wave transitions (in-wave/fixed/verified).
	const detectedIds = new Set(detected.map((f) => f.id));
	const waves = readWaveManifests();
	const {
		findings: overlaid,
		unmatched,
		suspectVerified,
	} = applyWaves(upserted, waves, detectedIds, nowIso);
	// Kind is re-derived from (source, failureMode) on EVERY fold — like
	// blockedOn, a table change must move rows on the next run, never leave a
	// stale stamp behind. An unmapped pair defaults to instrument (our gap, not
	// the product's) and is named here rather than absorbed.
	const unmappedKinds = new Set(
		overlaid
			.filter((f) => !isKindMapped(f.source, f.failureMode))
			.map((f) => `${f.source}|${f.failureMode}`),
	);
	if (unmappedKinds.size) {
		console.warn(
			`  ⚠ ${unmappedKinds.size} (source, failureMode) pair(s) have no kind mapping — counted as instrument; extend KIND_OF in src/lib/improvement-ledger.ts: ${[...unmappedKinds].join(", ")}`,
		);
	}
	const merged: Finding[] = overlaid.map((f) => ({
		...f,
		kind: kindOf(f.source, f.failureMode),
	}));
	if (waves.length) {
		console.log(
			`  · waves: applied ${waves.length} manifest(s) referencing ${waves.reduce((n, w) => n + w.findings.length, 0)} finding-id(s)`,
		);
	}
	if (unmatched.length) {
		console.warn(
			`  ⚠ ${unmatched.length} wave entr(ies) reference unknown finding-ids (typo/stale): ${unmatched.slice(0, 4).join(", ")}`,
		);
	}
	if (suspectVerified.length) {
		console.warn(
			`  ⚠ ${suspectVerified.length} finding(s) marked VERIFIED but a detector still reports them — the fix didn't take: ${suspectVerified.slice(0, 4).join(", ")}`,
		);
	}
	const summary = summarizeLedger(merged, Date.now());

	console.log(
		`\n  ledger: ${summary.total} total · ${summary.open} open · ${Math.round(summary.closingRate * 100)}% closed ON EVIDENCE (+${Math.round(summary.silenceShare * 100)}% closed on silence, the re-probe backlog) · oldest open ${summary.oldestOpenDays}d`,
	);
	console.log(
		`  by surface: ${summary.bySurface
			.map((s) => `${s.surface} ${s.open}/${s.total}`)
			.join(" · ")}`,
	);
	const kinds = countByKind(merged);
	console.log(
		`  by kind: world ${kinds.world.open} open / ${kinds.world.total} (caught in the world — the product working) · instrument ${kinds.instrument.open} open / ${kinds.instrument.total} (our measurement or serving broke)`,
	);
	if (summary.topOpen.length) {
		console.log("  top backlog:");
		for (const t of summary.topOpen.slice(0, 6)) {
			console.log(
				`    [${t.severity}] ${t.surface}/${t.source}: ${t.probe.slice(0, 60)}`,
			);
		}
	}

	if (dry) {
		console.log("\n(--dry: no files written)");
		return;
	}
	// 1-space, matching clear-stale-findings (the other writer). With the two
	// disagreeing, every day rewrote the whole file's whitespace twice.
	writeFileSync(LEDGER_FILE, `${JSON.stringify(merged, null, 1)}\n`);
	writeFileSync(SUMMARY_FILE, `${JSON.stringify(summary, null, "\t")}\n`);
	console.log(
		`\n  wrote ${merged.length} findings → improvements/ledger/findings.json`,
	);
	console.log(
		"  wrote summary → improvements/engine/weekly/improvement-ledger-latest.json",
	);
}

main();
