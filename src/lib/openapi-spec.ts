/**
 * The OpenAPI 3.1 spec for the Scout public API — THE contract, as a pure
 * data module. Served by src/app/api/openapi.json/route.ts; snapshotted to
 * specs/openapi.json and codegen'd into api-client/src/schema.ts by
 * scripts/contract/build-contract.ts (PR-enforced via contract-gate.yml).
 * Lives outside the route file because Next.js route modules may only export
 * handlers/config — and so scripts can import it without touching next/server.
 *
 * If you change a route's params or response shape, update this spec in the
 * same PR, run `pnpm contract:write`, and add a changelog entry — CI fails
 * otherwise.
 */

import { TRACK_KINDS } from "../data/curated-hackathons";
import {
	ORACLE_ADDRESS_TIERS,
	ORACLE_READ_METHODS,
} from "../data/oracle-registry";
import {
	RWA_KINDS,
	RWA_PRODUCT_KINDS,
	RWA_STATES,
	RWA_VERIFICATION_LEVELS,
} from "../data/rwa-registry";
import {
	ADVISORY_SEVERITIES,
	ADVISORY_SOURCES,
	ALSO_AFFECTS_MAX_HOPS,
	APPLIES_TO,
	IDIOM_SCOPES,
	INHERITED_PINS,
	PACKAGE_STATUSES,
	SDK_REGISTRIES,
} from "../data/sdk-facts";
import { CODE_DOMAINS } from "./code-domains";
import { PROJECT_COMPACT, REPO_COMPACT, VIEW_VALUES } from "./compact-view";
import { CONTRACT_BASES } from "./contract-basis";
import {
	AFTER_EVENT_VALUES,
	COVERAGE_VALUES,
	FACET_IDS,
	GROUP_FACETS,
	SHIFT_FACETS,
} from "./hackathon-analytics";
import { BUILDER_BUILD_BASES } from "./hackathon-build-contributors";
import {
	BUILD_MATCH_MODES,
	BUILD_SEARCH_MODES,
	CONTRACT_NETWORKS,
	ENTRY_BASES,
	LINK_BASES,
	LISTED_TIERS,
	MENTION_PLACES,
	REVIEW_CHECK_IDS,
	REVIEW_RESOLVED_BY,
} from "./hackathon-build-links";
import {
	EVIDENCE_STATES,
	JUDGED_EVENT_SLUGS,
	JUDGING_EVIDENCE_IDS,
} from "./hackathon-judging";
import { BOOL_FALSE_VALUES, BOOL_TRUE_VALUES } from "./http-params";
import { RESEARCH_MODES } from "./match-mode";
import { SOURCE_CHECK_STATES } from "./note-pins";
import { MAP_TIERS, ONCHAIN_MAP_EVIDENCE } from "./onchain-map";
import {
	ORACLE_CONTRACT_STATES,
	ORACLE_FEED_LIST_BASES,
	ORACLE_FEED_STATES,
	ORACLE_OBSERVATION_TIERS,
} from "./oracle-products";
import { PARTNER_TYPES } from "./partner-match";
import {
	DEPLOYMENT_BASES,
	DEPLOYMENT_NETWORKS,
	NETWORKS_BASES,
} from "./project-deployment";
import { PROJECT_MATCH_MODES } from "./project-search-match";
import {
	PROJECT_STATUSES,
	RESOLVABLE_PROJECT_STATUSES,
	STATUS_BASES,
} from "./project-status";
import {
	AVAILABILITY_CHECK_RESULTS,
	AVAILABILITY_PLATFORMS,
	AVAILABILITY_STATES,
	PRODUCT_KINDS,
	PROJECT_CATEGORIES,
	PROJECT_TYPES,
	VENUE_ROLES,
} from "./project-types";
import { RATE_LIMIT_SCOPE } from "./rate-limit";
import { CODE_SCAN_STATES, REPO_KINDS, REPO_SOURCES } from "./repo-grade";
import { LIVE_READ_PARTS } from "./repo-live-read";
import { REPO_MATCH_MODES } from "./repo-search";
import { INDICATOR_KINDS } from "./repo-security";
import { DISCUSSION_CATEGORIES, RESEARCH_SOURCES } from "./research-sources";
import { PRODUCTS_COVERAGE_BASES } from "./rwa-products";
import { PAID_SCHEDULES, PAID_SPLITS } from "./scf-paid";
import { NOT_CARRIED_REASONS } from "./scf-round-counts";
import {
	AWARD_TYPES,
	BUILDER_SUPPORT,
	CHECKPOINT_DAYS,
	CHECKPOINT_GROUPS,
	CHECKPOINT_KINDS,
	CHECKPOINT_READINGS,
	COHORT_DEFINITIONS,
	COHORT_ENDPOINTS,
	COHORT_ENTRY_BASES,
	COHORT_FORMATS,
	CONFIDENCE_LEVELS,
	DATE_MEANS,
	DATE_PRECISION,
	DAY180_TWO_SIGNAL_READINGS,
	EVENTS_BAR,
	HACKATHON_TABLES,
	ID_KINDS,
	ID_SEARCH_METHODS,
	ID_SEARCH_STATES,
	ID_TIERS,
	JOURNEY_STAGES,
	LAUNCH_EVIDENCE,
	LAUNCH_KNOWN_BASES,
	LAUNCH_PERIODS,
	LIFECYCLE_STATES,
	type MONTH_FIELDS,
	OUTSIDE_CALLER_READINGS,
	PLAN_TYPES,
	PUBLISHED,
	READABLE_KINDS,
	SIGNAL_KINDS,
	TEAM_ADDRESS_REASONS,
	TRUE_FALSE_UNKNOWN,
	USED_BY_OTHERS_SOURCES,
	WINDOW_CONCLUSIONS,
} from "./sdf-cohort";
import {
	DEPRECATED_BY,
	JS_SDK_SUPPORTED_FLOOR_MAJOR,
	PUBLISHER_DEPRECATED_JS_PACKAGES,
	SUPPORTED_FLOOR_MAJOR,
	VERSION_STATUSES,
} from "./soroban-versions";
import {
	AUTHORITY_ROLES,
	LOCATE_MATCH_MODES,
	LOCATE_MAX_PAGE,
	LOCATE_PAGE_SIZE,
	LOCATE_TOTAL_BASES,
	LOCATOR_KINDS,
	SOURCE_REPO_NAMES,
} from "./source-locator";
import {
	ISSUER_OF_RECORD_CHECKS,
	PRICE_BASES,
	STABLECOIN_ASSET_TYPE_FILTERS,
	STABLECOIN_ASSET_TYPES,
} from "./stablecoins";
import {
	CHECK_RESULTS,
	ONCHAIN_USE_TYPES,
	STATUS_CHECKS,
	TVL_FRESH_DAYS,
} from "./status-checks";
import {
	TOKEN_INTEGRATION_KINDS,
	TOKEN_INTEGRATION_STATUSES,
	TOKEN_INTEGRATION_TIERS,
} from "./token-integrations";
import { TRUST_SIGNALS } from "./trust-report";
import { API_VERSION } from "./version";

const SITE_URL = "https://stellarlight.xyz";
// Shared with /api/status (`apiVersion`) so the contract version never drifts.
const VERSION = API_VERSION;

interface OpenAPISpec {
	openapi: string;
	info: Record<string, unknown>;
	servers: Array<Record<string, unknown>>;
	tags: Array<Record<string, unknown>>;
	paths: Record<string, unknown>;
	components: Record<string, unknown>;
}

// sls-077: ONE claim-type enum, used by the verify request param AND the 200
// response schema. The drift was two hand-maintained copies: `issued` was
// added to the request enum and forgotten in the response enum, so a
// generated consumer could not project a valid live response from the
// contract, and Raven gates exposure of GET /api/verify on exactly that.
const VERIFY_CLAIM_TYPES = ["audited", "live", "maintained", "issued"];

// The types tvl-zero-onchain-quiet covers, as prose read from the code's list:
// a hand-written copy here would miss the next type, as it missed Derivatives.
const ONCHAIN_USE_TYPES_TEXT = `${ONCHAIN_USE_TYPES.slice(0, -1).join(", ")} and ${ONCHAIN_USE_TYPES.at(-1)}`;

// ── Shared response fragments (opacity ratchet burn-down) ──────────────────
// Each fragment mirrors a serializer that several operations share, typed
// from live observation + the serializer's own TS interface. Keeping ONE
// schema per shared shape here is what keeps the copies from drifting.

/** The 429 every rate-limited operation answers (rateLimited and
 * modelRateLimited in src/lib/api-error.ts). The wait is in `hint` too: a
 * consumer may keep only `error` and `hint`. */
const rateLimited429 = (callsModel = false) => ({
	description: `${
		callsModel
			? "This endpoint's rate window is spent, or the language model it calls is at its own rate limit (the wait is then the model's own, at most 3600 seconds, or 60 seconds when it sent no usable number)."
			: "This endpoint's rate window is spent."
	} hint states the wait in seconds and the next step; retryAfterSeconds and Retry-After carry the same number. Counters are per serverless instance (X-RateLimit-Scope: instance), so a host-wide window read from the headers is approximate. It says nothing about the data: wait, then resend the same request.`,
	headers: {
		"Retry-After": {
			description: "Seconds to wait; the same number as retryAfterSeconds.",
			schema: { type: "integer" },
		},
		"X-RateLimit-Scope": {
			description:
				"Always `instance`: the counter is per serverless instance, not global.",
			schema: { type: "string", enum: [RATE_LIMIT_SCOPE] },
		},
		"Server-Timing": {
			description: "Our own wall time, as on a 200.",
			schema: { type: "string" },
		},
	},
	content: {
		"application/json": {
			schema: { $ref: "#/components/schemas/RetryableError" },
		},
	},
});

/** A documented failure whose body is the shared ErrorResponse. */
const errorBody = (description: string) => ({
	description,
	content: {
		"application/json": {
			schema: { $ref: "#/components/schemas/ErrorResponse" },
		},
	},
});

/** The 502 the AI partner routes answer when one language model call fails
 * (#1908, src/lib/model-failure.ts). The provider refusing our request or
 * account answers their 503 `unavailable` instead: a resend cannot clear it. */
const modelFailed502 = (fallback: string) =>
	errorBody(
		`One language model call failed: the provider erred (5xx), was overloaded, or could not be reached in time, or its output could not be read. Not a claim about the request or the data: resend later, or ${fallback} now. The provider refusing our request or account is the 503 with unavailable true instead, where a resend does not help.`,
	);

/** The body of the AI partner routes' 503 when the AI path is off. */
/** Whose contract a repo's mainnetContractId is, served beside the id on
 * every repo surface (src/lib/contract-basis.ts). */
const MAINNET_CONTRACT_BASIS_SCHEMA = {
	type: "string",
	nullable: true,
	enum: [...CONTRACT_BASES],
	description:
		"Whose contract mainnetContractId is. self-validated = the deployed WASM names this repo as its source (SEP-55 source_repo) and this repo holds a GitHub build attestation for it. source-matched = this repo's own #[contractimpl] source defines at least half of the functions the deployed WASM exports (its contractspecv0), or all of them when it exports fewer than four; a function-name match, not a byte-level build, test code and mock contracts are not read, and a GitHub fork never qualifies. sibling-matched = a repo under the same GitHub owner that this repo points to (the WASM's SEP-55 source_repo, a git submodule, or a README link) defines at least half of them: a team's frontend or SDK repo whose contract lives next door. cited = the README names the contract but neither this repo nor such a sibling defines it, usually a contract the repo calls; it is NOT this repo's deployment. published = not judged under that rule yet: stored before spec 1.9.135 and served as it was until a scan of the repo moves it to one of the values above where it can decide, or left by a scan that could not decide (a pointed-to repo is private or gone, a submodule's target cannot be read, or the contract's trait impls take the trait's default functions, so its source names fewer functions than it exports). Every value but cited is served as the repo's deployment. null when mainnetContractId is null, or the id was recorded before its basis was (also not judged yet).",
} as const;

const AI_UNAVAILABLE_SCHEMA = {
	type: "object",
	description:
		"The AI path is off: no model is configured, or the provider refuses our request or account (any 4xx but 429). The caller falls back rather than erroring.",
	required: ["error", "unavailable"],
	properties: {
		error: {
			type: "string",
			description: "Human-readable reason, safe to show.",
		},
		unavailable: {
			type: "boolean",
			description:
				"Always true here: the feature is off, not the request wrong. Fall back; do not retry.",
		},
	},
};
const aiUnavailable503 = (fallback: string) => ({
	description: `The AI path is off: no model is configured, or the provider refuses our request or account. A resend does not help, so no Retry-After is sent: ${fallback}.`,
	content: { "application/json": { schema: AI_UNAVAILABLE_SCHEMA } },
});

/** This service's own fault: no AI partner route answers it on purpose. */
const unexpected500 = errorBody(
	"An unexpected error inside this service, not a claim about the request or the data: resend later.",
);

/** One-shot report meta — {source, generatedAt, note} (scf-pitch,
 * hackathon-brief, vet-idea, repos/trust routes serve exactly this). */
const REPORT_META_SCHEMA = {
	type: "object",
	properties: {
		source: { type: "string" },
		generatedAt: { type: "string", format: "date-time" },
		note: { type: "string" },
	},
};

/** ScfPitchReport["round"] — live SCF round state; never asserts a negative
 * on fetch failure (source: "unavailable" = verify yourself). */
const SCF_ROUND_SCHEMA = {
	type: "object",
	properties: {
		source: {
			type: "string",
			enum: ["live", "unavailable"],
			description:
				"unavailable = the live round check failed; open is [] but says nothing about actual round state.",
		},
		open: {
			type: "array",
			items: {
				type: "object",
				properties: {
					round: { type: "integer" },
					phase: { type: "string", nullable: true },
					submissionDeadline: {
						type: "string",
						nullable: true,
						description: "ISO date (YYYY-MM-DD) when known.",
					},
				},
			},
		},
		note: { type: "string" },
	},
};

/** ScfPitchReport["fundedPeers"] items — awarded ACTIVE projects in the
 * vertical, largest award first. */
const SCF_FUNDED_PEER_SCHEMA = {
	type: "object",
	properties: {
		slug: { type: "string" },
		name: { type: "string", nullable: true },
		totalAwardedUSD: { type: "number", nullable: true },
		lastAwardedRound: { type: "integer", nullable: true },
	},
};

/** ScfPitchReport["fundingBar"]. */
const SCF_FUNDING_BAR_SCHEMA = {
	type: "object",
	nullable: true,
	description:
		"null when the idea maps to no vertical: nothing was counted, which is not zero funded projects.",
	properties: {
		fundedProjects: {
			type: "integer",
			description:
				"Every ACTIVE directory project in the vertical with an SCF award on record. fundedPeers lists only the 8 largest, so its length is not this count.",
		},
		totalAwardedUSD: {
			type: "number",
			description:
				"Recorded award USD across all fundedProjects, not just the listed peers.",
		},
		basis: { type: "string" },
	},
};

/** Derived repo-kind label + its basis — shared by the Repo row and explainRepo.repoMeta. */
const REPO_KIND_PROPS = {
	kind: {
		type: "string",
		enum: [...REPO_KINDS],
		description:
			"What KIND of repo this is, DERIVED at read time from the row's own stored signals (nothing new is stored or researched), first match wins: isArchived → archived; isFork → fork; a curated Stellar platform repo (protocol, network services such as Horizon and RPC, SDKs, CLI) → platform; a template/example/tutorial-looking name → template-or-tutorial; codeVerified.isDeployableContract → contract; linked to a directory product (project) → application; judgedHackathon → hackathon (a judged entry that is neither a contract nor a listed product; one that became a product is an application: the product link outranks where the code was first submitted); else code; a hackathon demo, a fork and a shipped product are not equal references, so weigh it by kindBasis.",
	},
	kindBasis: {
		type: "string",
		description:
			"The signal that decided kind, so the label can be weighed: isArchived | isFork | knownPlatform (the curated Stellar platform registry) | judgedHackathon | nameLooksTemplate (the one heuristic: a name pattern such as '*-template', 'hello-world', 'example', 'tutorial'; the rest are stored facts) | isDeployableContract | projectSlug | none (fell through to code).",
	},
};

/** Vertical coverage row (TypeCoverage in ecosystem-gaps.ts) — shared by
 * analyze `gaps.byType` and (with `basis`) the vet-idea `gap` block. */
const TYPE_COVERAGE_PROPS = {
	type: { type: "string" },
	total: { type: "integer" },
	live: { type: "integer" },
	inProgress: {
		type: "integer",
		description: "Active-but-not-yet-Live (Development / Pre-Release).",
	},
	scfFunded: { type: "integer" },
	hackathonWinners: { type: "integer" },
};

/** Why a row serves no tvlUSD (#1912): the same text and nulls on project
 * rows, leaderboard rows and the analyze rollup's unavailableProjects. */
const TVL_UNAVAILABLE_DESCRIPTION =
	"Non-null when the row is linked to DefiLlama (llamaSlugs) but holds no tvlUSD, saying why with the date it was read (also its tvlAsOf): DefiLlama lists the linked protocol but publishes no Stellar figure for it, or its slugs could not be read since its mapping changed. Never a zero and never an old figure: the last figure is not kept beside it. Null beside a figure, on a row with no DefiLlama link, and on a linked row not refreshed since this field was added (the weekly refresh writes it).";

/** One project's TVL reading in the analyze tvl rollup (top10, staleProjects). */
const TVL_ROLLUP_ROW_SCHEMA = {
	type: "object",
	properties: {
		slug: { type: "string", nullable: true },
		name: { type: "string", nullable: true },
		tvlUSD: { type: "number" },
		tvlAsOf: { type: "string", format: "date-time", nullable: true },
		tvlStale: {
			type: "boolean",
			description:
				"true = tvlAsOf is more than 14 days before this response, or missing, unparseable or in the future. Only the date is checked, not why the reading is old. See staleWarning.",
		},
	},
};

/** What a hackathon build became: shared by searchHackathonBuilds and
 * hackathonBrief. Optional on purpose: absent means the link was not checked
 * (the build was read live from DoraHacks), which is not "no project". */
/** A malware hold on a repo (src/lib/repo-security.ts), served by the two
 * operations that name a repo; every other read leaves a held repo out. */
/** A hackathon build whose repo is held for malware (src/lib/held-repos.ts):
 * the build is still served, its link withheld. */
const BUILD_HOLD_SCHEMA = {
	type: "object",
	description:
		"Present only when this build's repo is held for malware (the repo's own hold is getRepoTrust `security`): the build is still served, but its GitHub link and repo name are withheld (null) and `note` says what not to do, in Scout's words. Absent means no hold on record, which is not a claim that the repo is safe.",
	properties: {
		held: { type: "boolean" },
		note: { type: "string" },
	},
};

const SECURITY_HOLD_SCHEMA = {
	type: "object",
	nullable: true,
	description:
		"A malware hold: this repo's default branch carried the payload of a known campaign, a task or script that runs a font file as a program, or a font file that is really code beside a task that runs on folder open or an install script. `indicators` lists what was found, including the folder-open task and the setting that runs it unasked, which alone never hold a repo. A held repo is left out of repo search and every read of the repo index; only a request naming it returns it, with this block. A hackathon build linking it is still served with the link withheld (its own `security`); project links are not checked yet. Do not open a held repo in an editor or run npm install in it, and say so to the user. null = no hold on record, which is not a claim that the repo is safe.",
	properties: {
		held: { type: "boolean" },
		indicators: {
			type: "array",
			items: {
				type: "object",
				properties: {
					kind: { type: "string", enum: [...INDICATOR_KINDS] },
					path: { type: "string" },
					detail: { type: "string" },
				},
			},
		},
		heldAt: {
			type: "string",
			description: "When the repo was first held for these indicators.",
		},
		checkedAt: {
			type: "string",
			description: "When the check that found them last ran.",
		},
		note: {
			type: "string",
			description:
				"The warning to relay: what was found and what not to do, in Scout's words only (the files are in `indicators`).",
		},
	},
};

/** sls-115: a curated note's pinned value checked against the code scan the
 * response serves. explainRepo's root and each of its knowledgeNotes. */
const NOTE_SOURCE_CHECK_SCHEMA = {
	type: "object",
	nullable: true,
	description:
		"A curated note that pins its value to a commit, file and symbol, checked against StellarLight's own code scan of its repo at scannedRef (the repo's codeVerified.scannedRef, where the response serves one), where every scan re-reads each pinned symbol. verified: the value at scannedRef is the note's. conflict: it is scannedValue, not the note's notedValue, so the note is a dated record of its own commit and not the current value. missing: the scan read scannedRef and found the file gone or no declaration of the symbol in it, so the current value is unknown. unknown: no usable reading at scannedRef (none stored yet, one taken at another commit, a read that failed, no code scan, or a scan that does not find the note's own value at the note's own commit, so its reading is not comparable), never a match. null when the note pins no value, so there is nothing to check, and, on searchRepos rows (codeReferences too) and verifyClaim evidence, also while the stored note has not yet been stamped with its pin: the nightly knowledge-notes backfill stamps it.",
	properties: {
		state: { type: "string", enum: [...SOURCE_CHECK_STATES] },
		symbol: {
			type: "string",
			description: "The declared name the note states a value for.",
		},
		path: {
			type: "string",
			description: "Repo-relative path of the file that declares it.",
		},
		notedValue: {
			type: "string",
			description: "The value the note states, as the source wrote it.",
		},
		notedRef: {
			type: "string",
			description: "Full commit SHA the note's value was verified at.",
		},
		notedAsOf: {
			type: "string",
			nullable: true,
			description:
				"YYYY-MM-DD the note was verified; null when the stored note carries no date.",
		},
		scannedValue: {
			type: "string",
			nullable: true,
			description:
				"The value at scannedRef; null unless state is verified or conflict.",
		},
		scannedRef: {
			type: "string",
			nullable: true,
			description:
				"The commit checked, codeVerified.scannedRef; null when the repo has no code scan.",
		},
		scannedAt: {
			type: "string",
			format: "date-time",
			nullable: true,
			description: "When that scan ran.",
		},
		reason: {
			type: "string",
			description: "One sentence on how the state was reached.",
		},
	},
	required: [
		"state",
		"symbol",
		"path",
		"notedValue",
		"notedRef",
		"notedAsOf",
		"scannedValue",
		"scannedRef",
		"scannedAt",
		"reason",
	],
};

const BUILD_PROJECT_SCHEMA = {
	type: "object",
	nullable: true,
	description:
		"The directory project this build became, or null when none is found. Linked when a project lists the build's exact GitHub repo; when none does, when the build's demo site is a project's own website; and when neither, when the build's repo sits under the project's GitHub owner and the build carries the project's name (`basis` says which). The two repo rules also read the repo GitHub now redirects githubUrl to, when the team renamed or transferred it. A winner none of those link can still link when its name is the name of exactly one project and a page says so too: the project's SCF page links this build's DoraHacks page, or the build's DoraHacks page lists the project's website or X account. Last, a link a person verified against named evidence (basis curated). A shared GitHub owner alone, a name alone, or a shared platform never counts. Absent = not checked (served from a live DoraHacks read), which is not the same as null.",
	properties: {
		slug: { type: "string" },
		name: { type: "string" },
		basis: {
			type: "string",
			enum: [...LINK_BASES],
			description:
				"repo: the project lists this exact repo. website: the demo site is the project's website. owner-and-name: the repo sits under the project's GitHub owner and the build's name is the project's name, or starts with it. moved-repo: the repo was renamed or transferred (githubUrl redirects on GitHub), and the project lists the repo it moved to. moved-owner-and-name: owner-and-name, read on the repo it moved to. A repo GitHub could not find is never taken as moved. The last two link winners only, when the build's name (a trailing 'Stellar' aside) is the name or an alias of exactly one project: scf-page-and-name: the project's SCF page (scfSourceUrl on searchProjects) links this build's DoraHacks page. submission-links-and-name: this build's DoraHacks page lists the project's website or X account. curated: a person verified the link against named evidence (the same repo, the team's own accounts, or the project's own page naming the build), never a name alone; served when no rule above finds that project. Absent on links stored before the basis was recorded (all by repo).",
		},
		status: {
			type: "string",
			nullable: true,
			enum: [...PROJECT_STATUSES],
			description:
				"The project's directory status today. Absent when it could not be read (unknown).",
		},
		scfAwarded: {
			type: "boolean",
			description:
				"Whether SCF funded the project. Absent when it could not be read (unknown).",
		},
		factsReadAt: {
			type: "string",
			format: "date-time",
			description:
				"When status and scfAwarded were read from the directory (with the submissions index, at most an hour before this response). Absent with them.",
		},
	},
	required: ["slug", "name"],
};

/** What a submission's repo did after its event (afterEventFields in
 * src/lib/hackathon-analytics.ts): on build search rows and winner rows. */
const BUILD_AFTER_EVENT_PROPERTIES = {
	afterEvent: {
		type: "string",
		enum: [...AFTER_EVENT_VALUES],
		description:
			"What the submitted repo did after the event, in analyzeHackathonSubmissions' activity vocabulary: a commit 90 or more days after the event ended, none by then, archived, or the repo not found. Absent = unknown: the repo's activity was not read, the event has no usable end date (missing or unreadable), or it ended under 90 days ago with no commit past that mark. It describes the submitted repo, not the project: work can move to another repo and a live product can sit still in code, so read `project.status` before calling a build dead.",
	},
	lastCommitAt: {
		type: "string",
		format: "date-time",
		nullable: true,
		description:
			"The submitted repo's last commit on its default branch when it was last read; null = read, no commit date. Absent = the repo's activity was not read (a repo not found has none to read).",
	},
};

/** A win named by a page off DoraHacks (src/data/winner-overlay.ts): on
 * getHackathon's winner rows and on a submission's detail and entries. */
const BUILD_WINNER_SOURCE_SCHEMA = {
	type: "string",
	description:
		"Present only when a page or file off DoraHacks, not DoraHacks' own winner assignments, names this win: that page or file, the evidence to cite; the submission's own links stay its DoraHacks ones. The placement is then the place as that source states it, 'Winner' when it names none. On a row of a partial list (entryBasis set), the list's own placement file, a secondhand source: HackMeridian 2026's placements come from HackProof's event file, and no organizer page names them (getHackathon stats.winnersNote). Absent on a win DoraHacks assigned, on a winner from an event off DoraHacks imported from the page that names it (curated-{event}-{name} with no entryBasis, whose own link is its source) and on a submission that did not win.",
};

/** Why a row of a partial list is stored (ENTRY_BASES): searchHackathonBuilds,
 * getHackathonSubmission and getHackathon's rows. */
const BUILD_ENTRY_BASIS_SCHEMA = {
	type: "string",
	enum: [...ENTRY_BASES],
	description:
		"Present only on a row of a partial list (its event's coverage is partial): why the row is stored, never a record that the organizer received it as an entry. repo-names-event: Scout's own read of the repo's text (its README, name, description, topics or another markdown file) found the event named with 2026, or no year at all, nearest the name in the same line (a mention of another edition does not count), at the path and on the day getHackathonSubmission's entryEvidence.mention gives: the team's own claim. placement-listed: the list the row comes from names a placement for it (winnerSource) and Scout's read of the repo's text did not find the event named. Absent on a DoraHacks row and on a winner imported from the page that names it.",
};

/** The testnet contracts a stored row's repo cites that passed Scout's checks. */
const BUILD_CONTRACTS_SCHEMA = {
	type: "array",
	description:
		"Present only when the contracts the repo cites were checked (rows of a partial list): the ones that passed every check, each kept only when the cited file holds its id at HEAD, getLedgerEntries finds its contract instance on testnet (live or archived) and stellar.expert dates its creation inside the event window. [] = checked, none passed. A floor, not every contract the team deployed: an id that failed a check or could not be checked is left out, never served as absent. Absent = not checked, or the stored contracts could not be read with this response (searchHackathonBuilds' meta.warnings then says so); either way unknown, never none.",
	items: {
		type: "object",
		properties: {
			id: { type: "string", description: "The contract id (C...)." },
			network: { type: "string", enum: [...CONTRACT_NETWORKS] },
			createdAt: {
				type: "string",
				format: "date-time",
				description: "When stellar.expert dates the contract's creation.",
			},
			path: { type: "string", description: "The repo file that cites it." },
			checkedAt: { type: "string", format: "date-time" },
		},
	},
};

/** The filters searchHackathonBuilds and analyzeHackathonSubmissions share, parsed by
 * src/lib/hackathon-build-query.ts: one list, so the two cannot drift. */
const buildFilterParams = (
	qDescription: string,
	/** Mirrors the defaultMode each route passes to parseBuildFilters. */
	defaultMode: (typeof BUILD_SEARCH_MODES)[number],
) => [
	{
		name: "q",
		in: "query",
		required: false,
		description: qDescription,
		schema: { type: "string" },
	},
	{
		name: "mode",
		in: "query",
		required: false,
		description: `How q matches (default: ${defaultMode}). keyword: the query's words, stems and synonyms. meaning: vector similarity over each submission's name, summary and write-up, for ideas phrased differently from how teams described them. hybrid: both, blended. If search by meaning cannot run, keyword results are served and meta.warnings says so (meta.mode.served).`,
		schema: {
			type: "string",
			enum: [...BUILD_SEARCH_MODES],
			default: defaultMode,
		},
	},
	{
		name: "winnersOnly",
		in: "query",
		required: false,
		description:
			"Set to 1 for prize winners only: the winners DoraHacks assigned and those a page off DoraHacks names (getHackathon shows these with winnerSource), by words and by meaning alike. Accepts 1/true/yes/on (and 0/false/no/off for explicit off); any other value returns 400 with the accepted forms, never silently ignored.",
		schema: {
			type: "string",
			enum: [...BOOL_TRUE_VALUES, ...BOOL_FALSE_VALUES],
		},
	},
	{
		name: "hackathon",
		in: "query",
		required: false,
		description:
			"Only these events: up to 10, comma-separated, each an event's slug or its exact title, any case. An event getHackathons lists whose submissions are not stored matches nothing, and meta.warnings says so; a value that names no event getHackathons lists answers 400 with validHackathons, the slugs of every event with stored submissions. A submission can enter several events: under this filter each row is a named event's own entry, with its own placement, and one entered in several named events is one row, its best entry among those that match (a placed one first, then the latest), and one count.",
		schema: { type: "string" },
	},
	{
		name: "track",
		in: "query",
		required: false,
		description: "Filter by hackathon track (substring match).",
		schema: { type: "string" },
	},
	{
		name: "category",
		in: "query",
		required: false,
		description:
			"Only submissions sorted into this directory project type. Submissions not categorized yet are left out, so the set is a floor.",
		schema: { type: "string", enum: [...PROJECT_TYPES] },
	},
	{
		name: "package",
		in: "query",
		required: false,
		description:
			"Only builds whose repo declares this Stellar package, exact name (passkey-kit, soroban-sdk, @x402/stellar). Builds whose repo was not read are left out, so the set is a floor, not everyone who used it.",
		schema: { type: "string" },
	},
];

/** The 400 both operations answer (src/lib/hackathon-build-query.ts and the
 * two routes): the body names what was wrong and lists what would work. */
const BUILD_FILTERS_400 = {
	description:
		"A parameter or value the operation cannot honour; fix the call, do not retry it as is. The body names it and lists what would work: supportedParams for an unknown parameter, validValues for a value outside an enumerated parameter's set, validHackathons for a hackathon value that names no event getHackathons lists.",
	content: {
		"application/json": {
			schema: {
				type: "object",
				required: ["error"],
				properties: {
					error: {
						type: "string",
						description: "What was wrong, naming the value.",
					},
					hint: { type: "string", description: "How to correct the call." },
					supportedParams: {
						type: "array",
						items: { type: "string" },
						description:
							"Every parameter the operation reads; sent with an unknown parameter.",
					},
					validValues: {
						type: "array",
						items: { type: "string" },
						description: "The values the named parameter accepts.",
					},
					validHackathons: {
						type: "array",
						items: { type: "string" },
						description:
							"The slug of every event with stored submissions, alphabetical (the order means nothing); sent when a hackathon value names no event getHackathons lists. Pass one of these, or the event's exact title. getHackathons lists every event; one whose submissions are not stored is accepted and matches nothing, with a meta.warnings line.",
					},
				},
			},
		},
	},
};

/** The filters as applied, echoed in meta. */
const BUILD_FILTERS_ECHO_SCHEMA = {
	type: "object",
	description:
		"The filters as applied: an echo, so a caller can see what was honoured.",
	properties: {
		q: { type: "string", nullable: true },
		winnersOnly: { type: "boolean" },
		hackathon: {
			type: "array",
			nullable: true,
			items: { type: "string" },
			description:
				"The slugs the hackathon values resolved to; a value that could not be checked against the event listing (meta.warnings names it) is echoed as sent, lowercased. null = no hackathon filter.",
		},
		track: { type: "string", nullable: true },
		category: { type: "string", nullable: true },
		package: { type: "string", nullable: true },
		limit: { type: "integer" },
		offset: { type: "integer" },
		mode: { type: "string", enum: [...BUILD_SEARCH_MODES] },
	},
};

/** One facet value's count, for analyzeHackathonSubmissions. */
const FACET_VALUE_SCHEMA = {
	type: "object",
	properties: {
		value: { type: "string" },
		builds: { type: "integer" },
		winners: {
			type: "integer",
			description: "Of `builds`, how many placed.",
		},
		share: {
			type: "number",
			nullable: true,
			description:
				"builds / known (0 to 1); null when no build's value is known, or when the counted rows are incomplete (only a winners-only event's winners, or a partial event's list): no share is computed over them.",
		},
	},
};

/** builds / known / unknown and the values: a facet counted over one set. */
const FACET_COUNT_PROPS = {
	builds: { type: "integer", description: "Builds in the set." },
	known: {
		type: "integer",
		description: "Builds whose value is known: every share's denominator.",
	},
	unknown: {
		type: "integer",
		description:
			"Builds whose value is unknown (meta.facet.unknownMeans): never counted as none.",
	},
	values: { type: "array", items: FACET_VALUE_SCHEMA },
};

/** `coverage` on an event, its profile and analyze's per-event groups. No
 * null in the enum: the field is absent, never null, on a full listing. */
const EVENT_COVERAGE_SCHEMA = {
	type: "string",
	enum: [...COVERAGE_VALUES],
	description:
		"Present only when the event's stored rows are not its full listing. winners-only: every stored row is a winner imported from the page that names it (an event off DoraHacks whose submission list Scout does not hold), so only its winners are on record. partial: every stored row comes from a list other than the organizer's and at least one is not a winner (HackMeridian 2026's, from HackProof), each row with an entryBasis that says why it is stored; the list is not the event's field and need not hold every entry. In both the size and mix of the field are unknown: its submission counts are null, never the winner or row count, and no share is computed over the rows. Absent: the stored rows are the event's listing as the daily DoraHacks sync stores it, none are stored, or the stored copy could not be read with this response (meta.note says so).",
};

/** compareHackathons' deltas for one field: the events with its highest and
 * lowest value, over the rows that serve a number (a null is left out). */
const COMPARE_SPREAD_SCHEMA = {
	type: "object",
	description:
		"Present when at least two events serve a number for the field: which serves the highest and which the lowest. An event whose value is null (unknown or withheld) is left out.",
	properties: {
		highest: { type: "string", description: "Slug." },
		lowest: { type: "string", description: "Slug." },
	},
};

/** One of getHackathon's `tracks`, derived from the event's rows. */
const HACKATHON_TRACK_SCHEMA = {
	type: "object",
	additionalProperties: true,
	properties: {
		name: { type: "string" },
		kind: {
			type: "string",
			enum: [...TRACK_KINDS],
			description:
				"Present only on a track the event's record declares (an event with no submission roster): category, a division every entry picks; track, a theme an entry can target.",
		},
		description: {
			type: "string",
			description:
				"Present only on a declared track: one line, in the words of the event's record.",
		},
		submissionCount: {
			type: "integer",
			nullable: true,
			description:
				"Submissions in the track. null when the event's coverage is winners-only or partial (its stored rows are not its field, so the track's field is unknown, never its winner or row count) and on a declared track (no roster held: not known).",
		},
		winnerCount: {
			type: "integer",
			nullable: true,
			description:
				"Winners in the track. null on a declared track: no roster held, not known.",
		},
		totalPrizeUSD: {
			type: "number",
			description: "Directory rows only: the prize money its winners took.",
		},
	},
};

/** getHackathon's `tracks`, at hackathon.tracks and the top level. */
const HACKATHON_TRACKS_SCHEMA = {
	type: "array",
	nullable: true,
	description:
		"The event's tracks: from its submission roster when one is held (on a winners-only event, the tracks of its winners on record); with no roster, or over a partial list (coverage partial), the tracks and categories its record declares (kind, description, counts null). [] = the roster names no track. null = not known: no roster and no declared track, or stored rows that name no track; notes says which.",
	items: HACKATHON_TRACK_SCHEMA,
};

/** One event's stored submissions profiled by the analytics engine:
 * compareHackathons' and getHackathon's `profile`. */
const EVENT_PROFILE_SCHEMA = {
	type: "object",
	description:
		"What the event's stored submissions were about, built with and became, counted like analyzeHackathonSubmissions (shares over known values). Absent when the store holds none of its submissions, or could not be read with this response (meta.note says so). When coverage is winners-only it counts the winners only, and when it is partial the rows of that list, not the event's field, and every share in it is null.",
	properties: {
		coverage: EVENT_COVERAGE_SCHEMA,
		submissions: {
			type: "integer",
			nullable: true,
			description:
				"Stored submissions profiled. null when coverage is winners-only or partial: the stored rows are not the event's field, so its size is unknown.",
		},
		winners: { type: "integer" },
		category: { type: "object", properties: FACET_COUNT_PROPS },
		library: { type: "object", properties: FACET_COUNT_PROPS },
		package: { type: "object", properties: FACET_COUNT_PROPS },
		activity: { type: "object", properties: FACET_COUNT_PROPS },
		project: {
			type: "object",
			description: "Became a directory project (a floor).",
			properties: FACET_COUNT_PROPS,
		},
		projectStatus: { type: "object", properties: FACET_COUNT_PROPS },
		scf: { type: "object", properties: FACET_COUNT_PROPS },
	},
};

/** VetIdeaReport["priorArt"]: vetIdea's `report.priorArt` and the vet block
 * every composite embeds, so the two cannot declare different fields. */
const VET_PRIOR_ART_SCHEMA = {
	type: "object",
	properties: {
		builds: {
			type: "array",
			nullable: true,
			description:
				"null = the submissions index could not be read (not checked; the note says so), [] = checked, none listed (read it with buildsBelowEvidenceRule). Stored hackathon submissions matching the idea, best first: searchHackathonBuilds in hybrid mode (words plus meaning), across events on DoraHacks and off it. When buildsReranked is true, the first 50 of that ranking are reordered by a reranker that reads the idea with each build's name and summary, and of its top five the builds it scores at least 0.45 are listed. When it is false, of the hybrid top five only builds with a score of at least 0.7, two matched words, or every word of the idea the search reads used in the build's own name or description (a synonym, track or award text does not count; the search skips generic words such as app, so a one-word idea's builds need only mention that word) are listed. `matchedTerms` shows which words matched; `similarity` is the meaning score; a build with similarity and no matchedTerms was found by meaning alone, and a reranked build with neither by the reranker alone, so check it.",
			items: {
				type: "object",
				properties: {
					id: { type: "string" },
					name: { type: "string" },
					hackathon: { type: "string" },
					placement: { type: "string", nullable: true },
					isWinner: { type: "boolean" },
					winnerSource: BUILD_WINNER_SOURCE_SCHEMA,
					entryBasis: BUILD_ENTRY_BASIS_SCHEMA,
					githubUrl: { type: "string", nullable: true },
					matchedTerms: {
						type: "array",
						items: { type: "string" },
					},
					similarity: {
						type: "number",
						description:
							"Meaning similarity to the idea, 0 to 1; absent when search by meaning did not run.",
					},
				},
			},
		},
		buildsMode: {
			type: "string",
			nullable: true,
			enum: [...BUILD_SEARCH_MODES],
			description:
				"The search that served builds: hybrid normally, keyword when search by meaning could not run (the note then says so); null with builds when the index could not be read.",
		},
		buildsReranked: {
			type: "boolean",
			nullable: true,
			description:
				"true = the hybrid ranking's first 50 were reordered by a reranker (a cross-encoder model) that reads the idea with each build's name and summary, and builds holds the builds of its top five it scored at least 0.45. false = the reranker did not run: buildsMode is keyword, no submission matched, or it failed, took longer than 2 s, or was skipped because search by meaning had already taken longer than 3 s (the note then says which), so builds is the hybrid top five under the word and meaning rule. null with builds when the index could not be read.",
		},
		buildsBelowEvidenceRule: {
			type: "integer",
			nullable: true,
			description:
				"How many of the five nearest submissions are not in builds because they fell short of the evidence rule (the reranker's 0.45 when buildsReranked is true). builds [] with a count above 0 means submissions came close but none met the rule (the note says so; searchHackathonBuilds with the same q lists them), not that nobody built this; builds [] with 0 means nothing came close. null with builds when the index could not be read.",
		},
		repos: {
			type: "array",
			items: {
				type: "object",
				properties: {
					fullName: { type: "string" },
					hackathonWinner: { type: "boolean" },
					activityState: { type: "string" },
					lastCommitAt: {
						type: "string",
						format: "date-time",
						nullable: true,
					},
				},
			},
		},
		note: { type: "string" },
	},
};

/** The vet block (VetIdeaReport minus idea/vertical/funding) — the same
 * computation /api/vet-idea serves, embedded by scf-pitch + hackathon-brief. */
const VET_BLOCK_SCHEMA = {
	type: "object",
	description:
		"Same computation as /api/vet-idea: competitors, maturity, judged prior art, and the supply-side gap row.",
	properties: {
		competitors: {
			type: "object",
			properties: {
				matchMode: {
					type: "string",
					enum: ["vertical", "vertical+scored", "scored", "weak"],
					description:
						"How relevance was established for the served projects: vertical = typed membership; vertical+scored = typed members plus rows that scored on the idea's own terms; scored = an anchor token matched; weak = generic words only (rows are neighbours, not evidence a competitor exists) or no project matched enough of the idea (projects is empty, which is not evidence that none exists). When the idea uses two or more words the directory knows, every served project matches a minimum share of their weight (rarer words weigh more), so fewer than 8 can be served.",
				},
				matchModeLabel: { type: "string" },
				repos: {
					type: "array",
					items: {
						type: "object",
						properties: {
							fullName: { type: "string" },
							tier: {
								type: "string",
								nullable: true,
								description:
									"The repo's grade tier, read live from the index with this response; not dated per row.",
							},
							activityState: { type: "string" },
							stars: { type: "integer", nullable: true },
							codeDomains: { type: "array", items: { type: "string" } },
						},
					},
				},
				projects: {
					type: "array",
					items: {
						type: "object",
						properties: {
							slug: { type: "string" },
							name: { type: "string", nullable: true },
							status: {
								type: "string",
								nullable: true,
								description:
									"The project's directory status, read live with this response; not dated per row.",
							},
							types: { type: "array", items: { type: "string" } },
							via: {
								type: "string",
								description:
									"How the row qualified: vertical = a typed member of the idea's vertical; scored = it matched the idea's own words. Absent when the idea maps to no vertical.",
							},
						},
					},
				},
			},
		},
		maturity: {
			type: "object",
			properties: {
				auditedProjects: { type: "integer" },
				liveOnMainnetRepos: { type: "integer" },
				basis: { type: "string" },
			},
		},
		priorArt: VET_PRIOR_ART_SCHEMA,
		gap: {
			type: "object",
			nullable: true,
			description:
				"SUPPLY-side coverage of the idea's vertical: a gap is not demand. Null when no vertical mapped.",
			properties: {
				...TYPE_COVERAGE_PROPS,
				basis: { type: "string" },
			},
		},
	},
};

/** TrustReport["usage"]: on-chain enrichment rollup (null = no attributed
 * contract on record). */
const TRUST_USAGE_SCHEMA = {
	type: "object",
	nullable: true,
	description:
		"On-chain usage of the contract(s) attributed to the repo: contracts = how many; activeLedgers = ledgers in which they emitted an event, summed (lifetime); lastEventAt = the newest event across them. A contract can be in use with no event, so a null or old lastEventAt is NOT proof of disuse. null = no attributed contract on record, never 'unused'.",
	properties: {
		contracts: { type: "integer" },
		activeLedgers: { type: "integer", nullable: true },
		lastEventAt: { type: "string", format: "date-time", nullable: true },
		asOf: { type: "string", format: "date-time" },
	},
};

/** ContractRow["codeInUse"]: the same enrichment rollup. */
const CONTRACT_CODE_IN_USE_SCHEMA = {
	type: "object",
	nullable: true,
	description:
		"On-chain usage attributed to the repo's contract(s): contracts = how many; activeLedgers = ledgers in which they emitted an event, summed (lifetime); lastEventAt = the newest event across them. A contract can be in use with no event, so a null or old lastEventAt is NOT proof of disuse. null = no attributed contract on record, never 'unused'.",
	properties: {
		contracts: { type: "integer" },
		activeLedgers: { type: "integer", nullable: true },
		lastEventAt: { type: "string", format: "date-time", nullable: true },
		asOf: { type: "string", format: "date-time" },
	},
};

/** One audit-report row ({auditor, publishedAt, title}, all nullable). */
const AUDIT_REPORT_ROW_SCHEMA = {
	type: "object",
	properties: {
		auditor: { type: "string", nullable: true },
		publishedAt: { type: "string", format: "date-time", nullable: true },
		title: { type: "string", nullable: true },
	},
};

/** One stored submission in full: getHackathonSubmission's `build` and
 * reviewSubmission's `review.submission`. */
const BUILD_DETAIL_SCHEMA = {
	type: "object",
	properties: {
		id: { type: "string" },
		name: { type: "string" },
		summary: {
			type: "string",
			nullable: true,
			description: "DoraHacks' one-line summary.",
		},
		writeUp: {
			type: "string",
			nullable: true,
			description:
				"The team's own write-up, markdown as published: a claim about what they built, not evidence that it shipped. null = the team wrote none.",
		},
		selfTags: {
			type: "array",
			items: { type: "string" },
			description:
				"What the team tagged itself with on DoraHacks ('layer1:Stellar', 'category:...'). Self-reported.",
		},
		hackathon: {
			type: "object",
			description:
				"The submission's best entry, entries[0]: a placed event first, then the latest. The track, placement, award, awardCategory, prizeUsd and isWinner beside it are that entry's.",
			properties: {
				title: { type: "string" },
				slug: { type: "string" },
				endedAt: { type: "string", nullable: true },
			},
		},
		track: { type: "string", nullable: true },
		placement: { type: "string", nullable: true },
		award: {
			type: "string",
			nullable: true,
			description:
				"This entry's own award as DoraHacks published it: one award per winner ('1st Place - $5,000'), or one prize several winners each won. null = not a winner, no award named, or an award that names a category (`awardCategory`); what it won is then `placement` and `prizeUsd`.",
		},
		awardCategory: {
			type: "string",
			nullable: true,
			description:
				"The award this entry placed in, when its title names a category or pool, never this submission's prize: its event's winners of other placements share it (a hidden winner's placement counts), or the title states more than the entry's placement ('$10,000 XLM Prize' on '3rd Place - $1,250 in XLM'). null = no other placement of the event is on record under the award and its title states no more than the placement, so the award, if any, reads as the entry's own.",
		},
		prizeUsd: { type: "number", nullable: true },
		isWinner: { type: "boolean" },
		winnerSource: BUILD_WINNER_SOURCE_SCHEMA,
		entries: {
			type: "array",
			description:
				"Every event this submission entered, best first, each with its own track, placement, award and awardCategory. DoraHacks lets one submission enter several events, and a placement belongs to one of them.",
			items: {
				type: "object",
				properties: {
					hackathon: {
						type: "object",
						properties: {
							title: { type: "string" },
							slug: { type: "string" },
							endedAt: { type: "string", nullable: true },
						},
					},
					track: { type: "string", nullable: true },
					placement: { type: "string", nullable: true },
					award: { type: "string", nullable: true },
					awardCategory: { type: "string", nullable: true },
					prizeUsd: { type: "number", nullable: true },
					isWinner: { type: "boolean" },
					winnerSource: BUILD_WINNER_SOURCE_SCHEMA,
				},
			},
		},
		links: {
			type: "object",
			properties: {
				dorahacks: { type: "string" },
				github: { type: "string", nullable: true },
				demo: { type: "string", nullable: true },
				video: { type: "string", nullable: true },
			},
		},
		repo: {
			type: "string",
			nullable: true,
			description:
				"owner/name from the GitHub link; null for an account or org link, or when the repo is held (see `security`).",
		},
		entryBasis: BUILD_ENTRY_BASIS_SCHEMA,
		entryEvidence: {
			type: "object",
			nullable: true,
			description:
				"Present with entryBasis: what it rests on. Provenance, not a verdict.",
			properties: {
				mention: {
					type: "object",
					nullable: true,
					description:
						"Where Scout's read found the event named and the day it read it; null on placement-listed.",
					properties: {
						in: {
							type: "string",
							enum: [...MENTION_PLACES],
							description:
								"readme; name, description or topics (the repo's GitHub metadata); doc (another markdown file).",
						},
						path: {
							type: "string",
							nullable: true,
							description: "The file, for readme and doc; null otherwise.",
						},
						readAt: { type: "string", format: "date" },
					},
				},
				listed: {
					type: "object",
					description:
						"The list's own evidence for the record, as it published it: tier verified (a contract, wasm, asset or deployer in the repo matched testnet activity during the event) or likely (Stellar code committed then, no chain match), its strongest match (method) and the commits it counts in the event window. Not re-checked, except the contracts Scout checks itself (`contracts`).",
					properties: {
						tier: {
							type: "string",
							enum: [...LISTED_TIERS],
							description:
								"The list's own tier as its record at the pinned commit (the row's url) states it: not dated here, since that commit fixes it, and not re-checked by Scout.",
						},
						method: { type: "string", nullable: true },
						commitsInWindow: { type: "integer", nullable: true },
					},
				},
				repoCreatedAt: {
					type: "string",
					nullable: true,
					description: "When GitHub says the repo was created.",
				},
			},
		},
		contracts: BUILD_CONTRACTS_SCHEMA,
		contractsCheckedAt: {
			type: "string",
			nullable: true,
			description:
				"When the contracts the repo cites were checked; null = not checked.",
		},
		security: BUILD_HOLD_SCHEMA,
		project: BUILD_PROJECT_SCHEMA,
		stack: {
			type: "array",
			items: { type: "string" },
			description:
				"Stellar packages the repo declares in its package.json and Cargo.toml files. Present only when the repo was read: absent = unknown; [] = declares none.",
		},
		stackReadAt: {
			type: "string",
			nullable: true,
			description: "When we last read the repo's manifests; null = never read.",
		},
		repoMissingAt: {
			type: "string",
			nullable: true,
			description:
				"When the repo last answered not found (deleted, renamed away or private); null = it has not.",
		},
		categories: {
			type: "array",
			description:
				"Directory project types this submission was sorted into, best first. Absent = not categorized yet.",
			items: {
				type: "object",
				properties: {
					type: {
						type: "string",
						enum: [...PROJECT_TYPES],
					},
					score: {
						type: "number",
						description:
							"0 to 1: the similarity-weighted share of the submission's nearest directory projects that carry this type. Not dated per item: categoriesAt dates the whole list.",
					},
					precision: {
						type: "number",
						description:
							"The type's leave-one-out precision on the hand-typed directory at its cut. Not dated per item: categoriesAt dates the whole list.",
					},
					recall: {
						type: "number",
						description:
							"The type's leave-one-out recall there: a low recall means counts of this type undercount. Not dated per item: categoriesAt dates the whole list.",
					},
				},
			},
		},
		categoriesAt: {
			type: "string",
			nullable: true,
			description: "When it was categorized; null = not yet.",
		},
		categoriesMethod: {
			type: "string",
			nullable: true,
			description:
				"How the categories were assigned, with the method's measured precision and recall on the hand-typed directory.",
		},
		activity: {
			type: "object",
			description:
				"The repo's activity. Absent = not read (no repo link, or not read yet).",
			properties: {
				lastCommitAt: {
					type: "string",
					nullable: true,
					description: "Last commit on the default branch.",
				},
				archived: { type: "boolean" },
			},
		},
		activityCheckedAt: {
			type: "string",
			nullable: true,
			description: "When we last read the repo's activity; null = never.",
		},
		firstSeenAt: { type: "string", format: "date-time" },
		lastSeenAt: {
			type: "string",
			format: "date-time",
			description:
				"Last time the event's DoraHacks roster listed it. Older than a day or two = DoraHacks stopped listing it; we keep it.",
		},
		writeUpReadAt: {
			type: "string",
			nullable: true,
			description: "When we last read the submission page.",
		},
	},
};

/** The SCF pitch report: scfPitch's `report` and
 * reviewSubmission's `review.pitch`. */
const SCF_PITCH_REPORT_SCHEMA = {
	type: "object",
	properties: {
		idea: { type: "string" },
		vertical: { type: "string", nullable: true },
		round: SCF_ROUND_SCHEMA,
		fundedPeers: {
			type: "array",
			nullable: true,
			description:
				"null when the idea maps to no vertical (not computed, never an empty list).",
			items: SCF_FUNDED_PEER_SCHEMA,
		},
		fundingBar: SCF_FUNDING_BAR_SCHEMA,
		vet: VET_BLOCK_SCHEMA,
		angles: {
			type: "array",
			items: { type: "string" },
			description:
				"Deterministic derivations from served facts: each names its evidence; not judgments.",
		},
	},
};

/** One fact a judging criterion rests on (src/lib/hackathon-judging.ts). */
const JUDGING_EVIDENCE_SCHEMA = {
	type: "object",
	properties: {
		id: {
			type: "string",
			enum: [...JUDGING_EVIDENCE_IDS],
			description:
				"stellarPackages: Stellar packages its manifests declare (Scout's list). contractCrates: Cargo.toml crates building a deployable Soroban contract. contractIds: contract ids the README names, not checked on chain. testFiles: files that follow a test-naming convention (the finding lists the conventions; a test named otherwise is not counted). ciConfig: CI config files. releases: GitHub releases. website: the repo's website field, whatever it points at, not opened and not called a demo. demoLinks: README links Scout reads as labelled a demo or live app (by its label words; a link labelled otherwise is not listed, a link whose words say docs is not a demo, and links inside HTML comments are not read), not opened. lastCommit: commits on the default branch and the last one's date. scfRound: the live SCF round state from communityfund.stellar.org, the source scfPitch reads.",
		},
		state: {
			type: "string",
			enum: [...EVIDENCE_STATES],
			description:
				"found: read and present. not-found: read and absent, only within what the finding says was read. could-not-check: not read (GitHub did not answer, the budget was spent, a file was cut short, or a link could not be judged); never a no. Not dated here: every item rests on the one live read, dated by review.repo.readAt at the commit in review.repo.commit.",
		},
		finding: {
			type: "string",
			description: "One sentence: the fact, what was read, and what was not.",
		},
		values: {
			type: "array",
			nullable: true,
			description:
				"The cited values as written (package names, crate directories, contract ids, file paths, the latest release tag, URLs, the last commit's ISO date, open SCF rounds); a sample when count is larger. [] with not-found; null with could-not-check.",
			items: { type: "string" },
		},
		count: {
			type: "integer",
			nullable: true,
			description:
				"The total behind values (test files following a convention, a floor of the repo's tests; CI files; releases; commits on the default branch; contract ids; Stellar packages; contract crates). null when not counted, and whenever the part read was partial (a manifest unread, the tree listing or the README cut short, a git submodule the tree read does not open), since a count over part of the repo is not its total; the finding then says what was not read. The test-file count is a floor either way, so it stays over a partial tree and the finding says at least.",
		},
	},
};

/** What reviewSubmission adds with `hackathon`. */
/** A curated event's weighted rubric: getHackathon serves it as
 * hackathon.rules.rubric, reviewSubmission as review.judging.rubric. */
const HACKATHON_RUBRIC_SCHEMA = {
	type: "object",
	description:
		"Curated events only: the weighted rubric the organizer publishes, each criterion with its weight in percent in the page's order (not a rank), each scored scoreMin to scoreMax, with the page and day it was checked. Absent: no weighted rubric is on record for this event, which is not a claim that the organizer published none.",
	properties: {
		scoreMin: {
			type: "integer",
			description:
				"The lowest score a criterion takes. Absent with scoreMax: the page publishes no score scale.",
		},
		scoreMax: {
			type: "integer",
			description:
				"The highest score a criterion takes. Absent with scoreMin: the page publishes no score scale.",
		},
		criteria: {
			type: "array",
			items: {
				type: "object",
				properties: {
					criterion: {
						type: "string",
						description:
							"The page's label for the criterion. A slot the page scores under a different name in each category carries a label that joins the names, as the page writes it; byCategory names each.",
					},
					weightPercent: {
						type: "number",
						description:
							"The criterion's share of the score, in percent; a rubric's weights sum to 100.",
					},
					byCategory: {
						type: "array",
						description:
							"Present only on a slot scored under a different name in each category: one entry per category the event judges in (getHackathon tracks with kind category), with the criterion's name there and what it scores. Absent: the criterion is the same in every category.",
						items: {
							type: "object",
							properties: {
								category: { type: "string" },
								criterion: { type: "string" },
								scores: {
									type: "string",
									description:
										"What the criterion scores, in the page's words.",
								},
							},
						},
					},
				},
			},
		},
		source: { type: "string", format: "uri" },
		checkedOn: { type: "string", format: "date" },
	},
};

const REVIEW_JUDGING_PROPERTIES = {
	stored: {
		type: "boolean",
		description:
			"Present only with hackathon. true: the link is a stored submission, and every field above is served as without hackathon. false: a GitHub repo with no stored submission, read live; only link, stored, security, repo and judging are served, since there are no stored facts, checks, similar submissions or pitch.",
	},
	security: {
		...BUILD_HOLD_SCHEMA,
		description:
			"Present only on a review with stored false whose repo is held for malware: the repo is not read, so every repo item says could-not-check. A stored submission carries its hold in submission.security. Absent means no hold on record, not that the repo is safe.",
	},
	repo: {
		type: "object",
		nullable: true,
		description:
			"Present only with hackathon: the live GitHub read the judging evidence rests on. null when no read ran (no repo on the submission, a repo held for malware) or GitHub answered 404 for a stored submission's repo; the evidence then says could-not-check with the reason.",
		properties: {
			fullName: {
				type: "string",
				description:
					"owner/name as GitHub answers it (a renamed repo answers its new name).",
			},
			url: { type: "string" },
			commit: {
				type: "string",
				nullable: true,
				description:
					"The default branch's newest commit: the tree, manifests and README were all read at it, and findings read from them name it. null for an empty repository, or when the commits did not answer (then those parts were not read either).",
			},
			readAt: {
				type: "string",
				format: "date-time",
				description:
					"When the read ran. A read is kept 5 minutes per repo, 1 minute when a part did not answer.",
			},
			readMs: {
				type: "integer",
				description: "How long the read took, inside its 4-second budget.",
			},
			unread: {
				type: "array",
				description:
					"The parts not read, or not read whole; every evidence item resting on one says could-not-check, and its finding gives that part's own reason (GitHub's answer or silence for it, a listing cut short, a git submodule the tree read does not open, a file that is not UTF-8 text, a manifest over 512 KB, more manifests than the 12 a read takes). [] when every part was read.",
				items: { type: "string", enum: [...LIVE_READ_PARTS] },
			},
		},
	},
	judging: {
		type: "object",
		description:
			"Present only with hackathon: each of the event's judging criteria by category, in its record's words (getHackathon serves the sentence as rules.judgingCriteria), with the evidence a judge would find in the repo, or checkable false with the reason, and the organizer's weighted rubric (rubric) when it publishes one. Evidence, not a verdict: no score, no pass or fail; the rubric's weights are the organizer's, never a score of this repo. Categories and criteria keep the sentence's order; the order is not a rank.",
		properties: {
			rubric: HACKATHON_RUBRIC_SCHEMA,
			hackathon: {
				type: "object",
				properties: { slug: { type: "string" }, title: { type: "string" } },
			},
			source: {
				type: "string",
				description: "The organizer's page the criteria were checked against.",
			},
			checkedOn: { type: "string", format: "date" },
			categories: {
				type: "array",
				items: {
					type: "object",
					properties: {
						category: {
							type: "string",
							description:
								"A category the event judges entries in (getHackathon tracks with kind category).",
						},
						criteria: {
							type: "array",
							items: {
								type: "object",
								properties: {
									criterion: {
										type: "string",
										description: "In the judging sentence's own words.",
									},
									checkable: {
										type: "boolean",
										description:
											"false: judged from what Scout does not read (pitch deck, demo video, submission answers, goals set at pre-event intake); reason says which, and evidence is null.",
									},
									reason: {
										type: "string",
										nullable: true,
										description:
											"Why it cannot be checked from the repo; null when checkable.",
									},
									evidence: {
										type: "array",
										nullable: true,
										description:
											"The facts that bear on the criterion; null when not checkable. One fact can serve several criteria and repeats in each.",
										items: JUDGING_EVIDENCE_SCHEMA,
									},
								},
							},
						},
					},
				},
			},
		},
	},
};

/** One SDK major's adoption row (toolchain.adoption). */
/** getPeople's and getPartners' empty-page advisory. */
const EMPTY_PAGE_ADVISORY_SCHEMA = {
	type: "object",
	description:
		"Present only when the page has no rows: says what this index covers, so the empty page is read as a statement about its coverage and not about the ecosystem, and names where to ask instead.",
	properties: {
		summary: {
			type: "string",
			description:
				"Written for this response from its own filters, so not dated on its own: it describes the page served at meta.generatedAt.",
		},
		scope: {
			type: "string",
			description: "getPartners only: what the directory holds.",
		},
		tryInstead: {
			type: "array",
			items: {
				type: "object",
				properties: {
					endpoint: { type: "string" },
					why: { type: "string" },
				},
			},
		},
	},
};

const MAJOR_SHARE = {
	type: "object",
	properties: {
		major: { type: "integer" },
		repos: { type: "integer" },
		share: { type: "number" },
	},
} as const;

/** Partner-only cohort endpoints (src/lib/sdf-cohort.ts): either key form. */
const COHORT_SECURITY = [{ cohortPartnerKey: [] }, { cohortPartnerApiKey: [] }];
const COHORT_ERROR = {
	content: {
		"application/json": {
			schema: { $ref: "#/components/schemas/CohortError" },
		},
	},
};
const COHORT_FORMAT = {
	name: "format",
	in: "query",
	description:
		'csv answers every matching row as a spreadsheet file (limit and offset do not apply). An empty cell is null: not known. A list we checked and found empty is written []. A list of words is joined with "; " in its cell and a nested value is JSON in its cell. A quoted cell can hold a line break, so read the file with a CSV parser, not line by line. The file name and the X-Cohort-Built-At header name the build.',
	schema: { type: "string", enum: [...COHORT_FORMATS], default: "json" },
};
const COHORT_SLUGS = {
	name: "slug",
	in: "query",
	description:
		"One project slug or several with commas. Slugs the snapshot does not hold are named in meta.unknownSlugs and the rest are served; 404 when none is known, or when the answer is CSV.",
	schema: { type: "string" },
};
const COHORT_UNKNOWN_SLUGS = {
	type: "array",
	items: { type: "string" },
	description:
		"Only when some of the slugs asked for are not in the snapshot: those slugs. The rest are served.",
};
const COHORT_404 = {
	description:
		"None of the slugs asked for is in the snapshot, or the answer is CSV and some are not; the body lists them in unknownSlugs.",
	...COHORT_ERROR,
};
const cb = (description: string) => ({
	type: "boolean",
	nullable: true,
	description,
});
const COHORT_400 = {
	description:
		"An unknown query parameter or value, a parameter given more than once, or one given with no value. The body names the valid ones (validParams, validValues) or says how to put it right (hint).",
	...COHORT_ERROR,
};
const COHORT_401 = {
	description:
		"No key, or a key not on the cohort allowlist. The body is one line (`error`, `hint`) and nothing else is served.",
	...COHORT_ERROR,
};
const COHORT_429 = {
	description:
		"This key's rate window on this endpoint is spent. Retry-After says how many seconds to wait. It says nothing about the data or the request.",
	...COHORT_ERROR,
};
const COHORT_503 = {
	description:
		"The cohort snapshot could not be opened on this deployment. A configuration fault, not a claim about any project.",
	...COHORT_ERROR,
};
const cs = (description: string) => ({
	type: "string",
	nullable: true,
	description,
});
const cd = (description: string) => ({
	type: "string",
	nullable: true,
	description: `${description} YYYY-MM-DD; null when not known.`,
});
const ci = (description: string) => ({
	type: "integer",
	nullable: true,
	description,
});
/** One checkpoint of a project: on the project row, and beside the project's own fields in /api/cohort/checkpoints. */
const CHECKPOINT_ENTRY_REQUIRED = [
	"day",
	"date",
	"windowFrom",
	"windowTo",
	"reading",
	"kinds",
	"kindsRead",
	"needsReview",
	"usedByOthersEvidence",
	"usedByOthersSource",
	"scfApplications",
];
const CHECKPOINT_ENTRY = {
	day: { type: "integer", enum: [...CHECKPOINT_DAYS] },
	date: {
		type: "string",
		format: "date",
		description: "The launch date plus day.",
	},
	windowFrom: { type: "string", format: "date" },
	windowTo: { type: "string", format: "date" },
	reading: {
		type: "string",
		enum: [...CHECKPOINT_READINGS],
		description:
			"Follows from kinds and kindsRead alone: active with two or more kinds seen, one signal kind with one, no activity seen with none where every kind the project needs was read, could not check with none where one was not, too early while the window is open.",
	},
	kinds: {
		type: "array",
		nullable: true,
		items: { type: "string", enum: [...CHECKPOINT_KINDS] },
		description:
			"The kinds seen in the window; [] when none, null while the window is still open.",
	},
	kindsRead: {
		type: "array",
		nullable: true,
		items: { type: "string", enum: [...CHECKPOINT_KINDS] },
		description:
			"The kinds a source could read in the window at all; a kind missing here was not looked at, which is not quiet. null while the window is still open.",
	},
	needsReview: {
		type: "boolean",
		description:
			"true on any reading but active where a kind the project needs was not read (code and the chain; for a tool, code and either its use by others or its chain): a floor a person has to settle.",
	},
	usedByOthersEvidence: {
		type: "string",
		nullable: true,
		description:
			"What shows used by others where it was seen: for a tool's packages, the manifest of a public repository outside the tool's own organisation at a commit a person made inside the window; for outside callers, the months and a transaction an account outside the team sent or signed. null otherwise. meta.definitions.checkpoints says what this read cannot see.",
	},
	usedByOthersSource: {
		type: "string",
		nullable: true,
		enum: [...USED_BY_OTHERS_SOURCES, null],
		description:
			"Where used by others was seen: packages (a tool's package in other teams' code) or outside callers (an account outside the team using the project on chain, read from the same transactions as on-chain). null where it was not seen.",
	},
	scfApplications: {
		type: "array",
		nullable: true,
		items: { type: "string" },
		description:
			"SCF submissions decided inside the window, awarded or not, and those of a round not yet decided whose submission deadline falls inside it; never counted as a kind. [] when none, null while the window is still open.",
	},
};

const COHORT_PROJECT = {
	type: "object",
	description:
		"One directory project in the cohort snapshot (meta.asOf). null means not known or not read, never none; a count of 0 was read.",
	properties: {
		slug: { type: "string" },
		name: cs(
			"The project's name in the directory; null only where it holds none.",
		),
		inCohort: {
			type: "boolean",
			description:
				"Live or Inactive in the directory on the live read (meta.asOfDates.statuses).",
		},
		category: cs("Directory category."),
		status: {
			type: "string",
			nullable: true,
			enum: [...RESOLVABLE_PROJECT_STATUSES],
			description:
				"Directory status on the live read, as recorded (never moved by this snapshot; see evidenceNotes); dated by statusVerdictDate. Drafts are not served.",
		},
		statusBasis: cs("The directory's basis for the status."),
		statusVerdictDate: cd("When the directory's status verdict was made."),
		builderSupport: {
			type: "array",
			items: { type: "string", enum: [...BUILDER_SUPPORT] },
			description:
				"Builder support on our records (meta.definitions.builderSupport); [] means none we hold.",
		},
		scfAwarded: {
			type: "boolean",
			description:
				"SCF's own award records list an award of any type for it (meta.definitions.scfFunded).",
		},
		scfAwardKinds: {
			type: "array",
			items: { type: "string", enum: [...AWARD_TYPES] },
			description:
				"Every kind of SCF award on record for it; [] when none is on record.",
		},
		scfAwardCount: {
			type: "integer",
			description: "SCF awards on record for it.",
		},
		firstScfRound: ci(
			"Round of the first SCF award; null for an award with no round (quarterly Public Goods, Liquidity).",
		),
		firstScfSubmission: cd("First SCF submission."),
		firstScfAward: cd(
			"First SCF award: the round's decision date, or for an award with no round the last day of its quarter (meta.definitions.firstScfAward).",
		),
		firstScfAwardDateBasis: cs(
			"How firstScfAward is dated: round decision date, or the last day of the award's quarter (no later than).",
		),
		firstAwardType: {
			type: "string",
			nullable: true,
			enum: [...AWARD_TYPES],
			description:
				"Type of the first award (legacy = v1 to v5; unknown = SCF records no type). Type tracks era.",
		},
		firstAwardUsd: { type: "number", nullable: true },
		firstAwardSize: cs(
			"Band of the first award: under $50K, $50K to $100K, $100K to $150K, $150K and over, undisclosed.",
		),
		scfPage: cs("The SCF project page the payment figures were read from."),
		scfTotalAwardedUsd: {
			type: "number",
			nullable: true,
			description:
				"The sum of amountUsd over the project's SCF award rows (GET /api/cohort/awards). null where any of them shows no amount (Public Goods awards, some Legacy awards): scfAwardedKnownUsd then adds up the amounts shown. SCF's own page total can differ from it (scfPaidSplit budgets-differ). The awards list also holds awards of projects the directory does not list, so its amounts add up to more than this column does.",
		},
		scfAwardedKnownUsd: {
			type: "number",
			nullable: true,
			description:
				"The sum of the amounts SCF shows on the project's award rows, leaving out awards with no amount (scfAwardsWithoutAmount counts those), so it is a floor where that count is above 0. Equal to scfTotalAwardedUsd where every award has an amount. null without an SCF award.",
		},
		scfAwardsWithoutAmount: {
			type: "integer",
			nullable: true,
			description:
				"How many of the project's SCF awards show no amount. null without an SCF award.",
		},
		scfTotalPaidUsd: {
			type: "number",
			nullable: true,
			description:
				"SCF's own paid figure on its project page. Some pages show more paid than awarded, as much as double; both figures are served as SCF shows them.",
		},
		scfPaidAtLeastAwarded: cb(
			"SCF's page shows at least the whole awarded total paid; null when the page gives no figures (meta.definitions.scfPaidAtLeastAwarded).",
		),
		scfPaidSplit: cs(
			"exact when the paid figure split exactly into tranche shares, else why it did not (no-fit, budgets-differ, ambiguous).",
		),
		buildAwards: {
			type: "array",
			nullable: true,
			items: { $ref: "#/components/schemas/CohortBuildAward" },
			description:
				"Build awards on the SCF page; [] where the page holds none; null without an SCF award.",
		},
		mainnetTranchePaid: {
			type: "boolean",
			nullable: true,
			description:
				"SCF paid the final (mainnet) tranche of a Build award: SCF's own record of a delivered mainnet launch or allowed equivalent. null without a Build award or when the figures do not split.",
		},
		mainnetPaidBy: cd(
			"The first web archive capture of the SCF page showing the payment: an upper bound.",
		),
		mainnetNotYetPaidOn: cd(
			"The last capture showing the payment not yet made: a lower bound.",
		),
		scfBuildStageNow: cs(
			"The Build award's latest paid tranche, in words. A four-tranche award numbers its tranches 0 to 3 (0 on acceptance, 2 testnet, 3 mainnet launch), so tranche 3 is the fourth of four, the one the awards list counts as tranchesPaid 4.",
		),
		scfTestnetTrancheBy: cd("The testnet tranche was paid by this date."),
		scfMainnetTrancheWindow: cs(
			"The window the mainnet tranche was paid in (from to).",
		),
		events: {
			type: "integer",
			description: "Events in the project's journey.",
		},
		sourcesSeeingIt: {
			type: "integer",
			description:
				"Distinct sources among the project's journey events: the number of different source values GET /api/cohort/journey serves for it.",
		},
		firstSignal: cd(
			"First strong signal (a domain or archive date never counts).",
		),
		firstSignalEvent: cs("The event behind firstSignal."),
		domainRegistered: cs(
			"RDAP registration date, with flags such as a likely earlier owner or a shared domain.",
		),
		siteFirstSeen: cd(
			"First web archive capture of the current site: weak, never a launch date.",
		),
		firstRepo: cd("First repository created."),
		startedBuildingOnStellar: cd(
			"The earliest dated sign the team was building on Stellar, most often the commit that first added a Stellar SDK to a manifest; the journey event of that day names its source. Where nothing earlier is held it is the launch day itself.",
		),
		firstHackathon: cd(
			"The end day of the first hackathon entry that became this project. Entries by the same team for other products are in hackathons, not here.",
		),
		mainnetContractCreated: cd("Own contract created on mainnet."),
		firstContractEventInclSetup: cd(
			"First contract event, including the setup call.",
		),
		appReleased: cd("App first released in a store."),
		firstPackage: cd("First package published."),
		firstRelease: cd("First GitHub release."),
		launchDate: cd(
			"Dated launch: the earlier of on-chain and announced evidence, else the first product release (meta.definitions.launchDate).",
		),
		launchBasis: cs(
			"What dates the launch, or planned date only (a plan, never a launch).",
		),
		launchEvidence: {
			type: "string",
			nullable: true,
			enum: [...LAUNCH_EVIDENCE],
			description: "Kind of launch evidence; none = no public launch evidence.",
		},
		launchBeforeFirstAward: {
			type: "boolean",
			nullable: true,
			description:
				"The visible launch is more than 30 days older than the first award.",
		},
		daysAwardToLaunch: ci(
			"Days from the first award to the launch; negative when the launch came first.",
		),
		plannedMainnetBy: cd("Mainnet date planned in the SCF proposal."),
		planReading: cs(
			"The plan against what is seen, once the planned date is over 90 days past (meta.definitions.planReading).",
		),
		launchEvidenceUrl: cs(
			"The page or record the launch date can be checked on; null when the source has none.",
		),
		launchExplorerUrl: cs(
			"The contract or asset that dated an on-chain launch, on stellar.expert's explorer: a page a person can read, where launchEvidenceUrl is a ledger file or a Horizon record. null when the launch is not dated on chain.",
		),
		launchKnownDate: cd(
			"The launch date used for launch ages: launchDate, else mainnetPaidBy, else (scf-mainnet-paid-undated) the first day our read of SCF's page showed the mainnet tranche paid, which the payment was made on or before. mainnetPaidBy also when our dated launch is later than it (evidenceNotes says so).",
		),
		launchKnownBasis: {
			type: "string",
			nullable: true,
			enum: [...LAUNCH_KNOWN_BASES],
			description:
				"dated: launchDate. scf-mainnet-paid-by: SCF paid the mainnet tranche, bounded by a capture. scf-mainnet-paid-undated: paid, no capture bounds it. bounded: only an upper bound is proved (launchWindow). null: launch not known.",
		},
		launchWindow: {
			type: "object",
			nullable: true,
			description:
				"What can be proved about a launch with no day of its own (meta.definitions.launchWindow). null when the launch is dated, outside the cohort, and where no search was made for an undated cohort row.",
			properties: {
				conclusion: { type: "string", enum: [...WINDOW_CONCLUSIONS] },
				notBefore: cd("It had not launched by this day."),
				notBeforeUrl: cs("The page or record behind notBefore."),
				notAfter: cd("It had launched by this day."),
				notAfterUrl: cs("The page or record behind notAfter."),
				basis: cs("How it is known, in one sentence."),
				confidence: { type: "string", enum: [...CONFIDENCE_LEVELS] },
			},
		},
		launchPeriod: {
			type: "string",
			nullable: true,
			enum: [...LAUNCH_PERIODS],
			description:
				"Launched before or since Soroban's mainnet (2024-02-20), not launched, or not known; every cohort project is in exactly one (meta.definitions.launchPeriod). null outside the cohort, even where launchKnownBasis is set.",
		},
		day180Date: cd("Launch date plus 180 days."),
		day180Reading: cs(
			"activity seen, no activity seen, could not check, too early or no launch date (meta.definitions.day180).",
		),
		day180Signals: {
			type: "array",
			nullable: true,
			items: { type: "string" },
			description: "Signals that showed activity in the day 150 to 210 window.",
		},
		day180SignalsChecked: {
			type: "array",
			nullable: true,
			items: { type: "string" },
			description: "Signals that had data for that window.",
		},
		day180KindsReadable: {
			type: "array",
			nullable: true,
			items: { type: "string", enum: [...READABLE_KINDS] },
			description:
				"Which of on-chain activity and code had data for that window (meta.definitions.day180KindsReadable).",
		},
		day180Chain: {
			type: "object",
			nullable: true,
			description:
				"On-chain events counted in the 60 days around day 180, and SDF's plan's 1,000-event bar (meta.definitions.day180Chain).",
			properties: {
				contractsRead: {
					type: "integer",
					description:
						"Contracts and assets whose events were read whole. 0: none was read whole, and note says what was read.",
				},
				events: ci("Events in the window, from any caller."),
				eventsIsFloor: {
					type: "boolean",
					description: "Counted up to a cap: the real figure is higher.",
				},
				eventsOutsideTeam: ci(
					"Events from transactions no known team account sent.",
				),
				outsideIsFloor: { type: "boolean" },
				outsideCallers: ci(
					"Distinct accounts outside the team that sent a transaction with an event.",
				),
				callersIsFloor: { type: "boolean" },
				eventsBar: {
					type: "string",
					enum: [...EVENTS_BAR],
					description: "At least 1,000 events, the team left out.",
				},
				note: cs("What the count leaves out, when it does."),
			},
		},
		day180OutsideCaller: {
			type: "string",
			nullable: true,
			enum: [...OUTSIDE_CALLER_READINGS],
			description:
				"Whether an account outside the team called the project inside its day-180 window, by the chain block and the monthly table (meta.definitions.day180OutsideCaller). null where day180Chain is null.",
		},
		day180Code: cs("Day-180 window on code: active, not active, not covered."),
		day180Onchain: cs(
			"Day-180 window on chain: active, not active, not covered.",
		),
		day180TwoSignals: {
			type: "string",
			nullable: true,
			enum: [...DAY180_TWO_SIGNAL_READINGS],
			description:
				"Day 180 by SDF's plan definition: two or more independent signal kinds in the window (meta.definitions.day180TwoSignals). null outside the cohort.",
		},
		day180SignalKinds: {
			type: "array",
			nullable: true,
			items: { type: "string", enum: [...SIGNAL_KINDS] },
			description:
				"The signal kinds seen in the day 150 to 210 window; [] when none; null outside the cohort.",
		},
		liveNow: {
			type: "object",
			nullable: true,
			description:
				"Live now (meta.definitions.liveNow): the checkpoint rule over one 61-day window ending on the last day every source holds, for every project in the cohort, launch date or not. Same fields as a checkpoint without day and date; never too early. null outside the cohort.",
			required: CHECKPOINT_ENTRY_REQUIRED.filter(
				(k) => k !== "day" && k !== "date",
			),
			properties: Object.fromEntries(
				Object.entries(CHECKPOINT_ENTRY).filter(
					([k]) => k !== "day" && k !== "date",
				),
			),
		},
		checkpoints: {
			type: "array",
			nullable: true,
			description:
				"Live at day 30, 90, 180 and 365 after a dated launch, one entry each (meta.definitions.checkpoints): two kinds of activity in a window of 30 days either side, SCF never a kind, and for a tool its use by others. null with no dated launch.",
			items: {
				type: "object",
				required: CHECKPOINT_ENTRY_REQUIRED,
				properties: CHECKPOINT_ENTRY,
			},
		},
		confidence: {
			type: "string",
			nullable: true,
			enum: [...CONFIDENCE_LEVELS],
			description:
				"Confidence of the record's reading (meta.definitions.confidence). null outside the cohort.",
		},
		confidenceScore: ci(
			"The weighted sum behind confidence: on-chain 2; SCF, hackathon and code 1 each.",
		),
		confidenceBasis: cs(
			"The evidence and the sum behind confidence, in words.",
		),
		planType: {
			type: "string",
			nullable: true,
			enum: [...PLAN_TYPES],
			description:
				"SDF's plan's project type, mapped from the directory category (meta.definitions.planType).",
		},
		operatingNow: cs(
			"Strongest current evidence it operates: on-chain (any event in 90 days, the team's own included), product, person (90 days), app (a store release in 180 days); code (maintenance only), recorded inactive, none (no reading). null: outside the cohort, first award under 180 days old or no SCF award, not read (meta.definitions.operatingNow).",
		),
		lifecycleActive: {
			type: "object",
			description:
				"The lifecycle report's answer for this project on meta.asOfDates.lifecycleActive, the same as /api/lifecycle: active (launched, with dated evidence of the project acting within 180 days: a commit in a linked repo, its own contract events or writes, new supply of its asset, operations its own accounts send, a release, or its own page offering its Stellar product), building (not launched yet, with the same dated evidence) or quiet (neither, or we cannot see it). Holder transfers never count. operatingNow is the cohort's own older reading and can differ.",
			required: ["state", "by", "lastActiveAt"],
			properties: {
				state: { type: "string", enum: [...LIFECYCLE_STATES] },
				by: {
					type: "array",
					items: { type: "string" },
					description:
						"Kinds of evidence, newest first: repoCommit, contractEvent, contractWrite, assetIssuance, release, operatingPage, accountActivity; tvl and mainnetDeployment only beside dated evidence.",
				},
				lastActiveAt: {
					type: "string",
					format: "date",
					nullable: true,
					description: "Day of the newest dated evidence.",
				},
			},
		},
		operatingEvidenceDate: cd("Date of the operating evidence."),
		observable: {
			type: "boolean",
			nullable: true,
			description:
				"Has an on-chain id or app listing, so operating can be seen (meta.definitions.observable).",
		},
		productProbe: cs("The directory's product probe result."),
		productProbeDetail: cs("What the probe read."),
		contracts: ci("Own contracts to query."),
		deployersToExclude: ci("Deployer accounts to leave out of usage."),
		accounts: ci("Own accounts."),
		assets: ci("Own assets."),
		usedByProjects: ci(
			"Other directory projects whose code names its contracts or packages (meta.definitions.usedByProjects).",
		),
		contractUpgrades: {
			type: "integer",
			description: "Contract upgrades in ledger metadata.",
		},
		lastUpgrade: cd("Latest contract upgrade."),
		tvlPeak: cs("TVL peak: date, USD and DefiLlama slug."),
		audits: { type: "integer", description: "Published audits." },
		tools: {
			type: "array",
			nullable: true,
			items: { type: "string" },
			description: "Stellar packages in its manifests; null when none read.",
		},
		lastOnchainEvent: cd(
			"The newest on-chain act tied to the project: an event of its own contracts or asset, or an operation of its own accounts (lastOnchainEventPrecision says day or month).",
		),
		lastCommit: cd("Latest commit."),
		firstOutsideCallerMonth: cs(
			"YYYY-MM: the first month an outside account called its contracts (meta.definitions.firstOutsideCallerMonth).",
		),
		sameTeamAs: cs(
			"Another cohort row whose team or issuer made this one, or sdf (meta.definitions.sameTeamAs).",
		),
		appLastUpdated: cd("Latest store update."),
		mainnetReading: cs(
			"What its repos' contract ids say about mainnet (meta.definitions.mainnetReading).",
		),
		reposScanned: ci("Repos scanned for contract ids."),
		idsInReposOnMainnet: ci("Ids in its repos found on mainnet."),
		idsInReposNotOnMainnet: ci("Ids in its repos not on mainnet."),
		idsInReposLiveOnTestnet: ci("Of those, ids live on testnet now."),
		codeActivityNow: cs(
			"active, quiet, silent, or no public code read (never inactive).",
		),
		ghRepos: ci("GitHub repos read."),
		ghCommitsLast3Months: ci("Commits in the last 3 months."),
		ghCommitsLast12Months: ci("Commits in the last 12 months."),
		ghActiveMonthsOfLast12: ci("Months with commits, of the last 12."),
		ghReleasesAndPackageVersionsLast12Months: ci(
			"Releases and package versions in the last 12 months.",
		),
		tomlOwnAccountCreated: cd(
			"Own account named in its stellar.toml, proved both ways: created. Not a launch date.",
		),
		tomlDeclaredAccountCreated: cd(
			"Account its stellar.toml declares (one way): created. Not a launch date.",
		),
		lastActivity: cd("Latest activity of any kind."),
		lastActivityEvent: cs("The event behind lastActivity."),
		lastActivityPrecision: {
			type: "string",
			nullable: true,
			enum: [...DATE_PRECISION],
			description:
				"day, or month where only the month is known and lastActivity is its first day.",
		},
		lastCommitPrecision: {
			type: "string",
			nullable: true,
			enum: [...DATE_PRECISION],
			description: "As lastActivityPrecision, for lastCommit.",
		},
		lastOnchainEventPrecision: {
			type: "string",
			nullable: true,
			enum: [...DATE_PRECISION],
			description: "As lastActivityPrecision, for lastOnchainEvent.",
		},
		lastPaymentBy: cd(
			"SCF had made its last payment by this day: a bound, not the day it paid (meta.definitions.lastActivity).",
		),
		statusDisputed: {
			type: "boolean",
			description:
				"Our own measured data contradicts the recorded status; evidenceNotes says how (meta.definitions.statusDisputed).",
		},
		inactiveRecordedOn: cd(
			"The first day the directory recorded it Inactive: our record, not the day it stopped (meta.definitions.inactiveRecordedOn).",
		),
		shutdownAnnouncedFrom: cd(
			"The project's own closing notice: the earliest day it was announced.",
		),
		shutdownAnnouncedTo: cd("The latest day that notice was announced."),
		shutdownFrom: cd(
			"The earliest day the project stopped, by its own statement (meta.definitions.shutdown).",
		),
		shutdownTo: cd(
			"The latest day it stopped, by its own statement; equal to shutdownFrom when one day is known.",
		),
		shutdownWhat: cs("What exactly ended, in words."),
		shutdownUrl: cs("The project's own statement."),
		stopReportedByOthers: cs(
			"A stop only press or partners report, in words; null when none.",
		),
		lastSignOfLife: cd(
			"Inactive projects: the newest day a source shows the team's own product working (a commit of the team's, an on-chain act of its own accounts or contracts, a release, its site showing the product). Holders moving a token, or other developers' commits, are not the team's. Where a stop notice gives a day, read shutdownFrom and shutdownTo first. null for a project never seen live on Stellar.",
		),
		lastSignOfLifeWhat: cs("The source behind lastSignOfLife."),
		lastSignOfLifeUrl: cs("Where that can be checked."),
		inactiveNote: cs(
			"Why an Inactive row is not a plain stop, when it is not.",
		),
		statusHistory: {
			type: "array",
			description:
				"Status changes on record, oldest first; [] when none is recorded (meta.definitions.statusHistory).",
			items: {
				type: "object",
				properties: {
					date: { type: "string", format: "date" },
					from: cs("The status before; null when the row was not listed."),
					to: { type: "string" },
					dateMeans: {
						type: "string",
						enum: [...DATE_MEANS],
						description:
							"recorded: the day the directory recorded it. reported: the day a source gives for the change itself.",
					},
					basis: cs("What the new status rested on."),
					url: cs("The record behind it."),
				},
			},
		},
		hackathons: {
			type: "array",
			description:
				"Hackathon entries tied to it, oldest first; [] when none is tied (meta.definitions.hackathons).",
			items: {
				type: "object",
				properties: {
					event: { type: "string" },
					endedAt: cd("When the event ended."),
					name: { type: "string", description: "The entry's own name." },
					basis: {
						type: "string",
						enum: [...COHORT_ENTRY_BASES],
						description:
							"product: the entry is this project. team: the project's own GitHub organisation entered another product.",
					},
					placement: cs("Placement the results give; null when none."),
					winner: cb(
						"The results name it; false when results are published and do not; null when no results are published.",
					),
					prizeUsd: {
						type: "number",
						nullable: true,
						description: "Prize the results give; null when none is given.",
					},
					url: cs("The entry's page."),
				},
			},
		},
		contractsMentioned: {
			type: "integer",
			description:
				"Live mainnet contracts its own repositories name that are not shown to be its own (meta.definitions.contractsMentioned); never part of contracts.",
		},
		onchainIds: {
			type: "object",
			description:
				"Ids our on-chain map ties to it (meta.definitions.onchainIds); an empty list means none in our map, not none on chain.",
			properties: {
				contracts: { type: "array", items: { type: "string" } },
				deployersToExclude: { type: "array", items: { type: "string" } },
				accounts: { type: "array", items: { type: "string" } },
				assets: {
					type: "array",
					items: { type: "string" },
					description: "CODE-ISSUER.",
				},
			},
		},
		contractsWeaker: {
			type: "integer",
			description:
				"Contracts tied at the weaker tier: named on its own pages or sharing its deployer only (meta.definitions.contractsWeaker; each one in GET /api/cohort/contracts?tier=weaker). Never part of contracts or the launch date.",
		},
		teamAddressesToExclude: {
			type: "array",
			description:
				"Every address the on-chain readings leave out as the team's, with why (meta.definitions.teamAddressesToExclude). Holds every deployersToExclude address. [] means none we hold.",
			items: {
				type: "object",
				properties: {
					address: { type: "string" },
					reasons: {
						type: "array",
						items: { type: "string", enum: [...TEAM_ADDRESS_REASONS] },
					},
					evidence: {
						type: "string",
						description: "What shows it is the team's, one clause per reason.",
					},
				},
			},
		},
		idSearch: {
			type: "string",
			enum: [...ID_SEARCH_STATES],
			description:
				"Whether we searched for its own on-chain ids (meta.definitions.idSearch): found, checked, none found (looked and found none), or not yet checked (an empty onchainIds then says nothing).",
		},
		idSearchMethods: {
			type: "array",
			description:
				"The searches behind idSearch, each with its day. [] when none ran, or for a found project whose ids came from the contract map.",
			items: {
				type: "object",
				properties: {
					how: { type: "string", enum: [...ID_SEARCH_METHODS] },
					on: { type: "string", format: "date" },
				},
			},
		},
		idSearchNote: cs(
			"Why none was found, when we know; for found, how many of its own were found after onchainIds was built and are not in it yet. null otherwise.",
		),
		usage: {
			type: "array",
			nullable: true,
			description:
				"Distinct non-team callers and events per tier of ids (meta.definitions.usage); null when not measured.",
			items: {
				type: "object",
				properties: {
					tier: { type: "string", description: "strong or labelled." },
					distinctCallers30d: { type: "integer", nullable: true },
					distinctCallers90d: { type: "integer", nullable: true },
					events30d: { type: "integer", nullable: true },
					events60d: { type: "integer", nullable: true },
					events90d: { type: "integer", nullable: true },
					lowerBound: {
						type: "boolean",
						description: "A sample or a read cap: the counts are a floor.",
					},
					readAt: { type: "string", format: "date-time" },
				},
			},
		},
		evidenceNotes: {
			type: "array",
			items: { type: "string" },
			description:
				"Where our own data contradicts the recorded status or reading, or a ledger-checked record adds context; [] when none (meta.definitions.evidenceNotes).",
		},
		gaps: {
			type: "array",
			items: { type: "string" },
			description:
				"What is not known, never filled in. [] when nothing is named.",
		},
	},
};

export const spec: OpenAPISpec = {
	openapi: "3.1.0",
	info: {
		title: "Stellar Scout API",
		version: VERSION,
		summary:
			"Agent-native data layer for the Stellar ecosystem: projects, builders, hackathons, SCF, audits, research.",
		description: [
			"Read-only public API powering Stellar Scout. Aggregators, autonomous agents, and AI tools can call these endpoints directly without auth.",
			"",
			"All endpoints are edge-cached. The same data is available via the @stellar-light/scout-mcp Model Context Protocol server (for human-driven clients) and via the @stellar-light/api-client TypeScript SDK (for autonomous aggregators).",
			"",
			"Data sources merged behind these endpoints: the Stellarlight directory of curated Stellar projects + an indexed-and-scored GitHub repo index, Stellar Passport builder profiles, Electric Capital developer activity, Soroban audit corpus, SDF skills.stellar.org skill catalog, lumenloop ecosystem data, and primary research (SEPs, papers, dev docs, SCF Handbook). Live collection sizes are in GET /api/status (sources[]); counts are intentionally not hardcoded here to avoid drift.",
			"",
			"## Routing metadata (description vs x-routing)",
			"Operation `description` fields are deliberately terse purpose statements: the operation's distinctive job plus its single sharpest disambiguation, nothing else. The machine-routing vocabulary that previously lived in description prose (category/product enumerations, synonym chains, example question phrasings) lives in each operation's `x-routing` extension: `{purpose, keywords[], useWhen[], notFor[], exampleQuestions[]}`. Lexical and embedding routers should score `x-routing` as separately-weighted fields rather than concatenating it into the description (broad prose descriptions were lexically capturing question families other operations answer); `notFor` entries name the operation to prefer, as '<question shape> -> <operationId>'.",
			"",
			"## Versioning",
			"Every response carries an `X-API-Version` header (currently `1`). The number bumps only on a breaking response-shape change; additive fields don't bump it. Pin to a version by asserting the header. Breaking changes are announced before they ship.",
			"",
			"## Rate limits",
			"Rate-limit counters are kept per serverless instance (every limited response carries X-RateLimit-Scope: instance), so X-RateLimit-Remaining and -Reset describe the instance that answered, not a global window. Per-IP, per-endpoint, per-minute floors on the cost-bearing routes (typically 60 requests a minute; `/api/research` 60 a minute), advertised on every response via `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`, and on a 429 via `Retry-After`. Cache where `Cache-Control` allows and prefer `offset` pagination over hammering. A platform whose users share one egress IP (an agent runtime, an MCP host) can ask support@stellarlight.xyz for a partner key: sent as `Authorization: Bearer <key>` or `x-api-key`, it is metered per key instead of per IP, at 1,200 requests a minute and 200,000 a day. A 503 (store or index unavailable) carries `Retry-After` in seconds. `/api/research` also answers `X-Scout-Match-Mode` (`vector` or `keyword`, the same value as `meta.matchMode`) and `Server-Timing` (our wall time in ms), and when it falls back to keyword its `meta.warnings` says why.",
			"",
			"## Pagination",
			"List endpoints (`/api/projects/search`, `/api/builders`, `/api/rfps`) accept `limit` + `offset`. EVERY list response carries `meta.counts` with `returned` (this page) and `total`/`matched` (all rows matching the filter, pre-slice); compare the two to tell a complete read from a truncated one, and page until `offset + returned >= total`. Two documented exceptions, both explicit rather than silent: `searchResearch` serves `total: null` with a `totalBasis` because similarity ranking has no crisp matching set, and `/api/changelog` additionally serves `returned`/`total` flat on `meta` for backward compatibility; those flat fields are DEPRECATED, read `meta.counts`. `searchRepos` ranks a capped candidate window (the top 200 rows by repoScore for a browse with no q, the top 600 for a search): when `meta.counts.truncated` is true, `total` counts that window and paging ends there, and `meta.counts.eligible` gives the number of rows the filters admit (null where only ranking every row could count them).",
			"",
			"## Ordering & relevance",
			'`/api/projects/search` sorts by descending keyword `score` (token-overlap count) and exposes `meta.matchMode` (`strict` → `loose-1` → `majority` → `semantic`) so you know how much the query was relaxed. `semantic` means no keyword tier matched at all; the rows are vector-similarity guesses (`via: "semantic"`, confidence capped at medium), not keyword-confirmed answers. When `?type=` is present, TYPE DEFINES MEMBERSHIP (the full typed set, limit-independent) and q only ranks within it; matchMode reports `all` with an explicit label, because a tier would falsely claim q gated the set (sls-033). `corrected` means the rows matched ONLY through a known spelling correction (e.g. strupey → stroopy): the query token does not occur in the rows, so verify the identity before treating them as evidence about the queried name. `/api/research` sorts by descending vector-similarity `score` (0-1 cosine). Use these for cross-source ranking when merging with other aggregators.',
		].join("\n"),
		contact: {
			name: "Stellar Light",
			url: "https://stellarlight.xyz/scout",
			email: "support@stellarlight.xyz",
		},
		license: { name: "MIT", identifier: "MIT" },
	},
	servers: [
		{
			url: SITE_URL,
			description: "Production",
		},
	],
	tags: [
		{ name: "Discovery", description: "Service health + endpoint enumeration" },
		{ name: "Projects", description: "Curated Stellar project directory" },
		{
			name: "Repos",
			description:
				"Indexed and scored Stellar GitHub repos + code-question answering",
		},
		{
			name: "Hackathons",
			description: "Stellar Hacks events + DoraHacks feed",
		},
		{ name: "Builders", description: "Stellar Passport builder profiles" },
		{
			name: "Partners",
			description:
				"Ecosystem partner directory (anchors, ramps, infra, tooling) with verified signals + freshness",
		},
		{ name: "Funding", description: "SCF history + open RFPs" },
		{
			name: "Research",
			description:
				"Vector search over the 4,541-chunk corpus (SEPs, audits, papers, dev docs, etc.)",
		},
		{
			name: "Skills",
			description: "AI skill marketplace (SKILL.md / MCP / SDK / CLI catalog)",
		},
		{ name: "Analytics", description: "Cross-event rollups + topic clusters" },
		{
			name: "Ecosystem",
			description: "Developer activity + ecosystem dev stats",
		},
		{ name: "Feedback", description: "Curator feedback loop" },
	],
	paths: {
		"/api/status": {
			get: {
				operationId: "getStatus",
				tags: ["Discovery"],
				summary: "Service health + endpoint enumeration",
				description:
					"Self-describe / health endpoint: service ok + versions, per-source freshness and counts (`sources[]`), recent usage, and an enumeration of every /api/* endpoint. Cheap, no params. Use to check how fresh/large the data is or to discover endpoints. Not for the data itself → call the matching search operation.",
				"x-routing": {
					purpose:
						"Service health, per-source data freshness, and endpoint discovery.",
					keywords: [
						"status",
						"health",
						"up",
						"version",
						"freshness",
						"last updated",
						"as of",
						"counts",
						"sources",
						"endpoints",
						"discovery",
						"usage",
						"projects count",
						"hackathons count",
						"builders count",
						"repos count",
						"ecosystemStats",
						"sdfSkills",
						"researchDocs",
						"partners count",
					],
					useWhen: [
						"how fresh or large is the data ('as of when?', 'how many projects are indexed?')",
						"what endpoints exist / sanity-check the API is up",
					],
					notFor: [
						"the actual project/repo/research data -> searchProjects / searchRepos / searchResearch",
						"ecosystem developer-activity macro stats -> getLeaderboard",
					],
					exampleQuestions: [
						"How many projects are indexed?",
						"When was the repo index last updated?",
						"What endpoints does the Scout API expose?",
					],
				},
				responses: {
					"200": {
						description: "Service status",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/StatusResponse" },
							},
						},
					},
				},
			},
		},
		"/api/quality": {
			get: {
				operationId: "getQualityReport",
				tags: ["Verification"],
				summary:
					"Stellar Light's OWN data-quality self-report: this source's known limitations, per-surface health, guard state",
				description:
					"Scout / Stellar Light's SELF-REPORT, for calibrating how much to rely on THIS service's answers; not a general trust, health, or quality tool. knownLimitations is DERIVED from our measurements and says what to do INSTEAD; read it first. gapMatrix names what THIS directory is missing WHERE, with real slugs; missFunnel replays this service's open recall findings to say at which STAGE each dies. Also: per-surface open findings, the row-score definition, status-basis mix, repo coverage, every guard with its promise and whether it holds, and the trend. Counts carry denominators. No parameters.",
				// sls-078: every keyword ANCHORED to this source. The prior list carried
				// standalone words (trust, coverage, health, provenance, limitations)
				// and Raven measured the op hijacking 56 of 338 unrelated top-5
				// routings — a question about Soroban msg.sender routed HERE. The
				// op answers questions about Scout/Stellar Light's own data quality
				// and nothing else, and its routing text now says only that.
				"x-routing": {
					purpose:
						"Source calibration for THIS service only: how trustworthy is Stellar Light / Scout's own data, measured, with its known weak spots.",
					keywords: [
						"stellarlight data quality",
						"scout data quality",
						"how reliable is this directory",
						"how reliable is this source",
						"this source's limitations",
						"scout quality report",
						"directory data provenance",
						"quality of this data set",
					],
					useWhen: [
						"the question is explicitly about Scout / Stellar Light / this directory's own data quality, coverage, or limitations",
						"deciding how much weight to give THIS service's answers",
						"explaining why one of THIS service's answers is uncertain or a row is thin",
					],
					notFor: [
						"any technical, protocol, SDK, or operational question that merely contains words like trust, confidence, source, coverage, health, or limitations without asking about THIS service's data (route to docs/search instead)",
						"trust or health of a PROJECT or PRODUCT in the directory -> searchProjects / verifyClaim",
						"verifying ONE specific claim -> verifyClaim",
						"the freshness/changelog of the API contract -> getChangelog",
						"per-row confidence on a search result (already served inline)",
					],
					exampleQuestions: [
						"How reliable is Stellar Light's status data?",
						"What are the known limitations of the Scout directory?",
					],
				},
				responses: {
					"200": {
						description: "The quality self-report",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												measuredAt: { type: "string", format: "date-time" },
												apiVersion: { type: "string" },
												humanPage: { type: "string" },
												methodology: { type: "string" },
												cachePolicy: {
													type: "string",
													description:
														"How stale this response may legitimately be (cache + stale-while-revalidate). Read measuredAt, not the clock.",
												},
											},
										},
										verdict: {
											type: "object",
											description:
												"READ FIRST. Derived from guard states, never authored: counts of guards holding / breached / stale, the one definition of open used everywhere in this document, and two sentence lists, safeToRelyOn and doNotRelyOn.",
											properties: {
												guardsHolding: { type: "integer" },
												guardsBreached: { type: "integer" },
												guardsStale: { type: "integer" },
												openFindings: { type: "integer" },
												openDefinition: { type: "string" },
												projectRows: { type: "integer" },
												meanRowEvidence: { type: "integer" },
												safeToRelyOn: {
													type: "array",
													items: { type: "string" },
												},
												doNotRelyOn: {
													type: "array",
													items: { type: "string" },
												},
											},
										},
										northStar: {
											type: "object",
											description:
												"The one number the engine system optimizes (full-surface audit ok-rate), served WITH its age. warning is non-null whenever it should not be read as current (stale, below target, or a series measured over changing probe counts).",
											properties: {
												target: { type: "integer" },
												latest: {
													type: "object",
													properties: {
														date: { type: "string" },
														label: { type: "string" },
														okRate: { type: "integer" },
														ok: { type: "integer", nullable: true },
														probes: { type: "integer" },
														evidence: { type: "string" },
													},
												},
												series: {
													type: "array",
													items: {
														type: "object",
														properties: {
															date: { type: "string" },
															label: { type: "string" },
															okRate: { type: "integer" },
															ok: { type: "integer", nullable: true },
															probes: { type: "integer" },
															evidence: { type: "string" },
														},
													},
												},
												ageDays: { type: "integer" },
												stale: { type: "boolean" },
												belowTarget: { type: "boolean" },
												warning: { type: "string", nullable: true },
												comparableSeries: { type: "boolean" },
											},
										},
										progress: {
											type: "array",
											description:
												"Where this service stands against its own published quality plan (QUALITY.md). A phase cannot show done here without being done there, and remaining work is served with the same weight as finished work.",
											items: {
												type: "object",
												properties: {
													id: { type: "string" },
													title: { type: "string" },
													state: {
														type: "string",
														enum: [
															"done",
															"in-progress",
															"not-started",
															"unknown",
														],
													},
													evidence: { type: "string", nullable: true },
													shippedSoFar: { type: "string", nullable: true },
													remaining: { type: "string", nullable: true },
												},
											},
										},
										library: {
											type: "object",
											description:
												"The written record behind the numbers: lesson write-ups per defect class, committed fetch receipts for human-verified corrections, and audit reports. Paths are repo-relative.",
											properties: {
												lessons: {
													type: "array",
													items: {
														type: "object",
														properties: {
															file: { type: "string" },
															date: { type: "string" },
															title: { type: "string" },
															lessonCount: {
																type: "integer",
																nullable: true,
																description:
																	"Numbered lessons in the write-up; null when it has no countable numbering (not zero lessons).",
															},
															bytes: { type: "integer" },
														},
													},
												},
												audits: {
													type: "array",
													items: {
														type: "object",
														properties: {
															file: { type: "string" },
															name: { type: "string" },
														},
													},
												},
												receipts: {
													type: "array",
													items: {
														type: "object",
														properties: {
															file: { type: "string" },
															slug: { type: "string" },
															url: { type: "string" },
															fetchedAt: { type: "string" },
															markers: {
																type: "array",
																items: { type: "string" },
															},
														},
													},
												},
											},
										},
										knownLimitations: {
											type: "array",
											description:
												"Read first. Each entry is derived from a measurement, not authored: what the limit IS, the number behind it, and what to do instead.",
											items: {
												type: "object",
												properties: {
													area: { type: "string" },
													limit: { type: "string" },
													measurement: { type: "string" },
													instead: { type: "string" },
												},
											},
										},
										perOperation: {
											type: "object",
											description:
												"Per-OPERATION contract quality, keyed by the operationId a caller invokes. contractProbe: clean (probe reached it, no violations) / violations (reached, listed) / skipped (could not check, reason given) / unmeasured (never reached). An unmeasured operation is NOT a passing one.",
											properties: {
												definition: { type: "string" },
												probedAt: { type: "string" },
												counts: {
													type: "object",
													properties: {
														clean: { type: "integer" },
														violations: { type: "integer" },
														skipped: { type: "integer" },
														unmeasured: { type: "integer" },
													},
												},
												operations: {
													type: "array",
													items: {
														type: "object",
														properties: {
															operationId: { type: "string" },
															method: { type: "string" },
															path: { type: "string" },
															contractProbe: {
																type: "string",
																enum: [
																	"clean",
																	"violations",
																	"skipped",
																	"unmeasured",
																],
															},
															skipReason: { type: "string", nullable: true },
															violations: {
																type: "array",
																items: {
																	type: "object",
																	properties: {
																		kind: { type: "string" },
																		name: { type: "string" },
																		evidence: { type: "string" },
																	},
																},
															},
															fieldDrift: {
																type: "array",
																items: {
																	type: "object",
																	properties: {
																		kind: { type: "string" },
																		field: { type: "string" },
																	},
																},
															},
															probedAt: { type: "string" },
														},
													},
												},
											},
										},
										consumerFindings: {
											type: "object",
											description:
												"Defects filed against this service by its largest agent consumer (stellar-raven), from THEIR evaluation battery. counts is their answer key; ourResponse is our own linked-issue state and is fenced off deliberately, a score computed from a variable we control is not an external grade.",
											properties: {
												generatedAt: { type: "string", format: "date-time" },
												consumer: { type: "string" },
												definition: { type: "string" },
												counts: {
													type: "object",
													additionalProperties: { type: "integer" },
													description:
														"THEIR status vocabulary -> count, verbatim from their active records, plus retired: the length of `retired`. Never set from our side.",
												},
												ourResponse: {
													type: "object",
													properties: {
														fixShipped: { type: "integer" },
														fixShippedIds: {
															type: "array",
															items: { type: "string" },
														},
														fixApplicable: { type: "integer" },
														declined: { type: "integer" },
														distinctIssuesClosed: { type: "integer" },
														scoredBy: { type: "string" },
														note: { type: "string" },
													},
												},
												total: {
													type: "integer",
													description:
														"Every record they filed against us: the active records plus the retired ones.",
												},
												retired: {
													type: "array",
													description:
														"Records they retired: each left their active folder with a receipt in their improvements/resolved.json, the only source of this status. Compact on purpose; the record's text is in their ledger. Absent from an artifact written before retirements were read.",
													items: {
														type: "object",
														properties: {
															id: { type: "string" },
															retired: {
																type: "string",
																nullable: true,
																description:
																	"The resolved date on their receipt.",
															},
															retiredBy: {
																type: "string",
																nullable: true,
																description:
																	"The PR, or the commit when its subject names no PR, in their repository that deleted the record. null = their history could not be read.",
															},
														},
													},
												},
												records: {
													type: "array",
													items: {
														type: "object",
														properties: {
															id: { type: "string" },
															title: { type: "string" },
															status: { type: "string" },
															discovered: { type: "string", nullable: true },
															disposition: { type: "string", nullable: true },
															sourceUrl: { type: "string" },
															ourIssue: { type: "integer", nullable: true },
															ourResponse: {
																type: "object",
																nullable: true,
																properties: {
																	issue: { type: "integer" },
																	state: { type: "string" },
																	closedAt: { type: "string", nullable: true },
																	url: { type: "string" },
																},
															},
														},
													},
												},
											},
										},
										flow: {
											type: "object",
											description:
												"Findings as a node/link graph: detector -> surface -> outcome, whole-ledger counts (not a sample). nodes carry a column index (0 detector, 1 surface, 2 outcome) and a throughput value; links carry source/target node indexes and the count flowing between them.",
											properties: {
												definition: { type: "string" },
												nodes: {
													type: "array",
													items: {
														type: "object",
														properties: {
															id: { type: "string" },
															label: { type: "string" },
															column: { type: "integer" },
															value: { type: "integer" },
														},
													},
												},
												links: {
													type: "array",
													items: {
														type: "object",
														properties: {
															source: { type: "integer" },
															target: { type: "integer" },
															sourceId: { type: "string" },
															targetId: { type: "string" },
															value: { type: "integer" },
														},
													},
												},
											},
										},
										missFunnel: {
											type: "object",
											description:
												"Where known-item misses die. Every open recall finding is replayed live and classified at the FIRST failing stage: passing (no longer reproduces) / ranking (returned but below top-3) / admission (not returned for the query) / identity (own exact name does not return it) / corpus (not in the directory at all). Stages are mutually exclusive and each names its owning area. A high 'passing' share means the open finding count is carrying STALE entries rather than real debt.",
											properties: {
												generatedAt: { type: "string", format: "date-time" },
												population: {
													type: "object",
													properties: {
														openRecallMisses: { type: "integer" },
														replayableOpenRecallMisses: { type: "integer" },
														unclassified: {
															type: "integer",
															description:
																"Open recall findings whose probe shape this funnel cannot replay. Real findings the funnel is blind to, not cleared ones.",
														},
														unclassifiedExamples: {
															type: "array",
															items: {
																type: "object",
																properties: {
																	id: { type: "string" },
																	probe: { type: "string" },
																},
															},
														},
														coveragePct: { type: "integer" },
														sampled: { type: "integer" },
														note: { type: "string" },
													},
												},
												stages: {
													type: "array",
													items: {
														type: "object",
														properties: {
															stage: {
																type: "string",
																enum: [
																	"passing",
																	"ranking",
																	"admission",
																	"identity",
																	"corpus",
																],
															},
															label: { type: "string" },
															owner: { type: "string" },
															note: { type: "string" },
															count: { type: "integer" },
															share: { type: "integer" },
															examples: {
																type: "array",
																items: { type: "string" },
															},
														},
													},
												},
											},
										},
										gapMatrix: {
											type: "object",
											description:
												"Entity x missing-field map with REAL identifiers: the actionable half of this report. Each row: what is missing, the count and denominator (a sample, never a census), why it matters to a caller, what closes it, and example slugs/repos so the gap can be worked or independently checked.",
											properties: {
												definition: { type: "string" },
												rows: {
													type: "array",
													items: {
														type: "object",
														properties: {
															entity: {
																type: "string",
																enum: ["project", "repo"],
															},
															field: { type: "string" },
															missing: { type: "integer" },
															of: { type: "integer" },
															share: { type: "number" },
															whyItMatters: { type: "string" },
															closedBy: { type: "string" },
															exampleSource: { type: "string" },
															examplePoolSize: { type: "integer" },
															exampleCap: { type: "integer" },
															exampleTruncated: { type: "boolean" },
															examples: {
																type: "array",
																items: { type: "string" },
															},
														},
													},
												},
											},
										},
										surfaces: {
											type: "array",
											items: {
												type: "object",
												properties: {
													surface: { type: "string" },
													means: { type: "string", nullable: true },
													openFindings: { type: "integer" },
													clearedFindings: { type: "integer" },
													verifiedFindings: { type: "integer" },
												},
											},
										},
										findings: {
											type: "object",
											properties: {
												open: { type: "integer" },
												refreshQueue: {
													type: "integer",
													description:
														"Open rows that are a refresh, not a defect: a note citing a version upstream has bumped, an archived repo with no recorded successor, a URL a probe proved dead. Counted apart so `open` stays a backlog someone can burn down.",
												},
												blockedUpstream: {
													type: "integer",
													description:
														"Open rows a consumer we do not control decides.",
												},
												cleared: { type: "integer" },
												verifiedClosed: { type: "integer" },
												total: { type: "integer" },
												states: {
													type: "string",
													description:
														"The partition rule: open + refreshQueue + blockedUpstream + cleared + verified = total, disjoint.",
												},
												note: { type: "string" },
												byFailureMode: {
													type: "array",
													description:
														"The same five disjoint states per failure mode: open + refresh + blocked + cleared + verified = the mode's rows.",
													items: {
														type: "object",
														properties: {
															mode: { type: "string" },
															surface: { type: "string" },
															open: { type: "integer" },
															refresh: {
																type: "integer",
																description:
																	"This mode's open rows that are a refresh, not a defect (counted in refreshQueue).",
															},
															blocked: {
																type: "integer",
																description:
																	"This mode's open rows a consumer we do not control decides (counted in blockedUpstream).",
															},
															cleared: { type: "integer" },
															verified: { type: "integer" },
														},
													},
												},
												openByAge: {
													type: "array",
													items: {
														type: "object",
														properties: {
															bucket: { type: "string" },
															count: { type: "integer" },
														},
													},
												},
												recentlyCleared: {
													type: "array",
													items: {
														type: "object",
														properties: {
															probe: { type: "string" },
															surface: { type: "string" },
															failureMode: { type: "string" },
															clearedAt: { type: "string" },
														},
													},
												},
											},
										},
										rowQuality: {
											type: "object",
											properties: {
												read: { type: "integer" },
												population: {
													type: "integer",
													description:
														"Total rows in the collection. read should equal it; the counts here are a census, not a sample.",
												},
												coveragePct: { type: "integer" },
												frame: { type: "string" },
												sampled: { type: "integer" },
												weakestTotal: { type: "integer" },
												weakestTruncated: { type: "boolean" },
												meanScore: { type: "integer" },
												scoreDefinition: { type: "string" },
												strongBases: {
													type: "array",
													items: { type: "string" },
												},
												basisStrength: { type: "string" },
												statusBasisMix: {
													type: "array",
													items: {
														type: "object",
														properties: {
															basis: { type: "string" },
															count: { type: "integer" },
														},
													},
												},
												missingByField: {
													type: "array",
													items: {
														type: "object",
														properties: {
															field: { type: "string" },
															count: { type: "integer" },
														},
													},
												},
												weakestRows: {
													type: "array",
													description:
														"The curation queue: each row's slug, evidence score, and exactly which facts are missing.",
													items: {
														type: "object",
														properties: {
															slug: { type: "string" },
															name: { type: "string" },
															status: { type: "string", nullable: true },
															statusBasis: { type: "string", nullable: true },
															prominence: { type: "integer" },
															deploymentNetwork: {
																type: "string",
																enum: [...DEPLOYMENT_NETWORKS],
																description:
																	"The row's deployment.network; unknown when it holds none.",
															},
															deploymentBasis: {
																type: "string",
																nullable: true,
																enum: [...DEPLOYMENT_BASES],
																description:
																	"The row's deployment.basis; null when the network is unknown.",
															},
															hasOnchainFootprint: {
																type: "boolean",
																description:
																	"The row holds an issued asset code, at least one on-chain contract, or a mainnet or testnet deployment.",
															},
															deploymentApplies: {
																type: "boolean",
																description:
																	"One of the row's types is an on-chain product type (DEX, DeFi, Lending, Derivatives, Oracle, Bridge, Stablecoin, RWA), so an unknown deployment is a gap; false means unknown is the correct answer for this row.",
															},
															types: {
																type: "array",
																items: { type: "string" },
																description:
																	"The row's types; [] when it holds none.",
															},
															score: { type: "integer" },
															factsPresent: { type: "integer" },
															factsTotal: { type: "integer" },
															missing: {
																type: "array",
																items: { type: "string" },
															},
														},
													},
												},
												strongBasisSplit: {
													type: "object",
													description:
														"Row counts over the scored rows (every status, Draft rows and folded duplicates left out). Weak = a status basis outside strongBases. `means` and `populationMeans` say what each count is over.",
													properties: {
														population: {
															type: "integer",
															description:
																"Every row scored: the denominator of weakLiveRows.",
														},
														populationMeans: { type: "string" },
														livePopulation: {
															type: "integer",
															description: "Scored rows whose status is Live.",
														},
														weakLiveOnly: {
															type: "integer",
															description:
																"Live rows with a weak status basis.",
														},
														weakLiveRows: {
															type: "integer",
															description:
																"Rows of every status with a weak status basis (the name is historical).",
														},
														onchainEligible: {
															type: "integer",
															description:
																"Weak rows with an on-chain footprint (hasOnchainFootprint).",
														},
														appOnly: {
															type: "integer",
															description:
																"Weak rows with no on-chain footprint.",
														},
														deploymentStrongStatusWeak: {
															type: "integer",
															description:
																"Rows whose deployment basis is strong while their status basis is weak.",
														},
														means: { type: "string" },
													},
												},
												deploymentSplit: {
													type: "object",
													description:
														"Scored rows whose deployment network is unknown, split by whether the question applies to the row's types (deploymentApplies).",
													properties: {
														unknown: {
															type: "integer",
															description:
																"Rows with deployment network unknown.",
														},
														applicableUnknown: {
															type: "integer",
															description:
																"Of those, rows with an on-chain product type: a gap.",
														},
														notApplicable: {
															type: "integer",
															description:
																"Of those, rows with no on-chain product type: unknown is the correct answer.",
														},
														means: { type: "string" },
													},
												},
											},
										},
										repoQuality: {
											type: "object",
											properties: {
												read: { type: "integer" },
												population: { type: "integer" },
												coverage: {
													type: "object",
													description:
														"Coverage rates against the population each metric TARGETS. Two populations with different intent: the curated index (project-link + builder-owned rows a directory record claims) and the ec-taxonomy tail (indexed for completeness, scanned opportunistically, low coverage there is intended). Whole-census withCodeDepth/withNotes/withMainnet remain for continuity but carry no intent.",
													properties: {
														curatedIndex: {
															type: "object",
															properties: {
																repos: { type: "integer" },
																means: { type: "string" },
																withCodeDepth: { type: "integer" },
																depthPct: { type: "integer" },
															},
														},
														tail: {
															type: "object",
															properties: {
																repos: { type: "integer" },
																means: { type: "string" },
																withCodeDepth: { type: "integer" },
															},
														},
														knowledgeNotes: {
															type: "object",
															properties: {
																pool: { type: "integer" },
																poolMeans: { type: "string" },
																withNotes: { type: "integer" },
																triaged: {
																	type: "integer",
																	description:
																		"Pool repos with no public note that the curation pass examined and recorded as yielding no durable, source-citable fact.",
																},
																triagedMeans: { type: "string" },
																missing: {
																	type: "array",
																	items: { type: "string" },
																	description:
																		"Pool repos (owner/name, sorted) with neither a public note nor a triage verdict: the next curation worklist. [] when every pool repo has one.",
																},
															},
														},
														mainnetJoin: {
															type: "object",
															properties: {
																pool: { type: "integer" },
																poolMeans: { type: "string" },
																joined: { type: "integer" },
															},
														},
													},
												},
												duplicateRows: {
													type: "integer",
													description:
														"Rows whose fullName duplicates another row. Storage debt, tracked here until zero; all counts are over DISTINCT repos.",
												},
												duplicateNote: { type: "string" },
												frame: { type: "string" },
												sampled: { type: "integer" },
												topGraded: {
													type: "array",
													items: {
														type: "object",
														properties: {
															fullName: { type: "string" },
															repoScore: { type: "integer", nullable: true },
															tier: { type: "string", nullable: true },
															activity: {
																type: "string",
																nullable: true,
																description:
																	"Derived from lastCommitAt: active (<=90d) / slowing (<=365d) / dormant / archived. null = no commit date held; unknown is not dormant.",
															},
															language: { type: "string", nullable: true },
															projectSlug: { type: "string", nullable: true },
															source: { type: "string", nullable: true },
															notes: { type: "integer" },
															codeDepth: { type: "integer", nullable: true },
															deployable: {
																type: "boolean",
																description:
																	"the scanner marked this row a deployable contract",
															},
															mainnetJoined: {
																type: "boolean",
																description:
																	"the repo's own mainnet contract is on record: a mainnetContractId whose basis is not cited (an id its README only cites does not count)",
															},
														},
													},
												},
												thinnestEvidence: {
													type: "array",
													description:
														"Indexed but thinly evidenced: the repo work queue.",
													items: {
														type: "object",
														properties: {
															fullName: { type: "string" },
															repoScore: { type: "integer", nullable: true },
															tier: { type: "string", nullable: true },
															activity: { type: "string", nullable: true },
															language: { type: "string", nullable: true },
															projectSlug: { type: "string", nullable: true },
															source: {
																type: "string",
																nullable: true,
																description:
																	"How the repo entered the index (searchRepos rows' source); null when the row holds none.",
															},
															notes: { type: "integer" },
															codeDepth: { type: "integer", nullable: true },
															deployable: {
																type: "boolean",
																description:
																	"the scanner marked this row a deployable contract",
															},
															mainnetJoined: {
																type: "boolean",
																description:
																	"the repo's own mainnet contract is on record: a mainnetContractId whose basis is not cited (an id its README only cites does not count)",
															},
														},
													},
												},
												withCodeDepth: { type: "integer" },
												withKnowledgeNotes: { type: "integer" },
												joinedToMainnetContract: { type: "integer" },
											},
										},
										guards: {
											type: "array",
											description:
												"Every guard with its promise and THREE-state verdict: holding (measured and passing on fresh evidence), breached (measured and failing), stale (evidence older than the guard's own freshness window; neither passing nor failing). holding is true ONLY in the holding state, so a stale guard is never green.",
											items: {
												type: "object",
												properties: {
													key: { type: "string" },
													title: { type: "string" },
													promise: { type: "string" },
													measure: {
														type: "object",
														description:
															"The headline as numbers, so a consumer never parses prose. of is null for rates and bare counts.",
														properties: {
															value: { type: "number" },
															of: { type: "integer", nullable: true },
															unit: { type: "string" },
														},
													},
													value: { type: "string" },
													state: {
														type: "string",
														enum: ["holding", "breached", "stale"],
													},
													severity: {
														type: "string",
														enum: ["high", "medium", "low"],
													},
													holding: { type: "boolean" },
													asOf: { type: "string" },
													ageDays: { type: "integer" },
													cadence: {
														type: "string",
														enum: [
															"weekly",
															"twice-weekly",
															"on-deploy",
															"baseline",
														],
													},
													freshnessDays: { type: "integer" },
													details: {
														type: "array",
														items: { type: "string" },
													},
													evidence: { type: "string" },
												},
											},
										},
										trend: {
											type: "array",
											description:
												"Committed daily history; a null metric means it was not measured that day, never zero.",
											items: {
												type: "object",
												properties: {
													date: { type: "string" },
													batteryPass: { type: "integer", nullable: true },
													batteryFail: { type: "integer", nullable: true },
													batteryErrors: {
														type: "integer",
														nullable: true,
														description:
															"Battery slices that CRASHED that day. A crashed slice is not a pass and not a fail; without this counter a crashed run rendered as a perfect green day.",
													},
													parityPass: { type: "integer", nullable: true },
													openMaps: { type: "integer", nullable: true },
													honestyDebt: { type: "integer", nullable: true },
													sampled: { type: "integer", nullable: true },
													population: { type: "integer", nullable: true },
													liveRows: { type: "integer", nullable: true },
													liveNoSource: { type: "integer", nullable: true },
													humanVerified: { type: "integer", nullable: true },
												},
											},
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/verify": {
			get: {
				operationId: "verifyClaim",
				tags: ["Verification"],
				summary:
					"Verify a claim (audited / live / maintained / issued) against indexed evidence: verdict + evidence + confidence",
				description:
					"Claim in → verdict out, dated evidence attached. Types: audited (audit registry), live (the status record + provenance tier; Pre-Release CONTRADICTS a live claim, source attached), maintained (indexed code activity + curated knowledgeNotes), issued ('is EURC issued by Circle': the stablecoin registry; a multi-issuer ticker names EVERY issuer, so attribution is checkable, never conflated). Verdicts assert OUR corpus, never the world: supported / contradicted / unsupported (statement carries the denominator) / unresolved. Answers carry the full subject card.",
				"x-routing": {
					purpose:
						"Fact-check an audit claim about a project with dated evidence, instead of inferring from search results.",
					keywords: [
						"verify",
						"verification",
						"fact check",
						"is it audited",
						"audit claim",
						"audited by",
						"security audit status",
						"claim",
						"evidence",
					],
					useWhen: [
						"is <project> audited / was it audited by <firm>",
						"verifying an audit claim found in a pitch, README, or post",
						"needs a verdict with evidence and dates, not search rows",
					],
					notFor: [
						"browsing or reading the audit reports themselves -> listAudits",
						"liveness/status questions ('is X live') -> searchProjects or resolveProject",
						"code quality or maintenance signals -> getRepoTrust",
					],
					exampleQuestions: [
						"Is Blend audited?",
						"Was Soroswap audited by OtterSec?",
					],
				},
				parameters: [
					{
						name: "claim",
						in: "query",
						description:
							"Natural-language audit claim in the closed grammar: 'is <project> audited', 'was <project> audited by <firm>'. Anything else 400s with the supported forms; refusal over guessing.",
						schema: { type: "string" },
					},
					{
						name: "type",
						in: "query",
						description: "Structured alternative to claim.",
						schema: {
							type: "string",
							enum: VERIFY_CLAIM_TYPES,
						},
					},
					{
						name: "subject",
						in: "query",
						description:
							"Project name, slug, alias, or former name (required with type=).",
						schema: { type: "string" },
					},
					{
						name: "auditor",
						in: "query",
						description:
							"Restrict to reports by this firm (case/spacing-insensitive substring). A filtered miss names who DID audit in auditorsOnRecord.",
						schema: { type: "string" },
					},
					{
						name: "since",
						in: "query",
						description:
							"Only reports with engagement/publication on or after this date (YYYY-MM or YYYY-MM-DD).",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description:
							"Verdict with evidence (also served for unresolved subjects)",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												methodology: {
													type: "string",
													description:
														"What each verdict asserts: quote it rather than paraphrasing.",
												},
												searched: {
													type: "object",
													description: "The denominators behind the verdict.",
													properties: {
														audits: {
															type: "integer",
															description:
																"Audit reports searched (audited claims).",
														},
														stablecoins: {
															type: "integer",
															description:
																"Stablecoin registry rows searched, retired assets left out (issued claims).",
														},
													},
												},
											},
										},
										claim: {
											type: "object",
											description: "The parsed claim as understood.",
											properties: {
												type: {
													type: "string",
													enum: VERIFY_CLAIM_TYPES,
												},
												subject: { type: "string" },
												auditor: { type: "string" },
												since: { type: "string" },
											},
										},
										subject: {
											type: "object",
											description:
												"The full subject card (absent when verdict=unresolved): identity, links, types, status with provenance, prominence; the same labeled data the directory serves.",
											properties: {
												asked: { type: "string" },
												resolvedSlug: { type: "string" },
												resolvedName: { type: "string" },
												matchedOn: {
													type: "string",
													enum: [
														"slug",
														"canonical-slug",
														"alias",
														"name",
														"repo",
													],
												},
												status: { type: "string", nullable: true },
												statusBasis: { type: "string", nullable: true },
												statusAsOf: { type: "string", nullable: true },
												statusSourceUrl: { type: "string", nullable: true },
												types: { type: "array", items: { type: "string" } },
												links: {
													type: "object",
													properties: {
														website: { type: "string", nullable: true },
														github: { type: "string", nullable: true },
														docs: { type: "string", nullable: true },
													},
												},
												verificationLevel: { type: "string", nullable: true },
												supportedNetworks: {
													type: "array",
													items: { type: "string" },
												},
												prominence: { type: "integer", nullable: true },
											},
										},
										verdict: {
											type: "string",
											enum: [
												"supported",
												"contradicted",
												"unsupported",
												"unresolved",
											],
											description:
												"supported = evidence on record; contradicted = we hold a dated record saying otherwise (Pre-Release vs a live claim; every repo archived vs maintained); unsupported = nothing in OUR corpus either way (never 'false'; see statement); unresolved = unknown subject.",
										},
										statement: {
											type: "string",
											description:
												"One-sentence verdict with dates and denominators, safe to relay verbatim.",
										},
										evidence: {
											type: "array",
											description:
												"Typed evidence rows; discriminate on kind. audit-report = the audit registry; status-record = the lifecycle status with its provenance trio; code-activity = per-repo activity with the existing quality label; curated-note = a repo knowledgeNote (dated fact with source) with its repo and its sourceCheck, or a stablecoin registry row (neither); status-check = a check of a Live label that hit (note, source, asOf), the same check searchProjects serves in statusChecks: the verdict stays supported, the statement carries the caveat and confidence is halved.",
											items: {
												type: "object",
												properties: {
													kind: {
														type: "string",
														enum: [
															"audit-report",
															"status-record",
															"code-activity",
															"curated-note",
															"status-check",
														],
													},
													auditor: { type: "string", nullable: true },
													title: { type: "string", nullable: true },
													reportUrl: { type: "string", nullable: true },
													engagementEnd: { type: "string", nullable: true },
													publishedAt: { type: "string", nullable: true },
													findingsTotal: { type: "integer", nullable: true },
													dateBasis: { type: "string", nullable: true },
													observedAt: { type: "string", nullable: true },
													status: { type: "string", nullable: true },
													statusBasis: { type: "string", nullable: true },
													statusAsOf: { type: "string", nullable: true },
													statusSourceUrl: { type: "string", nullable: true },
													repo: { type: "string" },
													lastCommitAt: { type: "string", nullable: true },
													activityState: { type: "string", nullable: true },
													isArchived: { type: "boolean" },
													stars: { type: "integer", nullable: true },
													repoScoreLabel: { type: "string", nullable: true },
													note: { type: "string" },
													source: { type: "string" },
													asOf: { type: "string", nullable: true },
													sourceCheck: {
														...NOTE_SOURCE_CHECK_SCHEMA,
														description:
															"curated-note rows from a repo's knowledgeNotes only: the note's pinned value checked against StellarLight's own code scan of that repo at its scannedRef. Unless state is verified, the note is the value on its asOf date, not the current one. null when the note pins no value, or while the stored note has not yet been stamped with its pin (the nightly knowledge-notes backfill stamps it); absent on other kinds and on stablecoin registry rows.",
													},
												},
											},
										},
										confidence: {
											type: "object",
											nullable: true,
											description:
												"factConfidence over the newest evidence (basis × freshness). null when there is no evidence to score.",
											properties: {
												score: { type: "number" },
												label: { type: "string" },
												ageDays: { type: "integer", nullable: true },
											},
										},
										currencyNote: {
											type: "string",
											description:
												"Present when the newest report predates the subject's latest code activity by >90 days.",
										},
										auditorsOnRecord: {
											type: "array",
											items: { type: "string" },
											description:
												"On an auditor-filtered miss: who DID audit the subject.",
										},
										resolution: {
											type: "object",
											description:
												"Only when verdict=unresolved: the resolver's own note.",
											properties: { note: { type: "string" } },
										},
									},
								},
							},
						},
					},
					"400": {
						description: "Unparseable claim or unsupported claim type",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										error: { type: "string" },
										supportedClaims: {
											type: "array",
											items: { type: "string" },
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/projects/resolve": {
			get: {
				operationId: "resolveProject",
				tags: ["Discovery"],
				summary: "Resolve a historical project name to what it is now",
				description:
					"Reconciles a name found in an old post, changelog, README or repo against the current directory: returns the record it names, where to look NOW if that record was superseded, and the evidence behind any inactive status. **Use when:** you hit a project name that matches nothing current and need to know whether it was renamed, replaced, or is simply untracked. **Not for:** searching for projects by topic (\u2192 searchProjects). A miss means NOT TRACKED HERE: never that the name never existed, never that it is defunct.",
				"x-routing": {
					purpose:
						"Turn a stale or unfamiliar project name into its current identity, successor, and status evidence.",
					keywords: [
						"renamed",
						"superseded",
						"what happened to",
						"no longer exists",
						"dead project",
						"defunct",
						"successor",
						"former name",
						"old name",
						// Bare project NAMES route here, per the findings queue's C10
						// decision: resolveProject exists to turn a name into identity,
						// and growing searchProjects' name list toward 64+ would recreate
						// the C7 leak at scale. Measured with the scorer replica over the
						// full 65-probe bank before editing (2026-09-13): "reflector
						// oracle on Stellar" resolveProject rank 17 → 2, no other probe
						// changed. Per-name coverage does not scale — freighter is today's
						// identical miss — the scalable answer is Raven's per-entry
						// knownAliases, which is theirs; this carries the name we hold at
						// confidence 0.97 and lose to the research op's incident cluster.
						"reflector",
					],
					useWhen: [
						"a name in an old article or repo matches nothing in the current directory",
						"deciding whether a project was renamed or actually wound down",
						"reconciling an outdated reference before citing it",
					],
					exampleQuestions: [
						"What happened to Passport on Stellar?",
						"Is this project still around or was it renamed?",
						"This blog post mentions a project I cannot find: what is it now?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						required: true,
						description:
							"The name, slug, or stellarlight project URL encountered. Matched against slugs, then aliases, then normalized names.",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "Resolution, including an explicit miss",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["found", "query", "note"],
									properties: {
										meta: {
											type: "object",
											description:
												"Response provenance. Present on every 200; previously served but undeclared, so a generated type could not project it.",
											properties: {
												source: { type: "string", format: "uri" },
												generatedAt: { type: "string", format: "date-time" },
												searched: {
													type: "integer",
													description:
														"How many project records were searched: the denominator behind a miss.",
												},
												methodology: {
													type: "string",
													description:
														"Match order and what a miss does and does not claim. Safe to surface to a user.",
												},
											},
										},
										query: { type: "string" },
										found: {
											type: "boolean",
											description:
												"false = the name is not tracked in this directory. NOT a claim it never existed or is defunct.",
										},
										matchedOn: {
											type: "string",
											nullable: true,
											enum: ["slug", "canonical-slug", "alias", "name", "repo"],
											description:
												"How the query matched. An exact slug is a stronger identification than a normalized name.",
										},
										subject: {
											type: "object",
											nullable: true,
											description:
												"The record the query names, which may itself be superseded.",
											properties: {
												slug: { type: "string" },
												name: { type: "string" },
												status: {
													type: "string",
													description:
														"Lifecycle label at statusAsOf. Weigh it with evidence.statusBasis: a label alone is not proof.",
												},
											},
										},
										current: {
											type: "object",
											nullable: true,
											description:
												"Where to look now. Identical to subject when nothing moved.",
											properties: {
												slug: { type: "string" },
												name: { type: "string" },
												status: { type: "string" },
												url: {
													type: "string",
													format: "uri",
													description:
														"Canonical project page for the CURRENT record.",
												},
											},
										},
										superseded: { type: "boolean" },
										evidence: {
											type: "object",
											nullable: true,
											description:
												"Dated basis for the status. `unsourced: true` means we assert it with no citable source, our unverified record, not an established fact about a named company.",
											properties: {
												statusAsOf: {
													type: "string",
													format: "date-time",
													nullable: true,
													description:
														"When the status was OBSERVED, not when the record changed.",
												},
												statusBasis: {
													type: "string",
													nullable: true,
													description:
														"How the status was established (e.g. human-verified, site-liveness, source-inherited). site-liveness means only that a page answered.",
												},
												statusSourceUrl: {
													type: "string",
													nullable: true,
													description:
														"Citable source for the status, when one exists.",
												},
												unsourced: {
													type: "boolean",
													description:
														"true = asserted with NO citable source. Do not report it as an established fact about a named company.",
												},
												statusCaveat: {
													type: "string",
													nullable: true,
													description:
														"The subject's statusCaveat as searchProjects serves it: on a Live record whose statusChecks have a hit, one sentence to relay with the status; treat Live as unconfirmed. Null = no check hit, or the record is not Live. Read searchProjects' statusChecks for what was checked.",
												},
											},
										},
										note: {
											type: "string",
											description:
												"Plain-words statement of what was resolved and what it does not claim.",
										},
									},
								},
							},
						},
					},
					"400": {
						description: "Missing or unknown query param",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ErrorResponse" },
							},
						},
					},
				},
			},
		},
		"/api/projects/scf-rounds": {
			get: {
				operationId: "getAwardRoundCoverage",
				tags: ["Funding"],
				summary:
					"Per SCF round: awards SCF's round page lists vs awards Scout's rows carry",
				description:
					"Completeness check of THIS directory's SCF award records, one numbered round at a time: how many awards the round's official page lists, how many of them a served project row carries under that award's own project page, and each listed award no row carries, with why. Use it to tell a known gap from a complete round when counting or listing a round's awards from searchProjects. Not for one project's own awards (searchProjects) or funding totals (analyzeEcosystem).",
				"x-routing": {
					purpose:
						"Is this directory's record of an SCF round complete: SCF's round-page award list against the awards Scout's project rows carry.",
					keywords: [
						"scf round coverage",
						"awards missing from scout",
						"round page award list",
						"complete scf round",
					],
					useWhen: [
						"counting or listing one SCF round's awards from Scout: does Scout carry every award SCF's round page lists",
						"finding which SCF awards Scout's rows do not carry, and why",
					],
					notFor: [
						"one project's SCF awards or funding -> searchProjects",
						"SCF funding totals -> analyzeEcosystem",
					],
					exampleQuestions: [
						"Does Scout carry every award SCF lists for round 44?",
						"Which SCF awards are not on any Scout project row?",
					],
				},
				parameters: [
					{
						name: "round",
						in: "query",
						required: false,
						description:
							"One SCF round number. Omitted: every round. A round neither SCF's index nor any row names returns rounds [].",
						schema: { type: "integer", minimum: 1 },
					},
				],
				responses: {
					"200": {
						description:
							"Round coverage. rounds and totals are null, with unavailable saying why, until the SCF sync has stored a whole read of SCF's round pages.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "totals", "rounds"],
									properties: {
										meta: {
											type: "object",
											required: [
												"source",
												"generatedAt",
												"scfSource",
												"scfReadAt",
												"scfPaidReadAt",
												"basis",
												"order",
											],
											properties: {
												source: { type: "string", format: "uri" },
												generatedAt: {
													type: "string",
													format: "date-time",
													description: "When the project rows were read.",
												},
												scfSource: { type: "string", format: "uri" },
												scfReadAt: {
													type: "string",
													format: "date-time",
													nullable: true,
													description:
														"When the SCF sync finished its newest whole read of SCF's round pages. Null = no read stored yet.",
												},
												scfPaidReadAt: {
													type: "string",
													format: "date-time",
													nullable: true,
													description:
														"When the SCF sync finished its newest read of SCF's project pages for their paid totals (buildSharesRead, buildFinalTranchePaid). Null = no paid read stored yet.",
												},
												basis: {
													type: "string",
													description:
														"What listed, carried, notCarried and notListed count. Safe to surface to a user.",
												},
												order: { type: "string" },
											},
										},
										totals: {
											type: "object",
											nullable: true,
											description:
												"Sums over the rounds returned. Null when no read is stored.",
											properties: {
												rounds: { type: "integer" },
												listed: { type: "integer" },
												carried: { type: "integer" },
												notCarried: { type: "integer" },
												carriedOnSeveralRows: { type: "integer" },
												notListed: { type: "integer" },
												buildSharesRead: { type: "integer", nullable: true },
												buildFinalTranchePaid: {
													type: "integer",
													nullable: true,
												},
											},
										},
										rounds: {
											type: "array",
											nullable: true,
											description:
												"One entry per round, newest first (not a rank). Null when no read is stored; [] = the round asked for is in neither SCF's index nor any row.",
											items: {
												type: "object",
												properties: {
													round: { type: "integer" },
													phase: {
														type: "string",
														nullable: true,
														description:
															"SCF's phase for the round (e.g. Ended). Null for a round rows claim that SCF's index does not list.",
													},
													roundPageUrl: {
														type: "string",
														nullable: true,
														description:
															"SCF's own page for the round. Null for a round SCF's index does not list.",
													},
													readAt: {
														type: "string",
														format: "date-time",
														nullable: true,
														description: "When the sync read the round page.",
													},
													listed: {
														type: "integer",
														description:
															"Awards SCF's round page lists (0 for a round its index does not list).",
													},
													undecided: {
														type: "integer",
														description:
															"Projects whose submissions in the round are all pending: SCF has not said whether they were awarded.",
													},
													carried: {
														type: "integer",
														description:
															"Listed awards a served row carries under that award's own SCF page.",
													},
													notCarried: {
														type: "array",
														description:
															"Each listed award no served row carries. [] = every listed award is carried.",
														items: {
															type: "object",
															properties: {
																pageUrl: {
																	type: "string",
																	nullable: true,
																	description:
																		"The award's SCF project page; null when SCF linked it to none.",
																},
																submissionId: {
																	type: "string",
																	nullable: true,
																	description:
																		"SCF's submission id, set only when pageUrl is null.",
																},
																reason: {
																	type: "string",
																	enum: [...NOT_CARRIED_REASONS],
																	description:
																		"no-project-page: SCF links the award to no project page. draft-row-only: only an unpublished (Draft) row carries it. no-row: no row carries the page; it may still match a project under another name.",
																},
																draftSlugs: {
																	type: "array",
																	items: { type: "string" },
																	description:
																		"The Draft rows that carry it (draft-row-only); [] otherwise.",
																},
															},
														},
													},
													carriedOnSeveralRows: {
														type: "array",
														description:
															"Listed awards more than one served row carries: summing those rows counts the award more than once.",
														items: {
															type: "object",
															properties: {
																pageUrl: { type: "string" },
																slugs: {
																	type: "array",
																	items: { type: "string" },
																},
															},
														},
													},
													rowsClaiming: {
														type: "integer",
														description:
															"Served rows whose scfAwardedRounds hold the round.",
													},
													notListed: {
														type: "array",
														description:
															"Served rows claiming the round whose SCF page for it the round page does not list. [] = every claim matches a listed award.",
														items: {
															type: "object",
															properties: {
																slug: { type: "string" },
																pageUrls: {
																	type: "array",
																	items: { type: "string" },
																	description:
																		"The pages the row cites for the round.",
																},
															},
														},
													},
													buildSharesRead: {
														type: "integer",
														nullable: true,
														description:
															"Carried awards in the round that are Build awards whose paid share the SCF sync read exactly: SCF's own totalPaid on the award's project page, split by the Build tranche schedule. Null = no paid read stored yet.",
													},
													buildFinalTranchePaid: {
														type: "integer",
														nullable: true,
														description:
															"Of buildSharesRead, the Build awards SCF has paid in full: its final tranche, the mainnet launch (or the final deliverable the award allowed in its place), as of meta.scfPaidReadAt. Per award: a project row's scfPaid.buildAwards.",
													},
												},
											},
										},
										unavailable: {
											type: "string",
											description:
												"Present only when no read is stored: why rounds is null.",
										},
									},
								},
							},
						},
					},
					"400": errorBody(
						"Unknown query param, or round is not a positive integer",
					),
					"503": {
						description:
							"The stored SCF read or the project rows could not be read: an outage, NOT a count. Retry after Retry-After.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending (2).",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
				},
			},
		},
		"/api/changes": {
			get: {
				operationId: "getChanges",
				"x-routing": {
					purpose:
						"Which directory rows changed since a timestamp: a reconciliation feed for cached or remembered claims.",
					keywords: [
						"what changed",
						"changed since",
						"change feed",
						"delta since",
						"diff since",
						"reconcile cache",
						"stale memory",
						"rows moved",
						"updated since",
						"recent updates to the directory",
					],
					useWhen: [
						"you hold cached or remembered Scout facts and want only the rows that moved since a time",
						"reconciling agent memory or an institutional cache against the live directory",
					],
					exampleQuestions: [
						"Which projects changed status since last Tuesday?",
						"What moved in the directory since my last sync?",
					],
					notFor: [
						"what changed in the API or MCP surface -> getChangelog",
						"searching or browsing projects -> searchProjects",
					],
				},
				tags: ["Discovery"],
				summary: "Change feed: which rows moved since a given time",
				description:
					'Reconciliation feed for consumers holding cached or remembered claims (agent memory, institutional cache): every project/repo/partner row whose data changed after `since`, newest-first per surface, with `facets` naming which dated fact families moved (status, scf-awards, code-facts, toml; ["row"] = undated change, re-read the row). **Use when:** you stored our answers earlier and want to refresh only what moved. **Not for:** what the change WAS (re-read the row via its search endpoint) or contract/API changes (\u2192 /api/changelog). Absence = unchanged since `since`, never an existence claim.',
				parameters: [
					{
						name: "since",
						in: "query",
						required: true,
						description:
							"ISO date (YYYY-MM-DD) or datetime; rows with changes strictly after this instant are returned. 400 on malformed, pre-2020, or future values.",
						schema: { type: "string" },
					},
					{
						name: "surfaces",
						in: "query",
						required: false,
						description:
							"CSV subset of projects,repos,partners (default all three).",
						schema: { type: "string" },
					},
					{
						name: "limit",
						in: "query",
						required: false,
						description:
							"Max rows PER SURFACE, newest-first (1-500, default 100). meta.truncated.<surface> signals more.",
						schema: { type: "integer", minimum: 1, maximum: 500 },
					},
				],
				responses: {
					"200": {
						description: "Changed rows, newest-first per surface",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["changes", "meta"],
									properties: {
										changes: {
											type: "array",
											items: {
												type: "object",
												required: ["surface", "changedAt", "facets"],
												properties: {
													surface: {
														type: "string",
														enum: ["projects", "repos", "partners"],
													},
													slug: {
														type: "string",
														description:
															"projects/partners identity (absent on repos rows)",
													},
													fullName: {
														type: "string",
														description:
															"repos identity owner/name (absent on other rows)",
													},
													changedAt: { type: "string", format: "date-time" },
													facets: {
														type: "array",
														items: { type: "string" },
														description:
															'Dated fact families that moved past `since`: status, scf-awards, code-facts, toml. ["row"] = the row changed but no dated facet localizes it.',
													},
												},
											},
										},
										meta: {
											type: "object",
											properties: {
												since: { type: "string", format: "date-time" },
												asOf: { type: "string", format: "date-time" },
												generatedAt: {
													type: "string",
													format: "date-time",
													description:
														"When this response was built: asOf under the name every other operation uses.",
												},
												surfaces: { type: "array", items: { type: "string" } },
												limitPerSurface: { type: "integer" },
												sourceAdvisory: {
													type: "object",
													nullable: true,
													description:
														"Present ONLY when a source filter returned weak neighbors while stronger corpus-wide matches exist (a source-scoped vector search never goes empty; it returns the nearest in-source rows however weak). Carries inSourceTopScore, corpusWideTopScore, corpusWideTopSource and a note; treat it as the honest \u0027category is thin for this query\u0027 signal and consider dropping the filter.",
													properties: {
														note: { type: "string" },
														inSourceTopScore: { type: "number" },
														corpusWideTopScore: { type: "number" },
														corpusWideTopSource: {
															type: "string",
															nullable: true,
														},
													},
												},
												exactMiss: {
													type: "object",
													nullable: true,
													description:
														'Present ONLY when the query named an exact identifier that no served row carries: an audit finding id (V-SOR-VUL-002), a CVE id (CVE-2026-24889) or a GHSA id (GHSA-96xm-fv9w-pf3f), each carried verbatim; a repo-qualified release tag (rs-soroban-sdk v25.0.2, matched on that repo\u0027s release title); or a proposal number written as an id (CAP-0077, cap-77, SEP 10, SLP-0006: a hyphen, or the prefix in capitals and a space; lowercase prose such as "market cap 100" is not one), matched on the proposal\u0027s own document, so a row that only cites it does not carry it. Before answering, the route looks each one up across every document in the requested source scope and pins any document carrying it, so a listed identifier is one the scope does not hold. One the scope holds but this page leaves out (a limit, or an auditor/protocol/severity filter) is not listed here; meta.warnings names it. A release tag is matched on release titles, so its miss means no release document carries it. If the lookup itself failed, `partial` is true, `failedReads` names "research exact-identifier lookup" (for a proposal number, "research proposal lookup", which also reads at most 5 named proposals per request), and the miss is unchecked rather than absent. Each result\u0027s `exactKeys` says which named keys that row carries. Vector search never goes empty, so without this an absent identifier returns its nearest neighbours, scored as though they matched. When this is present, do NOT report the identifier as found and do NOT infer its content from the returned rows: they rank similarity, not a match. A miss means this corpus lacks the record, not that the record does not exist.',
													properties: {
														identifiers: {
															type: "array",
															items: { type: "string" },
															description:
																"The identifiers the query named that the corpus does not contain.",
														},
														note: { type: "string" },
													},
												},
												counts: {
													type: "object",
													additionalProperties: { type: "integer" },
												},
												truncated: {
													type: "object",
													additionalProperties: { type: "boolean" },
												},
												byFacet: {
													type: "object",
													description:
														"Per surface, the number of rows whose DATED fact family moved past `since`, counted over the whole surface (not the returned page): projects {status, scf-awards, deployment}, repos {code-facts}, partners {toml}. This is the material-change number; counts.<surface> is every write, and enrichment lanes bump updatedAt on hundreds of rows a week. Facets overlap. A lane that stamps an evidence date older than `since` (statusAsOf is the day the evidence was observed, never the write day) shows as `row`, not as a facet.",
													additionalProperties: {
														type: "object",
														additionalProperties: { type: "integer" },
													},
												},
												note: {
													type: "string",
													description:
														"How to read counts vs byFacet, stated on every response.",
												},
											},
										},
									},
								},
							},
						},
					},
					"400": {
						description:
							"Missing or invalid since, an unknown parameter (named with the supported set in hint), or an invalid surface; never silently ignored.",
					},
					"429": rateLimited429(),
				},
			},
		},
		"/api/changelog": {
			get: {
				operationId: "getChangelog",
				"x-routing": {
					purpose:
						"What changed in the Scout API, MCP tools, and client: the contract-level changelog.",
					keywords: [
						"changelog",
						"api changelog",
						"release notes for scout",
						"api changes",
						"what changed in the api",
						"new endpoint",
						"removed endpoint",
						"breaking change",
						"spec version",
						"mcp tool changes",
					],
					useWhen: [
						"you cached the API or MCP surface earlier and want to know what moved before relying on it",
						"which spec version added or changed an endpoint, tool, parameter or enum",
					],
					exampleQuestions: [
						"What changed in the Scout API recently?",
						"Did any MCP tools get added or removed this month?",
					],
					notFor: [
						"which DATA rows changed -> getChanges",
						"Stellar protocol upgrade history -> searchResearch",
					],
				},
				tags: ["Discovery"],
				summary: "Recent changes to the API, MCP tools, and client",
				description:
					"A curated, latest-first feed of contract-affecting changes: new/removed endpoints & tools, param/enum changes, description rewrites. Point an agent here to see what changed lately without reading git history. **Use when:** you cached the API surface earlier and want to know what moved before relying on it, or you're debugging a field/param that changed. **Not for:** the actual ecosystem data → use the relevant search endpoint; current health / source freshness / version → use /api/status.",
				parameters: [
					{
						name: "since",
						in: "query",
						required: false,
						description: "Only entries on/after this ISO date (YYYY-MM-DD).",
						schema: { type: "string", format: "date" },
					},
					{
						name: "limit",
						in: "query",
						required: false,
						description: "Max entries to return, latest-first (1-100).",
						schema: { type: "integer", minimum: 1, maximum: 100 },
					},
				],
				responses: {
					"200": {
						description: "Changelog feed (latest-first)",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										ok: { type: "boolean" },
										service: { type: "string" },
										version: { type: "string" },
										generatedAt: { type: "string", format: "date-time" },
										meta: {
											type: "object",
											properties: {
												warnings: {
													type: "array",
													items: { type: "string" },
													description:
														"Present only when the request carried query parameters this endpoint does not read: names them and states the results are NOT filtered by them.",
												},
												counts: {
													type: "object",
													properties: {
														returned: { type: "integer" },
														total: { type: "integer" },
													},
												},
												returned: {
													type: "integer",
													deprecated: true,
													description:
														"Deprecated flat copy: read meta.counts.returned.",
												},
												total: {
													type: "integer",
													deprecated: true,
													description:
														"Deprecated flat copy: read meta.counts.total.",
												},
												latest: {
													type: "string",
													format: "date",
													nullable: true,
													description: "Date of the newest entry.",
												},
												filters: {
													type: "object",
													properties: {
														since: {
															type: "string",
															format: "date",
															nullable: true,
														},
														limit: { type: "integer", nullable: true },
													},
												},
												note: { type: "string" },
											},
										},
										entries: {
											type: "array",
											items: {
												type: "object",
												properties: {
													date: { type: "string", format: "date" },
													surfaces: {
														type: "array",
														items: {
															type: "string",
															enum: ["api", "mcp", "api-client", "skill"],
														},
													},
													version: { type: "string" },
													type: {
														type: "string",
														enum: ["added", "changed", "fixed", "removed"],
													},
													summary: { type: "string" },
													detail: { type: "string" },
												},
											},
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/projects/search": {
			get: {
				operationId: "searchProjects",
				tags: ["Projects"],
				summary:
					"Search Stellar projects: look up a project by name, or find prior art / competitors",
				description:
					"Search the curated directory of Stellar projects/products: what has been BUILT, by whom, with SCF funding, lifecycle status, `builtBy`, links, indexed repos, and verified on-chain metrics (`onchain`) inline. THE way to LOOK UP a specific project by its name (a named protocol/app/wallet/tool) AND to discover 'who/what already exists for X'; the `type` filter gives exact product-type rosters (Wallet, DEX, Oracle, Lending, Payments, Stablecoin, RWA…). Not for docs, standards, or how-to/reference knowledge → use searchResearch.",
				"x-routing": {
					purpose:
						"Directory lookup of built Stellar projects/products: status, SCF funding, builder, links. Keyword+synonym ranked by prominence/verification/funding/Live status, semantic fallback when keyword hits are thin.",
					keywords: [
						"projects",
						"products",
						"apps",
						"dapps",
						"protocols",
						"teams",
						"companies",
						"startups",
						"card issuing",
						"debit cards",
						"card program",
						"what services can I integrate",
						"which providers support stellar",
						"DEXes",
						"AMMs",
						"oracles",
						"indexers",
						"custody providers",
						"lending protocols",
						"oracle",
						"price feeds",
						"centralized exchanges",
						"CEX",
						"which exchanges list XLM",
						"directory",
						"look up a project by name",
						"find a specific project",
						"named project",
						"project by name",
						"market map",
						"on-chain activity",
						"public goods",
						"public goods award",
						"onchain metrics",
						"contract events",
						"contract invocations",
						"asset holders",
						"circulating supply",
						"tvl",
						"prior art",
						"competitors",
						"defi",
						"lending",
						"credit",
						"yield",
						"amm",
						"dex",
						"swap",
						"liquidity",
						"nft marketplace",
						"wallets",
						"anchors",
						"on/off-ramps",
						"rwa",
						"real-world-asset tokenization",
						"stablecoins",
						"payments",
						"oracles",
						"identity",
						"gaming",
						"infrastructure",
						"tooling",
						"perpetuals",
						"derivatives",
						"block explorers",
						"stellar.expert",
						"stellarchain",
						// Category vocabulary, not a name. "which Stellar wallets support
						// Soroban contracts" lost to listContracts on its id noun; this
						// phrase lifts searchProjects 6 → 2 in the replica with no other
						// probe moving (2026-09-13). "wallets" alone was already covered
						// and did nothing — the gain is the two-token phrase.
						"soroban wallet",
						"rosca",
						"susu",
						"chama",
						"etherfuse stablebonds",
						"ustry",
						"cetes",
						"soroswap",
						"scf-funded",
						"live",
						"inactive",

						"oracle provider",
						"oracle project",
						"oracle on stellar",
						"which oracle",
						"price oracle",
						"oracles on stellar",
						"find an oracle",
					],
					useWhen: [
						"who has built / has anyone built / is there a live or SCF-funded project for X",
						"which projects exist / give me a directory or market map of a category (wallets, DeFi, NFT marketplaces, anchors and anchor infrastructure, explorers)",
						"DIRECTORY FACTS about a named product: status, funding, builder, links (e.g. Etherfuse Stablebonds USTRY/CETES, Soroswap)",
						"is there a mature X I could integrate / who is building Y / projects operating as anchors",
						"list/enumerate/compare from the curated directory: which wallets exist and how they differ, main DeFi projects, perpetuals/derivatives DEXes, AMM/liquidity protocols and their yields",
						"ACCOUNTABILITY / DILIGENCE by composing structured filters: which SCF-funded projects went inactive (`?scfAwarded=1&status=Inactive`), which Live projects a category has (`?type=Wallet&status=Live`); the natural-language words 'inactive/defunct/abandoned/dead' do NOT route from `q`, they must be passed as `status=Inactive`. `meta.counts.total` answers the 'how many' form.",
					],
					notFor: [
						"how-to / reference / docs questions (CLI usage, bindings, SEP or standards text, feasibility) -> searchResearch",
						"raw GitHub source repos ranked by code quality -> searchRepos",
						"editorial/analysis content about a product (articles, interviews, metrics commentary, deep dives) -> content platforms, not this directory",
						"category counts or whitespace -> getClusters",
						"ranking projects by GitHub activity / stars / commits -> getLeaderboard",
						"ramp DIRECTION or corridor for a specific anchor (on-ramp vs off-ramp, which country) -> getPartners, which carries rampTypes",
						"a TVL-complete DeFi rollup -> analyzeEcosystem dimension=tvl (the types taxonomy has no DeFi umbrella; RWA/Infrastructure-typed protocols like Spiko carry most Stellar TVL, so type=DEX+Lending rosters miss them)",
					],
					exampleQuestions: [
						"Which wallets exist on Stellar and how do they differ?",
						"Has anyone built a ROSCA/susu app on Stellar?",
						"Is Etherfuse Stablebonds live and SCF-funded?",
						"Who built Soroswap?",
						"Give me a market map of Stellar DeFi projects",
						"Which SCF-funded projects have gone inactive? (?scfAwarded=1&status=Inactive)",
					],
				},
				parameters: [
					{ $ref: "#/components/parameters/q" },
					{
						name: "category",
						in: "query",
						description: "Filter by category",
						schema: {
							type: "string",
							enum: [...PROJECT_CATEGORIES],
						},
					},
					{
						name: "type",
						in: "query",
						description:
							"Filter to projects whose `types[]` includes this product type; server-side exact membership, e.g. `type=Wallet` enumerates Wallet-typed records (combine with `q` and/or `status` to scope further, or use alone to list a type). Distinct from `category` (a project has ONE category but can carry several types). Unknown values return 400 with validTypes.",
						schema: {
							type: "string",
							enum: [...PROJECT_TYPES],
						},
					},
					{
						name: "scfAwarded",
						in: "query",
						description: "Filter to SCF-funded projects only",
						schema: { type: "boolean" },
					},
					{
						name: "status",
						in: "query",
						description:
							"Filter by lifecycle status (e.g. status=Inactive lists retired/defunct projects; status=Live restricts to operating ones). Compose with scfAwarded for accountability/diligence: `?scfAwarded=1&status=Inactive` is the roster of SCF-funded projects that have since gone inactive, and `meta.counts.total` is how many. Unknown values return 400 with validStatuses.",
						schema: {
							type: "string",
							enum: [...RESOLVABLE_PROJECT_STATUSES],
						},
					},
					{
						name: "venueRole",
						in: "query",
						description:
							"Filter to projects whose curated `venueRole` equals this value, e.g. `type=DEX&venueRole=amm` lists AMMs and `venueRole=aggregator-router` lists routers. Rows not yet classified (venueRole null) never match, so the result is the classified subset, not every venue of that kind. A venueRole search adds no rows found by meaning, so an empty page means no classified row matched q. Unknown values return 400 with validVenueRoles.",
						schema: {
							type: "string",
							enum: [...VENUE_ROLES],
						},
					},
					{ $ref: "#/components/parameters/limit" },
					{ $ref: "#/components/parameters/offset" },
					{ $ref: "#/components/parameters/fields" },
					{ $ref: "#/components/parameters/view" },
				],
				responses: {
					"400": {
						description:
							"The call is wrong; fix it, do not retry it as is. Answered before any read when: view is not full or compact (validValues), view=compact is sent with fields (validValues), status is not a resolvable status (validStatuses), type is not a product type (validTypes), venueRole is not a venue role (validVenueRoles), category is not a category (validCategories), or scfAwarded is not a boolean form (acceptedValues). An unknown parameter is not a 400: it is named in meta.warnings.",
						content: {
							"application/json": {
								schema: {
									allOf: [
										{ $ref: "#/components/schemas/RequestError" },
										{
											type: "object",
											properties: {
												validValues: {
													type: "array",
													items: { type: "string" },
												},
												validStatuses: {
													type: "array",
													items: { type: "string" },
												},
												validTypes: {
													type: "array",
													items: { type: "string" },
												},
												validVenueRoles: {
													type: "array",
													items: { type: "string" },
												},
												validCategories: {
													type: "array",
													items: { type: "string" },
												},
												acceptedValues: {
													type: "object",
													description: "The boolean forms scfAwarded takes.",
													properties: {
														true: { type: "array", items: { type: "string" } },
														false: { type: "array", items: { type: "string" } },
													},
												},
											},
										},
									],
								},
							},
						},
					},
					"503": {
						description:
							"A read failed and the page would have been empty: an outage, NOT an empty result. Retry after Retry-After. A read that fails while rows can still be served answers 200 with meta.partial true instead.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending.",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
					"200": {
						description: "Project search results",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ProjectSearchResponse" },
							},
						},
					},
				},
			},
		},
		"/api/repos/search": {
			get: {
				operationId: "searchRepos",
				tags: ["Repos"],
				summary: "Search the Stellar GitHub repo / code-reference index",
				description:
					"Search the indexed Stellar ecosystem GitHub code repos: actual source graded by repoScore (0-100: freshness + traction + ecosystem authority), filterable by `language`/`minScore`. Use for 'show me the code/repos for X' or 'find a Rust/Soroban implementation of X'; prior-art source to read, fork, or cite. Not for products/companies and their funding/status → use searchProjects.",
				"x-routing": {
					purpose:
						"Find quality-graded Stellar GitHub source code: libraries, contracts, SDKs, templates. Indexes topics + description + language + README; expands tech synonyms.",
					keywords: [
						"code",
						"repos",
						"github",
						"source",
						"libraries",
						"sdks",
						"client libraries",
						"boilerplate",
						"templates",
						"starters",
						"example contracts",
						"reference contracts",
						"sep-41 token",
						"sep reference impls",
						"openzeppelin soroban",
						"testing tooling",
						"fuzz",
						"property-based",
						"unit tests",
						"rust",
						"soroban",
						"streaming payments",
						"recurring payments",
						"groth16",
						"zk",
						"zero-knowledge",
						"snark",
						"proof verifier",
						"passkey",
						"smart wallet",
						"soroban-sdk version",
						"stellar-cli release",
						"target protocol",
						"openzeppelin rwa",
						"regulated token",
						"erc-3643",
						"t-rex",
						"ai-agent identity",
						"oracle",
						"price-feed",
					],
					useWhen: [
						"show me the code / what GitHub repos exist for X",
						"find a Rust/Soroban implementation, example, or reference contract (SEP-41 token, SEP reference impls, OpenZeppelin Soroban/RWA/regulated-token contracts)",
						"find libraries, SDKs, boilerplate, starters, or testing tooling (fuzz, property-based, unit tests) for Soroban/Rust/Stellar",
						"streaming/recurring-payment contract examples, Groth16/ZK proof verifiers, passkey and smart-wallet implementations, AI-agent identity work",
						"current soroban-sdk / stellar-cli release versions and target protocol; top-rated SDK/client-library repos",
					],
					notFor: [
						"what products/companies exist or their funding/live status -> searchProjects",
						"conceptual docs, SEPs, audits, or how-to/feasibility knowledge -> searchResearch",
						"a known project's metadata (its repos already ride inline on results) -> searchProjects",
						"'where is X defined / how does Y work' inside one repo -> explainRepo",
					],
					exampleQuestions: [
						"Find a Soroban AMM implementation in Rust",
						"What OpenZeppelin contracts exist for Stellar?",
						"Show me passkey smart-wallet repos",
						"Is there a Groth16 proof verifier for Soroban?",
						// 2026-09-05 routing battery (T1): a newcomer wants code to
						// "copy" — templates/starters/examples are this op's job, but
						// the word itself was in no field.
						"Show me example Stellar projects I can copy or fork",
					],
				},
				parameters: [
					{ $ref: "#/components/parameters/q" },
					{
						name: "language",
						in: "query",
						description:
							"Filter by primary language (case-insensitive substring, e.g. 'Rust', 'TypeScript')",
						schema: { type: "string" },
					},
					{
						name: "minScore",
						in: "query",
						description:
							"Only return repos with repoScore ≥ this (0-100). Use 40+ for high-signal references.",
						schema: { type: "integer", minimum: 0, maximum: 100, default: 0 },
					},
					{
						name: "activity",
						in: "query",
						description:
							"Filter by observable activity state (each row also carries it as activityState). 'archived' is the owner's own verdict; 'dormant' means a KNOWN commit older than 180 days: an observation, not a death verdict; 'unknown' means no commit date held. Unknown values return 400 with the valid list.",
						schema: {
							type: "string",
							enum: ["active", "maintained", "dormant", "archived", "unknown"],
						},
					},
					{ $ref: "#/components/parameters/limit" },
					{ $ref: "#/components/parameters/offset" },
					{ $ref: "#/components/parameters/fields" },
					{ $ref: "#/components/parameters/view" },
				],
				responses: {
					"400": {
						description:
							"The call is wrong; fix it, do not retry it as is. Answered before any read, with error and validValues, when: view is not full or compact, view=compact is sent with fields, or activity, capability or domain is not one of its values. An unknown parameter is not a 400: it is named in meta.warnings.",
						content: {
							"application/json": {
								schema: {
									allOf: [
										{ $ref: "#/components/schemas/RequestError" },
										{
											type: "object",
											required: ["validValues"],
											properties: {
												validValues: {
													type: "array",
													items: { type: "string" },
												},
											},
										},
									],
								},
							},
						},
					},
					"503": {
						description:
							"A read failed and the page would have been empty: an outage, NOT an empty result. Retry after Retry-After. A read that fails while rows can still be served answers 200 with meta.partial true instead.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending.",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
					"200": {
						description: "Repo search results graded by repoScore",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RepoSearchResponse" },
							},
						},
					},
				},
			},
		},
		"/api/repos/explain": {
			get: {
				operationId: "explainRepo",
				tags: ["Repos"],
				summary: "Deep code answer about a Stellar repo (routing × DeepWiki)",
				description:
					"Source-grounded ANSWER to a deep code question about a Stellar internal or any indexed ecosystem repo: 'how does X implement/calculate Y in its code'. Routes the question to the authoritative repo (stellar-core, Horizon/go, RPC, SDKs, SEP reference impls) or the graded repo index, then DeepWiki answers from that repo's source files. Degrades to the routed repo + deepWikiUrl when DeepWiki is unavailable. Not for discovering which repos/projects exist → use searchRepos.",
				"x-routing": {
					purpose:
						"Deep 'where/how' code answers grounded in the authoritative Stellar repo's internals.",
					keywords: [
						"error codes",
						"result codes",
						"consensus",
						"scp",
						"xdr",
						"stellar-core",
						"horizon",
						"stellar/go",
						"rpc",
						"stellar-rpc",
						"sep reference implementation",
						"sdk internals",
						"implementation",
						"defined",
						"deepwiki",

						"how does it calculate",
						"calculate",
						"in the code",
						"how is it implemented",
						"where in the code",
						"interest rate model",
						"how does the contract",
						"algorithm",
						"formula",
						"mechanism",
						"code walkthrough",
						"explain the code",
						"how does the code",
					],
					useWhen: [
						"'where is X defined / how does Y work' for a Stellar internal (error/result codes, consensus/SCP, ledger, XDR, a SEP's implementation)",
						"'how do I / where is / show me the implementation of' deep code questions answered from the authoritative repo's internals",
					],
					notFor: [
						"which repos/projects exist -> searchRepos / searchProjects",
						"ecosystem docs / SEP text / audits -> searchResearch",
					],
					exampleQuestions: [
						"Where are transaction result codes defined?",
						"How does SCP reach consensus?",
						"Where does Horizon ingest ledger data?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						required: true,
						description:
							"The deep code question (e.g. 'where are transaction result codes defined').",
						schema: { type: "string" },
					},
					{
						name: "repo",
						in: "query",
						required: false,
						description:
							"Optional owner/name to pin the repo (e.g. stellar/stellar-core). Omit to auto-route.",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "Routed repo + DeepWiki-grounded answer",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										ok: { type: "boolean" },
										meta: {
											type: "object",
											description:
												"Provenance: routing/grounding source + generation time.",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												note: { type: "string" },
												warnings: {
													type: "array",
													items: { type: "string" },
													description:
														"THIS OPERATION ONLY: how to read the answer. On a deepwiki-grounded answer, the answer-dating disclaimer (answerAsOf is null; scannedAt/scannedRef/lastCommitAt date OUR SOURCE SCAN, not the answer). On a knowledge-note answer, the note's precedence over the walkthrough; when sourceCheck.state is unknown or missing, instead that the note is the value on answerAsOf and says nothing about the current source, which the walkthrough cannot settle either. On an answer from the scan's reading after a sourceCheck conflict, why that reading answers instead of the note. Unlike the shared Meta.warnings (ignored-query-param disclosure), it says nothing about your request parameters.",
												},
											},
										},
										q: { type: "string" },
										repo: { type: "string", nullable: true },
										routedVia: {
											type: "string",
											nullable: true,
											description:
												"How the repo was chosen: explicit (the `repo` param, or `q` itself is a bare owner/name; that names the repo and outranks the concept map) | renamed (that name is a renamed repo's old path the index holds no row for, so `repo` is where GitHub redirects it and `renamedFrom` is the path asked for) | canonical (the curated concept map; a developer product routes here only when the whole q is its name, in any spelling, with surface words such as repo or github ignored, so a product named inside a longer question routes by trigger or the index) | knowledge-trigger (a curated trigger phrase on a knowledge note named exactly one repo, before the lexical index voted) | search. null when nothing routed.",
										},
										renamedFrom: {
											type: "string",
											nullable: true,
											description:
												"The renamed path the request named, when the index holds no row for it and this repo, where GitHub redirects it, is explained instead (issue #1901: the Stellar docs link github.com/theahaco/scaffold-stellar, now stellar-scaffold/cli). null when the repo was found under the name asked for.",
										},
										repoMeta: {
											type: "object",
											nullable: true,
											description:
												"Freshness/status of the routed repo from the StellarLight INDEX: these dates cover our index's view of the repo, explicitly NOT the answer. Never attach lastCommitAt as the answer's as-of date: the answer is dated by answerAsOf alone, and a DeepWiki answer can predate lastCommitAt and contradict the code at it. Null when the repo isn't indexed or nothing routed.",
											properties: {
												lastCommitAt: {
													type: "string",
													format: "date-time",
													nullable: true,
												},
												stars: { type: "integer", nullable: true },
												isArchived: { type: "boolean" },
												repoScoreLabel: { type: "string", nullable: true },
												...REPO_KIND_PROPS,
											},
										},
										security: SECURITY_HOLD_SCHEMA,
										codeVerified: {
											type: "object",
											nullable: true,
											description:
												"Code-verified truth from analyzing the routed repo's ACTUAL source; qualify the answer with it: a deployable contract on a supported soroban-sdk is authoritative; tooling that merely uses Stellar is not. Null until code-scanned.",
											properties: {
												stellarProof: { type: "string" },
												codeDepth: { type: "number", nullable: true },
												isDeployableContract: {
													type: "boolean",
													description:
														"The routed repo's PRODUCT is a deployable Soroban contract. Known platform/SDK/tooling repos (stellar-core, rs-soroban-env, the SDKs/CLI/RPC…) are pinned FALSE: they vendor cdylib crates as runtime/fixtures, and this flag must never be read as 'Stellar Core itself is deployable'.",
												},
												sorobanSdkVersion: { type: "string", nullable: true },
												sorobanSdkStatus: {
													type: "string",
													enum: [...VERSION_STATUSES],
													description:
														"The soroban-sdk pin's own status (same reading as searchRepos codeVerified.sorobanSdkStatus).",
												},
												stellarJsDep: {
													type: "string",
													nullable: true,
													description:
														"The JavaScript Stellar dependency as scanned (name@range); null = none found.",
												},
												jsSdkStatus: {
													type: "string",
													enum: [...VERSION_STATUSES],
													description: "stellarJsDep's own status.",
												},
												versionStatus: {
													type: "string",
													enum: [...VERSION_STATUSES],
													nullable: true,
													description:
														"Combined: deprecated when EITHER sorobanSdkStatus or jsSdkStatus is; not a soroban-sdk claim on its own.",
												},
												codeConfidence: {
													type: "object",
													nullable: true,
													description:
														"Deterministic trust score for the code facts (basis code-scan \u00d7 freshness of scannedAt). Null when never scanned.",
													properties: {
														score: { type: "number" },
														label: {
															type: "string",
															enum: ["high", "medium", "low"],
														},
														ageDays: { type: "integer", nullable: true },
													},
												},
												scannedAt: {
													type: "string",
													format: "date-time",
													nullable: true,
												},
												scannedRef: {
													type: "string",
													nullable: true,
													description:
														"Commit SHA of the default branch the code facts were computed at; cite github.com/<fullName>/tree/<scannedRef>. Null on scans before 2026-08-12.",
												},
												symbols: {
													type: "array",
													items: { type: "string" },
												},
												contractInterface: {
													type: "array",
													items: { type: "string" },
												},
												contractInterfacePaths: {
													type: "array",
													items: { type: "string" },
													nullable: true,
													description:
														"The repo-relative source file of each contractInterface entry, same order and length: contractInterfacePaths[i] is where contractInterface[i] is defined at scannedRef. Interfaces in test code (tests/, __tests__/, fixtures/, testdata/, e2e/, fuzz targets, test helpers, suites and contracts, test wasm workspaces, test files such as foo_test.rs, and test contracts inside an integration/ folder) are left out of contractInterface; one under an examples or template folder is kept, and its path says so. Only contractInterface, symbols and sdkCapabilities leave test code out; stellarProof, codeDepth, isDeployableContract and stellarDeps still read every fetched file until a measured follow-up, so a repo whose only Soroban crate is a test fixture can serve an empty contractInterface beside a cargo-sdk proof. [] when the scan that recorded paths found no interface. null when no paths were recorded: the repo was scanned before 2026-11-04, and such a scan also read integration-test, testdata, e2e and test wasm folders, so an entry may be a test fixture until the next scan.",
												},
												targetProtocol: {
													type: "integer",
													nullable: true,
												},
												protocolCaps: {
													type: "array",
													items: {
														type: "object",
														properties: {
															cap: { type: "integer" },
															title: { type: "string" },
															status: { type: "string", nullable: true },
															url: { type: "string" },
														},
													},
												},
												stellarDeps: {
													type: "array",
													items: { type: "string" },
												},
												mainnetContractId: {
													type: "string",
													nullable: true,
												},
												mainnetContractBasis: MAINNET_CONTRACT_BASIS_SCHEMA,
												sdkCapabilities: {
													type: "array",
													items: { type: "string" },
												},
												successorRepo: {
													type: "string",
													nullable: true,
													description:
														"owner/name of the repo that continues this one, as on searchRepos rows; null when none is recorded.",
												},
												codeDomains: {
													type: "array",
													items: { type: "string" },
													description:
														"Code domains the scan evidenced (as on searchRepos codeVerified.codeDomains); [] when none.",
												},
												codeInUse: {
													type: "object",
													nullable: true,
													description:
														"The stored mainnet usage rollup for contracts attributed to this repo, passed through as stored (searchRepos rows' codeInUse gives the meanings). null when none is stored. {} (no keys) when the stored rollup is empty, which means the same as null: no verified mainnet contract joined.",
													properties: {
														contracts: { type: "integer", nullable: true },
														activeLedgers: { type: "integer", nullable: true },
														lastEventAt: {
															type: "string",
															format: "date-time",
															nullable: true,
														},
														asOf: { type: "string", nullable: true },
													},
												},
											},
										},
										answer: {
											type: "string",
											nullable: true,
											description:
												"The answer text: answerSource states its grounding and answerAsOf its date. null when no grounded answer was produced (the routed repo is still returned).",
										},
										answerSource: {
											type: "string",
											nullable: true,
											description:
												"Where the answer text came from ('knowledge-note' | 'deepwiki' | 'stellarlight-code-scan'); null when no answer was produced; cite it alongside the answer. It states the GROUNDING, never the age: see answerAsOf. 'knowledge-note' = a curated, dated, source-cited fact that directly names the identifier asked about; it LEADS the answer, and any DeepWiki walkthrough appended after it is an undated index that can lag it; where they disagree, the dated fact wins. When sourceCheck.state is unknown or missing, the note answers only as the value on answerAsOf, and the answer says the current value is unknown. 'stellarlight-code-scan' also answers when such a note pins its value and the scan read a different value at codeVerified.scannedRef (sourceCheck.state conflict): the answer is the scanned value, and the note stays in knowledgeNotes as a dated record.",
										},
										answerAsOf: {
											type: "string",
											format: "date-time",
											nullable: true,
											description:
												"When the answer was true. NULL WHENEVER answerSource is 'deepwiki'. DeepWiki exposes no index date, so the age of such an answer is genuinely unknown and we will not invent one. Do NOT substitute codeVerified.scannedAt, codeVerified.scannedRef or repoMeta.lastCommitAt: those date OUR SOURCE SCAN, and a DeepWiki answer can be older than the scanned ref and contradict it (reported 2026-08-31: an answer said MaxSupportedProtocolVersion = 25 while the source at the scanned ref defined 28). Populated for answerSource 'knowledge-note' (the note's own verification asOf: day-granular, serialized as that day's 00:00:00Z; such notes now LEAD answers that name the exact identifier, precisely the reported class, unless sourceCheck.state is conflict) and 'stellarlight-code-scan' (the answer IS the scan, a conflict's scanned value included; scannedAt dates it). When null, verify any specific value against repoUrl at scannedRef.",
										},
										sourceCheck: {
											...NOTE_SOURCE_CHECK_SCHEMA,
											description:
												"The curated note that names what was asked, when it pins its value to a commit, file and symbol, checked against StellarLight's own code scan at codeVerified.scannedRef. conflict: the answer is scannedValue (answerSource stellarlight-code-scan) and the note's notedValue is a dated record of notedRef, not the current value. unknown or missing: the note answers only as the value on notedAsOf, and the answer says the current value is unknown. verified: the note leads as the value at scannedRef too. null when no curated note names what was asked, or it pins no value.",
										},
										knowledgeNotes: {
											type: "array",
											description:
												"Every public, curated, dated, source-cited fact StellarLight holds for the routed repo: deprecations, renames and moved paths, registry identity (npm / PyPI / crates / Maven names), release trains, security advisories, whether or not one of them led the answer. Empty when none are curated. Read these even when answerSource is 'deepwiki': a walkthrough describes mechanism; it never says the package is deprecated or the path moved. Each note cites its own source URL and carries its verification date. A note that pins its value carries sourceCheck; unless its state is verified, read the note as the value on its asOf date, not the current one.",
											items: {
												type: "object",
												required: ["note", "source", "asOf", "sourceCheck"],
												properties: {
													note: { type: "string" },
													source: {
														type: "string",
														description:
															"'curated' (hand-verified) or 'derived:audit'.",
													},
													asOf: {
														type: "string",
														description: "YYYY-MM-DD the fact was verified.",
													},
													sourceCheck: NOTE_SOURCE_CHECK_SCHEMA,
												},
											},
										},
										answered: {
											type: "boolean",
											description:
												"Always present, including when routedVia is null (then false).",
										},
										alternateRepos: {
											type: "array",
											items: { type: "string" },
											description:
												"Other authoritative repos for this concept. Always present ([] when none).",
										},
										sources: {
											type: "object",
											description:
												"Always present; fields are null when nothing was routed.",
											properties: {
												repoUrl: { type: "string", nullable: true },
												deepWikiUrl: { type: "string", nullable: true },
												deepWikiSearchUrl: { type: "string", nullable: true },
											},
										},
										note: {
											type: "string",
											nullable: true,
											description:
												"Present when routing failed entirely: a hint to use search_repos or pin ?repo=.",
										},
										note2: {
											type: "string",
											nullable: true,
											description:
												"Present when a repo routed but DeepWiki had no answer.",
										},
									},
								},
							},
						},
					},
					"400": { description: "Missing q" },
				},
			},
		},
		"/api/hackathons": {
			get: {
				operationId: "getHackathons",
				tags: ["Hackathons"],
				summary: "List Stellar hackathons",
				description:
					"Browse/LIST Stellar hackathon events: a merged, de-duplicated curated + live DoraHacks feed (dates, status, organizer, prize pools), sorted upcoming→active→completed then newest-first. The entry point for event slugs; zero-result forward-looking queries return `meta.fallbackChannels` (surface them, don't dead-end). Not for one event's winners/submissions/tracks → use getHackathon.",
				"x-routing": {
					purpose:
						"List/browse Stellar hackathon events (curated + every Stellar organizer on DoraHacks) and resolve event slugs.",
					keywords: [
						"hackathon",
						"hackathons",
						"events",
						"upcoming",
						"active",
						"completed",
						"dorahacks",
						"sdf",
						"prize pool",
						"hackers",
						"organizer",
						"buildonstellar",
					],
					useWhen: [
						"what Stellar hackathons are coming up / running now / recently ended",
						"list SDF hackathons",
						"you need the slug of an event before drilling in",
					],
					notFor: [
						"one event's winners/submissions/tracks -> getHackathon",
						"comparing 2+ named events -> compareHackathons",
						"ecosystem-wide rollups (total prize pools, category/funding totals across ALL events) -> analyzeEcosystem",
						"RFPs/bounties/grants -> getRfps",
					],
					exampleQuestions: [
						"What Stellar hackathons are coming up?",
						"List recently completed SDF hackathons",
					],
				},
				parameters: [
					{
						name: "status",
						in: "query",
						description: "Filter by event status",
						schema: {
							type: "string",
							enum: ["upcoming", "active", "completed"],
						},
					},
					{
						name: "organizer",
						in: "query",
						description: "Filter by organizer slug",
						schema: { type: "string" },
					},
					{
						name: "q",
						in: "query",
						description:
							"Free-text name lookup: matches event name/title and organizer (case-insensitive substring). Resolves a NAMED event without paging the catalog (e.g. q=blend, q=agents).",
						schema: { type: "string" },
					},
					{
						name: "source",
						in: "query",
						description: "Restrict to one feed (curated vs DoraHacks)",
						schema: { type: "string", enum: ["curated", "dorahacks"] },
					},
					{ $ref: "#/components/parameters/limit" },
				],
				responses: {
					"200": {
						description: "Hackathon list",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/HackathonsResponse" },
							},
						},
					},
				},
			},
		},
		"/api/hackathons/{slug}": {
			get: {
				operationId: "getHackathon",
				tags: ["Hackathons"],
				summary: "Get one hackathon's full detail",
				description:
					"Full detail for ONE hackathon by slug: every submission with placement, prize and track; `winners`, per-track aggregates and a `stats` funnel. DoraHacks events serve the stored copy: the event page, `rules` (submission requirements, and judging criteria where the organizer published them) and a `profile` of the submissions (categories, libraries, activity after the event, what they became). Needs an exact slug; resolve via getHackathons first. Not for listing events → use getHackathons.",
				"x-routing": {
					purpose:
						"One hackathon's winners, submissions, tracks, and outcome stats.",
					keywords: [
						"winners",
						"won",
						"submissions",
						"tracks",
						"placement",
						"prize",
						"prize track",
						"soroban track",
						"post-hack status",
						"built",
						"in progress",
						"abandoned",
						"outcome funnel",
						"scfAwarded",
						"judging criteria",
						"submission requirements",
						"rules",
						"hackmeridian",
						"meridian",
						"prize pool",
						"deadline",
					],
					useWhen: [
						"who won [event] / who won its soroban track",
						"who won the most recent or latest Stellar hackathon",
						"what projects were submitted to [event]",
						"what tracks did [event] have and what did they pay",
						"how many [event] submissions are still being built",
						"how is [event] judged / what does a submission to [event] need",
					],
					notFor: [
						"listing/browsing many events -> getHackathons",
						"comparing stats across 2+ events -> compareHackathons",
						"ecosystem-wide aggregates -> analyzeEcosystem",
						"a winning project's own repo/funding/status outside the hackathon context -> searchProjects / searchRepos",
					],
					exampleQuestions: [
						"Who won the Stellar x402 hackathon?",
						"What tracks did the event have and what did they pay?",
						"How are submissions judged at HackMeridian, and what must a submission include?",
					],
				},
				parameters: [
					{
						name: "slug",
						in: "path",
						required: true,
						description: "Hackathon slug",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "Hackathon detail",
						content: {
							"application/json": {
								schema: {
									$ref: "#/components/schemas/HackathonDetailResponse",
								},
							},
						},
					},
					"404": {
						description:
							"Hackathon not found. `error` itself carries the way forward (getHackathons with q, and the closest known slugs), since some clients keep only `error`.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["error"],
									properties: {
										error: { type: "string" },
										hint: {
											type: "string",
											description:
												"How to find the slug: GET /api/hackathons?q=<one word of the event's name>.",
										},
										closestSlugs: {
											type: "array",
											items: { type: "string" },
											description:
												"Up to three listed slugs sharing the most distinguishing words with the one asked for. A word more than half the listed slugs carry (stellar) does not count, so [] means no listed slug shares a distinguishing word; the error text then names none.",
										},
									},
								},
							},
						},
					},
					"503": {
						description:
							"Could not check: the store did not answer, or a DoraHacks listing read failed so the slug was not looked for in every listing. An outage, NOT a not-found. Retry after Retry-After.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending.",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
				},
			},
		},
		"/api/hackathons/compare": {
			get: {
				operationId: "compareHackathons",
				tags: ["Hackathons"],
				summary: "Compare 2-5 hackathons side-by-side",
				description:
					"Side-by-side comparison of 2-5 hackathons by slug: prize pool, submissions, winners, prize per winner and, for every event with stored submissions, a `profile` (top categories, Stellar packages, repo activity after the event) counted like analyzeHackathonSubmissions. `deltas.facetShifts` names the category and package shares that moved most between the events. Curated events add cohort durability. Unresolved slugs return source:'not-found'; resolve slugs via getHackathons. Ecosystem-wide totals → use analyzeEcosystem.",
				"x-routing": {
					purpose:
						"Compare 2-5 named hackathons on prizes, turnout, and outcomes.",
					keywords: [
						"compare",
						"versus",
						"vs",
						"bigger",
						"prize pool",
						"turnout",
						"spread",
						"prize-per-winner",
						"registered hackers",
						"submission count",
						"still active",
						"still alive",
						"durability",
						"survival rate",
						"which projects survived",
						"most durable cohort",
						"what changed between",
						"category shift",
					],
					useWhen: [
						"which Stellar hackathon should I enter",
						"how did [event A] compare to [event B] on prizes/turnout",
						"was [A] or [B] bigger",
						"which event's projects are still active/alive today (cohort durability; curated events only)",
					],
					notFor: [
						"one event's deep detail/winners -> getHackathon",
						"discovering/listing events -> getHackathons",
						"ecosystem-wide totals across ALL events -> analyzeEcosystem",
					],
					exampleQuestions: [
						"Was event A bigger than event B?",
						"Compare the last two SDF hackathons on prize money",
						"Which hackathon's projects are still active today?",
						"How did the projects change from one Stellar hackathon to the next, and what did the winners build?",
					],
				},
				parameters: [
					{
						name: "slugs",
						in: "query",
						required: true,
						description: "2-5 hackathon slugs, comma-separated (?slugs=a,b)",
						schema: {
							type: "array",
							items: { type: "string" },
							minItems: 2,
							maxItems: 5,
						},
						// The API parses ?slugs=a,b — comma-separated, NOT repeated
						// params. explode:false is the OpenAPI encoding for that.
						style: "form",
						explode: false,
					},
				],
				responses: {
					"200": {
						description: "Comparison rollup",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"Side-by-side hackathon comparison (previously opaque).",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												counts: {
													type: "object",
													description:
														"How many of the requested slugs resolved.",
													properties: {
														requested: { type: "integer" },
														returned: { type: "integer" },
														notFound: { type: "integer" },
													},
												},
											},
										},
										hackathons: {
											type: "array",
											items: {
												type: "object",
												description:
													"Every row carries prizePoolUSD, hackersCount, submissionCount and winnerCount; null means no source gave the value (could not check), never zero, or for submissionCount on a winners-only or partial event (coverage) that its stored rows are not its field.",
												properties: {
													slug: { type: "string" },
													name: { type: "string" },
													status: { type: "string" },
													startDate: { type: "string", nullable: true },
													endDate: { type: "string", nullable: true },
													externalUrl: { type: "string", nullable: true },
													prizePoolUSD: {
														type: "number",
														nullable: true,
														description:
															"null when the source publishes none (a 0 counts as none): unknown, never zero.",
													},
													source: {
														type: "string",
														description:
															"curated, dorahacks or not-found: where the event's row came from, as getHackathons labels it: curated (a hand-kept event) or dorahacks. not-found = no listing holds the slug; when the listing could not be read, deltas.notes says so and the miss is unchecked.",
													},
													hackersCount: {
														type: "integer",
														nullable: true,
														description:
															"Registered hackers, from the event listing. null when the listing publishes none (a 0 counts as none) or the row comes from a curated event record, which carries none: unknown, never zero.",
													},
													submissionCount: {
														type: "integer",
														nullable: true,
														description:
															"Curated events: directory projects tied to the event. DoraHacks events: stored submissions. null when neither is held: could not check, never zero; deltas.notes then names the event. Also null on a winners-only or partial event (coverage): its stored rows are its winners alone or a partial list from another source, so the size of its field is unknown, never the winner or row count.",
													},
													winnerCount: {
														type: "integer",
														nullable: true,
														description:
															"Winners, on the same basis as submissionCount; on a winners-only event, its stored winners. null when neither is held: could not check, never zero.",
													},
													coverage: EVENT_COVERAGE_SCHEMA,
													prizePerWinnerUSD: {
														type: "number",
														nullable: true,
														description:
															"prizePoolUSD / winnerCount, rounded. Absent when either is missing or zero. null when the winners on record are incomplete rows: only the winners are stored (coverage winners-only), the rows are a partial list (coverage partial), or the winners are published only in part or secondhand (getHackathon stats.winnersNote); notes says which. Never computed over incomplete rows.",
													},
													stillActiveCount: {
														type: "integer",
														nullable: true,
														description:
															"Curated events only: the event's directory projects still active today.",
													},
													liveCount: { type: "integer", nullable: true },
													activeRatePct: {
														type: "number",
														nullable: true,
														description:
															"Curated events only: stillActiveCount / submissionCount as a percent. null over incomplete rows, as prizePerWinnerUSD; notes says why.",
													},
													profile: EVENT_PROFILE_SCHEMA,
													notes: {
														type: "array",
														items: { type: "string" },
														description:
															"Present only when a ratio on this row is withheld (null): one line per ratio saying why.",
													},
												},
											},
										},
										deltas: {
											type: "object",
											description: "What differs across the compared events.",
											properties: {
												prizePoolUSD: {
													...COMPARE_SPREAD_SCHEMA,
													properties: {
														...COMPARE_SPREAD_SCHEMA.properties,
														rangeUSD: { type: "number" },
													},
												},
												submissionCount: {
													...COMPARE_SPREAD_SCHEMA,
													properties: {
														...COMPARE_SPREAD_SCHEMA.properties,
														range: { type: "integer" },
													},
												},
												prizePerWinnerUSD: COMPARE_SPREAD_SCHEMA,
												hackersCount: COMPARE_SPREAD_SCHEMA,
												activeRatePct: COMPARE_SPREAD_SCHEMA,
												notes: {
													type: "array",
													items: { type: "string" },
													description:
														"Plain-language differences, plus every gap: an event whose counts are unavailable, a winners-only or partial event whose submission count is unknown, and any read that failed (a failed read is never served as an absent event or a zero).",
												},
												facetShifts: {
													type: "array",
													description:
														"Category and package shares that moved most between the events, largest spread first. Each value is counted against every event's full set. A winners-only or partial event (coverage) is left out: the mix of its winners or of a partial list is not its field's.",
													items: {
														type: "object",
														properties: {
															facet: {
																type: "string",
																enum: [...SHIFT_FACETS],
															},
															value: { type: "string" },
															shares: {
																type: "array",
																items: {
																	type: "object",
																	properties: {
																		slug: { type: "string" },
																		share: { type: "number", nullable: true },
																	},
																},
															},
															spread: { type: "number" },
														},
													},
												},
											},
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/hackathons/builds": {
			get: {
				operationId: "searchHackathonBuilds",
				tags: ["Hackathons"],
				summary:
					"Search what was BUILT at Stellar hackathons (prior-art over prototypes)",
				description:
					"Topic search across every stored Stellar hackathon submission ('buidl') on DoraHacks: the PROTOTYPE layer of prior art. Answers 'has anyone built X at a hackathon?' with each build's event, placement, repo/demo links, `project` (the directory project listing its exact repo) and `stack`. meta.stack counts the Stellar SDKs the matched repos declare: winnersOnly=1 = which SDKs winners use. Winners first among equals; in hybrid mode a reranker orders the top 50. Unit: submissions (counts.entries = event entries). Absence is a whitespace signal, not proof. For SHIPPED products → use searchProjects.",
				"x-routing": {
					purpose:
						"Prior-art over hackathon PROTOTYPES: has this idea already been hacked together at a Stellar hackathon?",
					keywords: [
						"hackathon builds",
						"buidls",
						"hackathon projects",
						"prototypes",
						"was this built at a hackathon",
						"has anyone built",
						"prior art",
						"already built",
						"hackathon submissions",
						"winning projects",
						"winning builds",
						"hackathon winners by topic",
						"won prizes",
						"search by meaning",
						"similar hackathon projects",
					],
					useWhen: [
						"I want to build X: has anyone prototyped it at a Stellar hackathon?",
						"what got built around <topic> at hackathons",
						"which hackathon projects did <topic>",
						"winning builds for <topic>",
					],
					notFor: [
						"shipped/live products in the directory -> searchProjects",
						"one event's full detail/winners -> getHackathon",
						"listing/comparing the events -> getHackathons / compareHackathons",
					],
					exampleQuestions: [
						"Has anyone built a recurring payments protocol at a Stellar hackathon?",
						"What prediction markets were built at Stellar hackathons?",
						"Show me winning ZK privacy builds.",
						"Which payments projects won prizes at Stellar hackathons?",
						"Which Stellar hackathon projects were built with passkey-kit?",
					],
				},
				parameters: [
					...buildFilterParams(
						"Topic to search build names, descriptions and the packages their repos declare (prior-art lookup). A build is listed when it covers half of q's words, or when its name holds one of them unless most of q's words occur as a whole word in no submission (text or declared packages). A submission entered in several events matches when any of its entries does (each entry's track and award are its own) and is listed as the best of those. A word of four letters or more also matches inside a longer word. In a question (q ends with ? or opens with which, who, whom, whose, what, where, when, why, how, has, have, had, did, does, do, is, are, was, were, can, could, will, would or should, followed by a space), the question marks and the words that ask about an outcome or the past rather than a topic (won, win, wins, winner, winners, winning, prize, prizes, award, awards, awarded, placed, hackathon, hackathons, built, builds, past, ever, previous, previously, anyone, someone, already, before) are not searched, unless they are all q holds. When any of q's words occurs as a whole word in no submission, meta.warnings names those words and says what the listed builds are, and says when a build whose name matched was held back (meta.counts.withheldByName). With no hackathon parameter, an event named in full in q (its title, in any case, accents and punctuation aside, or its slug, hyphens included, in any case) becomes the hackathon filter and leaves q (meta.inferredFilter). The rest of q is searched inside that event; a rest made only of words the search skips (stopwords and generic words such as app, token, crypto, money, stellar, github) and words that ask for the event's entries (winners, builds, projects, places, awards, rankings) lists the event as the filter alone does. When the rest matches none of the event's rows and none of them holds a description, meta.warnings says so. A name start several events share infers nothing; meta.warnings names those events. Any hackathon parameter turns this off: send hackathon= with no value to search the words as text in every event.",
						"hybrid",
					),
					{
						name: "limit",
						in: "query",
						required: false,
						description: "Max builds (default 20, max 100).",
						schema: { type: "integer", default: 20, maximum: 100 },
					},
					{
						name: "offset",
						in: "query",
						required: false,
						description:
							"Skip this many matched builds (default 0). To read every match, page with limit and offset until offset + meta.counts.returned reaches meta.counts.matched; pages share one ranking.",
						schema: { type: "integer", default: 0, minimum: 0 },
					},
				],
				responses: {
					"200": {
						description: "Matching hackathon builds",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"Hackathon build submissions (previously opaque).",
									properties: {
										meta: {
											type: "object",
											properties: {
												matchMode: {
													type: "string",
													enum: [...BUILD_MATCH_MODES],
													description:
														"How rows matched q: filtered = the query's words (with stems and synonyms); vector = similarity in meaning; hybrid = both blended; all = no text query (structured filters only).",
												},
												matchModeLabel: { type: "string" },
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												upstream: {
													type: "string",
													description:
														"Where the raw builds came from (DoraHacks).",
												},
												mode: {
													type: "object",
													description:
														"The search mode asked for and the one that served. They differ only when search by meaning could not run.",
													properties: {
														requested: {
															type: "string",
															enum: [...BUILD_SEARCH_MODES],
														},
														served: {
															type: "string",
															enum: [...BUILD_SEARCH_MODES],
														},
													},
												},
												reranked: {
													type: "boolean",
													description:
														"Present only with q when hybrid served and a build matched. true = the first 50 of the hybrid ranking (word coverage blended with meaning, winners first among near equals) were reordered by a reranker, a cross-encoder that reads q with each build's name and summary together; it does not read placement, so a winner keeps no edge there except on a tie, and rows past 50 keep the hybrid order. false = the reranker failed, took longer than 2 s, or was skipped because search by meaning had already taken longer than 3 s, so every row is in hybrid order (meta.warnings says which). Absent = not attempted: no q, keyword or meaning mode, no matched build, or no reranker configured. Each page is ranked by its own request: when paging, read this flag on every page, since a page served after a failure is in hybrid order and its rows can repeat or skip rows of a reranked page.",
												},
												warnings: {
													type: "array",
													items: { type: "string" },
													description:
														"Present only when something limited this answer: search by meaning could not run, the reranker could not run or was skipped ('the reranker could not run this request ...' or 'the reranker was skipped because search by meaning took longer than 3 s ...'; rows are then in hybrid order), a hackathon value names an event whose submissions are not stored ('no submissions are stored for <slug>'), the event listing could not be read to check a hackathon value ('could not check hackathon ...'), or a word searched in q occurs as a whole word in no submission ('<n> of the <m> words searched in q (<words>) occur as a whole word in no submission in the index ...'; when every word does, 'the word searched in q ...' or 'none of the <m> words searched in q ...'). Either hackathon line means 0 matched from that event is not evidence that nothing was built. A hackathon value naming an event whose stored rows are its winners only adds 'only the winners of <slug> are stored ...': its rows are its winners, not its field. The q line says what the rows are: a build listed by its words (matchedTerms) matches only q's other words, or holds the named words only inside longer words when every word is absent; a build with similarity is close to q as a whole, not to the named words. It names related forms some submission does use ('a related form is used: cash for cashing'). When builds whose name matched q were held back because most of q's words occur in no submission, it says so ('1 build matched by name for donations is not listed, because most of the words searched in q occur in no submission'; a word found only inside a longer word of a name is named as 'inside a longer word for llama'); counts.withheldByName counts them. When nothing is listed it adds 'no build is listed; if one of them is misspelled, correct it', and names a used word ('remittance is a used word one edit from remitance') only when the word has five or more letters and no related form, and the used word is one edit away (a letter added, dropped or changed, or two adjacent letters swapped), starts with the same letter, is not a prefix of the word nor the word of it, and is the only such word or is used at least five times as often as any other. An event named in q adds one line, first: 'q holds the event name ...' when it became the filter (meta.inferredFilter), with the opt-out; 'q holds '<words>', the start of the names of <n> events (<slugs>) ...' or 'q names <n> events (<slugs>) ...' when nothing was inferred and q was searched as text; 'q names the event ... which hackathon= does not select ...' when an explicit hackathon filter won. When the rest of q matched none of an inferred event's stored submissions, none of them holds a description and no other filter (track, package, category, winnersOnly) narrowed the search, a line says so ('<rest>' matched no stored submission of <slug>: its <n> stored submissions hold no description to search; hackathon=<slug> alone lists them): that 0 says the rows hold nothing to search, not that nothing of the kind was built.",
												},
												inferredFilter: {
													type: "object",
													description:
														"Present only when q named one event in full (its title, or its slug with its hyphens, in any case) and no hackathon parameter was sent: that event was applied as the hackathon filter (meta.filters.hackathon) and its name removed from q (meta.filters.q holds the rest, null when nothing was left to search). Absent = nothing was inferred. To search the words as text in every event instead, send hackathon= with no value.",
													required: ["hackathon", "matched"],
													properties: {
														hackathon: {
															type: "string",
															description: "The slug of the event q named.",
														},
														matched: {
															type: "string",
															description:
																"The words of q read as its name, as sent.",
														},
													},
												},
												filters: BUILD_FILTERS_ECHO_SCHEMA,
												counts: {
													type: "object",
													description:
														"returned vs total: how much the filters narrowed.",
													properties: {
														indexedBuilds: {
															type: "integer",
															description:
																"Submissions in the index. A submission entered in several events counts once.",
														},
														matched: {
															type: "integer",
															description:
																"Unique submissions that match: the rows this search pages through.",
														},
														entries: {
															type: "integer",
															description:
																"Event entries that match: a submission entered in several events counts once per event, as each event's own count does. analyzeHackathonSubmissions counts submissions, so for the same filters and mode its total.builds equals matched, not this, with two exceptions that count here and not in analyze: a declared package q matched, and a winners-only event's rows or a partial event's rows, which analyze leaves out beside full listings (its meta.warnings names them).",
														},
														withheldByName: {
															type: "integer",
															description:
																"Builds whose name matched q but that are not listed, because most of the words searched in q occur as a whole word in no submission; meta.warnings names the words they matched. Not counted in matched or entries. 0 = none held back; always 0 in meaning mode, which never lists a build by its name.",
														},
														returned: { type: "integer" },
													},
												},
												stack: {
													type: "object",
													description:
														"Which Stellar packages the matched builds' repos declare, over every matched build (not just this page). winnersOnly=1 with no q = what winners build on; add q for a topic.",
													properties: {
														buildsMatched: { type: "integer" },
														buildsRead: {
															type: "integer",
															description:
																"Matched builds whose repo was read; packages are counted over these.",
														},
														packages: {
															type: "array",
															description: "Most-declared first, at most 15.",
															items: {
																type: "object",
																properties: {
																	name: { type: "string" },
																	builds: { type: "integer" },
																	winners: { type: "integer" },
																},
															},
														},
														note: { type: "string" },
													},
												},
												note: { type: "string" },
											},
										},
										builds: {
											type: "array",
											items: {
												type: "object",
												properties: {
													id: {
														type: "string",
														description:
															"Opens the full submission in getHackathonSubmission.",
													},
													name: { type: "string" },
													description: { type: "string", nullable: true },
													url: { type: "string", nullable: true },
													demoUrl: { type: "string", nullable: true },
													githubUrl: { type: "string", nullable: true },
													security: BUILD_HOLD_SCHEMA,
													hackathon: { type: "string" },
													hackathonSlug: {
														type: "string",
														description:
															"The event's slug, the one getHackathons lists and getHackathon opens.",
													},
													track: { type: "string", nullable: true },
													placement: {
														type: "string",
														nullable: true,
														description:
															"This build's own placement inside its award category ('1st Place', '3rd Place') as DoraHacks published it; null = placed without a rank or not a winner.",
													},
													award: {
														type: "string",
														nullable: true,
														description:
															"This build's own award as DoraHacks published it: one award per winner ('1st Place - $5,000'), or one prize several winners each won. null = not a winner, no award named, or an award that names a category (`awardCategory`); what this build won is then `placement` and `prizeUsd`.",
													},
													awardCategory: {
														type: "string",
														nullable: true,
														description:
															"The award this build placed in, when its title names a category or pool, never this build's prize: its event's winners of other placements share it, or the title states more than this build's placement. All five Real-World ZK winners share '$10,000 XLM Prize' while placing 1st ($5,000) to 5th ($750). null = no other placement of this event is served under the award and its title states no more than this build's placement, so the award, if any, reads as the build's own.",
													},
													isWinner: {
														type: "boolean",
														description:
															"Placed in the event; absence of a win is not a quality judgement.",
													},
													winnerSource: BUILD_WINNER_SOURCE_SCHEMA,
													entryBasis: BUILD_ENTRY_BASIS_SCHEMA,
													contracts: BUILD_CONTRACTS_SCHEMA,
													prizeUsd: {
														type: "number",
														nullable: true,
														description:
															"What this build itself won in USD, parsed from its own placement string; null = not stated there, never 0. An `award` of its own can name the amount ('1st Place - $5,000'); an `awardCategory` names a category or pool, never this build's amount.",
													},
													votes: { type: "integer", nullable: true },
													endedAt: { type: "string", nullable: true },
													project: BUILD_PROJECT_SCHEMA,
													...BUILD_AFTER_EVENT_PROPERTIES,
													stack: {
														type: "array",
														items: { type: "string" },
														description:
															"Stellar packages this build's repo declares in its package.json and Cargo.toml files (soroban-sdk, @stellar/stellar-sdk, ...). Present only when the repo was read: absent = unknown (no repo link, not public, or not read yet); [] = declares none.",
													},
													categories: {
														type: "array",
														items: { type: "string" },
														description:
															"Directory project types this build was sorted into, best first. Present only when categorized; scores and method are on getHackathonSubmission.",
													},
													matchedTerms: {
														type: "array",
														items: { type: "string" },
														description:
															"Which query terms this build matched: the evidence behind its inclusion. A term matches in the name, summary, track, award or award category, or a package in `stack`, except the Stellar JS SDK, Soroban Rust SDK, Freighter API, Stellar Wallets Kit and x402 packages, which more than a tenth of read repos declare. A package says what a build was made with, not what it does, so only this operation matches packages: prior art in vetIdea and hackathonBrief, and analyzeHackathonSubmissions' q, read the text alone.",
													},
													similarity: {
														type: "number",
														description:
															"Vector similarity to the query (0 to 1), present when mode was meaning or hybrid and the build cleared the floor. A row with similarity and no matchedTerms was found by meaning alone: verify it.",
													},
												},
											},
										},
									},
								},
							},
						},
					},
					"400": BUILD_FILTERS_400,
					"503": {
						description:
							"The submissions index could not be built: the stored submissions could not be read, or the read came back empty. An outage, not a claim that nothing similar was built: retry after Retry-After.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending (2).",
								schema: { type: "integer" },
							},
							"Server-Timing": {
								description: "Our own wall time, as on a 200.",
								schema: { type: "string" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
				},
			},
		},
		"/api/hackathons/builds/{id}": {
			get: {
				operationId: "getHackathonSubmission",
				tags: ["Hackathons"],
				summary: "One Stellar hackathon submission in full",
				description:
					"One stored Stellar hackathon submission in full: the write-up its team published (markdown, claims not proof), the DoraHacks summary, self-reported tags, the event (hackathon.slug opens getHackathon), placement and prize, links, `project` (the directory project listing its exact repo; absent = not checked, null = none), `stack` (the Stellar packages its repo declares) and when we read each. Pass the `id` from searchHackathonBuilds or hackathonBrief, or the number in any dorahacks.io/buidl link. For submissions on a topic → use searchHackathonBuilds.",
				"x-routing": {
					purpose:
						"Read one hackathon submission in full: what the team wrote, its links and placement, and what it became.",
					keywords: [
						"hackathon submission",
						"submission details",
						"full write-up",
						"dorahacks link",
						"what did this team submit",
					],
					useWhen: [
						"you hold a submission id or a dorahacks.io/buidl link and need the full write-up",
						"what exactly did <winner> submit, and did it become a project",
					],
					notFor: [
						"finding submissions on a topic -> searchHackathonBuilds",
						"one event's winners and roster -> getHackathon",
					],
					exampleQuestions: [
						"Show me everything TollPay submitted to Stellar Hacks: Agents.",
						"What does this DoraHacks submission do: dorahacks.io/buidl/42585?",
					],
				},
				parameters: [
					{
						name: "id",
						in: "path",
						required: true,
						description:
							"The submission id from searchHackathonBuilds (dorahacks-buidl-<n>, or curated-<event>-<name> for an event off DoraHacks such as HackMeridian) or the bare number from its dorahacks.io/buidl/<n> link.",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "The stored submission.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												upstream: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												note: { type: "string" },
											},
										},
										build: BUILD_DETAIL_SCHEMA,
									},
								},
							},
						},
					},
					"400": {
						description:
							"Not a submission id, or a query parameter (this operation takes none).",
					},
					"404": {
						description:
							"Not in Scout's store (absence of a record, not proof the submission never existed).",
					},
					"503": {
						description:
							"The store did not answer; retry after Retry-After. Also when the submission carries award text and its events' winners cannot be read: whether that text is its own award or a category other placements share cannot be told, and `award` has no honest could-not-check value.",
					},
				},
			},
		},
		"/api/hackathons/analyze": {
			get: {
				operationId: "analyzeHackathonSubmissions",
				tags: ["Hackathons"],
				summary:
					"Trends and counts across Stellar hackathon submissions, with lift",
				description:
					"Counts over every stored Stellar hackathon submission, during and after its event. `facet`: category (project types), library or package (Stellar SDKs declared), activity (commits 90+ days after), project (became a directory project), projectStatus (its status today) and its grant funding, placement, event or year. `by=event` or `by=year` makes a trend; every answer compares winners with the rest (lift). Shares are over known values. Unit: submissions (one in two events counts once). Same filters as searchHackathonBuilds; for the builds themselves → use searchHackathonBuilds.",
				"x-routing": {
					purpose:
						"Spot trends across Stellar hackathons: what share of submissions do X, which SDKs winners use, how a category moved event by event, what the winners did differently, and who kept building.",
					keywords: [
						"hackathon trends",
						"trend",
						"across hackathons",
						"event by event",
						"share of submissions",
						"percentage",
						"breakdown",
						"distribution",
						"categories",
						"category share",
						"which sdks",
						"tech stack",
						"libraries used",
						"winners vs",
						"what winners did differently",
						"lift",
						"kept building",
						"after the hackathon",
						"cohort",
					],
					useWhen: [
						"what share of hackathon submissions are <category>, event by event",
						"how did <topic> change across Stellar hackathons",
						"which SDKs or packages do hackathon winners use",
						"what did the winners do differently",
						"how many hackathon projects kept building after the event",
						"what happened to <topic> hackathon projects afterwards: kept building, went quiet, became a directory project",
					],
					notFor: [
						"finding the builds themselves -> searchHackathonBuilds",
						"one submission in full -> getHackathonSubmission",
						"event dates, prize pools and registrations -> getHackathons / compareHackathons",
					],
					exampleQuestions: [
						"What share of Stellar hackathon submissions are payments projects, event by event?",
						"How did AI agent projects change across Stellar hackathons?",
						"Which SDKs and libraries do Stellar hackathon winners use most?",
						"What did winning Stellar hackathon projects do differently from the rest?",
						"How many Stellar hackathon projects kept building after the event?",
					],
				},
				parameters: [
					{
						name: "facet",
						in: "query",
						required: false,
						description:
							"What to count (default category). category: directory project types. library: the Stellar libraries a repo builds on (renamed and sibling packages folded together). package: the exact packages a repo declares. activity: commits on the submitted repo 90+ days after the event, archived, or repo not found. project: became a directory project (a floor). projectStatus: that project's directory status today. scf: whether SCF funded it. placement: winner or not. track, event, year. A submission entered in several events counts once: a winner when any entry placed, its activity from the event of its placed entry, else its latest.",
						schema: {
							type: "string",
							enum: [...FACET_IDS],
							default: "category",
						},
					},
					{
						name: "by",
						in: "query",
						required: false,
						description:
							"Split the counts: event (a trend, oldest event first), year, placement or track. Each group carries `field`, its size before q. A submission counts once in each event, year or track group its entries fall in, so groups can sum past the total; by=placement puts it in one, winner when any of its entries placed.",
						schema: { type: "string", enum: [...GROUP_FACETS] },
					},
					{
						name: "value",
						in: "query",
						required: false,
						description:
							"Report only this value (Payments, soroban-sdk), as a row even at zero. With by=event: the trend of one value. With facet=library a package name counts as the library it belongs to (soroban-sdk = Soroban Rust SDK). A value no stored submission carries adds a meta.warnings line naming the values seen: its 0 is a miss, not a measured count.",
						schema: { type: "string" },
					},
					{
						name: "top",
						in: "query",
						required: false,
						description:
							"Most values to report per set (default 10, or 5 with by; max 30).",
						schema: { type: "integer", default: 10, maximum: 30 },
					},
					...buildFilterParams(
						"Topic: count only the submissions that match it, the way searchHackathonBuilds matches, except that a declared package does not match here. A word only a declared package uses still counts as used when deciding whether most of q's words occur in no submission, which holds back builds matched by name alone. Empty = every submission.",
						"keyword",
					),
				],
				responses: {
					"200": {
						description: "The facet counted over the filtered submissions.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											properties: {
												matchMode: {
													type: "string",
													enum: [...BUILD_MATCH_MODES],
													description:
														"How submissions matched q: filtered = the query's words (with stems and synonyms); vector = similarity in meaning; hybrid = both; all = no q.",
												},
												matchModeLabel: { type: "string" },
												mode: {
													type: "object",
													properties: {
														requested: {
															type: "string",
															enum: [...BUILD_SEARCH_MODES],
														},
														served: {
															type: "string",
															enum: [...BUILD_SEARCH_MODES],
														},
													},
												},
												warnings: {
													type: "array",
													items: { type: "string" },
													description:
														"Present only when something limited this answer, e.g. counting by meaning, or a hackathon value that names an event whose submissions are not stored ('no submissions are stored for <slug>') or could not be checked ('could not check hackathon ...'). Either hackathon line means 0 counted from that event is not evidence that nothing was built. No rate is computed over incomplete rows (an event whose stored rows are its winners only, or a partial list from a source other than the organizer). When the set also holds full listings, those rows are left out of every count and share, and one line names the winners-only events and the rows left out ('left out of every count and share: 12 rows of <slug> (6), ...') and one the partial events ('left out of every count and share: the 97 rows of <slug>, a partial list ...'), so facet=event and by=event do not list those events. A value only left-out rows carry serves its 0 with every share null (in total, in a group holding those rows and in winnersVsOthers), and a line names it (value '<v>': only rows left out above carry it ...). When they are all the set holds (a hackathon value naming only such events, or filters that leave only them), their counts stay, every share is null, and a line names them ('only the winners of <slug> are stored ...', 'the stored rows of <slug> are a partial list ...').",
												},
												source: { type: "string" },
												upstream: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												filters: BUILD_FILTERS_ECHO_SCHEMA,
												facet: {
													type: "object",
													properties: {
														id: { type: "string", enum: [...FACET_IDS] },
														counts: {
															type: "string",
															description: "What one value counts.",
														},
														unknownMeans: {
															type: "string",
															nullable: true,
															description:
																"Why a build's value can be unknown; null when it never is.",
														},
														measured: {
															type: "array",
															description:
																"facet=category only: each reported type's precision and recall, measured leave-one-out on the hand-typed directory at its cut. A type with low recall undercounts; balanced precision and recall track its true share.",
															items: {
																type: "object",
																properties: {
																	type: { type: "string" },
																	precision: { type: "number" },
																	recall: { type: "number" },
																},
															},
														},
													},
												},
												by: {
													type: "string",
													nullable: true,
													enum: [...GROUP_FACETS],
												},
												value: { type: "string", nullable: true },
												counts: {
													type: "object",
													properties: {
														indexedBuilds: {
															type: "integer",
															description:
																"Submissions in the index, as searchHackathonBuilds counts them: a submission entered in several events counts once.",
														},
													},
												},
												note: { type: "string" },
											},
										},
										total: {
											type: "object",
											description:
												"The facet over every matched submission, less the incomplete rows meta.warnings says were left out.",
											properties: {
												field: {
													type: "integer",
													description:
														"Builds passing every filter except q, less incomplete rows left out (meta.warnings); builds / field is the share that matched q. When only a winners-only or partial event's rows are counted, they are its winners or its partial list, not its field.",
												},
												...FACET_COUNT_PROPS,
											},
										},
										groups: {
											type: "array",
											description:
												"Present with `by`: the facet within each group. Events and years run oldest first; a group where nothing matched reports zero.",
											items: {
												type: "object",
												properties: {
													value: { type: "string" },
													title: {
														type: "string",
														description: "by=event: the event's title.",
													},
													endedAt: { type: "string", nullable: true },
													field: {
														type: "integer",
														description:
															"Builds in this group before q: the group's whole field. On a group with coverage winners-only or partial, the event's winners or partial list on record, not its field, and every share in the group is null.",
													},
													coverage: {
														...EVENT_COVERAGE_SCHEMA,
														description:
															"by=event only, present only when the event's stored rows are its winners alone (winners-only) or a partial list from a source other than the organizer (partial), which happens only when such rows are all the set holds: its counts describe those rows, the size and mix of its field are unknown, and every share in the group is null.",
													},
													...FACET_COUNT_PROPS,
												},
											},
										},
										winnersVsOthers: {
											type: "object",
											description:
												"Winners against everyone else in the matched set, value by value, most common among winners first. Absent when the set has no winners or no others, or facet=placement, or when the set is only a winners-only or partial event's rows. Incomplete rows left out of the set (meta.warnings) are not among the winners.",
											properties: {
												winnersKnown: { type: "integer" },
												othersKnown: { type: "integer" },
												values: {
													type: "array",
													items: {
														type: "object",
														properties: {
															value: { type: "string" },
															winners: { type: "integer" },
															others: { type: "integer" },
															winnersShare: { type: "number", nullable: true },
															othersShare: { type: "number", nullable: true },
															lift: {
																type: "number",
																nullable: true,
																description:
																	"winnersShare / othersShare: above 1 = more common among winners. null when either share is unknown or zero. Small counts are noise.",
															},
														},
													},
												},
											},
										},
									},
								},
							},
						},
					},
					"400": BUILD_FILTERS_400,
					"503": {
						description:
							"The index could not be built; retry after Retry-After.",
					},
				},
			},
		},
		"/api/hackathons/review": {
			get: {
				operationId: "reviewSubmission",
				tags: ["Hackathons"],
				summary: "Review a hackathon project from its GitHub or DoraHacks link",
				description:
					"Feedback on one Stellar hackathon submission from its GitHub repo or DoraHacks link, no sign-in: its stored facts (Stellar packages, category, repo activity after the event, the directory project it became with status and SCF funding), checks that each state a fact (ok null = could not be checked), the submissions closest in meaning, and the SCF pitch view (live round, funded peers, competitors, prior art). hackathon=<slug> adds its judging criteria with the repo's evidence, read live, even for a repo not stored. Evidence, not a verdict. For an idea with no link → use vetIdea or scfPitch.",
				"x-routing": {
					purpose:
						"Get feedback on your own hackathon project before you apply to SCF or submit it: what the evidence shows, what is missing, who built close to it, and who is funded.",
					keywords: [
						"review my project",
						"feedback on my project",
						"my hackathon project",
						"my submission",
						"what's weak",
						"what is missing",
						"before I apply",
						"apply to SCF",
						"github link",
						"dorahacks link",
						"is my project ready",
						"what will judges find",
					],
					useWhen: [
						"here is my hackathon project (a GitHub or DoraHacks link): what is weak about it",
						"what is missing before I apply to SCF with this project",
						"who built something close to my submission, and did they win",
						"my repo for [event]: what evidence will the judges find for each criterion",
					],
					notFor: [
						"an idea with no link -> vetIdea / scfPitch",
						"a repo's own trust signals outside hackathons -> getRepoTrust",
						"one submission's full write-up only -> getHackathonSubmission",
						"an event's judging criteria or rules with no repo -> getHackathon",
					],
					exampleQuestions: [
						"Here is my hackathon project: github.com/rajkaria/toll. What's weak about it before I apply to SCF?",
						"Review my Stellar hackathon submission: dorahacks.io/buidl/42585.",
					],
				},
				parameters: [
					{
						name: "link",
						in: "query",
						required: true,
						description:
							"The submission's GitHub repo (owner/name or its URL) or its DoraHacks link or id. A repo submitted more than once resolves to its placed entry, then the newest. With hackathon, a GitHub repo with no stored submission is read live instead of answering 404.",
						schema: { type: "string" },
					},
					{
						name: "hackathon",
						in: "query",
						required: false,
						description:
							"An event whose judging criteria Scout holds as data. Adds review.judging: each of the event's criteria, in its record's words, with the evidence a judge would find in the repo, or checkable false with the reason (decks, videos, submission answers and intake goals are not read). The repo is read live from GitHub at its default branch's newest commit: read-only, inside 4 seconds, cached 5 minutes per repo, at most 20 such requests a minute per IP address (a partner key has its own tier), and never past a repo that is not public. One caller may spend at most a quarter of a server's hourly live-read budget; past it, its reads answer could-not-check. Any other value answers 400 with validHackathons.",
						schema: { type: "string", enum: [...JUDGED_EVENT_SLUGS] },
					},
				],
				responses: {
					"200": {
						description: "The review.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												note: { type: "string" },
											},
										},
										review: {
											type: "object",
											properties: {
												link: { type: "string" },
												resolvedBy: {
													type: "string",
													enum: [...REVIEW_RESOLVED_BY],
												},
												otherSubmissionsOfRepo: {
													type: "integer",
													description:
														"Other stored submissions of the same repo, not reviewed here.",
												},
												submission: BUILD_DETAIL_SCHEMA,
												checks: {
													type: "array",
													description:
														"Mechanical checks over the submission's own facts, each a finding with its evidence. Not dated per item: the submission's own read dates (stackReadAt, activityCheckedAt, writeUpReadAt, project.factsReadAt) date them.",
													items: {
														type: "object",
														properties: {
															id: {
																type: "string",
																enum: [...REVIEW_CHECK_IDS],
															},
															ok: {
																type: "boolean",
																nullable: true,
																description:
																	"true = in place; false = missing or a warning sign; null = could not be checked, never a no.",
															},
															finding: { type: "string" },
														},
													},
												},
												similar: {
													type: "object",
													description:
														"The stored submissions closest in meaning to this one, by its own embedding.",
													properties: {
														checked: {
															type: "boolean",
															description:
																"false = search by meaning could not run: unknown, not 'nothing similar'.",
														},
														builds: {
															type: "array",
															items: {
																type: "object",
																properties: {
																	id: { type: "string" },
																	name: { type: "string" },
																	hackathon: { type: "string" },
																	isWinner: { type: "boolean" },
																	placement: { type: "string", nullable: true },
																	winnerSource: BUILD_WINNER_SOURCE_SCHEMA,
																	entryBasis: BUILD_ENTRY_BASIS_SCHEMA,
																	similarity: { type: "number" },
																	project: BUILD_PROJECT_SCHEMA,
																},
															},
														},
													},
												},
												categoryContext: {
													type: "object",
													nullable: true,
													description:
														"How crowded the submission's top category is across every stored submission of events whose full listing is stored: a winners-only event's winners and a partial event's list are left out, so no share mixes them in. null when it has no confident category or is not categorized yet; categoryNote says which.",
													properties: {
														type: { type: "string", enum: [...PROJECT_TYPES] },
														submissions: { type: "integer" },
														winners: { type: "integer" },
														shareOfSubmissions: {
															type: "number",
															nullable: true,
															description: "submissions / outOf.",
														},
														outOf: {
															type: "integer",
															description:
																"The share's denominator: the stored submissions in this scope (events whose full listing is stored) that have a category read, a confident type or none.",
														},
														uncategorized: {
															type: "integer",
															description:
																"The stored submissions in this scope not categorized yet, outside outOf.",
														},
													},
												},
												eventCategories: {
													type: "array",
													description:
														"The submission's category within each event it entered, counted by analyzeHackathonSubmissions' category facet over that event's stored submissions: one entry per event, served even when the submission has no confident category of its own (thisCategory null). categories are the event's five largest, most submissions first. An event whose stored rows are its winners only, or whose winners are published in part, keeps its counts with every share null and submissions, categorized and uncategorized null, and note says why.",
													items: {
														type: "object",
														properties: {
															hackathon: {
																type: "string",
																description: "The event's slug.",
															},
															title: { type: "string" },
															submissions: {
																type: "integer",
																nullable: true,
																description:
																	"The event's stored submissions; null when its rows are incomplete (note).",
															},
															categorized: {
																type: "integer",
																nullable: true,
																description:
																	"Of those, the ones with a category read (a confident type or none): every share's denominator.",
															},
															uncategorized: {
																type: "integer",
																nullable: true,
																description:
																	"Of those, the ones not categorized yet.",
															},
															categories: {
																type: "array",
																items: {
																	type: "object",
																	properties: {
																		type: { type: "string" },
																		submissions: { type: "integer" },
																		winners: { type: "integer" },
																		share: {
																			type: "number",
																			nullable: true,
																			description:
																				"submissions / categorized; null over incomplete rows.",
																		},
																	},
																},
															},
															thisCategory: {
																type: "object",
																nullable: true,
																description:
																	"This submission's top category in the event; null when it has no confident category (categoryNote says why).",
																properties: {
																	type: { type: "string" },
																	submissions: { type: "integer" },
																	winners: { type: "integer" },
																	share: { type: "number", nullable: true },
																},
															},
															note: {
																type: "string",
																description:
																	"Present only when the event's rows are incomplete: why its size and shares are not served.",
															},
														},
													},
												},
												categoryNote: {
													type: "string",
													nullable: true,
													description:
														"Why categoryContext is null: the submission has no confident category (uncertain, not missing), or it is not categorized yet. null when categoryContext is served.",
												},
												pitch: SCF_PITCH_REPORT_SCHEMA,
												...REVIEW_JUDGING_PROPERTIES,
											},
										},
									},
								},
							},
						},
					},
					"400": {
						description:
							"No link, a parameter other than link and hackathon, or a hackathon value whose judging criteria Scout does not hold (validHackathons lists those it does).",
					},
					"404": {
						description:
							"No stored submission matches the link (not proof it was never submitted). With hackathon, a GitHub repo link answers 404 only when no public repo answers there (it does not exist or is private).",
					},
					"429": {
						description:
							"With hackathon, this caller's window (20 a minute per IP address, per server instance; a partner key has its own tier) is spent; Retry-After says when to retry.",
					},
					"503": {
						description:
							"The store did not answer, including the read of the submission's events' winners that decides `award` and `awardCategory`; retry.",
					},
				},
			},
		},
		"/api/builders": {
			get: {
				operationId: "getBuilders",
				tags: ["Builders"],
				summary: "Search Stellar builders",
				description:
					"The Stellar PEOPLE directory: builder profiles synced from Stellar Passport (bio, role, location, shipped projects[]), searchable by `q`/`skill` and `location`. Use to find a person to recruit, hire, or collaborate with. Not for the company/product behind a project ('who built X') → use searchProjects. Profiles carry NO populated SCF-tier/award data.",
				"x-routing": {
					purpose:
						"Find Stellar builders (people) by skill, location, or shipped projects: recruiting/hiring.",
					keywords: [
						// sls-052: stack+role/seniority question family
						"developers",
						"devs",
						"engineers",
						"contributors",
						"experienced",
						"senior",
						"hire",
						"typescript",
						"javascript",
						"frontend",
						"backend",
						"smart contract developer",
						"builder",
						"builders",
						"developer",
						"developers",
						"devs",
						"engineers",
						"contributors",
						"teammate",
						"collaborator",
						"hire",
						"recruit",
						"person",
						"people",
						"profiles",
						"passport",
						"location",
						"lagos",
						"latam",
						"latin america",
						"india",
						"africa",
						"asia",
						"europe",
						"rust",
						"soroban",
					],
					useWhen: [
						"find developers by stack + role/seniority (e.g. experienced Rust Soroban devs)",
						"find me a teammate/collaborator who has shipped X",
						"Stellar devs in [place] who've done Soroban / 'Rust builders to hire' / 'builders in LatAm working on payments'",
						"who can I hire for an anchor build: you want a PERSON to contact",
						"filter/find PEOPLE by region (Latin America, India, Africa, Asia, Europe) or by stack",
					],
					notFor: [
						"a funded project/product or 'who built X (the company)' -> searchProjects",
						"the GitHub repo/code itself -> searchRepos",
						"ecosystem-wide dev counts/activity stats -> getLeaderboard",
						"paid work / jobs / bounties FOR a contributor (worker side, not who-to-hire) -> getRfps",
						"SCF-tier or award-track filtering (unsupported; no SCF-tier data exists on profiles; the never-populated `scfTier` response field was removed in 1.7.19; a project's award history) -> searchProjects",
					],
					exampleQuestions: [
						"Who are experienced Rust Soroban devs I could work with?",
						"Find experienced Soroban devs I could reach out to",
						"Rust builders to hire in LatAm working on payments",
						"Who in Lagos has shipped a Stellar project?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						description:
							"Free-text filter over bio / role / projects (accepts `skill`/`tech` as aliases)",
						schema: { type: "string" },
					},
					{
						name: "location",
						in: "query",
						description:
							"Filter by location substring (e.g. 'Lagos', 'Brazil')",
						schema: { type: "string" },
					},
					{
						name: "skill",
						in: "query",
						description: "Filter by skill/tech mentioned in bio",
						schema: { type: "string" },
					},
					{ $ref: "#/components/parameters/limit" },
					{ $ref: "#/components/parameters/offset" },
					{ $ref: "#/components/parameters/fields" },
				],
				responses: {
					"503": {
						description:
							"A read failed and the page would have been empty: an outage, NOT an empty result. Retry after Retry-After. A read that fails while rows can still be served answers 200 with meta.partial true instead.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending.",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
					"200": {
						description: "Builder list",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/Meta" },
												{
													type: "object",
													properties: {
														matchMode: {
															type: "string",
															enum: ["all", "expanded"],
															description:
																"How rows matched q: expanded = matched via synonym/stem expansion of the query terms (verify relevance for niche terms); all = no text query.",
														},
														matchModeLabel: { type: "string" },
														warnings: {
															type: "array",
															items: { type: "string" },
															description:
																"THIS OPERATION ONLY: unknown query parameters are rejected with 400 here, so `warnings` never reports them. It reports a TRUNCATED code-language pass instead: the owned-repo roster behind `match.basis: 'code-language'` is read in pages up to a ceiling, and when the match count exceeds it the warning names how many repos were read of how many matched, so a missing builder reads as 'capped', never as 'not found'. A lookup that failed outright says so too (results are then prose-only).",
														},
														matchBasis: {
															type: "string",
															description:
																"What a skill match IS: free-text hits over profile + project prose = candidate discovery, NOT verified experience/seniority/availability. Read each row's `match` for where the query hit, and `codeEvidence` for repository-backed facts.",
														},
													},
												},
											],
										},
										builders: {
											type: "array",
											items: { $ref: "#/components/schemas/Builder" },
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/people": {
			get: {
				operationId: "getPeople",
				tags: ["Builders"],
				summary: "SDF team / people index",
				description:
					"The Stellar Development Foundation org/people index: leadership, board of directors, and advisors (name → role → org), quoted from stellar.org/foundation/team with provenance. Use for 'who is <person>', 'what is <person>'s role at SDF', 'who leads <area>', 'who's on the SDF board'. Distinct from getBuilders (GitHub-contributor profiles); an SDF VP or board member is NOT a 'builder'. Not for doc/spec authorship → use searchResearch.",
				"x-routing": {
					purpose:
						"Look up a named person on the SDF roster (leadership / board / advisors) and their current role/affiliation.",
					keywords: [
						"who is",
						"role",
						"title",
						"leadership",
						"executive",
						"ceo",
						"cto",
						"cfo",
						"chief",
						"vp",
						"vp of ecosystem",
						"board",
						"board of directors",
						"director",
						"advisor",
						"advisors",
						"sdf team",
						"stellar development foundation team",
						"founder",
						"staff",
						"person",
						"people",
					],
					useWhen: [
						"who is <person> / what is <person>'s role at SDF",
						"who leads ecosystem / product / engineering at the SDF",
						"who sits on the SDF board of directors or advisory board",
						"a named SDF staffer or leader that getBuilders (GitHub contributors) doesn't cover",
					],
					notFor: [
						"a GitHub-contributor / builder to hire -> getBuilders",
						"who authored a doc/spec/blog post -> searchResearch",
						"a funded project/product or 'who built X (the company)' -> searchProjects",
					],
					exampleQuestions: [
						"Who is Justin Rice and what does he do at SDF?",
						"Who is the SDF Chief Scientist?",
						"Who's on the Stellar Development Foundation board of directors?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						description:
							"Name / role / org text filter (e.g. 'justin rice', 'ecosystem', 'openai'). All tokens must match.",
						schema: { type: "string" },
					},
					{
						name: "section",
						in: "query",
						description:
							"Restrict to one roster section. Accepts 'Leadership', 'Board of directors', 'Advisors' (and aliases 'board'/'advisor').",
						schema: { type: "string" },
					},
					{ $ref: "#/components/parameters/limit" },
					{ $ref: "#/components/parameters/offset" },
				],
				responses: {
					"200": {
						description: "SDF roster",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/Meta" },
												{
													type: "object",
													properties: {
														matchMode: {
															type: "string",
															enum: ["all", "filtered"],
															description:
																"How rows matched q: filtered = rows contain the query terms literally; all = no text query (structured filters only).",
														},
														matchModeLabel: { type: "string" },
														advisory: EMPTY_PAGE_ADVISORY_SCHEMA,
														source: {
															type: "string",
															description:
																"The roster page each row is quoted from (stellar.org/foundation/team).",
														},
														docKind: {
															type: "string",
															nullable: true,
															enum: ["spec", "guide", "article", "data"],
															description:
																"Doc class, stamped deterministically at ingest: spec = canonical (CAPs/SEPs/papers/audits; old AND authoritative), guide = staleness-sensitive instructional content, article = dated commentary, data = structured datasets. Null = ingested before 2026-08-13.",
														},
														docVersionStatus: {
															type: "string",
															nullable: true,
															description:
																"SDK-version verdict for version-bearing content via the same dated table repos use: current | supported | deprecated (e.g. a guide showing wasm32-unknown-unknown is deprecated regardless of crawl recency). Null = the chunk names no version signal; honest absence, never unknown.",
														},
														observedAt: {
															type: "string",
															description:
																"Date the roster was last observed from the source (YYYY-MM-DD).",
														},
														sections: {
															type: "array",
															items: { type: "string" },
															description:
																"Distinct roster sections present (Leadership, Board of directors, Advisors).",
														},
														matchBasis: {
															type: "string",
															description:
																"This is an org/people reference index, NOT a builder/contributor index; roster facts, not verified availability.",
														},
													},
												},
											],
										},
										people: {
											type: "array",
											items: { $ref: "#/components/schemas/Person" },
										},
									},
								},
							},
						},
					},
					"400": {
						description:
							"Invalid section value, or an unsupported query parameter.",
					},
				},
			},
		},
		"/api/partners": {
			get: {
				operationId: "getPartners",
				tags: ["Partners"],
				summary: "List ecosystem partners",
				description:
					"Published Stellar ecosystem partner directory; service providers a builder hires or integrates: anchors, on and off ramps (fiat on-ramp/off-ramp providers), KYC, infrastructure, tooling, protocols, wallets, audit firms. Partner-claimed facts ride WITH system-verified signals + `freshness` (down-rank/skip `excludeFromMatching`). Filter by `type`/`sector`/`region`/`ramps`/`accepting`/`q`. Not for built products/projects → use searchProjects.",
				"x-routing": {
					purpose:
						"Directory of hireable/integratable ecosystem partners with verified activity signals.",
					keywords: [
						"audit firms",
						"auditors",
						"who can audit my contract",
						"on-ramp providers",
						"off-ramp providers",
						"KYC providers",
						"find a partner",
						"find partner",
						"who can i work with",
						"integration partner",
						"partner",
						"partners",
						"anchor",
						"anchors",
						"on-ramp",
						"off-ramp",
						"ramps",
						"audit",
						"audit firm",
						"auditor",
						"infrastructure",
						"tooling",
						"protocol",
						"wallet",
						"legal",
						"agency",
						"integration",
						"service provider",
						"region",
						"sector",
						"corridor",
						"accepting clients",
					],
					useWhen: [
						"'who should audit my Soroban contract' (type=audit-firm)",
						"find an anchor or on/off-ramp in {region}",
						"partner discovery for an integration",
						// THE TIEBREAKER. Both this operation and searchProjects
						// declared ramp vocabulary — on-ramp / off-ramp / ramps /
						// anchors here, anchors / on-off-ramps there — with nothing in
						// either notFor to break the tie, so "on and off ramps for
						// Stellar payments" was contested by construction. The split
						// follows the data: 24 anchor-typed partners here (2026-09-02
						// audit moved 5 non-ramp rows off "anchor" — 3 asset-issuer, 1
						// wallet, 1 infrastructure), 9 of them with rampTypes populated,
						// against 42 type=Anchor projects in the directory. Direction and
						// corridor are the facts only this side holds; the roster is
						// larger on the other.
						"which anchors on-ramp vs off-ramp, and in which corridor; rampTypes lives here, not on the project row",
						// 2026-09-05 routing battery (T3): partner rows carry `seps`
						// (SEP-6 / SEP-24 / SEP-31, read from stellar.toml), but no field
						// said "implement" or "SEP-24", so the question gated out.
						"which anchors implement SEP-24 / SEP-6 / SEP-31; `seps` is read from each partner's stellar.toml (null = not fetched, [] = none implemented)",
					],
					notFor: [
						"projects/products that were BUILT -> searchProjects",
						"the people who build them -> getBuilders",
						"SCF grant briefs -> getRfps",
					],
					exampleQuestions: [
						"Who can audit my Soroban contract?",
						"Find a USDC off-ramp partner in Mexico",
						"Which anchors implement SEP-24?",
					],
				},
				parameters: [
					{
						name: "type",
						in: "query",
						description:
							"Filter by partner type. on-off-ramp also takes anchors whose rampTypes record a ramp (most ramp providers are typed anchor); an anchor with no ramp recorded is left out and a meta.warnings line says so, so type=anchor is the full anchor list.",
						schema: {
							type: "string",
							enum: [...PARTNER_TYPES],
						},
					},
					{
						name: "sector",
						in: "query",
						description:
							"Filter by sector served (defi, payments, rwa, stablecoins, …)",
						schema: { type: "string" },
					},
					{
						name: "region",
						in: "query",
						description:
							'Filter by region served: a closed vocabulary of continents/blocs. Labels and case normalise ("North America" → north-america); values outside the vocabulary return 400 with `validRegions`. A country or currency is NOT a region: put it in q (e.g. ?q=nigeria); coverage.countries is matched from query text.',
						schema: {
							type: "string",
							enum: [
								"global",
								"north-america",
								"latam",
								"europe",
								"africa",
								"mena",
								"asia",
								"oceania",
							],
						},
					},
					{
						// Param-level doc ONLY — op description deliberately untouched
						// (downstream routing catalogs diff op descriptions).
						name: "ramps",
						in: "query",
						description:
							"Filter by fiat-ramp capability: `on-ramp` (fiat → Stellar), `off-ramp` (Stellar → fiat), or `on-ramp,off-ramp` to require both. Unknown values return 400 with `validRamps`. Combine with `region`/`q` for corridor lookups (e.g. ramps=on-ramp&q=mexico).",
						schema: { type: "string", example: "on-ramp" },
					},
					{
						name: "accepting",
						in: "query",
						description:
							"1 = only partners currently accepting new clients; 0 = only partners NOT accepting (an empty page here is the honest answer when every published partner accepts). Omit for no filter. `meta.filters.accepting` echoes the applied value, null when omitted.",
						schema: { type: "string", enum: ["1", "0"] },
					},
					{
						// Param-level doc ONLY — the operation description above is
						// deliberately untouched (downstream routing catalogs diff
						// op descriptions; param additions are neutral).
						name: "all",
						in: "query",
						description:
							"Set to 1 to bypass the directory quality bar. By default results include only complete, non-archived profiles (tagline + a contact path), pilot partners first; all=1 returns every published partner including placeholder-thin profiles.",
						schema: { type: "string", enum: ["1"] },
					},
					{ $ref: "#/components/parameters/q" },
					{ $ref: "#/components/parameters/limit" },
					{ $ref: "#/components/parameters/fields" },
				],
				responses: {
					"200": {
						description: "Partner directory",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/PartnersResponse" },
							},
						},
					},
				},
			},
		},
		"/api/partners/{slug}": {
			get: {
				operationId: "getPartner",
				"x-routing": {
					purpose: "The full public profile of one partner, by slug.",
					keywords: [
						"partner profile",
						"partner details",
						"partner by slug",
						"this partner",
						"partner contact",
						"partner services",
						"partner regions",
						"partner freshness",
					],
					useWhen: [
						"you already know the partner's slug (from getPartners) and need the full profile: services, sectors, regions, docs, contact, freshness",
					],
					exampleQuestions: [
						"Show me the full profile for partner X",
						"What services and regions does partner X cover?",
					],
					notFor: [
						"discovering or listing partners -> getPartners",
						"ranking partners against a need -> matchPartners",
					],
				},
				tags: ["Partners"],
				summary: "Get one partner's full profile",
				description:
					"Full published profile for one partner by slug, including verified signals + freshness. 404 for unknown or unpublished slugs. **Use when:** you already know a partner's slug (from /api/partners) and need their full public profile: services, sectors, regions, docs, contact, freshness. **Not for:** discovering partners for a need → use /api/partners with ?type/?sector/?region/?q; a project/product rather than a service provider → use /api/projects/search.",
				parameters: [
					{
						name: "slug",
						in: "path",
						required: true,
						description: "Partner slug",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "Partner profile",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"One partner's full profile (previously an opaque object).",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
											},
										},
										partner: { $ref: "#/components/schemas/Partner" },
									},
								},
							},
						},
					},
					"404": {
						description: "Partner not found or not published",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ErrorResponse" },
							},
						},
					},
				},
			},
		},
		"/api/partners/match": {
			post: {
				operationId: "matchPartners",
				// Only reads published partners and ranks them; writes nothing
				// beyond the usage log every route keeps.
				"x-side-effecting": false,
				"x-routing": {
					purpose:
						"Rank published partners against a plain-language builder need, each with a one-line reason.",
					keywords: [
						"which partner should I use",
						"best partner for",
						"match partners",
						"partner recommendation",
						"find a partner for",
						"who can help me with",
						"rank partners",
						"provider for my use case",
						"off-ramp provider for",
						"which provider fits",
					],
					useWhen: [
						"a builder describes a need in plain language (corridor, SEP, service) and wants the published partners ranked by fit",
					],
					exampleQuestions: [
						"Which partner is the best fit for a USDC off-ramp in Mexico with SEP-24?",
						"Who should I work with for KYC in Brazil?",
					],
					notFor: [
						"browsing all partners -> getPartners",
						"one known partner's profile -> getPartner",
					],
				},
				tags: ["Partners"],
				summary: "AI-rank partners against a plain-language need",
				description:
					"Describe a builder need in plain language (e.g. 'I need a USDC off-ramp in Mexico with SEP-24') and get the published partners RANKED by fit, each with a one-line reason. Grounded: only real published partners are ranked; nothing is invented. Requires the service to have AI configured; returns 503 `unavailable:true` otherwise (fall back to GET /api/partners filters). **Use when:** an agent needs a scored shortlist for a concrete integration need. **Not for:** browsing the full directory → GET /api/partners; interactive human chat → the /partners/chat page (backed by /api/partners/assistant).",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								required: ["need"],
								properties: {
									need: {
										type: "string",
										maxLength: 2000,
										description:
											"The builder's need, in plain language, up to 2,000 characters.",
									},
									type: {
										type: "string",
										enum: [...PARTNER_TYPES],
										description:
											"Rank only partners of this type; any other value answers 400 with validTypes.",
									},
									sector: {
										type: "string",
										description:
											"Rank only partners whose recorded sectors contain this text.",
									},
									region: {
										type: "string",
										description:
											"Rank only partners whose recorded regions contain this text.",
									},
									limit: {
										type: "integer",
										minimum: 1,
										maximum: 10,
										default: 5,
										description:
											"Most matches to return, 1 to 10 (default 5); out-of-range values are clamped.",
									},
								},
							},
						},
					},
				},
				responses: {
					"200": {
						description: "Ranked matches with reasons",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"AI partner matches for a stated need (previously opaque).",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												model: { type: "string" },
												candidatesConsidered: {
													type: "integer",
													description: "The denominator behind the matches.",
												},
												note: { type: "string" },
											},
										},
										need: { type: "string" },
										matches: {
											type: "array",
											items: {
												type: "object",
												properties: {
													partner: {
														type: "object",
														description: "The matched partner row.",
														properties: {
															slug: { type: "string" },
															name: { type: "string" },
															partnerType: { type: "string" },
															tagline: { type: "string", nullable: true },
															websiteUrl: { type: "string", nullable: true },
															acceptingClients: {
																type: "boolean",
																nullable: true,
															},
															sectors: {
																type: "array",
																nullable: true,
																items: { type: "string" },
																description:
																	"Curated sectors; NULL = none recorded (UNKNOWN).",
															},
															regions: {
																type: "array",
																nullable: true,
																items: { type: "string" },
																description:
																	"Curated coverage regions; NULL = none recorded (UNKNOWN).",
															},
															freshness: {
																type: "object",
																properties: {
																	status: { type: "string" },
																},
															},
															url: {
																type: "string",
																description: "Public profile page.",
															},
														},
													},
													score: {
														type: "number",
														description:
															"Relevance of this partner to the need.",
													},
													reason: {
														type: "string",
														description: "Why it matched: safe to surface.",
													},
												},
											},
										},
										summary: { type: "string", nullable: true },
									},
								},
							},
						},
					},
					"400": {
						description:
							"The body is not JSON, `need` is missing, blank or longer than 2,000 characters, or `type` names no partner type; then validTypes lists every type it accepts.",
						content: {
							"application/json": {
								schema: {
									allOf: [
										{ $ref: "#/components/schemas/ErrorResponse" },
										{
											type: "object",
											properties: {
												validTypes: {
													type: "array",
													items: { type: "string" },
													description:
														"Present only when type was unknown: every partner type the field accepts.",
												},
											},
										},
									],
								},
							},
						},
					},
					"422": errorBody(
						"The model declined to rank this need: rephrase it, or use GET /api/partners filters.",
					),
					"429": rateLimited429(true),
					"502": modelFailed502("rank with GET /api/partners filters"),
					"500": unexpected500,
					"503": {
						description:
							"Two cases, told apart by the body. unavailable true: the AI path is off (no model is configured, or the provider refuses our request or account); a resend does not help, so no Retry-After is sent: use GET /api/partners filters. retryAfterSeconds: the partner directory could not be read, an outage and NOT a claim that no partner matches; resend after Retry-After.",
						headers: {
							"Retry-After": {
								description:
									"Only when the directory read failed: seconds to wait, the same number as retryAfterSeconds.",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: {
									oneOf: [
										AI_UNAVAILABLE_SCHEMA,
										{ $ref: "#/components/schemas/RetryableError" },
									],
								},
							},
						},
					},
				},
			},
		},
		"/api/partners/assistant": {
			post: {
				operationId: "partnerAssistant",
				"x-side-effecting": true,
				tags: ["Partners"],
				summary: "Conversational partner concierge (find OR get listed)",
				description:
					"Chat backend for /partners/chat. Send the running message history; intent-routed: a builder need returns real matched partners in `matches[]` (never hallucinated), a company describing itself gets interviewed (`canList:true` → offer profile extraction). Returns `{reply, matches?, intent, canList}`; 503 without AI. Not for one-shot programmatic ranking → use matchPartners.",
				"x-routing": {
					purpose:
						"Conversational partner concierge: find partners or start a get-listed flow. Matches are deterministically searched; surfaced partners are logged as leads for the weekly partner digest.",
					keywords: [
						"chat",
						"concierge",
						"conversation",
						"assistant",
						"find a partner",
						"get listed",
						"interview",
						"leads",
					],
					useWhen: ["building a conversational partner-finding UX"],
					notFor: [
						"one-shot programmatic ranking -> matchPartners",
						"browsing the directory -> getPartners",
					],
					exampleQuestions: [
						"(chat turn) I need a SEP-24 anchor in Brazil, who should I talk to?",
					],
				},
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								required: ["messages"],
								properties: {
									messages: {
										type: "array",
										description: "Chat turns, oldest first",
										items: {
											type: "object",
											required: ["role", "content"],
											properties: {
												role: { type: "string", enum: ["user", "assistant"] },
												content: { type: "string" },
											},
										},
									},
								},
							},
						},
					},
				},
				responses: {
					"200": {
						description: "Assistant reply (+ matches when a need was searched)",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"One assistant turn, plus any partners it grounded the answer in.",
									properties: {
										reply: {
											type: "string",
											description: "The assistant's next message, plain text.",
										},
										matches: {
											type: "array",
											description:
												"Partners referenced in the reply: present only when the turn actually grounded on directory rows.",
											items: {
												type: "object",
												description: "A public partner record.",
												properties: {
													slug: { type: "string" },
													name: { type: "string" },
													partnerType: { type: "string" },
													tagline: { type: "string", nullable: true },
													description: {
														type: "string",
														nullable: true,
														description:
															"Truncated (≤180 chars): card fallback when tagline is empty.",
													},
													websiteUrl: { type: "string", nullable: true },
													acceptingClients: {
														type: "boolean",
														nullable: true,
													},
													sectors: {
														type: "array",
														nullable: true,
														items: { type: "string" },
														description:
															"Curated sectors; NULL = none recorded (UNKNOWN, never 'serves no sector').",
													},
													regions: {
														type: "array",
														nullable: true,
														items: { type: "string" },
														description:
															"Curated coverage regions; NULL = none recorded (UNKNOWN, never 'covers nowhere').",
													},
													assets: {
														type: "array",
														nullable: true,
														items: { type: "string" },
														description:
															"Asset codes (USDC, EURC, …) from stellar.toml CURRENCIES. NULL = no read is recorded (tomlSourceUrl and tomlFetchedAt are not both set): UNKNOWN, and a curated code is never served here.",
													},
													seps: {
														type: "array",
														nullable: true,
														items: { type: "string" },
														description:
															"SEP standards implemented (sep-6, sep-24, sep-31), read from stellar.toml. NULL = no read is recorded; [] = a recorded read declares none.",
													},
													tomlSourceUrl: { type: "string", nullable: true },
													tomlFetchedAt: { type: "string", nullable: true },
													rampTypes: {
														type: "array",
														nullable: true,
														items: { type: "string" },
														description:
															"Fiat ramps (on-ramp / off-ramp): confirmed from the transfer server during a stellar.toml read, or entered by a curator. NULL = none recorded (UNKNOWN).",
													},
													country: { type: "string", nullable: true },
													contactable: {
														type: "boolean",
														description:
															"True when the partner has a direct contact path (email or channel).",
													},
													logoUrl: { type: "string", nullable: true },
													freshness: { type: "string" },
													url: {
														type: "string",
														description: "Public profile page.",
													},
												},
											},
										},
										intent: {
											type: "string",
											nullable: true,
											description:
												"What the assistant judged the caller is trying to do.",
										},
										canList: {
											type: "boolean",
											description:
												"Whether the caller is eligible to submit a listing from here.",
										},
										directoryUnavailable: {
											type: "boolean",
											description:
												"Present and true only when no partner search this turn could read the directory: matches is absent and the reply did not ground on directory rows. An outage, NOT an empty result: resend later, or browse GET /api/partners.",
										},
									},
								},
							},
						},
					},
					"400": errorBody(
						"The body is not JSON, or `messages` holds no usable chat turn.",
					),
					"429": rateLimited429(true),
					"502": modelFailed502("browse GET /api/partners"),
					"500": unexpected500,
					"503": aiUnavailable503("browse /partners or use the listing form"),
				},
			},
		},
		"/api/partners/onboard": {
			post: {
				operationId: "partnerOnboard",
				// Part of the get-listed flow (feeds submit-listing), not an agent
				// research call — same class as assistant/submit-listing, and the
				// skill reference guard skips side-effecting ops on purpose.
				"x-side-effecting": true,
				tags: ["Partners"],
				summary: "AI onboarding helpers: interview chat + profile extraction",
				description:
					"Two modes for the get-listed flow. `{mode:'chat', messages}` → interview-style reply for a company describing itself. `{mode:'extract', messages}` → structures the transcript into partner-profile `fields` (tagline, services, sectors, regions, contact…; null where nothing was stated; nothing invented). 503 `unavailable:true` without AI configured. **Use when:** turning a get-listed conversation into structured profile fields (then submit via POST /api/partners/submit-listing). **Not for:** finding partners → /api/partners/match or /assistant.",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								required: ["mode", "messages"],
								properties: {
									mode: { type: "string", enum: ["chat", "extract"] },
									messages: {
										type: "array",
										items: {
											type: "object",
											required: ["role", "content"],
											properties: {
												role: { type: "string", enum: ["user", "assistant"] },
												content: { type: "string" },
											},
										},
									},
								},
							},
						},
					},
				},
				responses: {
					"200": {
						description: "`{reply}` (chat mode) or `{fields}` (extract mode)",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"mode=chat returns the next assistant turn; mode=extract returns structured partner-owned profile fields. The extract schema contains ONLY partner-owned manual fields; a verified/auto field can never be emitted here, and nothing is written by this endpoint.",
									properties: {
										reply: {
											type: "string",
											nullable: true,
											description: "mode=chat: the next assistant turn.",
										},
										fields: {
											type: "object",
											nullable: true,
											description:
												"mode=extract: partner-owned fields only (served as `fields`, not `profile`). A null value means the partner did not say it; never a fabricated specific.",
											properties: {
												partnerType: {
													type: "string",
													nullable: true,
													description:
														"One of: anchor | on-off-ramp | infrastructure | tooling | protocol | wallet | audit-firm | legal | agency | asset-issuer | other. Null when genuinely unclear from the transcript.",
												},
												tagline: { type: "string", nullable: true },
												description: { type: "string", nullable: true },
												services: {
													type: "array",
													items: { type: "string" },
													description:
														"Granular lowercase hyphenated service tags (e.g. 'usdc-off-ramp-mexico').",
												},
												sectors: {
													type: "array",
													items: { type: "string" },
												},
												regions: {
													type: "array",
													items: { type: "string" },
												},
												acceptingClients: {
													type: "boolean",
													nullable: true,
												},
												typicalEngagement: {
													type: "string",
													nullable: true,
												},
												leadTime: { type: "string", nullable: true },
												pricingModel: { type: "string", nullable: true },
												pricingNotes: { type: "string", nullable: true },
												websiteUrl: { type: "string", nullable: true },
												docsUrl: { type: "string", nullable: true },
												githubOrg: { type: "string", nullable: true },
												contactEmail: { type: "string", nullable: true },
												contactChannel: { type: "string", nullable: true },
												responseSla: { type: "string", nullable: true },
											},
										},
									},
								},
							},
						},
					},
					"400": errorBody(
						"The body is not JSON, `mode` is neither chat nor extract, or extract was sent with no transcript.",
					),
					"422": errorBody("The model declined to read this transcript."),
					"429": rateLimited429(true),
					"502": modelFailed502(
						"use the listing form (POST /api/partners/submit-listing)",
					),
					"500": unexpected500,
					"503": aiUnavailable503(
						"use the listing form (POST /api/partners/submit-listing)",
					),
				},
			},
		},
		"/api/partners/submit-listing": {
			post: {
				operationId: "submitPartnerListing",
				"x-side-effecting": true,
				tags: ["Partners"],
				summary: "Submit a new-partner listing (or claim an existing one)",
				description:
					"Submits a company for directory listing. New companies become a DRAFT partner account reviewed by the Stellar Light team before publication (publishing emails the contact an account invite). If the company is already listed, the submission is recorded as a CLAIM REQUEST on the existing profile instead; no duplicates. Returns `{ok:true, mode:'draft'|'claim'}`. Rate-limited; contactEmail becomes the account login. **Use when:** completing a get-listed flow (fields usually come from /api/partners/onboard extract). **Not for:** editing an existing claimed profile → the partner dashboard.",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								required: ["orgName", "contactEmail"],
								properties: {
									orgName: { type: "string", minLength: 2, maxLength: 120 },
									contactEmail: {
										type: "string",
										format: "email",
										description: "Becomes the partner account login",
									},
									fields: {
										type: "object",
										description:
											"Profile fields (typically the /api/partners/onboard extract output). Unknown keys are ignored; enum-checked keys (partnerType, sectors, regions, pricingModel) fall back / are dropped rather than erroring.",
										properties: {
											partnerType: {
												type: "string",
												enum: [...PARTNER_TYPES],
											},
											tagline: { type: "string", maxLength: 140 },
											description: { type: "string", maxLength: 4000 },
											services: {
												type: "array",
												items: { type: "string" },
												description:
													"Lowercase hyphenated service tags the matchmaker matches on.",
											},
											sectors: {
												type: "array",
												items: {
													type: "string",
													enum: [
														"defi",
														"payments",
														"rwa",
														"stablecoins",
														"identity",
														"data",
														"ai",
														"gaming",
														"other",
													],
												},
											},
											regions: {
												type: "array",
												items: {
													type: "string",
													enum: [
														"global",
														"north-america",
														"latam",
														"europe",
														"africa",
														"mena",
														"asia",
														"oceania",
													],
												},
											},
											acceptingClients: { type: "boolean" },
											typicalEngagement: { type: "string", maxLength: 300 },
											leadTime: { type: "string", maxLength: 300 },
											pricingModel: {
												type: "string",
												enum: [
													"free",
													"freemium",
													"subscription",
													"usage-based",
													"fixed",
													"hourly",
													"rev-share",
													"custom",
												],
											},
											pricingNotes: { type: "string", maxLength: 1000 },
											websiteUrl: { type: "string", maxLength: 300 },
											docsUrl: { type: "string", maxLength: 300 },
											githubOrg: { type: "string", maxLength: 100 },
											contactChannel: { type: "string", maxLength: 200 },
											responseSla: { type: "string", maxLength: 200 },
										},
									},
								},
							},
						},
					},
				},
				responses: {
					"200": {
						description: "`{ok:true, mode:'draft'|'claim'}`",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"Submission accepted for review. Admin review is the only gate to publication, so a submission never surfaces publicly on its own.",
									properties: {
										ok: { type: "boolean" },
										mode: {
											type: "string",
											enum: ["draft", "claim"],
											description:
												"draft = a new listing; claim = claiming an existing one.",
										},
									},
								},
							},
						},
					},
					"400": {
						description: "Missing/invalid orgName or contactEmail",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ErrorResponse" },
							},
						},
					},
					"429": rateLimited429(),
					"503": {
						description:
							"The partner store could not be opened: an outage, NOT a judgment of the listing, and nothing was saved. Resend after Retry-After.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending (2).",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
				},
			},
		},
		"/api/rfps": {
			get: {
				operationId: "getRfps",
				tags: ["Funding"],
				summary: "List Stellar RFPs (SCF-funded sponsor briefs)",
				description:
					"Curated Stellar RFPs / sponsor briefs (mirrors /ideas); `open` means the sponsor brief is still soliciting; it does NOT prove the SCF proposal window accepts submissions today (check meta.scfRound.submissionWindow + currentPhase for that). Closed briefs are past rounds. Response carries open/closed counts, the activeQuarter, and the live SCF round + submission window (`meta.scfRound`). Answers 'what does the ecosystem want built' and where the paid work is: jobs, bounties, freelance briefs for Stellar contributors. Not for how-to-apply / SCF Handbook knowledge → use searchResearch.",
				"x-routing": {
					purpose:
						"Open/closed Stellar RFPs, sponsor briefs, and the live SCF round submission window.",
					keywords: [
						"rfp",
						"rfps",
						"sponsor brief",
						"briefs",
						"bounty",
						"bounties",
						"grant",
						"grants",
						"scf",
						"funding opportunity",
						"quarter",
						"round",
						"submission deadline",
						"open",
						"closed",
						"kelp",
						"hummingbot",
						// WORKER SIDE. Every term above is written from the funder's
						// vocabulary — rfp, brief, grant, round — and none of "jobs",
						// "freelance" or "paid work" appeared anywhere in this
						// 9,000-line spec. So "jobs bounties and freelance work for
						// Stellar contributors" routed to getBuilders, which answers
						// "who can I hire": it returned a list of people TO the person
						// looking for work, the exact inverse of the intent.
						"jobs",
						"freelance",
						"paid work",
						"where can I earn",
						"get paid to build",
						"contract work",

						"freelance work",
						"work for contributors",
						"jobs for stellar developers",
						"bounties for developers",
						"contributor opportunities",
						"earn by contributing",
						"paid work for contributors",
						"freelance work for stellar contributors",
					],
					useWhen: [
						"what RFPs/bounties/grants match my idea / are open",
						"what is the SCF funding asking for this quarter / what does the ecosystem want built",
						"is there a sponsor brief for X I could get funded to build / where can I get an SCF grant",
						"which SCF round is currently open for submissions and its deadline",
						"whether a past RFP (e.g. the Kelp / Hummingbot one) is closed or can still be applied to; the post-submission review lifecycle",
					],
					notFor: [
						"projects already BUILT/funded -> searchProjects",
						"hackathons + their prizes -> getHackathons",
						"how-to / SCF Handbook / standards knowledge -> searchResearch",
					],
					exampleQuestions: [
						"What RFPs are open this quarter?",
						"Is there a sponsor brief for X I could get funded to build?",
						"Which SCF round is open and when does it close?",
						// 2026-09-05 routing battery (T1): a newcomer asks who "gives
						// out" grants — neither word was in any field.
						"Who gives out grants for building on Stellar?",
						"Which SCF RFPs are open right now?",
					],
				},
				parameters: [
					{
						name: "status",
						in: "query",
						description:
							"`open` = the brief is still soliciting build proposals. It is NOT a fundability claim: whether SCF accepts a submission today depends on meta.scfRound.submissionWindow and currentPhase. `closed` = a prior round, surfaced for context.",
						schema: { type: "string", enum: ["open", "closed"] },
					},
					{
						name: "quarter",
						in: "query",
						description: "Filter by quarter slug (e.g. 'q1-2026')",
						schema: { type: "string" },
					},
					{ $ref: "#/components/parameters/q" },
					{
						name: "category",
						in: "query",
						description:
							"Filter by RFP category (e.g. 'defi', 'payments', 'infrastructure'). An unrecognized value returns 400 with the valid category list.",
						schema: { type: "string" },
					},
					{ $ref: "#/components/parameters/limit" },
					{ $ref: "#/components/parameters/offset" },
				],
				responses: {
					"200": {
						description: "RFP list",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											properties: {
												warnings: {
													type: "array",
													items: { type: "string" },
													description:
														"Present only when the request carried query parameters this endpoint does not read: names them and states the results are NOT filtered by them.",
												},
												activeQuarter: { type: "string" },
												activeQuarterLabel: {
													type: "string",
													description:
														"Human label for activeQuarter (e.g. 'Q3 2026').",
												},
												briefRoster: {
													type: "object",
													description:
														"The official page the open briefs were last checked against, and the day: SCF's RFP Track page, which lists the briefs open now. Each brief's status and counts.open are set by hand from it, so they hold as of checkedOn; a brief SCF opened or dropped since may not be reflected. counts.open 0 means that page named no open brief that day.",
													properties: {
														source: { type: "string", format: "uri" },
														checkedOn: { type: "string", format: "date" },
													},
												},
												quarters: {
													type: "array",
													items: {
														type: "object",
														properties: {
															value: { type: "string" },
															label: {
																type: "string",
																description:
																	"A fixed display name, not dated: it does not change with time.",
															},
														},
													},
													description:
														"Every quarter the quarter filter accepts (value) with its label, oldest first. A quarter can hold no brief yet.",
												},
												categories: {
													type: "array",
													items: {
														type: "object",
														properties: {
															value: { type: "string" },
															label: {
																type: "string",
																description:
																	"A fixed display name, not dated: it does not change with time.",
															},
														},
													},
													description:
														"Every category the category filter accepts (value) with its display label; a category can hold no brief.",
												},
												submitNewBriefAt: {
													type: "string",
													format: "uri",
													description:
														"Where a team submits a NEW brief/idea (the SCF ideas board); hand off here when asked how to propose one.",
												},
												source: { type: "string", format: "uri" },
												generatedAt: { type: "string", format: "date-time" },
												filters: {
													type: "object",
													description:
														"Echo of the filter values this response was computed under (null = not applied).",
													properties: {
														q: { type: "string", nullable: true },
														category: { type: "string", nullable: true },
														quarter: { type: "string", nullable: true },
														status: { type: "string", nullable: true },
														limit: { type: "integer" },
														offset: { type: "integer" },
													},
												},
												counts: {
													type: "object",
													description:
														"total/open/closed count curated BRIEFS only; matched/returned count result ROWS, which also include synthetic scf-round rows, so open=5 with returned=6 is consistent, not a discrepancy. See countBasis.",
													properties: {
														total: { type: "integer" },
														open: { type: "integer" },
														closed: { type: "integer" },
														matched: { type: "integer" },
														returned: { type: "integer" },
														syntheticRounds: {
															type: "integer",
															description:
																"Synthetic scf-round rows in the returned page (rowType 'scf-round').",
														},
													},
												},
												countBasis: {
													type: "string",
													description:
														"Plain-language statement of what each count counts and how to count briefs (filter rowType === 'rfp').",
												},
												scfRound: {
													type: "object",
													description:
														"SCF round identity + submission window (curated; SCF publishes no machine-readable round feed): fields are null when unconfirmed rather than guessed. Always cite asOf alongside answers built on this.",
													properties: {
														currentRound: {
															type: "integer",
															nullable: true,
															description:
																"Scout's current SCF round IDENTITY as of asOf. NOT a claim that submissions are open. A round in Panel Review has a currentRound and a closed window. Read submissionWindow + currentPhase for whether you can submit.",
														},
														currentPhase: {
															type: "string",
															nullable: true,
															description:
																"Where currentRound is in the SCF process as of asOf (e.g. 'Panel Review', 'Submissions Open'). A non-submission phase means an open brief is NOT submittable today.",
														},
														roundsInProgress: {
															type: "array",
															nullable: true,
															description:
																"Every SCF round currently in flight, each with its own phase and deadline; a round can be in Panel Review while the next opens.",
															items: {
																type: "object",
																properties: {
																	round: { type: "integer" },
																	phase: { type: "string", nullable: true },
																	submissionDeadline: {
																		type: "string",
																		nullable: true,
																		description:
																			"ISO date the round stops accepting submissions; a date in the past means closed, not open.",
																	},
																},
															},
														},
														lastConfirmedRound: {
															type: "integer",
															nullable: true,
														},
														lastConfirmedRoundNote: {
															type: "string",
															nullable: true,
														},
														submissionWindow: {
															type: "object",
															properties: {
																opens: {
																	type: "string",
																	format: "date",
																	nullable: true,
																},
																closes: {
																	type: "string",
																	format: "date",
																	nullable: true,
																},
															},
														},
														asOf: { type: "string", format: "date" },
														source: {
															type: "string",
															enum: ["live", "unavailable"],
															description:
																"Whether the live SCF round feed was reachable when this response was built. `live` = the round state below was read from the feed. `unavailable` = the fetch FAILED, so an empty roundsInProgress means WE COULD NOT LOOK, never that no round is open; verify at verifyAt before asserting any negative about round state.",
														},
														verifyAt: { type: "string", format: "uri" },
													},
												},
											},
										},
										rfps: {
											type: "array",
											items: { $ref: "#/components/schemas/Rfp" },
										},
										funding: {
											type: "string",
											description:
												"Funding-context sentence for the whole list. Names the SCF connection without asserting an open submission window; that fact lives in meta.scfRound (submissionWindow, currentPhase, roundsInProgress) and is dated by asOf.",
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/scf-pitch": {
			get: {
				operationId: "scfPitch",
				tags: ["Composite"],
				summary:
					"SCF pitch prep: live round, funded peers, gap, prior art, angles in one call",
				description:
					"The 'help me prep a Stellar Community Fund pitch' composite: LIVE round state (open submissions + deadline, never asserting a negative on fetch failure), the vertical's already-funded ACTIVE projects with recorded award totals (differentiation targets), the vet-idea view (competitors, supply-side gap, prior art), and deterministic pitch angles that each name the fact they stand on. No prose generation. Unknown params 400.",
				"x-routing": {
					purpose:
						"Prepare/ground an SCF grant application: round timing, funded competition, and evidence-based angles.",
					keywords: [
						"scf",
						"scf pitch",
						"community fund",
						"grant application",
						"apply for funding",
						"is a round open",
						"submission deadline",
						"who got funded",
						"pitch my idea",
					],
					useWhen: [
						"'i want to apply to SCF with X: what should the pitch say' (one call)",
						"'is an SCF round open right now and when does it close'",
						"'who already got SCF money in this vertical and how much'",
					],
					notFor: [
						"general idea vetting without the funding lens (vetIdea)",
						"RFP browsing (getRfps) or award history research (searchResearch)",
					],
					exampleQuestions: [
						"Help me prepare my Stellar Community Fund application.",
						"Is an SCF round open now, and who in my vertical already got funded?",
						"What angles should my SCF pitch take for my idea?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						required: true,
						description: "Short idea description, 3-200 chars.",
						schema: { type: "string", minLength: 3, maxLength: 200 },
					},
				],
				responses: {
					"200": {
						description: "The pitch-prep report.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: REPORT_META_SCHEMA,
										report: SCF_PITCH_REPORT_SCHEMA,
									},
								},
							},
						},
					},
					"400": { description: "Missing/too-short q or unknown params." },
					"429": rateLimited429(),
				},
			},
		},
		"/api/hackathon-brief": {
			get: {
				operationId: "hackathonBrief",
				tags: ["Composite"],
				summary:
					"Hackathon brief: vet + starter repos with trust + live contracts + funding + what not to claim, in one call",
				description:
					"One call for a hackathon team's first hour: vet (same as vet-idea: competitors, maturity, gap, judged prior art), builds (prototype-layer prior art, hybrid search), startFrom (top non-archived competitor repos with a trust SUMMARY; full contractInterface at fullReport), liveContracts (verified mainnet contracts for the idea's closest code domain; empty = no verified contract on record, never nothing on mainnet), funding (live SCF round + funded peers), whatNotToClaim (cautions derived from this brief's own facts). No verdicts; rails and RFPs not bundled. Unknown params 400.",
				"x-routing": {
					purpose:
						"ONE call for a hackathon team: is it built, what to fork (with trust), what is live to build against, is there money after, and what the demo must not claim.",
					keywords: [
						"hackathon",
						"hackathon brief",
						"we're at a hackathon",
						"48 hours",
						"what should we build",
						"what should we fork",
						"starting point",
						"starter repo",
						"is this already built",
						"hackmeridian",
						"build brief",
						"what not to claim",
					],
					useWhen: [
						"'we're at HackMeridian and want to build X, where do we start' (one call instead of five)",
						"'give us a brief for a confidential-token payroll idea'",
						"'is this idea taken and what's safe to fork'",
					],
					notFor: [
						"a single question that one lower-level call answers (vetIdea / getRepoTrust / listContracts / scfPitch)",
						"rails: stablecoins and partners are separate calls; open RFPs → getRfps",
						"non-Stellar ideas: vertical will not resolve; say so",
					],
					exampleQuestions: [
						"We have 48 hours at a hackathon to build an x402 paywall. Where do we start?",
						"Give my hackathon team a build brief for a passkey wallet.",
						"Is this hackathon idea taken, and which repo is safe to fork?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						required: true,
						description:
							"Short idea description, 3-200 chars (e.g. 'confidential token payroll').",
						schema: { type: "string", minLength: 3, maxLength: 200 },
					},
				],
				responses: {
					"200": {
						description: "The hackathon brief.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: REPORT_META_SCHEMA,
										report: {
											type: "object",
											properties: {
												idea: { type: "string" },
												vertical: {
													type: "string",
													nullable: true,
													description:
														"Detected buildable vertical (closed set from the gaps axis); null = unmapped, not marketless.",
												},
												vet: VET_BLOCK_SCHEMA,
												builds: {
													type: "array",
													nullable: true,
													description:
														"Prototype-layer prior art by hybrid search (words plus meaning), the same search vetIdea runs: up to two prize winners that match at least half of the idea's words and have two matched words or a meaning score of at least 0.7, then the builds vetIdea lists (vet.priorArt.builds, reranked when vet.priorArt.buildsReranked is true), five at most. A build vetIdea lists that the submissions index no longer holds (rebuilt between the two reads) is left out here and named in whatNotToClaim. null = the submissions index could not be read (not checked), [] = checked, none listed (vet.priorArt.buildsBelowEvidenceRule says whether the nearest came close).",
													items: {
														type: "object",
														properties: {
															id: {
																type: "string",
																description:
																	"Opens the full submission in getHackathonSubmission.",
															},
															name: { type: "string" },
															hackathon: { type: "string" },
															endedAt: { type: "string", nullable: true },
															isWinner: { type: "boolean" },
															placement: { type: "string", nullable: true },
															winnerSource: BUILD_WINNER_SOURCE_SCHEMA,
															entryBasis: BUILD_ENTRY_BASIS_SCHEMA,
															githubUrl: { type: "string", nullable: true },
															security: BUILD_HOLD_SCHEMA,
															url: { type: "string", nullable: true },
															project: BUILD_PROJECT_SCHEMA,
														},
													},
												},
												startFrom: {
													type: "array",
													description:
														"Top non-archived competitor repos (≤2) with a trust SUMMARY each: repo, project, codeTruth (without the full contractInterface; interfaceSize is kept), usage, audits {count, latest}, auditDrift, succession, signals (closed vocabulary of facts, NOT a score), fullReport (link to /api/repos/trust). A competitor is a starting point to READ, not necessarily a template.",
													items: {
														type: "object",
														properties: {
															repo: {
																type: "object",
																properties: {
																	fullName: { type: "string" },
																	renamedFrom: {
																		type: "string",
																		nullable: true,
																		description:
																			"As on /api/repos/trust: the renamed path asked for, or null. Always null here, since competitors come from search rows.",
																	},
																	url: { type: "string", nullable: true },
																	stars: { type: "integer", nullable: true },
																	lastCommitAt: {
																		type: "string",
																		nullable: true,
																	},
																	isArchived: { type: "boolean" },
																	tier: { type: "string", nullable: true },
																	activityState: { type: "string" },
																},
															},
															project: {
																type: "object",
																nullable: true,
																properties: {
																	slug: { type: "string" },
																	name: { type: "string", nullable: true },
																},
															},
															codeTruth: {
																type: "object",
																description:
																	"TrustReport codeTruth minus the full contractInterface and its contractInterfacePaths (interfaceSize is kept).",
																properties: {
																	scanState: {
																		type: "string",
																		nullable: true,
																		enum: [...CODE_SCAN_STATES],
																		description:
																			"Scan lifecycle of this repo row. `gone` = GitHub answered 404 for the repository itself, so the code facts here describe something no longer reachable; such rows are excluded from searchRepos, from the repos listed on searchProjects and getLeaderboard rows and from builder code evidence. null = never stamped.",
																	},
																	scannedAt: {
																		type: "string",
																		nullable: true,
																	},
																	stellarProof: {
																		type: "string",
																		nullable: true,
																	},
																	codeDepth: {
																		type: "number",
																		nullable: true,
																	},
																	codeDomains: {
																		type: "array",
																		items: { type: "string" },
																	},
																	sdkCapabilities: {
																		type: "array",
																		items: { type: "string" },
																	},
																	interfaceSize: { type: "integer" },
																	mainnetContractId: {
																		type: "string",
																		nullable: true,
																	},
																	mainnetContractBasis:
																		MAINNET_CONTRACT_BASIS_SCHEMA,
																},
															},
															usage: TRUST_USAGE_SCHEMA,
															audits: {
																type: "object",
																nullable: true,
																properties: {
																	count: { type: "integer" },
																	latest: AUDIT_REPORT_ROW_SCHEMA,
																},
															},
															auditDrift: {
																type: "object",
																nullable: true,
																properties: {
																	latestAuditAt: { type: "string" },
																	lastCommitAt: { type: "string" },
																	daysOfDrift: { type: "integer" },
																},
															},
															succession: {
																type: "object",
																properties: {
																	successorRepo: {
																		type: "string",
																		nullable: true,
																	},
																	predecessors: {
																		type: "array",
																		items: { type: "string" },
																	},
																},
															},
															signals: {
																type: "array",
																items: { type: "string" },
																description:
																	"Closed deterministic fact vocabulary (same set as /api/repos/trust signals); not a score.",
															},
															fullReport: {
																type: "string",
																description:
																	"Path to the full /api/repos/trust report (incl. the complete contractInterface).",
															},
														},
													},
												},
												liveContracts: {
													type: "object",
													properties: {
														domain: {
															type: "string",
															nullable: true,
															description:
																"Closest code domain to the idea (idea-text hint first, then the vertical); null when neither maps; see basis.",
														},
														basis: { type: "string" },
														contracts: {
															type: "array",
															description:
																"Verified-contract rows for the domain: the /api/contracts row minus codeDepth/interfacePreview/audits/successorRepo/scannedAt.",
															items: {
																type: "object",
																properties: {
																	contractId: {
																		type: "string",
																		nullable: true,
																	},
																	repo: {
																		type: "object",
																		properties: {
																			fullName: { type: "string" },
																			url: {
																				type: "string",
																				nullable: true,
																			},
																		},
																	},
																	project: {
																		type: "object",
																		nullable: true,
																		properties: {
																			slug: { type: "string" },
																			name: {
																				type: "string",
																				nullable: true,
																			},
																		},
																	},
																	stellarProof: {
																		type: "string",
																		nullable: true,
																	},
																	codeDomains: {
																		type: "array",
																		items: { type: "string" },
																	},
																	interfaceSize: { type: "integer" },
																	codeInUse: CONTRACT_CODE_IN_USE_SCHEMA,
																},
															},
														},
														note: { type: "string" },
													},
												},
												funding: {
													type: "object",
													properties: {
														round: SCF_ROUND_SCHEMA,
														fundedPeers: {
															type: "array",
															nullable: true,
															description:
																"null when the idea maps to no vertical (not computed, never an empty list).",
															items: SCF_FUNDED_PEER_SCHEMA,
														},
														fundingBar: SCF_FUNDING_BAR_SCHEMA,
													},
												},
												whatNotToClaim: {
													type: "array",
													items: { type: "string" },
													description:
														"Deterministic cautions derived from THIS brief's own facts; each names the fact it stands on. Empty when the brief gives no reason for one.",
												},
											},
										},
									},
								},
							},
						},
					},
					"400": { description: "Bad or unknown query param." },
					"429": rateLimited429(),
					"503": { description: "Index unavailable." },
				},
			},
		},
		"/api/vet-idea": {
			get: {
				operationId: "vetIdea",
				tags: ["Composite"],
				summary:
					"Vet a build idea: competitors, maturity, prior art, gap, funding in one call",
				description:
					"The 'I want to build X on Stellar' composite: competitor repos (full search stack) + active directory projects in the detected vertical, their maturity from verified evidence (audit registry, live on-chain usage), hackathon prior art from our index (dead prior art is a signal), the vertical's supply-side gap verdict (same computation as analyze?dimension=gaps), and SCF funding presence. Every block carries its basis; no verdict synthesis. vertical=null means the idea doesn't map onto the measurable vertical axis, not that no market exists. Unknown params 400.",
				"x-routing": {
					purpose:
						"Assess a BUILD IDEA against the ecosystem: what exists, how mature, was it tried, is the vertical funded.",
					keywords: [
						"vet idea",
						"validate idea",
						"should i build",
						"what already exists",
						"competitors",
						"competitive landscape",
						"market gap",
						"prior art",
						"has anyone built",
						"scf fundable",
					],
					useWhen: [
						"'i want to build a lending protocol: what exists already' (one call instead of five)",
						"'is the wallet space crowded on stellar'; gap + competitors + maturity",
						"'has anyone tried this at a hackathon'; priorArt with alive/dead state",
					],
					notFor: [
						"single-repo assessment (getRepoTrust) or plain discovery (searchRepos/searchProjects)",
						"demand claims: gap is SUPPLY-side coverage only",
					],
					exampleQuestions: [
						"Does a lending protocol like mine already exist?",
						"Vet this idea: invoicing for freelancers, settled in USDC.",
						"Is the wallet space on Stellar crowded, and is anyone funded in it?",
						"Should I build this on Stellar or has it been done?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						required: true,
						description:
							"Short idea description, 3-200 chars (e.g. 'lending protocol for RWAs').",
						schema: { type: "string", minLength: 3, maxLength: 200 },
					},
				],
				responses: {
					"200": {
						description: "The vet-idea report.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: REPORT_META_SCHEMA,
										report: {
											type: "object",
											properties: {
												idea: { type: "string" },
												vertical: {
													type: "string",
													nullable: true,
													description:
														"Detected buildable vertical (closed set from the gaps axis); null = unmapped, not marketless.",
												},
												competitors: {
													type: "object",
													properties: {
														repos: {
															type: "array",
															items: {
																type: "object",
																properties: {
																	fullName: { type: "string" },
																	tier: { type: "string", nullable: true },
																	activityState: { type: "string" },
																	stars: { type: "integer", nullable: true },
																	codeDomains: {
																		type: "array",
																		items: { type: "string" },
																	},
																},
															},
														},
														projects: {
															type: "array",
															items: {
																type: "object",
																properties: {
																	slug: { type: "string" },
																	name: { type: "string", nullable: true },
																	status: {
																		type: "string",
																		nullable: true,
																	},
																	types: {
																		type: "array",
																		items: { type: "string" },
																	},
																	via: {
																		type: "string",
																		description:
																			"How the row qualified: vertical = a typed member of the idea's vertical; scored = it matched the idea's own words. Absent when the idea maps to no vertical.",
																	},
																},
															},
														},
														matchMode: {
															type: "string",
															enum: [
																"vertical",
																"vertical+scored",
																"scored",
																"weak",
															],
															description:
																"How relevance was established for the served projects. vertical = typed members of the idea's vertical; vertical+scored = typed members plus rows that matched the idea's own terms; scored = the idea's own (non-generic) terms matched; weak = only generic words matched (the rows are nearest NEIGHBOURS, not evidence a competitor exists) or no project matched enough of the idea (projects is empty, which is not evidence that none exists). Weigh a weak block as 'we found nothing close', never as a competitive landscape. When the idea uses two or more words the directory knows, every served project matches a minimum share of their weight (rarer words weigh more), so fewer than 8 can be served.",
														},
														matchModeLabel: { type: "string" },
													},
												},
												maturity: {
													type: "object",
													properties: {
														auditedProjects: { type: "integer" },
														liveOnMainnetRepos: { type: "integer" },
														basis: { type: "string" },
													},
												},
												priorArt: VET_PRIOR_ART_SCHEMA,
												gap: {
													type: "object",
													nullable: true,
													description:
														"Supply-side coverage of the detected vertical (same computation as analyze?dimension=gaps).",
													properties: {
														...TYPE_COVERAGE_PROPS,
														basis: { type: "string" },
													},
												},
												funding: {
													type: "object",
													nullable: true,
													properties: {
														scfAwardedProjects: { type: "integer" },
														basis: { type: "string" },
													},
												},
											},
										},
									},
								},
							},
						},
					},
					"400": { description: "Missing/too-short q or unknown params." },
					"429": rateLimited429(),
				},
			},
		},
		"/api/repos/trust": {
			get: {
				operationId: "getRepoTrust",
				tags: ["Code"],
				summary:
					"Trust report for one Stellar GitHub repo: maintained, audited, used on mainnet",
				description:
					"One evidence-grounded answer to 'should I depend on this repo?': scanned code truth (proof, depth, domains, the FULL extracted contract interface), live on-chain usage, audit reports with drift since the latest one, succession both directions, and activity; joined server-side. `signals` is a closed deterministic vocabulary of facts that hold; no synthetic scores. Verify generated calls against codeTruth.contractInterface before invoking a contract. 404 for unindexed repos; absence is not nonexistence. Unknown params 400.",
				"x-routing": {
					purpose:
						"Assess ONE repo's trustworthiness/maintenance/audit state from verified evidence in a single call.",
					keywords: [
						"trust",
						"trustworthy",
						"is it maintained",
						"actively maintained",
						"is it audited",
						"audit drift",
						"should i depend on",
						"dependency safety",
						"abandoned",
						"production ready",
						"contract interface",
					],
					useWhen: [
						"'is <repo> still maintained / audited / used on mainnet'; one call instead of five",
						"'has the code changed since its last audit' (auditDrift)",
						"verifying generated contract calls against the real scanned interface",
					],
					notFor: [
						"discovering which repos exist (searchRepos) or contract enumeration (listContracts)",
						"repos we have not indexed: 404 is absence of evidence, not a verdict",
					],
					exampleQuestions: [
						"Is stellar/passkey-kit maintained and audited?",
						"Is this Stellar repo safe to depend on?",
						"Has this contract's code changed since its last audit?",
					],
				},
				parameters: [
					{
						name: "repo",
						in: "query",
						required: true,
						description:
							"owner/name, e.g. reflector-network/reflector-contract",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "The trust report.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: REPORT_META_SCHEMA,
										report: {
											type: "object",
											properties: {
												repo: {
													type: "object",
													properties: {
														fullName: { type: "string" },
														renamedFrom: {
															type: "string",
															nullable: true,
															description:
																"The renamed path the request named, when the index holds no row for it and this repo, where GitHub redirects it, is served instead (issue #1901: the Stellar docs link github.com/theahaco/scaffold-stellar, now stellar-scaffold/cli). null when the repo was found under the name asked for.",
														},
														url: { type: "string", nullable: true },
														stars: { type: "integer", nullable: true },
														lastCommitAt: { type: "string", nullable: true },
														isArchived: { type: "boolean" },
														tier: { type: "string", nullable: true },
														activityState: { type: "string" },
													},
												},
												project: {
													type: "object",
													nullable: true,
													properties: {
														slug: { type: "string" },
														name: { type: "string", nullable: true },
													},
												},
												codeTruth: {
													type: "object",
													properties: {
														scanState: {
															type: "string",
															nullable: true,
															enum: [...CODE_SCAN_STATES],
															description:
																"Scan lifecycle of this repo row. `gone` = GitHub answered 404 for the repository itself; such rows are excluded from searchRepos, from the repos listed on searchProjects and getLeaderboard rows and from builder code evidence. null = never stamped.",
														},
														scannedAt: { type: "string", nullable: true },
														stellarProof: { type: "string", nullable: true },
														codeDepth: { type: "number", nullable: true },
														codeDomains: {
															type: "array",
															items: { type: "string" },
														},
														sdkCapabilities: {
															type: "array",
															items: { type: "string" },
														},
														interfaceSize: { type: "integer" },
														contractInterface: {
															type: "array",
															items: { type: "string" },
															description:
																"Scanned public fn signatures (up to 60); verify generated calls against these.",
														},
														contractInterfacePaths: {
															type: "array",
															items: { type: "string" },
															nullable: true,
															description:
																"The repo-relative source file of each contractInterface entry (up to 60), same order and length: contractInterfacePaths[i] is where contractInterface[i] is defined at scannedRef. Interfaces in test code (tests/, __tests__/, fixtures/, testdata/, e2e/, fuzz targets, test helpers, suites and contracts, test wasm workspaces, test files such as foo_test.rs, and test contracts inside an integration/ folder) are left out of contractInterface; one under an examples or template folder is kept, and its path says so. Only contractInterface, symbols and sdkCapabilities leave test code out; stellarProof, codeDepth, isDeployableContract and stellarDeps still read every fetched file until a measured follow-up, so a repo whose only Soroban crate is a test fixture can serve an empty contractInterface beside a cargo-sdk proof. [] when the scan that recorded paths found no interface. null when no paths were recorded: the repo was scanned before 2026-11-04, and such a scan also read integration-test, testdata, e2e and test wasm folders, so an entry may be a test fixture until the next scan.",
														},
														mainnetContractId: {
															type: "string",
															nullable: true,
														},
														mainnetContractBasis: MAINNET_CONTRACT_BASIS_SCHEMA,
													},
												},
												usage: TRUST_USAGE_SCHEMA,
												audits: {
													type: "object",
													nullable: true,
													description:
														"Null = no PUBLISHED audit at our registry; never 'unaudited'.",
													properties: {
														count: { type: "integer" },
														latest: AUDIT_REPORT_ROW_SCHEMA,
														reports: {
															type: "array",
															items: AUDIT_REPORT_ROW_SCHEMA,
														},
													},
												},
												auditDrift: {
													type: "object",
													nullable: true,
													description:
														"Present when commits landed AFTER the latest audit; audited code is not necessarily the code running today.",
													properties: {
														latestAuditAt: { type: "string" },
														lastCommitAt: { type: "string" },
														daysOfDrift: { type: "integer" },
													},
												},
												security: SECURITY_HOLD_SCHEMA,
												succession: {
													type: "object",
													properties: {
														successorRepo: { type: "string", nullable: true },
														predecessors: {
															type: "array",
															items: { type: "string" },
														},
													},
												},
												signals: {
													type: "array",
													items: {
														type: "string",
														enum: [...TRUST_SIGNALS],
													},
													description:
														"Closed deterministic vocabulary; absence of a signal means the evidence doesn't hold, not that the opposite is proven. For a held mainnetContractId exactly one of: verified-contract-id (basis self-validated), publishes-contract-id (source-matched, sibling-matched, or published or no basis, which are not judged yet), cites-contract-id (cited: the README names a contract neither this repo nor a same-owner repo it points to defines).",
												},
											},
										},
									},
								},
							},
						},
					},
					"400": {
						description: "Missing/invalid repo param or unknown params.",
					},
					"404": {
						description:
							"Repo not in the index (absence of evidence, not a verdict).",
					},
					"429": rateLimited429(),
				},
			},
		},
		"/api/contracts": {
			get: {
				operationId: "listContracts",
				tags: ["Code"],
				summary:
					"Evidence-gated registry of verified mainnet Soroban contracts",
				description:
					"Contracts as first-class entities: one row per mainnet contract with VERIFIED evidence; the scanner echo-checked a README-claimed contract id live on-chain, weekly on-chain enrichment attributed real activity to the repo, or the curated on-chain map links it to a project. Each row joins code truth (stellarProof, codeDepth, interface preview, codeDomains), live usage stats (codeInUse), per-project audit records, and succession. Absence here is NOT a claim a contract doesn't exist; coverage grows as scans reach repos. Most-evidenced first: live usage > verified id > depth. Unknown params 400.",
				"x-routing": {
					purpose:
						"Enumerate/filter VERIFIED mainnet contracts as entities: which contracts exist with code+usage+audit evidence, per domain or project.",
					keywords: [
						"contracts",
						"mainnet contracts",
						"deployed contracts",
						"verified contracts",
						"soroban contracts",
						"contract registry",
						"which contracts are live",
						"contract address",
					],
					useWhen: [
						"'which verified contracts are live on mainnet' / 'show deployed DeFi contracts' (filter with domain=)",
						"'what contract does project X run': q=<project>",
						"joining a contract to its code, usage, and audit evidence in one call",
					],
					notFor: [
						"repo-level discovery (searchRepos) or full audit rows (listAudits)",
						"any claim about contracts we have NOT verified; absence is not nonexistence",
						// This operation is ENTITY-shaped — "which contracts exist" —
						// and every one of its keywords contains the token "contract",
						// so a short blob with total term concentration outscores
						// longer, diffuse blobs on any query carrying that word,
						// whatever the intent. Measured against Raven's own scorer it
						// won "how do I write a Soroban smart contract in Rust" (204 vs
						// searchRepos 163), "how do I deploy a contract" (192), "how to
						// test a Soroban contract" (188), and "who can audit my
						// contract" (95) — the last beating getPartners at 65 despite
						// getPartners carrying that literal phrase. Keywords stay
						// entity-shaped; these name where the how-to families belong.
						"how do I write / deploy / test a contract -> searchResearch (docs, SEPs, guides) or searchRepos (working examples)",
						"how does X work in the code / where is X implemented -> explainRepo",
						"who should audit my contract / which firms audit -> getPartners (type=audit-firm)",
					],
					exampleQuestions: [
						"Which verified Soroban contracts are live on mainnet?",
						"What mainnet contract does Blend run?",
						"Show deployed DeFi contracts with audit and usage evidence.",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						description:
							"Substring over repo fullName, project slug/name, or contract id.",
						schema: { type: "string" },
					},
					{
						name: "domain",
						in: "query",
						description:
							"Filter by code-evidenced domain (closed set; unknown values 400).",
						schema: {
							type: "string",
							enum: [...CODE_DOMAINS],
						},
					},
					{
						name: "limit",
						in: "query",
						schema: { type: "integer", default: 20, maximum: 100 },
					},
					{
						name: "offset",
						in: "query",
						schema: { type: "integer", default: 0 },
					},
				],
				responses: {
					"200": {
						description: "Verified contract rows, most-evidenced first.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											properties: {
												matchMode: {
													type: "string",
													enum: ["all", "filtered"],
													description:
														"How rows matched q: filtered = rows contain the query terms literally; all = no text query (structured filters only).",
												},
												matchModeLabel: { type: "string" },
												source: { type: "string" },
												generatedAt: {
													type: "string",
													format: "date-time",
												},
												filters: {
													type: "object",
													properties: {
														q: { type: "string", nullable: true },
														domain: { type: "string", nullable: true },
														limit: { type: "integer" },
														offset: { type: "integer" },
													},
												},
												counts: {
													type: "object",
													properties: {
														returned: { type: "integer" },
														total: { type: "integer" },
													},
												},
												note: { type: "string" },
												attribution: {
													type: "array",
													description:
														"Credit for the sources behind `attribution`, as their terms ask: Stellar Index (a link when its data is shown publicly) and stellar-expert/public-directory (MIT License).",
													items: {
														type: "object",
														properties: {
															name: { type: "string" },
															url: { type: "string" },
															use: { type: "string" },
														},
													},
												},
											},
										},
										contracts: {
											type: "array",
											items: {
												type: "object",
												properties: {
													contractId: {
														type: "string",
														nullable: true,
														description:
															"The repo's mainnet contract id (C...): one its README names, confirmed on Stellar mainnet by the scanner's RPC read of its contract instance, and not judged cited. An id the README only cites, usually a contract the repo calls, is never served here; /api/repos/trust serves it with mainnetContractBasis cited. Read `contractBasis`: published or null means not judged yet under the source rule. When the repo has no such id but on-chain enrichment attributed contracts to it, the first attributed address is served with `contractBasis: onchain-attributed` and the full list in `verifiedContracts`; null when the row is listed for live usage (codeInUse) alone.",
													},
													contractBasis: {
														type: "string",
														nullable: true,
														enum: [
															"self-validated",
															"source-matched",
															"sibling-matched",
															"published",
															"onchain-attributed",
															"onchain-map",
														],
														description:
															"Ownership evidence for contractId. self-validated = the contract's WASM names THIS repo as its source (SEP-55 source_repo) and this repo holds a GitHub build attestation for that WASM. source-matched = this repo's own #[contractimpl] source defines at least half of the functions the deployed WASM exports, or all of them when it exports fewer than four (a function-name match, not a byte-level build; a GitHub fork never qualifies). sibling-matched = a repo under the same GitHub owner that this repo points to (SEP-55 source_repo, a git submodule, or a README link) defines them. published = not judged yet under that rule (stored before spec 1.9.135, or a scan could not read the repo the source is in); a rescan moves such a row to a judged value where it can decide, and a row judged cited leaves this registry. onchain-attributed = the repo has no such id; the address comes from on-chain enrichment, which recorded stellar.expert naming this repo as the contract's source on the project row. onchain-map = no repo row names the contract; the curated on-chain map links it to the project, and `attribution` says why. null when contractId is null (a row listed for live usage alone), or for an id recorded before its basis was (not judged yet).",
													},
													verifiedContracts: {
														type: "array",
														description:
															"Every mainnet address on-chain enrichment attributed to this repo (the deployed WASM names the repo as its source and GitHub lists a build attestation for it there, or a hand-verified seed names the repo for a WASM built without such metadata), with the enrichment's label and the reading date that attributed it. Empty = nothing attributed, never a claim the repo deploys nothing.",
														items: {
															type: "object",
															properties: {
																address: { type: "string" },
																label: { type: "string", nullable: true },
																asOf: {
																	type: "string",
																	format: "date-time",
																	nullable: true,
																	description:
																		"When on-chain enrichment last read this contract (the project's onchain.asOf); null only if the enrichment never stamped a date.",
																},
															},
															required: ["address", "label", "asOf"],
														},
													},
													repo: {
														type: "object",
														nullable: true,
														description:
															"The repo the row comes from. On an onchain-map row, the repo the contract's deployed code is attested to; null when none is attested (not a claim the code has no repo).",
														properties: {
															fullName: { type: "string" },
															url: { type: "string", nullable: true },
														},
													},
													project: {
														type: "object",
														nullable: true,
														properties: {
															slug: { type: "string" },
															name: { type: "string", nullable: true },
														},
													},
													attribution: {
														type: "object",
														nullable: true,
														description:
															"The curated on-chain map's link of contractId to a project, as the weekly on-chain lane last wrote it on the project row. tier strong = the directory, a code proof (the deployed code's functions are defined in the project's repo, or its build metadata names the repo), a protocol registry anchor (Stellar Index) or the project's own account; labelled = a stellar-expert/public-directory label under the project's own domain (a third party's label, not a verification), or a contract an issuer and its tokens share (sharedWithinFamily, issuer first; served once, under the issuer). The code test was checked on contracts whose owner was known: 1 of 112 other projects' contracts judged own, and it misses about a quarter, so a contract with no attribution is not proof it is not a project's. A contract two projects hold outside one family is attributed to neither. createdAt and createdLedger are the creation found in that ledger's metadata (dateBasis). endedAt = the day the weekly check first read no contract instance at the address; null = present, or never read absent. null = the map holds no link for this contract.",
														properties: {
															project: {
																type: "object",
																properties: {
																	slug: { type: "string" },
																	name: { type: "string", nullable: true },
																},
															},
															tier: {
																type: "string",
																enum: [...MAP_TIERS],
															},
															evidence: {
																type: "array",
																items: {
																	type: "string",
																	enum: [...ONCHAIN_MAP_EVIDENCE],
																},
																description:
																	"Why the address is the project's, strongest first: directory, own-repo-interface, own-wasm-meta, own-pages-confirmed, own-deployer-confirmed, protocol-registry, public-directory-label (meanings in the on-chain map file, src/data/onchain-map.json).",
															},
															sourceUrl: {
																type: "string",
																nullable: true,
																description:
																	"The public page or file the link was read from.",
															},
															createdAt: {
																type: "string",
																format: "date-time",
																nullable: true,
															},
															createdLedger: {
																type: "integer",
																nullable: true,
															},
															dateBasis: { type: "string", nullable: true },
															sharedWithinFamily: {
																type: "array",
																nullable: true,
																items: { type: "string" },
															},
															endedAt: {
																type: "string",
																format: "date-time",
																nullable: true,
															},
															asOf: {
																type: "string",
																format: "date-time",
																nullable: true,
																description:
																	"The on-chain reading that last checked the contract (the project's onchain.asOf).",
															},
														},
														required: [
															"project",
															"tier",
															"evidence",
															"sourceUrl",
															"createdAt",
															"createdLedger",
															"dateBasis",
															"sharedWithinFamily",
															"endedAt",
															"asOf",
														],
													},
													stellarProof: { type: "string", nullable: true },
													codeDepth: { type: "number", nullable: true },
													codeDomains: {
														type: "array",
														items: { type: "string" },
													},
													interfaceSize: { type: "integer" },
													interfacePreview: {
														type: "array",
														items: { type: "string" },
													},
													codeInUse: CONTRACT_CODE_IN_USE_SCHEMA,
													audits: {
														type: "object",
														nullable: true,
														description:
															"Per-project audit rollup: count + latest auditor/date. Null = none on record at our source, NOT 'unaudited'.",
														properties: {
															count: { type: "integer" },
															latestAuditor: {
																type: "string",
																nullable: true,
															},
															latestPublishedAt: {
																type: "string",
																format: "date-time",
																nullable: true,
															},
														},
													},
													successorRepo: { type: "string", nullable: true },
													scannedAt: { type: "string", nullable: true },
												},
											},
										},
									},
								},
							},
						},
					},
					"429": rateLimited429(),
				},
			},
		},
		"/api/sources/locate": {
			get: {
				operationId: "locateSource",
				tags: ["Repos"],
				// Reads the pointer index and ranks it; writes nothing beyond the usage log.
				"x-side-effecting": false,
				summary:
					"Locate where a flag, command, option default, function or interface is defined in Stellar's source",
				description:
					"Scored pointers into allowlisted repos (stellar-core, rs-soroban-sdk, rs-soroban-env, js-stellar-sdk, stellar-rpc, quickstart, stellar-cli, soroban-examples, OpenZeppelin/stellar-contracts): the file, symbol or heading, line, commit and blob sha where a CLI flag or command, config option default, SDK or host function, contract interface or trait implementation is defined, why it matched, and a pinned GitHub URL. Pointers, never file content: fetch verificationUrl to read. pointers [] = no match in the indexed repos; null = could not search.",
				"x-routing": {
					purpose:
						"Point to the exact file, line and commit in the allowlisted repos where a symbol, CLI flag, config option, default value or doc section is defined.",
					keywords: [
						"where is it defined",
						"which file defines",
						"line number",
						"source location",
						"symbol definition",
						"default value in code",
						"config option default",
						"cli flag definition",
						"find in source code",
						"source pointer",
					],
					useWhen: [
						"an agent needs the file and line where a function, flag, option or constant is defined, to read and cite it",
						"docs omit a default or flag and the answer lives only in code",
					],
					notFor: [
						"how a repo works, in prose -> explainRepo",
						"finding ecosystem projects' repos or code examples -> searchRepos",
						"docs, protocol text, SEPs and CAPs -> searchResearch",
					],
					exampleQuestions: [
						"Which stellar-core file sets the default for TARGET_PEER_CONNECTIONS?",
						"Which line declares the --network-passphrase flag in stellar-cli?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						required: true,
						description:
							"What to locate: a symbol, flag, option, config key, stellar-cli command or topic words (at most 300 characters), e.g. --enable-core-manual-close, getTransactions default limit or stellar contract invoke. A repo named in q (stellar-rpc, quickstart, OpenZeppelin) strongly lifts its pointers; a typed stellar-cli command lifts the module that implements it.",
						schema: { type: "string", maxLength: 300 },
					},
					{
						name: "repo",
						in: "query",
						description:
							"Only this allowlisted repo, as owner/name (e.g. stellar/quickstart). Anything else answers 400 with the valid values.",
						schema: { type: "string", enum: [...SOURCE_REPO_NAMES] },
					},
					{
						name: "kind",
						in: "query",
						description: "Only this locator kind.",
						schema: { type: "string", enum: [...LOCATOR_KINDS] },
					},
					{
						name: "page",
						in: "query",
						description: `Page of ${LOCATE_PAGE_SIZE} pointers: a whole number from 1 to ${LOCATE_MAX_PAGE} written as plain digits.`,
						schema: {
							type: "integer",
							minimum: 1,
							maximum: LOCATE_MAX_PAGE,
							default: 1,
						},
					},
				],
				responses: {
					"200": {
						description:
							"Ranked pointers. pointers [] with total 0 = searched, no match; pointers null = not indexed yet (meta.note says which).",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: [
										"meta",
										"pointers",
										"total",
										"page",
										"pageSize",
										"truncated",
										"indexAsOf",
									],
									properties: {
										meta: {
											type: "object",
											properties: {
												matchMode: {
													type: "string",
													enum: [...LOCATE_MATCH_MODES],
													description:
														"Always expanded: identifiers split into words, plurals folded, a few code abbreviations mapped (max, min, config, auth, init, env, tx), adjacent words of q also read as one name (token interface as TokenInterface), and a few crypto and auth words matched to the names the code uses (passkey and WebAuthn as secp256r1, SEP-41 as TokenInterface, SAC as StellarAssetContract).",
												},
												matchModeLabel: { type: "string" },
												source: { type: "string", format: "uri" },
												generatedAt: { type: "string", format: "date-time" },
												filters: {
													type: "object",
													description:
														"The filters applied (null = not applied).",
													properties: {
														q: { type: "string" },
														repo: { type: "string", nullable: true },
														kind: { type: "string", nullable: true },
														page: { type: "integer" },
													},
												},
												counts: {
													type: "object",
													properties: {
														total: {
															type: "integer",
															nullable: true,
															description:
																"Pointers matching q in the searched repos; null when nothing could be searched (totalBasis says why).",
														},
														returned: { type: "integer" },
														totalBasis: {
															type: "string",
															enum: [...LOCATE_TOTAL_BASES],
															description:
																"Present only when total is null: no searched repo is indexed yet.",
														},
													},
												},
												index: {
													type: "array",
													description:
														"Each searched repo: the commit indexed, when, and its pointer count; ref null = not indexed yet.",
													items: {
														type: "object",
														properties: {
															repo: { type: "string" },
															ref: { type: "string", nullable: true },
															builtAt: {
																type: "string",
																format: "date-time",
																nullable: true,
															},
															pointers: { type: "integer", nullable: true },
														},
													},
												},
												note: { type: "string" },
												warnings: {
													type: "array",
													items: { type: "string" },
													description:
														"Present only when there is something to disclose: repos not indexed yet, or a q so broad its candidates were cut.",
												},
											},
										},
										pointers: {
											type: "array",
											nullable: true,
											items: { $ref: "#/components/schemas/SourcePointer" },
											description:
												"This page, best first. [] = no match in the indexed repos; null = could not search.",
										},
										total: {
											type: "integer",
											nullable: true,
											description:
												"Pointers matching q; null when nothing could be searched.",
										},
										page: { type: "integer" },
										pageSize: { type: "integer" },
										truncated: {
											type: "boolean",
											description:
												"true when a later page holds more pointers.",
										},
										indexAsOf: {
											type: "string",
											format: "date-time",
											nullable: true,
											description:
												"The oldest build time among the searched, indexed repos.",
										},
									},
								},
							},
						},
					},
					"400": {
						description: `q missing, over 300 characters or all filler; an unknown parameter, repo or kind; a page that is not a whole number from 1 to ${LOCATE_MAX_PAGE}. Never silently ignored.`,
						content: {
							"application/json": {
								schema: {
									allOf: [
										{ $ref: "#/components/schemas/RequestError" },
										{
											type: "object",
											properties: {
												validParams: {
													type: "array",
													items: { type: "string" },
												},
												validValues: {
													type: "array",
													items: { type: "string" },
												},
												validRange: {
													type: "array",
													items: { type: "integer" },
													description: `For page: the lowest and highest page, [1, ${LOCATE_MAX_PAGE}].`,
												},
											},
										},
									],
								},
							},
						},
					},
					"429": rateLimited429(),
					"503": {
						description:
							"The index could not be read: an outage, NOT a claim that no source matches. pointers and total are null. Retry after Retry-After.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending.",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: {
									allOf: [
										{ $ref: "#/components/schemas/RetryableError" },
										{
											type: "object",
											properties: {
												pointers: {
													type: "array",
													nullable: true,
													items: { $ref: "#/components/schemas/SourcePointer" },
													description: "Always null here: could not search.",
												},
												total: {
													type: "integer",
													nullable: true,
													description: "Always null here.",
												},
											},
										},
									],
								},
							},
						},
					},
				},
			},
		},
		"/api/audits": {
			get: {
				operationId: "listAudits",
				tags: ["Research"],
				summary: "Enumerable registry of Stellar security-audit reports",
				description:
					"One row per security-audit report from stellarsecurityportal.com; the structured, enumerable half of the audit corpus (full report text is chunk-served by searchResearch with source=audit). Rows carry a normalized auditor, publication date, and a hand-verified link to the directory project (`projectSlug`). Semantics: a project ABSENT here has no audit on record at our source. NOT a claim it is unaudited; `findingsTotal`/`severityCounts` null = not extracted, NOT zero. Unknown query params are rejected with 400, never silently ignored.",
				"x-routing": {
					purpose:
						"List/filter security-audit reports as structured rows: which audits exist, for which project, by which firm, when.",
					keywords: [
						"audit",
						"audits",
						"audit report",
						"security audit",
						"audited",
						"auditor",
						"ottersec",
						"certora",
						"code4rena",
						"veridise",
						"halborn",
						"which projects are audited",
						"smart contract audit",
						"contract audits",
						"audited contracts",
						"published audits",
						"recent audits",
						"audits in the last year",
						"audit history",
					],
					useWhen: [
						"'list all audits for project X' / 'is X audited' (with the absence caveat)",
						"'what has firm Y audited on Stellar'",
						"enumerating or counting the audit corpus, newest-first audit activity",
					],
					notFor: [
						"what a specific audit FOUND (findings text, vulnerabilities discussed) -> searchResearch with source=audit",
						"security incidents/exploits that happened in production -> searchResearch with source=incident",
					],
					exampleQuestions: [
						"Which audit firms have reviewed Blend?",
						"List the OtterSec audits of Stellar projects",
						"What are the newest Soroban audits?",
						"Which projects had a smart contract audit published in the last year?",
					],
				},
				parameters: [
					{
						name: "project",
						in: "query",
						description: "Directory project slug (exact), e.g. blend",
						schema: { type: "string" },
					},
					{
						name: "auditor",
						in: "query",
						description:
							"Auditor firm, case/homoglyph-insensitive exact match (e.g. OtterSec)",
						schema: { type: "string" },
					},
					{
						name: "q",
						in: "query",
						description: "Substring match on title / protocol / project name",
						schema: { type: "string" },
					},
					{
						name: "since",
						in: "query",
						description:
							"Only reports published on/after this date (YYYY-MM-DD)",
						schema: { type: "string", format: "date" },
					},
					{
						name: "limit",
						in: "query",
						description: "Max rows (default 100, max 100)",
						schema: { type: "integer", minimum: 1, maximum: 100, default: 100 },
					},
					{
						name: "offset",
						in: "query",
						description: "Pagination offset",
						schema: { type: "integer", minimum: 0, default: 0 },
					},
				],
				responses: {
					"200": {
						description:
							"Audit registry rows (meta.counts.total = corpus size; meta.counts.matched = after filters)",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/Meta" },
												{
													type: "object",
													properties: {
														matchMode: {
															type: "string",
															enum: ["all", "filtered"],
															description:
																"How rows matched q: filtered = rows contain the query terms literally; all = no text query (structured filters only).",
														},
														matchModeLabel: { type: "string" },
														counts: {
															type: "object",
															properties: {
																matched: {
																	type: "integer",
																	description:
																		"Reports that pass every filter, before limit and offset; total is the whole registry.",
																},
															},
														},
													},
												},
											],
										},
										audits: {
											type: "array",
											items: { $ref: "#/components/schemas/Audit" },
										},
									},
								},
							},
						},
					},
					"400": {
						description:
							"Unknown parameter (named with the supported set in hint) or invalid value; parameters are never silently ignored.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"The structured audit registry: one row per published report, so an agent can enumerate and filter audits instead of hoping vector retrieval surfaces the right chunk.",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												filters: {
													type: "object",
													description:
														"The filters actually applied: echoed so a caller can tell a narrow query from an empty corpus.",
													properties: {
														project: { type: "string", nullable: true },
														auditor: { type: "string", nullable: true },
														q: { type: "string", nullable: true },
														since: { type: "string", nullable: true },
														limit: { type: "integer" },
														offset: { type: "integer" },
													},
												},
												counts: {
													type: "object",
													description:
														"matched is the denominator behind returned; total is the whole registry.",
													properties: {
														total: { type: "integer" },
														matched: { type: "integer" },
														returned: { type: "integer" },
													},
												},
												note: { type: "string" },
											},
										},
										audits: {
											type: "array",
											items: {
												type: "object",
												properties: {
													reportId: { type: "integer" },
													title: { type: "string" },
													reportUrl: { type: "string" },
													auditor: { type: "string" },
													protocol: { type: "string" },
													projectSlug: {
														type: "string",
														nullable: true,
														description:
															"Directory project this report is linked to, when the link is hand-verified.",
													},
													projectName: { type: "string", nullable: true },
													linkBasis: {
														type: "string",
														nullable: true,
														description:
															"How the project link was established: provenance, not a guess.",
													},
													publishedAt: { type: "string", nullable: true },
													dateBasis: {
														type: "string",
														nullable: true,
														description:
															"Where the date came from; absent means we do not know it.",
													},
													observedAt: { type: "string", nullable: true },
													findingsTotal: {
														type: "integer",
														nullable: true,
														description:
															"Null means findings were not extractable from this report, NOT that it found nothing.",
													},
													severityCounts: {
														type: "object",
														description:
															"Per-severity counts when extraction succeeded. An absent severity means zero of that severity were reported.",
														additionalProperties: { type: "integer" },
													},
													engagementId: { type: "string", nullable: true },
												},
											},
										},
									},
								},
							},
						},
					},
					"429": rateLimited429(),
				},
			},
		},
		"/api/research": {
			get: {
				operationId: "searchResearch",
				tags: ["Research"],
				summary: "Vector search over the Stellar research corpus",
				description:
					"Semantic search over the Stellar knowledge corpus. SDF blog, SCF Handbook, SEPs/standards, dev docs, papers, audits, incident reports. Returns cited text chunks with source, section, URL, confidence, and provenance dates (`publishedAt` = the source's own stated date; `observedAt` = when ingest last crawled the page; audits add auditor/severity, filterable; report-level enumeration → listAudits). THE surface for 'how does X work', 'what does the SEP/spec/audit say', and how-to/feasibility questions. Not for products and their funding/status → use searchProjects.",
				"x-routing": {
					purpose:
						"Cited knowledge/docs answers from the Stellar research corpus ($vectorSearch over Voyage embeddings; BM25-lite keyword fallback when vectors are unavailable).",
					keywords: [
						// sls-052: SDF-organizational question family
						"SDF",
						"Stellar Development Foundation",
						"enterprise fund",
						"mandate",
						"organizational structure",
						"leadership",
						"chief scientist",
						"roadmap",
						"grants program",
						"sep",
						"seps",
						"cap",
						"slp",
						"github discussions",
						"tokenomics",
						"standards",
						"dev docs",
						"documentation",
						"whitepaper",
						"stellar consensus protocol",
						"scp",
						"sdf",
						"stellar development foundation",
						"scf handbook",
						"scf proposals",
						"lumenloop",
						"ec research",
						"security",
						"bug bounty",
						"hackerone",
						"immunefi",
						"security program",
						"responsible disclosure",
						"vulnerability disclosure",
						"security audit",
						"exploit",
						"hack",
						"incident",
						"post-mortem",
						"oracle manipulation",
						// QUALIFIED, not bare. These are directory projects, and a
						// bare project name on someone else's operation makes that
						// operation the router's answer for the project itself:
						// "reflector oracle on Stellar" ranked searchResearch 97 over
						// searchProjects 81, for a project we hold at confidence 0.97.
						// The security cluster wants the INCIDENTS, so the phrases say
						// so and the names stop being attractors.
						//
						// A sweep of all 287 single-token routing keywords found 17
						// that are directory project names. The other 15 are on the
						// operation that SERVES them — audit firms on listAudits,
						// stablecoins on getStablecoins, Soroswap and Stellarchain on
						// searchProjects — which is correct and left alone. The defect
						// is a name on a DIFFERENT operation, and that was these two
						// plus "dune" on getLeaderboard.
						"reentrancy",
						"soroban-sdk security advisories",
						"cve",
						"denial-of-service",
						"instance-storage growth",
						"authorization recursion",
						"compliance",
						"regulation",
						"travel rule",
						"fatf",
						"kyc",
						"aml",
						"bsa",
						"sanctions",
						"humanitarian aid",
						"unhcr ukraine",
						"scf v7.0",
						"award tiers",
						"grant programs",
						"build award",
						"instawards",
						"liquidity award",
						"public goods award",
						"security audit reports",
						"audit findings",
						"what did the audit find",
						"vulnerabilities found",
						"eligibility",
						"review timeline",
						"prescreen",
						"panel review",
						"community vote",
						"submission deadlines",
						"neural quorum governance",
						"community voting",
						"quorum",
						"ambassador program",
						"regional chapters",
						"india",
						"bootcamps",
						"soroban mainnet launch",
						"protocol 20",
						"xlm initial supply",
						"sdf enterprise fund",
						"sdf mandate",
						"asset listing",
						"exchanges",
						"aggregators",
						"contract source verification",
						"release.yml",
						"stellar lab",
						"stellar.expert",
						// RAVEN T1 (2026-09-01): their research-lane routing box is spent after,
						// three verified FAILs and reopens only on "an upstream card change" — this,
						// is that change. Their failing cases are protocol-history and incident,
						// questions ("why did Protocol 24 ship so soon after 23, and what was the,
						// state-archival bug?"; "walk me through the upgrade history P19→latest").,
						// Specific multi-word phrases, never bare "protocol": a bare term would,
						// match every 2-token protocol query at 100% coverage (the sls-078 class).,
						"protocol upgrade history",
						"protocol version history",
						"upgrade timeline",
						"protocol 19",
						"protocol 20",
						"protocol 21",
						"protocol 22",
						"protocol 23",
						"protocol 24",
						"why was protocol shipped",
						"why did protocol ship",
						"shipped so soon after",
						"state-archival bug",
						"state archival incident",
						"whisk",
						"network upgrade",
						"release notes",
						"headline feature",
						"root cause",
						"incident timeline",
					],
					useWhen: [
						"SDF organizational questions (enterprise fund, mandate, leadership, structure)",
						"'how does X work', 'is X possible / has X been discussed on Stellar', 'what does the SEP/spec/audit say about X'",
						"primary-source citations for a thesis or design question; ecosystem KNOWLEDGE & explainer questions ('what is / how does / who / why / is it true that…')",
						"security & risk (audits, exploits, incidents, post-mortems, oracle manipulation), bug-bounty / disclosure program status (source=security-program: which program is current, HackerOne vs Immunefi, where to report), compliance & regulation (Travel Rule, FATF, KYC/AML, sanctions)",
						"SDF's canonical organizational pages (source=sdf-org): mandate incl. self-funded/pays-taxes structure, terms of service / Delaware non-profit legal form, foundation mission, leadership & board roster, Enterprise Fund scope & portfolio size, quarterly-reports index, 2026 strategy, product roadmap, service-provider directory, community FAQ",
						"funding & governance (SCF v7.0, award tiers, Neural Quorum Governance) and SCF program mechanics: how to apply step-by-step, Build/Instawards/Liquidity/Public-Goods awards, eligibility, review timeline (prescreen, panel review, community vote, KYC), deadlines",
						"SDF org/mission/legal structure; protocol history (SCP whitepaper, authors); ecosystem programs (ambassadors, regional chapters, bootcamps)",
						"Soroban security incidents (reentrancy, sdk advisories/CVEs, DoS); ecosystem history (Protocol 20 mainnet launch, XLM initial supply, UNHCR aid, Enterprise Fund)",
						"making an issued asset tradable/visible on exchanges, wallets, explorers, aggregators; contract source verification (release.yml, Stellar Lab vs stellar.expert); fact-checking a claim about Stellar",
						"protocol upgrade HISTORY and WHY a version shipped (Protocol 19 → latest, each release's headline feature, timelines); incidents and post-mortems of network upgrades (e.g. the Protocol 24 state-archival bug); history and causes, not how-a-feature-works docs",
					],
					notFor: [
						"what products exist or their funding/status -> searchProjects",
						"GitHub source code ranked by quality -> searchRepos",
					],
					exampleQuestions: [
						"What is the SDF enterprise fund and what is its mandate?",
						"How does the Stellar Consensus Protocol work?",
						"What does the SCF Handbook say about award tiers?",
						"Has there been a reentrancy incident on Soroban?",
						"How do I apply for an SCF Build Award?",
						"How do I make my issued asset visible on exchanges and explorers?",
						"Why did Stellar ship Protocol 24 so soon after Protocol 23, and what was the state-archival bug?",
						"Walk me through Stellar's protocol upgrade history from Protocol 19 to the latest version, with each release's headline feature.",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						description:
							"Natural-language search query. Required unless the `query` alias is supplied; requests with neither return 400.",
						schema: { type: "string", minLength: 2 },
					},
					{
						name: "query",
						in: "query",
						description:
							"Alias of `q` (agents commonly send the term under this name; both are accepted, `q` wins when both are present).",
						schema: { type: "string", minLength: 2 },
					},
					{
						name: "source",
						in: "query",
						description:
							"Optional source filter. A declared source that holds no documents yet answers an empty vector page with meta.sourceEmpty true and meta.sourceDocCount 0 (an empty source, not a miss); every source-scoped call carries meta.sourceDocCount. Use 'scf-proposal' for what an SCF project proposed in its own words (one document per submission on communityfund.stellar.org, every status: the proposal's sections plus round, status, award type and requested budget), 'scf-handbook' for the program's rules, 'audit' for security questions, 'incident' for exploit/post-mortem history, 'security-program' for bug-bounty / vulnerability-disclosure program status (which program is current, where to report), 'sdf-org' for SDF's canonical organizational pages (mandate, legal structure/terms, foundation, team, enterprise fund, quarterly-reports index, strategy, roadmap, service-provider directory, community FAQ), 'ec-developer-report' for ecosystem stats, 'paper' for foundational protocol questions, 'slp' for Stellar Limits Proposals, the network configuration votes (Soroban resource limit changes, and the Quorum Freeze of exploit accounts in SLP-0006 and SLP-0008; each row opens with the proposal's number, status and creation date), 'release' for stellar-core/CLI/SDK release notes (what shipped, when, protocol upgrade tags), 'stellar-discussions' for the Stellar org's GitHub Discussions (hosted on stellar/stellar-protocol), where CAPs, SEPs, SLPs and tokenomics are argued in public: one document per discussion, its opening post then every comment and reply signed with author and day; each row opens with the discussion's number, category, title, opening date, the day GitHub last updated it and the CAP/SEP/SLP numbers its title or opening post names; publishedAt is the day it was opened; narrow by `category`. Several sources in one call: see `sources` (a comma here is read the same way).",
						schema: { type: "string", enum: [...RESEARCH_SOURCES] },
					},
					{
						name: "category",
						in: "query",
						description:
							"GitHub Discussions category of source=stellar-discussions, by slug: tokenomics, core-advancement-proposals (CAP discussions), stellar-ecosystem-proposals (SEP), stellar-limits-proposals (SLP), general-discussion, announcements. Implies source=stellar-discussions and scopes retrieval to that category (an explicit other source or an audit filter is rejected with 400; an unknown category is a 400 listing validCategories). Each row serves it as discussionCategory.",
						schema: { type: "string", enum: [...DISCUSSION_CATEGORIES] },
					},
					{
						name: "auditor",
						in: "query",
						description:
							"Audit-metadata filter: exact auditor firm (case/homoglyph-insensitive, e.g. OtterSec, Certora). Using any audit-metadata filter scopes RETRIEVAL to source=audit (an explicit contradictory source= is rejected with 400). For report-level enumeration prefer listAudits.",
						schema: { type: "string" },
					},
					{
						name: "protocol",
						in: "query",
						description:
							"Audit-metadata filter: audited protocol/codebase name (substring match). Narrows results to audit-source chunks.",
						schema: { type: "string" },
					},
					{
						name: "severity",
						in: "query",
						description:
							"Audit-metadata filter, case-insensitive. CAVEAT: severity labels the MATCHED CHUNK's section (inferred from PDF-derived headings), not the report or a specific finding: an architecture chunk can carry 'high' while the findings table reads 'unknown'; do not treat a filtered result set as a complete list of findings at that severity. Unknown values are rejected with a 400.",
						schema: {
							type: "string",
							enum: [
								"critical",
								"high",
								"medium",
								"low",
								"informational",
								"unknown",
							],
						},
					},
					{
						name: "limit",
						in: "query",
						description: "Max results (default 8, max 25)",
						schema: { type: "integer", minimum: 1, maximum: 25, default: 8 },
					},
					{
						name: "sources",
						in: "query",
						description:
							"Several declared sources in one call, comma-separated (e.g. cap,sep,dev-docs); a comma in `source` is read the same way. Each source is searched exactly as `source=<one>&limit=<perSource>` would search it, and all rows come back in ONE ranking across sources: identifier-named documents first, then confidence, the rule each source already uses for its own rows. A reader that keeps only the first rows gets the best of every source, not the first sources named. Each row names its source. meta.bySource carries each source's status, returned count, matchMode, sourceDocCount and resultsHash. The rows are the single-source call's rows; scores can differ in the fourth decimal between any two calls that embed the query separately (two single-source calls on different instances do too), which can swap near-tied rows, so compare row ids across separate calls. A source that cannot be read is named in meta.warnings and bySource while the others answer; no source readable is a 503. Counts as one request against the rate limit. No sourceAdvisory on this form.",
						style: "form",
						explode: false,
						schema: {
							type: "array",
							items: { type: "string", enum: [...RESEARCH_SOURCES] },
						},
					},
					{
						name: "perSource",
						in: "query",
						description:
							"Rows per source when several sources are requested (default 8, max 25; `limit` is read when absent). With one source it is the same as `limit`.",
						schema: { type: "integer", minimum: 1, maximum: 25, default: 8 },
					},
					{ $ref: "#/components/parameters/fields" },
				],
				responses: {
					"200": {
						description: "Research results",
						headers: {
							"X-Scout-Match-Mode": {
								description:
									"The retrieval mode that produced this page, the same value as meta.matchMode: `vector` or `keyword`.",
								schema: { type: "string", enum: [...RESEARCH_MODES] },
							},
							"Server-Timing": {
								description:
									"Our own wall time per phase in milliseconds (init, embed, vector, rank, total), so a consumer can split our time from transfer time.",
								schema: { type: "string" },
							},
						},
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/Meta" },
												{
													type: "object",
													properties: {
														matchMode: {
															type: "string",
															enum: ["vector", "keyword"],
															description:
																"vector = similarity ranking over embeddings (conceptual, not literal keyword truth); keyword = vector search unavailable, coarse keyword match over title and content.",
														},
														matchModeLabel: { type: "string" },
														query: {
															type: "string",
															description: "The query as the server parsed it.",
														},
														mode: {
															type: "string",
															enum: ["vector", "keyword"],
															description:
																"How this page was retrieved: 'vector' = semantic similarity over embeddings (the normal path); 'keyword' = literal-match fallback when embeddings are unavailable. Scores are not comparable across modes.",
														},
														model: {
															type: "string",
															nullable: true,
															description:
																"Embedding model used for vector retrieval (e.g. voyage-3); null in keyword mode.",
														},
														scoreModel: {
															type: "object",
															description:
																"What `confidence.score` measures in this response; read it before comparing scores across sources.",
															properties: {
																version: { type: "string" },
																fields: {
																	type: "array",
																	items: { type: "string" },
																},
																note: { type: "string" },
															},
														},
														sourceEmpty: {
															type: "boolean",
															description:
																"True when the `source` filter names a declared source that holds no documents yet. The page is an empty vector page (no keyword pass, no advisory): an empty source, not a miss. Drop the filter or pick another source.",
														},
														sourceDocCount: {
															type: "integer",
															description:
																"How many documents the corpus holds for the `source` filter (present only on source-scoped calls). A consumer can skip a source below its per-source take before sending.",
														},
														resultsHash: {
															type: "string",
															description:
																"sha256 of the `results` array. `generatedAt` changes on every call, the evidence does not; compare this to tell two reads apart.",
														},
														bySource: {
															type: "array",
															description:
																"Present on a several-source call (`sources`): one entry per requested source, in the order given. resultsHash hashes this source's rows, the rows its single-source call (same q, limit=perSource) returns; across separate calls compare row ids, since scores can differ in the fourth decimal; status other than 200 means that source could not be read and its rows are missing (also named in meta.warnings).",
															items: {
																type: "object",
																properties: {
																	source: {
																		type: "string",
																		enum: [...RESEARCH_SOURCES],
																	},
																	status: {
																		type: "integer",
																		description:
																			"HTTP status of this source's read (200 = answered). Not dated: it describes this response only.",
																	},
																	returned: { type: "integer" },
																	matchMode: {
																		type: "string",
																		enum: [...RESEARCH_MODES],
																	},
																	sourceDocCount: { type: "integer" },
																	sourceEmpty: { type: "boolean" },
																	resultsHash: { type: "string" },
																	error: { type: "string" },
																},
															},
														},
														sourceAdvisory: {
															type: "object",
															description:
																"Present when stronger matches exist outside the requested `source`: the in-source top is a weak neighbour of the question. Not emitted for an empty source.",
															properties: {
																note: { type: "string" },
																inSourceTopScore: { type: "number" },
																corpusWideTopScore: { type: "number" },
																corpusWideTopSource: {
																	type: "string",
																	nullable: true,
																},
															},
														},
														mainnetProtocol: {
															type: "object",
															description:
																"Present only on a recency question about the mainnet upgrade (recent mainnet upgrade, latest protocol upgrade): the protocol the Stellar mainnet runs, from the header of the first mainnet ledger carrying it (source, a Horizon ledger), read on asOf. Only that ledger makes an upgrade live on mainnet; a release, a testnet upgrade or an announced vote date does not. Rows whose title names this protocol rank first; a row naming a higher protocol describes an upgrade not voted in as of asOf.",
															properties: {
																protocol: { type: "integer" },
																activatedAt: {
																	type: "string",
																	format: "date-time",
																},
																firstLedger: { type: "integer" },
																source: { type: "string" },
																asOf: { type: "string", format: "date" },
																note: { type: "string" },
															},
														},
													},
												},
											],
										},
										results: {
											type: "array",
											items: { $ref: "#/components/schemas/ResearchResult" },
										},
									},
								},
							},
						},
					},
					"400": {
						description:
							"The call is wrong: missing q, an unknown source or category, audit-only filters on a non-audit source, or a category with a source other than stellar-discussions. Fix the call; do not retry it as is.",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RequestError" },
							},
						},
					},
					"429": rateLimited429(),
					"503": {
						description:
							"A read failed: the database handle could not be opened, or both the vector and the keyword stage threw. An outage, NOT an empty result: retry after Retry-After.",
						headers: {
							"Retry-After": {
								description:
									"Seconds to wait before resending (2 on database reads).",
								schema: { type: "integer" },
							},
							"Server-Timing": {
								description: "Our own wall time, as on a 200.",
								schema: { type: "string" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
				},
			},
		},
		"/api/skills": {
			get: {
				operationId: "listSkills",
				tags: ["Skills"],
				summary: "List AI skills for Stellar builders",
				description:
					"Catalog of installable Stellar AI skills/tools: both sections of SDF's skills.stellar.org registry (source=sdf for the SDF-authored set, source=community for Community Built entries, listed but not reviewed by SDF) merged with curated entries and approved submissions. Each entry carries `install`, `kind` (skill-md | mcp-server | sdk | cli | agent-kit | tool) and repo/docs links; filter by `source`/`kind`. meta.registry says what the registry listed, resolved and could not fetch. Answers 'what Stellar AI skills / MCP servers can I install'. Not for ONE named skill's full content → use getSkill.",
				"x-routing": {
					purpose:
						"Browse installable Stellar AI skills, MCP servers, SDKs, CLIs, and agent kits.",
					keywords: [
						"skill",
						"skills",
						"ai skills",
						"mcp",
						"mcp server",
						"sdk",
						"cli",
						"agent kit",
						"tool",
						"install",
						"installable",
						"skill-md",
						"skills.stellar.org",
						"marketplace",
						"catalog",
						"x402",
						"agent payments",
						"accept payments",
						"which skill should I install",
					],
					useWhen: [
						"what Stellar AI skills / MCP servers / SDKs can I install",
						"is there a skill for soroban / anchors / payments",
						"matching a builder's idea to the right installable tool",
					],
					notFor: [
						"the full SKILL.md text or install details of ONE named skill -> getSkill",
						"built/funded products in the ecosystem (not installable agent skills) -> searchProjects",
						"GitHub source repos -> searchRepos",
						"docs/standards/how-to knowledge -> searchResearch",
					],
					exampleQuestions: [
						"What MCP servers exist for Stellar?",
						"Is there a skill for anchors?",
						"Which skill should my agent install to accept x402 payments?",
					],
				},
				parameters: [
					{
						name: "q",
						in: "query",
						description:
							"Free-text filter over skill name, tagline, description and tags (all terms must match). Omit to list everything. Previously accepted and ignored: a query returned the full catalog.",
						schema: { type: "string" },
					},

					{
						name: "source",
						in: "query",
						description: "Filter by source",
						schema: {
							type: "string",
							enum: [
								"sdf",
								"stellarlight",
								"lumenloop",
								"external",
								"community",
							],
						},
					},
					{
						name: "kind",
						in: "query",
						description: "Filter by skill kind",
						schema: {
							type: "string",
							enum: [
								"skill-md",
								"mcp-server",
								"sdk",
								"cli",
								"agent-kit",
								"tool",
							],
						},
					},
				],
				responses: {
					"200": {
						description: "Skills catalog",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/Meta" },
												{
													type: "object",
													properties: {
														matchMode: {
															type: "string",
															enum: ["all", "filtered"],
															description:
																"How rows matched q: filtered = rows contain the query terms literally; all = no text query (structured filters only).",
														},
														matchModeLabel: { type: "string" },
														counts: {
															type: "object",
															properties: {
																bySource: {
																	type: "object",
																	description:
																		"Skills in the whole catalog per source, before the source, kind and q filters (a different denominator from total). A source is null when its read failed, so its count is unknown, not zero: sdf when the registry did not answer, community when that read failed or the registry did not answer.",
																	properties: {
																		sdf: { type: "integer", nullable: true },
																		stellarlight: { type: "integer" },
																		lumenloop: { type: "integer" },
																		external: { type: "integer" },
																		community: {
																			type: "integer",
																			nullable: true,
																		},
																	},
																},
															},
														},
														validKinds: {
															type: "array",
															items: { type: "string" },
															description:
																"Every value the kind filter accepts (unknown values 400 with this list).",
														},
														validSources: {
															type: "array",
															items: { type: "string" },
															description:
																"Every value the source filter accepts (unknown values 400 with this list).",
														},
														registry: {
															type: "object",
															description:
																"What the skills.stellar.org registry contributed to this page: listed = names in its llms.txt (both sections), served = those whose SKILL.md resolved, merged = registry copies replaced by a curated entry of the same skill, unreachable = listed names whose SKILL.md could not be fetched (named, never hidden). live=false means the registry did not answer and the SDF set came from a fallback list, so community-built entries are missing.",
															properties: {
																url: { type: "string" },
																live: { type: "boolean" },
																listed: { type: "integer" },
																served: { type: "integer" },
																merged: { type: "integer" },
																unreachable: {
																	type: "array",
																	items: { type: "string" },
																},
															},
														},
													},
												},
											],
										},
										skills: {
											type: "array",
											items: { $ref: "#/components/schemas/Skill" },
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/skills/{name}": {
			get: {
				operationId: "getSkill",
				tags: ["Skills"],
				summary: "Get one skill's full content",
				description:
					"Full detail for ONE skill by slug or display name: metadata plus, for entries listed on skills.stellar.org (SDF authored and community-built), the complete raw SKILL.md text (`.skill.content`, fetched live from where the registry links it). 404s with a hint to list /api/skills when unknown. Use when you know the skill and need its actual instructions or install command. Not for discovering which skills exist → use listSkills.",
				"x-routing": {
					purpose:
						"One skill's full SKILL.md content, metadata, and install command.",
					keywords: [
						"skill content",
						"skill.md",
						"install command",
						"instructions",
						"agentic payments",
						"smart-contracts skill",
						"stellar-scout",
					],
					useWhen: [
						"you already know a skill name and need its actual instructions / install command / SKILL.md body to follow or quote",
					],
					notFor: [
						"browsing or discovering which skills exist -> listSkills",
						"conceptual docs or standards behind a topic (not a packaged skill) -> searchResearch",
					],
					exampleQuestions: [
						"Show me the SKILL.md for agentic-payments",
						"How do I install the smart-contracts skill?",
					],
				},
				parameters: [
					{
						name: "name",
						in: "path",
						required: true,
						description:
							"Skill slug (e.g. 'smart-contracts', 'stellar-scout', 'rozo-intent-pay')",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "Skill detail with content",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"One skill's full record, including SKILL.md content for sources that ship one (metadata-only otherwise).",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												operator: {
													type: "string",
													description: "Who runs this skill's upstream.",
												},
											},
										},
										skill: {
											type: "object",
											properties: {
												slug: { type: "string" },
												name: { type: "string" },
												description: { type: "string", nullable: true },
												tagline: { type: "string", nullable: true },
												source: {
													type: "string",
													description:
														"Which catalog the skill comes from (e.g. sdf-official, stellarlight).",
												},
												targetUser: {
													type: "array",
													items: { type: "string" },
													description:
														"Audiences it serves: dev / founder / agent.",
												},
												tags: { type: "array", items: { type: "string" } },
												kind: {
													type: "string",
													description:
														"skill-md | mcp-server | sdk | cli | agent-kit | tool",
												},
												install: {
													type: "string",
													nullable: true,
													description: "The command to install it.",
												},
												installAlt: {
													type: "array",
													description:
														"Alternate install commands for other agent runtimes, as on listSkills rows: {label, command} entries. Absent when only the primary install applies.",
													items: {
														type: "object",
														properties: {
															label: {
																type: "string",
																description:
																	"The runtime the command is for (e.g. 'Codex'): a name, not dated.",
															},
															command: { type: "string" },
														},
													},
												},
												registry: {
													type: "string",
													description:
														"'skills.stellar.org' when SDF's registry lists the entry; absent otherwise (as on listSkills rows).",
												},
												rawUrl: {
													type: "string",
													description:
														"Raw SKILL.md URL for entries skills.stellar.org lists; absent elsewhere.",
												},
												userInvocable: {
													type: "boolean",
													description:
														"Registry entries only: whether the skill is user-invocable in skills.stellar.org's sense; absent elsewhere.",
												},
												argumentHint: {
													type: "string",
													description:
														"Registry entries only: the argument hint (e.g. '[payment task]'); absent elsewhere.",
												},
												homepage: { type: "string", nullable: true },
												repository: { type: "string", nullable: true },
												docs: { type: "string", nullable: true },
												featured: { type: "boolean" },
												compatibility: {
													type: "array",
													items: { type: "string" },
													description: "Agent hosts known to run it.",
												},
												content: {
													type: "string",
													nullable: true,
													description:
														"Full SKILL.md text; null when the source ships no file; absence of content is not absence of the skill.",
												},
											},
										},
									},
								},
							},
						},
					},
					"404": {
						description: "Skill not found",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ErrorResponse" },
							},
						},
					},
				},
			},
		},
		"/api/clusters": {
			get: {
				operationId: "getClusters",
				tags: ["Analytics"],
				summary: "Topic clusters with crowdedness scores",
				description:
					"Groups the active Stellar project directory into topic clusters scored on crowdedness (1-10, log-scaled): the market-map view of saturated vs underbuilt lanes, i.e. WHERE TO BUILD. Per cluster: size, SCF funding, hackathon winners, sample projects; `dimension=category|types`. Answers 'what's crowded / where is whitespace'. Not for looking up a named project → use searchProjects.",
				"x-routing": {
					purpose:
						"Category crowdedness / whitespace analysis over the project directory.",
					keywords: [
						"crowded",
						"crowdedness",
						"saturated",
						"underbuilt",
						"whitespace",
						"opportunity gap",
						"where to build",
						"market map",
						"category counts",
						"clusters",
						"room to build",
						"competition",
						"wallets",
						"dex",
						"lending",
						"rwa",
						"oracle",
						"nft",
						"anchors",
						"defi",
					],
					useWhen: [
						"what's the most crowded category on Stellar / which categories are crowded",
						"show me an underbuilt/whitespace area / where is the competition thin",
						"how many projects (or SCF-funded projects) are in RWA vs wallets / per category",
						"'where should I build' opportunity-gap questions across the project directory",
					],
					notFor: [
						"ranking the top projects/repos by stars or activity -> getLeaderboard",
						"ecosystem-wide totals (events + funding + status funnel) -> analyzeEcosystem",
						"finding/looking up an actual named project in a category -> searchProjects",
					],
					exampleQuestions: [
						"What's the most crowded category on Stellar?",
						"How many projects are in RWA vs wallets?",
						"Where is there room to build?",
						// 2026-09-05 routing battery (T4): "verticals" and "least" were
						// absent from every field, so the question gated out entirely.
						"Which verticals on Stellar have the least competition?",
						"How crowded is lending?",
					],
				},
				parameters: [
					{
						name: "dimension",
						in: "query",
						description: "Cluster by category (coarse 7-cat) or types (finer)",
						schema: {
							type: "string",
							enum: ["category", "types"],
							default: "category",
						},
					},
					{
						name: "minSize",
						in: "query",
						description: "Only include clusters with at least N projects",
						schema: { type: "integer", minimum: 1 },
					},
				],
				responses: {
					"503": {
						description:
							"The projects read behind the clusters failed: an outage, NOT an empty directory or a zero count. Retry after Retry-After. A value filter that matches nothing after a read that ran is a 200 with clusters [] and meta.advisory.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending (2).",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
					"200": {
						description: "Cluster list",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/Meta" },
												{
													type: "object",
													properties: {
														population: {
															$ref: "#/components/schemas/PopulationScope",
														},
														dimensions: {
															type: "array",
															items: { type: "string" },
															description:
																"Every value the dimension param accepts: the live vocabulary for cluster views.",
														},
														notes: {
															type: "object",
															description:
																"Reading notes keyed by topic (an object, not an array).",
															properties: {
																crowdedness: {
																	type: "string",
																	description:
																		"How the crowdedness score is computed and read.",
																},
															},
														},
														advisory: {
															type: "object",
															description:
																"Present only when a cluster value filter (key, category, type or q) matched no cluster: what to pass instead.",
															properties: {
																summary: {
																	type: "string",
																	description:
																		"Written for this response from its filter, so not dated on its own.",
																},
																availableKeys: {
																	type: "array",
																	items: { type: "string" },
																	description:
																		"Every cluster key: the category clusters, then the types clusters, so a value in both (Infrastructure) appears twice. Order is not a rank.",
																},
															},
														},
													},
												},
											],
										},
										clusters: {
											type: "array",
											items: { $ref: "#/components/schemas/Cluster" },
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/analyze": {
			get: {
				operationId: "analyzeEcosystem",
				tags: ["Analytics"],
				summary: "Cross-event Stellar ecosystem analytics rollup",
				description:
					"The cross-ecosystem macro rollup: totals no single-event tool answers. Slice via `dimension=hackathons|categories|funding|tvl|gaps|developers|toolchain`: hackathon + SCF-funding totals, category distribution, DeFi TVL (dated), `gaps` (per-vertical whitespace: what should I build), `developers` (Electric Capital monthly-active devs + trend), and `toolchain` (Soroban-SDK and JS-SDK version-status distribution, apart and combined + deprecated-toolchain roster + CI/test presence). gaps/developers/toolchain are SUPPLY/commit-side and as-of dated; never demand or a headcount.",
				"x-routing": {
					purpose:
						"Ecosystem-wide macro totals: hackathons, SCF funding, category distribution, TVL.",
					keywords: [
						"total",
						"totals",
						"overall",
						"aggregate",
						"macro stats",
						"ecosystem-wide",
						"state of",
						"prize money",
						"prize pools",
						"totalPrizePoolUSD",
						"registered hackers",
						"scf funding distributed",
						"stellar community fund",
						"awarded in total",
						"total awarded",
						"mean award",
						"per-round breakdown",
						"status funnel",
						"built vs abandoned",
						"category distribution",
						"project counts by category",
						"tvl",
						"total value locked",
						"defi tvl",
						"defillama",
						"top protocols by tvl",
						"gaps",
						"whitespace",
						"what should i build",
						"underserved",
						"under-built",
						"missing",
						"opportunity",
						"which verticals are thin",
						"no live projects",
						"how many developers",
						"active developers",
						"developer count",
						"monthly active developers",
						"developer growth",
						"developer trend",
						"full-time developers",
						"electric capital",
						"devs building on stellar",
						"how many devs",
					],
					useWhen: [
						"what's the overall state of Stellar hackathons/grants",
						"total SCF funding distributed / mean award size",
						"how much prize money across all hackathons (totalEvents, prize pools, registered hackers; live from DoraHacks)",
						"how many projects get built vs abandoned after hackathons",
						"total/top DeFi TVL on Stellar (DefiLlama-tracked protocols only; undercounts chain-wide TVL; as-of dated, never an exact to-the-dollar live figure)",
						"what to build / where the whitespace is: dimension=gaps returns per-vertical coverage + which product types are under-built, built-but-unproven (nothing Live), or absent, SUPPLY-side, not demand",
						"how many active developers build on Stellar / developer growth or trend / where they are: dimension=developers returns the current Electric Capital monthly-active-dev count (total + Stellar-exclusive), month/year deltas, full-time/part-time tenure, top countries, and peer-chain scale; commit-derived and as-of dated, not a headcount",
					],
					notFor: [
						"per-category project COUNTS / crowdedness (raw distribution) -> getClusters; dimension=gaps is the richer whitespace view (proven/funded/absent)",
						"a ranked list of top/active projects -> getLeaderboard",
						"one specific hackathon's details -> getHackathon",
						"comparing two hackathons head-to-head -> compareHackathons",
					],
					exampleQuestions: [
						"How much SCF funding has been distributed in total?",
						"What's the total prize money across all Stellar hackathons?",
						"What's the total DeFi TVL on Stellar?",
						"What should I build on Stellar / where are the gaps?",
						"Which product verticals have no Live projects yet?",
						"How many active developers are building on Stellar? (dimension=developers)",
						"Is Stellar's developer base growing year over year?",
						// 2026-09-05 routing battery (T1): the newcomer's version of the
						// developers question — "anyone", "actually", "dead" were in no
						// field. dimension=developers is the dated answer.
						"Is anyone actually still building on Stellar, or is it dead? (dimension=developers)",
					],
				},
				parameters: [
					{
						name: "dimension",
						in: "query",
						description: "Which slice to return",
						schema: {
							type: "string",
							enum: [
								"all",
								"hackathons",
								"categories",
								"funding",
								"tvl",
								"gaps",
								"developers",
								"toolchain",
							],
							default: "all",
						},
					},
				],
				responses: {
					"503": {
						description:
							"The projects read behind categories, funding, tvl or gaps, the repos scan read behind toolchain (dimension=all included for both), or the DoraHacks read behind dimension=hackathons failed: an outage, NOT a zero count, total or TVL, and nothing was stored. Retry after Retry-After.",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending (2).",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
					"200": {
						description: "Analytics rollup",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											properties: {
												population: {
													$ref: "#/components/schemas/PopulationScope",
												},
												dimension: {
													type: "string",
													description:
														"The dimension this response was computed for.",
												},
												validDimensions: {
													type: "array",
													items: { type: "string" },
													description:
														"Every value the dimension param accepts (unknown values 400 with this list).",
												},
												source: { type: "string", format: "uri" },
												generatedAt: { type: "string", format: "date-time" },
												warnings: {
													type: "array",
													items: { type: "string" },
													description:
														"Present only when a block of a dimension=all response is null because its read failed this request (today: hackathons): what is missing, and that it is unknown, not zero.",
												},
											},
										},
										toolchain: {
											type: "object",
											description:
												"SDK support status across scanned repos, for two SDK lines apart and combined: bySorobanSdkStatus (the Rust soroban-sdk crate), byJsSdkStatus (the JavaScript Stellar SDK dependency), and byVersionStatus / deprecatedTotal (deprecated when EITHER line is). Deprecated rows are named with the line behind each. Present for dimension=all|toolchain.",
											properties: {
												scannedRepos: {
													type: "integer",
													description:
														"Repos in the corpus carrying a soroban-sdk version: the POPULATION, not the sample the buckets were computed over. Divide rates by measuredRepos, not by this.",
												},
												measuredRepos: {
													type: "integer",
													description:
														"How many repos byVersionStatus was actually computed over. Equal to scannedRepos when measurementComplete is true; smaller when the scan hit its cap. THIS is the denominator for any rate.",
												},
												measurementComplete: {
													type: "boolean",
													description:
														"false = the buckets describe only part of the population; a rate taken against scannedRepos would understate every status.",
												},
												deprecatedTotal: {
													type: "integer",
													description: `Repos among measuredRepos (those carrying a soroban-sdk version) deprecated on EITHER SDK line, by our floors: a soroban-sdk major below ${SUPPORTED_FLOOR_MAJOR}, or a JavaScript Stellar dependency on @stellar/stellar-sdk major below ${JS_SDK_SUPPORTED_FLOOR_MAJOR} or on ${[...PUBLISHER_DEPRECATED_JS_PACKAGES].join(", ")} at any version (their npm publishers mark them deprecated). Equals byVersionStatus.deprecated. Not a soroban-sdk count: read bySorobanSdkStatus.deprecated for that, byJsSdkStatus.deprecated for the JS line. A repo deprecated on both counts once here.`,
												},
												deprecatedListTruncated: {
													type: "boolean",
													description:
														"true = deprecatedRepos is a capped sample (50) and shorter than deprecatedTotal; never read its length as the count.",
												},
												byVersionStatus: {
													type: "object",
													description:
														"Combined status counts (current, supported, deprecated, unknown): deprecated when EITHER SDK line is, else the soroban-sdk status when readable, else the JS one.",
													additionalProperties: { type: "integer" },
												},
												bySorobanSdkStatus: {
													type: "object",
													description:
														"The Rust soroban-sdk pin alone, per status (current = newest major; deprecated = major below our floor of 21; unknown = rc/git/unpinned). supported is our floor, not the publisher's window of its two newest majors.",
													additionalProperties: { type: "integer" },
												},
												byJsSdkStatus: {
													type: "object",
													description:
														"The JavaScript Stellar dependency alone, per status, over the same repos as scannedRepos (those carrying a soroban-sdk version), so not an ecosystem-wide JavaScript count: repos whose scan found only a JS dependency are not in this block. deprecated = @stellar/stellar-sdk below 14, or stellar-sdk, @stellar/stellar-base or soroban-client (npm publisher-deprecated); unknown = no JS dependency the table covers, or one whose range names no released major (pre-release, unpinned, git, workspace, or a range without a dotted version).",
													additionalProperties: { type: "integer" },
												},
												deprecationRule: {
													type: "object",
													description:
														"The rule behind every deprecated status in this block, as of the dated tables. A soroban-sdk pin is deprecated when its major is below sorobanSdkMajorBelow; an @stellar/stellar-sdk pin when its major is below jsSdkMajorBelow; a package in jsDeprecatedPackages at any version. Otherwise a pre-release, git, workspace or unpinned version, or a JS range without a dotted major (^13), reads unknown, never deprecated. Our floors, not the publishers' support windows.",
													properties: {
														sorobanSdkMajorBelow: { type: "integer" },
														jsSdkMajorBelow: { type: "integer" },
														jsDeprecatedPackages: {
															type: "array",
															items: { type: "string" },
														},
														sorobanSdkTableAsOf: {
															type: "string",
															format: "date",
														},
														jsSdkTableAsOf: { type: "string", format: "date" },
													},
												},
												deprecatedRepos: {
													type: "array",
													description:
														"Repos deprecated on either SDK line (a capped sample; see deprecatedListTruncated), each naming the line behind it. Order: rows deprecated on the soroban-sdk line (deprecatedBy soroban-sdk or both) first, then js-sdk rows, which fill the sample only while fewer than 50 repos are deprecated on the soroban-sdk line; no rank within each group. Ordered, so not a representative sample: never read a share off it. A row's versions are not a deprecated-version list: apply deprecationRule.",
													items: {
														type: "object",
														properties: {
															fullName: { type: "string" },
															projectSlug: { type: "string", nullable: true },
															sorobanSdkVersion: {
																type: "string",
																nullable: true,
															},
															sorobanSdkStatus: {
																type: "string",
																enum: [...VERSION_STATUSES],
															},
															stellarJsDep: {
																type: "string",
																nullable: true,
																description:
																	"The JavaScript Stellar dependency as scanned (name@range); null = none found.",
															},
															jsSdkStatus: {
																type: "string",
																enum: [...VERSION_STATUSES],
															},
															deprecatedBy: {
																type: "string",
																enum: [...DEPRECATED_BY],
																description:
																	"Which SDK line makes this row deprecated: soroban-sdk (the Rust crate), js-sdk (the JavaScript dependency only; its soroban-sdk may be supported), or both.",
															},
														},
													},
												},
												engineeringPractice: {
													type: "object",
													description:
														"Repos whose latest scan recorded tree-level CI and test presence: presence facts only, not CI results.",
													properties: {
														reposWithPracticeFacts: { type: "integer" },
														ciPresent: { type: "integer" },
														testsPresent: { type: "integer" },
													},
												},
												factsAsOf: {
													type: "string",
													format: "date",
													description:
														"When the SDK facts below were last read from their sources as a set; each row also carries its own asOf. A weekly check re-reads the advisories, registry fields (deprecated message, latest major, yanks) and the soroban-sdk crates.io index behind them and flags drift; it does not re-read the renamed and moved statements or the idiom source pages.",
												},
												advisories: {
													type: "array",
													description:
														"Security advisories on the packages in packages, each as its publisher records it: the GitHub Advisory Database (source reviewed, unreviewed or malware) or, where the database does not hold one, the maintainer's repository advisory (source repository). affected is verbatim. alsoAffects names the soroban-sdk releases whose dependency tree reaches an affected version of a crate in affected, with the path, so a repo can inherit an advisory on a crate it never declares; the walk has a depth cap, so check the lockfile (Cargo.lock, package-lock.json) for the versions actually built. Not a mapping of scanned repos to advisories. Order carries no rank.",
													items: {
														type: "object",
														properties: {
															ghsa: { type: "string" },
															cve: { type: "string", nullable: true },
															severity: {
																type: "string",
																enum: [...ADVISORY_SEVERITIES],
															},
															summary: { type: "string" },
															source: {
																type: "string",
																enum: [...ADVISORY_SOURCES],
															},
															url: { type: "string", format: "uri" },
															repository: {
																type: "string",
																description: "owner/repo of the affected code.",
															},
															publishedAt: { type: "string", format: "date" },
															affected: {
																type: "array",
																items: {
																	type: "object",
																	properties: {
																		ecosystem: {
																			type: "string",
																			description:
																				"GitHub's advisory ecosystem (rust = crates.io).",
																		},
																		package: { type: "string" },
																		vulnerableRange: {
																			type: "string",
																			description:
																				"Comparators joined by ', ', e.g. '>= 25.0.0, < 25.3.0'.",
																		},
																		firstPatched: {
																			type: "string",
																			nullable: true,
																			description:
																				"null = the advisory names no patched version.",
																		},
																	},
																},
															},
															alsoAffects: {
																type: "array",
																description: `soroban-sdk releases whose dependency tree reaches an affected version of a crate in affected, read from the crates.io index: normal, non-optional dependencies through soroban-* and stellar-* crates, up to ${ALSO_AFFECTS_MAX_HOPS} hops, stable releases. Per release and build class the strongest path is kept. [] = no soroban-sdk release reaches an affected version within ${ALSO_AFFECTS_MAX_HOPS} hops of that tree, not a clearance beyond it: check the lockfile.`,
																items: {
																	type: "object",
																	properties: {
																		ecosystem: { type: "string" },
																		package: {
																			type: "string",
																			description:
																				"The crate a repo declares (soroban-sdk).",
																		},
																		vulnerableRange: {
																			type: "string",
																			description:
																				"Its releases that inherit the advisory, in the advisory range grammar.",
																		},
																		via: {
																			type: "string",
																			description:
																				"The crate the advisory names (the last crate of path).",
																		},
																		path: {
																			type: "array",
																			items: { type: "string" },
																			description:
																				"Crate names from package to via, e.g. soroban-sdk, soroban-env-host, soroban-env-common, stellar-xdr.",
																		},
																		targets: {
																			type: "array",
																			items: { type: "string", nullable: true },
																			description:
																				"The target cfg of each hop (one per hop); null = every target.",
																		},
																		appliesTo: {
																			type: "string",
																			enum: [...APPLIES_TO],
																			description:
																				"The builds the path is in, from every hop's target: a host-only path never reaches the deployed wasm contract.",
																		},
																		pin: {
																			type: "string",
																			enum: [...INHERITED_PINS],
																			description:
																				"exact = every hop of path is an = requirement, so those builds compile an affected version; minimum = at least one hop admits a range of versions, so the lockfile decides.",
																		},
																		basis: { type: "string" },
																		sourceUrl: {
																			type: "string",
																			format: "uri",
																		},
																	},
																},
															},
															asOf: { type: "string", format: "date" },
														},
													},
												},
												packages: {
													type: "array",
													description:
														"Stellar SDK packages and their status on their own registry: active, deprecated (the registry's own deprecated field), renamed (the publisher names a new package; the old name still resolves unmarked) or moved (the publisher names a new registry or scope; the old one still gets releases for now). statement is the publisher's words, verbatim. Packages named by an advisory are listed too. Order carries no rank.",
													items: {
														type: "object",
														properties: {
															registry: {
																type: "string",
																enum: [...SDK_REGISTRIES],
															},
															name: { type: "string" },
															repository: { type: "string" },
															status: {
																type: "string",
																enum: [...PACKAGE_STATUSES],
															},
															statusScope: {
																type: "string",
																nullable: true,
																description:
																	"What the status covers when it is not the whole package (soroban-cli: renamed as a binary, still a library); null = the whole package.",
															},
															replacement: {
																type: "object",
																nullable: true,
																description: "null for an active package.",
																properties: {
																	registry: {
																		type: "string",
																		enum: [...SDK_REGISTRIES],
																	},
																	name: { type: "string" },
																},
															},
															statement: { type: "string", nullable: true },
															statementUrl: {
																type: "string",
																format: "uri",
																nullable: true,
															},
															latestMajor: {
																type: "integer",
																description:
																	"Major of the registry's latest stable release on asOf.",
															},
															withdrawnVersions: {
																type: "array",
																items: { type: "string" },
																description:
																	"Versions the registry marks not for use: crates.io and JSR yanks, npm versions deprecated one by one. [] = checked, none.",
															},
															registryUrl: { type: "string", format: "uri" },
															asOf: { type: "string", format: "date" },
														},
													},
												},
												idioms: {
													type: "array",
													description:
														"Deprecated code patterns with their replacements, each stated by an official source (SDK or CLI source, release notes, or developers.stellar.org) and applying from appliesFrom. Not every deprecation: a pattern missing here is not a claim that it is current. pattern is a JavaScript regular expression source, no flags, applied to one line at a time; a match is a place to look, not proof of use. Order carries no rank.",
													items: {
														type: "object",
														properties: {
															id: { type: "string" },
															scope: {
																type: "string",
																enum: [...IDIOM_SCOPES],
															},
															deprecated: { type: "string" },
															replacement: { type: "string" },
															pattern: { type: "string" },
															example: { type: "string" },
															appliesFrom: {
																type: "object",
																properties: {
																	name: { type: "string" },
																	version: { type: "string" },
																},
															},
															statement: { type: "string" },
															sourceUrl: { type: "string", format: "uri" },
															asOf: { type: "string", format: "date" },
														},
													},
												},
												adoption: {
													type: "object",
													description:
														"Repos per SDK major, from each repo's stored requirement (the first major it names; git, path, workspace and unpinned requirements are not readable). share = repos / readable. byMajor is newest major first, not a rank.",
													properties: {
														sorobanSdk: {
															type: "object",
															description:
																"Over scannedRepos (repos carrying a soroban-sdk version).",
															properties: {
																repos: { type: "integer" },
																readable: { type: "integer" },
																byMajor: { type: "array", items: MAJOR_SHARE },
															},
														},
														jsSdk: {
															type: "object",
															description:
																"@stellar/stellar-sdk over every scanned repo whose stored JS dependency it is, with or without a soroban-sdk version. The scan stores one Stellar JS dependency per repo (@stellar/stellar-sdk first), so repos is a floor.",
															properties: {
																reposWithNpmDependency: {
																	type: "integer",
																	description:
																		"Scanned repos whose stored Stellar JS dependency is an npm package (any the scanner reads, not only @stellar/stellar-sdk); the scanner's language markers are not counted.",
																},
																measurementComplete: { type: "boolean" },
																repos: { type: "integer" },
																readable: { type: "integer" },
																byMajor: { type: "array", items: MAJOR_SHARE },
															},
														},
													},
												},
												basis: { type: "string" },
											},
										},
										categories: {
											type: "object",
											description:
												"Present for dimension=all|categories: project counts by category over the active population (see meta.population).",
											properties: {
												totalProjects: { type: "integer" },
												scope: { type: "string" },
												distribution: {
													type: "array",
													description:
														"Per-category rollup, largest projectCount first.",
													items: {
														type: "object",
														properties: {
															category: { type: "string" },
															projectCount: { type: "integer" },
															scfFundedCount: { type: "integer" },
															scfTotalUSD: { type: "number" },
															hackathonWinnerCount: { type: "integer" },
														},
													},
												},
											},
										},
										developers: {
											type: "object",
											description:
												"Present for dimension=all|developers: Electric Capital ecosystem developer counts with their snapshot date; cite the snapshot date, not generatedAt.",
											properties: {
												asOf: {
													type: "string",
													format: "date",
													description:
														"Electric Capital snapshot date: cite THIS, not generatedAt.",
												},
												source: { type: "string" },
												sourceUrl: { type: "string", nullable: true },
												monthlyActiveDevs: {
													type: "object",
													properties: {
														total: { type: "integer" },
														exclusive: {
															type: "integer",
															description:
																"Devs building ONLY on Stellar: the truer measure of committed builders.",
														},
														multichain: { type: "integer" },
														allTimePeak: { type: "integer" },
														allTimePeakDay: {
															type: "string",
															format: "date",
														},
														trend: {
															type: "object",
															properties: {
																vs30dAgo: { type: "integer" },
																vs90dAgo: { type: "integer" },
																vs1yAgo: { type: "integer" },
																momPct: { type: "number", nullable: true },
																yoyPct: { type: "number", nullable: true },
															},
														},
													},
												},
												commits28d: { type: "integer", nullable: true },
												tenure: {
													type: "object",
													nullable: true,
													properties: {
														fullTime: { type: "integer" },
														partTime: { type: "integer" },
														oneTime: { type: "integer" },
													},
												},
												geography: {
													type: "object",
													nullable: true,
													properties: {
														located: { type: "integer" },
														unknown: { type: "integer" },
														topCountries: {
															type: "array",
															items: {
																type: "object",
																properties: {
																	country: { type: "string" },
																	devs: { type: "integer" },
																},
															},
														},
													},
												},
												peerChains: {
													type: "array",
													description:
														"Peer-chain MAD for scale context, not a quality ranking.",
													items: {
														type: "object",
														properties: {
															chain: { type: "string" },
															monthlyActiveDevs: { type: "integer" },
														},
													},
												},
												basis: { type: "string" },
											},
										},
										gaps: {
											type: "object",
											description:
												"Present for dimension=gaps: whitespace analysis; product types unproven/underbuilt/absent in the active population. SUPPLY-side evidence only, never demand proof.",
											properties: {
												scope: { type: "string" },
												basis: { type: "string" },
												byType: {
													type: "array",
													description:
														"Every vertical (incl. absent ones) with its coverage, thinnest first.",
													items: {
														type: "object",
														properties: TYPE_COVERAGE_PROPS,
													},
												},
												signals: {
													type: "object",
													properties: {
														unproven: {
															type: "array",
															items: { type: "string" },
														},
														underbuilt: {
															type: "array",
															items: { type: "string" },
														},
														absent: {
															type: "array",
															items: { type: "string" },
														},
													},
												},
												thresholds: {
													type: "object",
													properties: {
														underbuiltMax: { type: "integer" },
													},
												},
											},
										},
										hackathons: {
											type: "object",
											nullable: true,
											description:
												"Present for dimension=all|hackathons: cross-event rollup from the live DoraHacks feed. null (dimension=all only) = the DoraHacks read failed this request: unknown, never zero; meta.warnings says so and the response is not cached. dimension=hackathons answers 503 instead.",
											properties: {
												totalEvents: { type: "integer" },
												byStatus: {
													type: "object",
													properties: {
														upcoming: { type: "integer" },
														active: { type: "integer" },
														completed: { type: "integer" },
													},
												},
												totalPrizePoolUSD: { type: "number" },
												totalRegisteredHackers: { type: "integer" },
											},
										},
										tvl: {
											type: "object",
											description:
												"Present for dimension=all|tvl: DefiLlama-verified TVL rollup; a project without a figure is never 'zero TVL': it is not linked to DefiLlama, or it is named in unavailableProjects with the dated reason. A project whose Stellar TVL DefiLlama files as double counted is summed apart, in doublecountedTvlUSD. Refreshed weekly; a reading older than 14 days stays in the total and is named in staleTvlUSD, staleProjects and staleWarning.",
											properties: {
												totalTvlUSD: {
													type: "number",
													description:
														"Sum of every summed project's last reading, stale ones included (see staleTvlUSD). Projects DefiLlama files as double counted on Stellar are left out whole, so the total can undercount deposits that no summed protocol holds (see doublecountedProjects); a project whose double-count verdict was not read yet is summed, and may count the same deposits twice.",
												},
												staleTvlUSD: {
													type: "number",
													description:
														"The part of totalTvlUSD from stale readings (tvlAsOf more than 14 days old, or missing, unparseable or in the future); 0 when every reading is fresh. Each figure is rounded once, so totalTvlUSD minus this is the part read within 14 days and equals the fresh rows.",
												},
												trackedProjects: {
													type: "integer",
													description:
														"How many readings totalTvlUSD sums: rows with a tvlUSD figure that DefiLlama does not file as double counted. unavailableProjects and doublecountedProjects are not counted.",
												},
												asOf: {
													type: "string",
													format: "date-time",
													nullable: true,
													description:
														"The NEWEST usable per-project tvlAsOf (a missing, unparseable or future date dates nothing): it dates the freshest reading, not the whole total (see oldestAsOf). Null when no summed reading has a usable date.",
												},
												oldestAsOf: {
													type: "string",
													format: "date-time",
													nullable: true,
													description:
														"The OLDEST usable tvlAsOf among the readings summed. Null when no summed reading has a usable date.",
												},
												staleWarning: {
													type: "string",
													nullable: true,
													description:
														"Non-null when any summed reading is older than 14 days: how many, the oldest date, and their share of totalTvlUSD. Null = every reading is within 14 days.",
												},
												provider: { type: "string" },
												top10: {
													type: "array",
													description:
														"The ten largest summed readings, largest first.",
													items: TVL_ROLLUP_ROW_SCHEMA,
												},
												staleProjects: {
													type: "array",
													description:
														"Every stale summed reading (tvlAsOf more than 14 days old, or missing, unparseable or in the future), largest first; [] = none.",
													items: TVL_ROLLUP_ROW_SCHEMA,
												},
												doublecountedTvlUSD: {
													type: "number",
													description:
														"The sum of doublecountedProjects: readings DefiLlama files as double counted on Stellar (the same deposits counted under another protocol too) and leaves out of its own Stellar total. Not part of totalTvlUSD, and never to be added to it. A flagged project is left out whole, so deposits it holds that no summed protocol also holds are in neither figure. 0 when there are none.",
												},
												doublecountedProjects: {
													type: "array",
													description:
														"Every reading left out of totalTvlUSD because DefiLlama files the project's Stellar TVL as double counted (enrich-tvl stores its verdict weekly), largest first; [] = none. A project whose verdict was not read yet is summed instead.",
													items: TVL_ROLLUP_ROW_SCHEMA,
												},
												unavailableProjects: {
													type: "array",
													description:
														"Every project of the rollup's population (Development, Live, Pre-Release) linked to DefiLlama (llamaSlugs) that holds no tvlUSD, ordered by slug (the order is not a rank): not summed in totalTvlUSD and not counted in trackedProjects. [] = every such linked project holds a figure.",
													items: {
														type: "object",
														properties: {
															slug: { type: "string", nullable: true },
															name: { type: "string", nullable: true },
															tvlAsOf: {
																type: "string",
																format: "date-time",
																nullable: true,
																description:
																	"When DefiLlama was last read for the row; null when no usable date is stored.",
															},
															tvlUnavailable: {
																type: "string",
																nullable: true,
																description: TVL_UNAVAILABLE_DESCRIPTION,
															},
														},
													},
												},
												basis: { type: "string" },
											},
										},
										funding: {
											type: "object",
											description:
												"Present for dimension=all|funding. Carries computedAt, methodologyVersion, countBasis, byRound, and projectSetHash: a stable sha256-prefix digest of the sorted awarded-project slug set. Same hash across your snapshots ⇒ same project SET (only amounts/labels can differ); different hash ⇒ membership changed (adds/removals/reclassifications): the honest explanation for a moving cumulative total under an unchanged methodology. #520 delta provenance: snapshotAsOf / previousSnapshot / snapshotDelta make the set change ANSWER-VISIBLE: which slugs were added/removed vs the preceding persisted snapshot and mechanical reason codes for removals; deltaBasis documents the semantics and deltaUnavailable states explicitly when the comparison cannot be served (no differing prior snapshot yet, or store unavailable).",
											properties: {
												computedAt: {
													type: "string",
													format: "date-time",
													description:
														"When THIS response's funding rollup was computed.",
												},
												methodologyVersion: { type: "string" },
												countBasis: {
													type: "string",
													description:
														"Plain-language statement of what the funding numbers count (in-house rollup basis vs SDF's own counters).",
												},
												scfAwardedProjects: {
													type: "integer",
													description:
														"Projects in the awarded set this rollup sums over.",
												},
												scfTotalDistributedUSD: {
													type: "number",
													description:
														"Sum of scfTotalAwardedUSD over the awarded set; an in-house rollup; reconcile per-project via scfRoundAwards.",
												},
												meanAwardUSD: { type: "number", nullable: true },
												byRound: {
													type: "array",
													description:
														"Per-round totals (round number, projects, USD): the breakdown scfCountBasis points at.",
													items: {
														type: "object",
														properties: {
															round: { type: "string" },
															count: {
																type: "integer",
																description:
																	"Per-round MEMBERSHIP: a project counts in each round it won, so summing counts exceeds scfAwardedProjects.",
															},
															totalUSD: { type: "number" },
														},
													},
												},
												postHackathonStatusFunnel: {
													type: "object",
													description:
														"Outcome funnel for hackathon-linked active projects. Besides `scope`, keys are post-hackathon status names (Built / In Progress / Abandoned / Unknown, plus any other recorded status) mapping to project counts.",
													properties: {
														scope: {
															type: "string",
															description:
																"Which projects the funnel tallies (hackathon-linked only, with the population size).",
														},
													},
													additionalProperties: { type: "integer" },
												},
												projectSetHash: { type: "string" },
												snapshotAsOf: {
													type: "string",
													format: "date-time",
													nullable: true,
													description:
														"When the CURRENT projectSetHash was first observed (persisted snapshot time). computedAt is when THIS response was computed; snapshotAsOf dates the set state. Null when this read is neither stored nor compared (deltaUnavailable says why).",
												},
												previousSnapshot: {
													type: "object",
													nullable: true,
													description:
														"The most recent persisted snapshot with a DIFFERENT project set whose stored slug list is non-empty and reproduces its projectSetHash: an empty or incomplete stored snapshot is never a baseline. Null when none is found (see deltaUnavailable).",
													properties: {
														projectSetHash: { type: "string" },
														computedAt: {
															type: "string",
															format: "date-time",
															nullable: true,
														},
														scfAwardedProjects: {
															type: "integer",
															nullable: true,
														},
														scfTotalDistributedUSD: {
															type: "number",
															nullable: true,
														},
													},
												},
												snapshotDelta: {
													type: "object",
													nullable: true,
													description:
														"Membership diff: this response's awarded set vs previousSnapshot's. Null when previousSnapshot is null (deltaUnavailable says why).",
													properties: {
														addedProjects: {
															type: "array",
															items: { type: "string" },
															description:
																"Slugs in the current set but not the previous snapshot.",
														},
														removedProjects: {
															type: "array",
															items: { type: "string" },
														},
														addedCount: { type: "integer" },
														removedCount: { type: "integer" },
														totalUSDDelta: {
															type: "number",
															description:
																"This response's scfTotalDistributedUSD minus the previous snapshot's.",
														},
														removedReasons: {
															type: "array",
															description:
																"Per removed slug, a MECHANICAL reason from the record's current state; never a guess.",
															items: {
																type: "object",
																properties: {
																	slug: { type: "string" },
																	reason: {
																		type: "string",
																		enum: [
																			"dedupe",
																			"eligibility-reclassification",
																			"source-correction",
																			"unknown",
																		],
																		description:
																			"'dedupe' = record now points at a canonical slug (duplicate merged); 'eligibility-reclassification' = record left the active status pool; 'source-correction' = scf.awarded corrected to false; 'unknown' = record missing or no mechanical signal.",
																	},
																},
															},
														},
													},
												},
												deltaUnavailable: {
													type: "string",
													nullable: true,
													description:
														"Non-null when snapshotDelta cannot be served, stating WHY: no valid differing prior snapshot is stored (empty or incomplete ones are skipped), the most recent stored snapshots read hold no other set, this read found no awarded project or was truncated (it is then neither stored nor compared), or the snapshot store is unavailable; an explicit reason, never a silent omission.",
												},
												deltaBasis: { type: "string" },
											},
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/leaderboard": {
			get: {
				operationId: "getLeaderboard",
				tags: ["Ecosystem"],
				summary: "Stellar ecosystem developer activity",
				description:
					"Ranked list of the top / most active Stellar projects by GitHub activity (`sort=activity|stars|issues|tvl` over a `range`; `category` filter; `format=csv`) with per-project GitHub rollups, plus an Electric Capital dev-count macro block. `meta.metricDefinitions` defines each served metric; activity = 90-day commit volume across Stellar-evidenced repos (github.commits90d; null = index gap, sorts last), ties by recency; issues = open backlog (not activity); tvl = DefiLlama-verified TVL (null = no figure, never zero; see tvlUnavailable). Ranks PROJECTS, not people → use getBuilders.",
				"x-routing": {
					purpose:
						"Ranked active-project leaderboard + Electric Capital ecosystem developer stats. Population = EVERY Live/Development/Pre-Release project with its indexed-repo rollup (default range=all); absence from the top-N means ranked below N or no indexed repos; never a liveness verdict.",
					keywords: [
						// sls-052: repo-health question family
						"open issues",
						"issue tracker",
						"issue backlog",
						"repo health",
						"repository health",
						"maintenance",
						"activity",
						"most active",
						"commits",
						"stars",
						"leaderboard",
						"top projects",
						"most active",
						"most starred",
						"stars",
						"recently shipped",
						"activity",
						"open issues",
						"backlog",
						"csv",
						// "Dune" here means Dune-style analytics export, but the bare
						// token also names a project in our directory, so it competed
						// for "what is Dune". Qualified to the intent it was added for.
						"dune-style analytics export",
						"export",
						"developer counts",
						"active devs",
						"electric capital",
						"commits28d",
						"full-time",
						"part-time",
						"multichain",
						"repoCount",
						"tvl",
						"total value locked",
						"top defi",
						"biggest protocols",
						"supply",
						"circulating supply",
						"biggest stablecoin",
						"largest stablecoin",
						"asset supply",
						"token holders",

						"github activity",
						"by github activity",
						"projects by github activity",
						"developer activity ranking",
						"ranked by commits",
						"most active projects",
						"top stellar projects",
						"activity leaderboard",
						"ranked by activity",
					],
					useWhen: [
						"which projects have open issues / the biggest issue backlog",
						"repo health / maintenance / activity comparisons across projects",
						"who/what are the top/most-active Stellar projects",
						"most-starred projects; which projects shipped recently (last 30d)",
						"how many active Stellar devs / how does Stellar's dev activity look (EC 28-day active / Stellar-only / multichain splits)",
						"top DeFi protocols by TVL (sort=tvl, e.g. with type=DEX,Lending): DefiLlama-verified, dated per-row by tvlAsOf",
						"biggest stablecoin / issued asset by circulating supply (sort=supply, pair with type=Stablecoin): assetSupply + assetHolders",
						"a CSV/Dune-style export of ranked projects (default top 50, max 300)",
					],
					notFor: [
						"category counts or crowded-vs-underbuilt whitespace -> getClusters",
						"ecosystem-wide hackathon/funding/status-funnel totals -> analyzeEcosystem",
						"a specific project's profile/funding/competitors -> searchProjects",
						"ranking individual developers (this ranks PROJECTS + an EC macro snapshot; it lists no named devs) -> getBuilders",
					],
					exampleQuestions: [
						"Which leaderboard projects have open issues?",
						"What are the most active Stellar projects in the last 30 days?",
						"How many active developers does Stellar have?",
						"What's the biggest stablecoin on Stellar by supply?",
						"Export the top 100 Stellar projects as CSV",
					],
				},
				parameters: [
					{
						name: "sort",
						in: "query",
						description:
							"Order the project leaderboard. An unrecognized value returns 400 with the valid list. sort=tvl orders by DefiLlama-verified tvlUSD; sort=supply orders by issued-asset circulating supply (assetSupply). For both, null = no figure (for tvl, tvlUnavailable says why on a row linked to DefiLlama) → those rows sort last, never treated as 0.",
						schema: {
							type: "string",
							enum: ["activity", "stars", "issues", "tvl", "supply"],
							default: "activity",
						},
					},
					{
						name: "range",
						in: "query",
						description:
							"Activity time-window for the leaderboard. An unrecognized value returns 400.",
						schema: {
							type: "string",
							enum: ["7d", "30d", "90d", "1y", "all"],
							default: "all",
						},
					},
					{
						name: "category",
						in: "query",
						description:
							"Filter the leaderboard to one project category (e.g. 'Tooling', 'Infrastructure'). An unrecognized value returns 400 with the valid list.",
						schema: { type: "string" },
					},
					{
						name: "type",
						in: "query",
						description:
							"Filter to one or more granular project types; the same `types[]` taxonomy on project-search rows and echoed on each leaderboard row. Repeatable (`?type=DEX&type=Lending`) and comma-separable (`?type=DEX,Lending`); membership is EITHER (a project typed DEX OR Lending is kept), so you can build an explicit DEX/Lending-style grouping. Exact whole-element match, NOT substring. Unknown values return 400 with validTypes. Applied at the DB layer before ranking and limiting; `meta.filters.type` echoes the applied scope.",
						schema: {
							type: "array",
							items: {
								type: "string",
								enum: [...PROJECT_TYPES],
							},
						},
						style: "form",
						explode: true,
					},
					{
						name: "format",
						in: "query",
						description: "Response format.",
						schema: { type: "string", enum: ["json", "csv"], default: "json" },
					},
					{ $ref: "#/components/parameters/limit" },
				],
				responses: {
					"503": {
						description:
							"The project or repo read behind the ranking failed (format=csv included): an outage, NOT an empty ranking or a zero count. Retry after Retry-After. A filter that matches nothing after a read that ran is a 200 with projects [].",
						headers: {
							"Retry-After": {
								description: "Seconds to wait before resending (2).",
								schema: { type: "integer" },
							},
						},
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/RetryableError" },
							},
						},
					},
					"200": {
						description: "Leaderboard + ecosystem stats",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											type: "object",
											description:
												"Carries filters, metricDefinitions (what each served metric IS), generatedAt, and dataAsOf.",
											properties: {
												source: { type: "string", format: "uri" },
												generatedAt: { type: "string", format: "date-time" },
												filters: {
													type: "object",
													description:
														"Echo of the applied sort/range/category/type scope (null = not applied).",
													properties: {
														sort: { type: "string" },
														range: { type: "string" },
														category: { type: "string", nullable: true },
														limit: { type: "integer" },
														type: {
															type: "array",
															items: { type: "string" },
															nullable: true,
															description:
																"The exact project types kept (EITHER-membership); null = no type filter.",
														},
													},
												},
												counts: {
													type: "object",
													description:
														"Row counts for this response (returned rows; population size where stated).",
													properties: {
														returned: { type: "integer" },
														total: {
															type: "integer",
															description:
																"Rows matching the filter pre-slice.",
														},
													},
												},
												docs: {
													type: "string",
													description:
														"Pointer to the metric documentation for this endpoint (what each column means and how it is computed).",
												},
												dataAsOf: {
													type: "string",
													format: "date-time",
													nullable: true,
													description:
														"The repository-index rollup timestamp: the most recent index refresh across the repo rows this response aggregated. Every github.* number (stars/issues/lastActivityAt) is as-of THIS moment, not a live GitHub read. Distinct from generatedAt (response serialization time). Null when no indexed repos matched.",
												},
												metricDefinitions: {
													type: "object",
													additionalProperties: { type: "string" },
												},
											},
										},
										ecosystem: {
											type: "object",
											description:
												"Electric Capital Developer Report snapshot: ecosystem-wide developer activity. Dated numbers: always cite asOf (they are NOT live). stellarOnlyDevs28d + multichainDevs28d sum to activeDevs28d; fullTimeDevs + partTimeDevs + oneTimeDevs is the same 28-day-active population split by EC tenure class.",
											properties: {
												asOf: {
													type: "string",
													format: "date",
													description:
														"Snapshot date of the EC dataset every number below is as-of.",
												},
												activeDevs28d: {
													type: "integer",
													description:
														"Developers with commit activity in the trailing 28 days.",
												},
												stellarOnlyDevs28d: {
													type: "integer",
													description:
														"28-day active devs committing ONLY in the Stellar ecosystem.",
												},
												multichainDevs28d: {
													type: "integer",
													description:
														"28-day active devs also active in other ecosystems.",
												},
												commits28d: {
													type: "integer",
													description: "Total commits in the trailing 28 days.",
												},
												fullTimeDevs: { type: "integer" },
												partTimeDevs: { type: "integer" },
												oneTimeDevs: { type: "integer" },
											},
										},
										projects: {
											type: "array",
											items: {
												$ref: "#/components/schemas/LeaderboardProject",
											},
										},
									},
								},
							},
						},
					},
				},
			},
		},
		"/api/feedback": {
			get: {
				operationId: "getFeedbackSchema",
				tags: ["Feedback"],
				summary: "Get the feedback request schema (discovery)",
				description:
					"Returns the expected POST body shape + valid `kind` values, so an agent can self-discover how to submit feedback without guessing. No side effects. **Use when:** you're about to POST feedback and want the schema first: kind enum, required fields, size limits. **Not for:** actually submitting feedback → POST /api/feedback; browsing what's been reported → not exposed (curator queue is private).",
				responses: {
					"200": {
						description: "Feedback request schema",
						content: {
							"application/json": {
								schema: {
									type: "object",
									description:
										"Self-describing contract for POST /api/feedback. GET it to learn the body shape rather than guessing.",
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
											},
										},
										schema: {
											type: "object",
											properties: {
												method: { type: "string" },
												contentType: { type: "string" },
												body: {
													type: "object",
													description:
														"Field-by-field description of the POST body: values are human-readable usage notes, except kind, which lists the allowed values.",
													properties: {
														kind: {
															type: "array",
															items: { type: "string" },
															description:
																"The allowed kind values (the POST field takes ONE of them).",
														},
														message: { type: "string" },
														target: {
															type: "object",
															properties: {
																surface: { type: "string" },
																slug: { type: "string" },
															},
														},
														context: {
															type: "object",
															properties: {
																query: { type: "string" },
																endpoint: { type: "string" },
																skillVersion: { type: "string" },
																agentName: { type: "string" },
															},
														},
													},
												},
												example: {
													type: "object",
													description: "A ready-to-send example body.",
													properties: {
														kind: { type: "string" },
														message: { type: "string" },
														context: {
															type: "object",
															properties: {
																query: { type: "string" },
																endpoint: { type: "string" },
																skillVersion: { type: "string" },
																agentName: { type: "string" },
															},
														},
													},
												},
												voteExample: {
													type: "object",
													description: "An example of the vote-shaped variant.",
													properties: {
														kind: { type: "string" },
														target: {
															type: "object",
															properties: {
																surface: { type: "string" },
																slug: { type: "string" },
															},
														},
														context: {
															type: "object",
															properties: {
																query: { type: "string" },
																agentName: { type: "string" },
															},
														},
													},
												},
												rateLimit: {
													type: "string",
													description:
														"The limit in words, so a caller can pace itself.",
												},
											},
										},
									},
								},
							},
						},
					},
				},
			},
			post: {
				operationId: "submitFeedback",
				"x-side-effecting": true,
				tags: ["Feedback"],
				summary: "Submit feedback on Scout's output",
				description:
					"Send a feedback report when the skill returns wrong / missing / misleading information. Lands in the curator queue. Rate-limited to 6/min/IP (IP hashed with PAYLOAD_SECRET, never stored raw). **Use when:** a Scout query returned something wrong / stale / empty that you believe SHOULD exist; file it so the corpus/endpoint gets fixed. **Not for:** discovering the schema first → GET /api/feedback; reading data (this is a write endpoint) → use the relevant search endpoint.",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: { $ref: "#/components/schemas/FeedbackRequest" },
						},
					},
				},
				responses: {
					"201": {
						description: "Feedback received (a curator-queue row was created)",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["ok", "id"],
									properties: {
										ok: { type: "boolean" },
										id: { type: "string" },
										message: { type: "string" },
									},
								},
							},
						},
					},
					"400": {
						description: "Validation error",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ErrorResponse" },
							},
						},
					},
					"429": rateLimited429(),
				},
			},
		},
		"/api/rwa": {
			get: {
				operationId: "getRwaAssets",
				tags: ["Ecosystem"],
				summary: "Tokenized real-world assets verified on Stellar",
				description:
					"Every tokenized real-world asset rwa.xyz lists on Stellar (97 tokens, 52 issuers), each re-verified on-chain: classic assets from the issuer's own stellar.toml plus Horizon where the toml declares them (else on-chain-only), Soroban tokens from the contract's own metadata via RPC. state is live | issued-single-holder | deployed-no-supply | not-found; rows carry verificationLevel, evidenceUrl, verifiedAt, and pairedWith for a tranche deployed twice. Includes the fiat stablecoins rwa.xyz classes as RWA (productKind=stablecoin). Curated registry: absence means untracked, never 'not on Stellar'.",
				"x-routing": {
					purpose:
						"Which real-world-asset tokens (tokenized funds, treasuries, bonds, real estate, gold) are actually issued on Stellar, by whom, with on-chain evidence and a verification level.",
					keywords: [
						"rwa",
						"real world asset",
						"real-world assets",
						"tokenized",
						"tokenized fund",
						"tokenized treasury",
						"tokenized real estate",
						"money market fund",
						"t-bills",
						"benji",
						"wisdomtree",
						"spiko",
						"etherfuse",
						"stablebond",
						"franklin templeton",
						"issued on stellar",
						"live on stellar",
					],
					useWhen: [
						"which RWA / tokenized funds / treasuries / bonds / real estate are live on Stellar, and who issues them",
						"is product X (BENJI, WisdomTree GOLD, Spiko USTBL, Etherfuse CETES) actually issued on Stellar today; with the contract or issuer and evidence",
						"the largest RWA tokens or issuers on Stellar by rwa.xyz value",
					],
					notFor: [
						"fiat stablecoin market caps, pegs, supply -> getStablecoins",
						"an issuer's company profile, funding or repos -> searchProjects",
						"how to issue an asset or build a tokenization contract -> stellarDocs / skills",
					],
					exampleQuestions: [
						"Which real world assets are live on Stellar?",
						"Is Franklin Templeton's BENJI actually issued on Stellar?",
						"What tokenized treasury funds exist on Stellar and who issues them?",
						"What is the biggest RWA token on Stellar?",
					],
				},
				parameters: [
					{
						name: "state",
						in: "query",
						description:
							"Filter by product state. live = minted with at least two holders (someone other than the issuer holds it); issued-single-holder = minted, exactly one holder (the issuer or its custodian) and no secondary activity: a real security, not a live market; deployed-no-supply = nothing minted: a Soroban contract with zero supply and zero events, or a classic asset the issuer declares whose trustlines exist but whose supply is zero (Etherfuse CETESZ, Franklin FOCGX); not-found = a listing that no longer resolves on mainnet. live and issued-single-holder are decided by holder count (balance > 0): two or more, or exactly one.",
						schema: {
							type: "string",
							enum: [...RWA_STATES],
						},
					},
					{
						name: "level",
						in: "query",
						description: "Filter by verificationLevel (see methodology).",
						schema: {
							type: "string",
							enum: [...RWA_VERIFICATION_LEVELS],
						},
					},
					{
						name: "kind",
						in: "query",
						description:
							"classic = a Stellar asset (code + issuer); soroban = a contract token (invisible to Horizon /assets).",
						schema: { type: "string", enum: [...RWA_KINDS] },
					},
					{
						name: "project",
						in: "query",
						description:
							"Directory project slug: the rows that feed that project's `products`.",
						schema: { type: "string" },
					},
					{
						name: "limit",
						in: "query",
						description: "Max rows (default 100, max 100).",
						schema: { type: "integer", default: 100, maximum: 100 },
					},
				],
				responses: {
					"200": {
						description:
							"Verified RWA tokens, sorted by rwa.xyz USD value (rows without one last).",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "assets"],
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												registryAsOf: {
													type: "string",
													description:
														"Date every row was last re-verified on-chain.",
												},
												filters: {
													type: "object",
													description:
														"The filters this response was computed under; null = not applied.",
													properties: {
														state: {
															type: "string",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it. Every asset row is dated by its own verifiedAt; meta.registryAsOf dates the registry.",
														},
														level: {
															type: "string",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it. Every asset row is dated by its own verifiedAt; meta.registryAsOf dates the registry.",
														},
														kind: {
															type: "string",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it. Every asset row is dated by its own verifiedAt; meta.registryAsOf dates the registry.",
														},
														project: {
															type: "string",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it. Every asset row is dated by its own verifiedAt; meta.registryAsOf dates the registry.",
														},
														limit: {
															type: "integer",
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it. Every asset row is dated by its own verifiedAt; meta.registryAsOf dates the registry.",
														},
													},
												},
												counts: {
													type: "object",
													properties: {
														registry: { type: "integer" },
														rwaxyzListed: {
															type: "integer",
															description:
																"Rows admitted by rwa.xyz's listing on Stellar.",
														},
														issuerDeclared: {
															type: "integer",
															description:
																"Rows admitted because a tracked issuer's own toml declares them (sls-083).",
														},
														issuers: { type: "integer" },
														matched: { type: "integer" },
														returned: { type: "integer" },
														measured: {
															type: "integer",
															description:
																"Served rows that carry a `measured` reading from the six-hour lane.",
														},
														discontinued: {
															type: "integer",
															description:
																"Registry rows whose issuer has said it no longer offers the product (`discontinued` set). They keep state live while the tokens are minted and held, so subtract them from byState.live to count live products.",
														},
														byLevel: {
															type: "object",
															additionalProperties: { type: "integer" },
														},
														byState: {
															type: "object",
															additionalProperties: { type: "integer" },
														},
													},
												},
												coverage: {
													type: "object",
													properties: {
														basis: { type: "string" },
														note: { type: "string" },
													},
												},
												methodology: { type: "string" },
											},
										},
										assets: {
											type: "array",
											items: {
												type: "object",
												properties: {
													id: {
														type: "string",
														description:
															"`CODE-GISSUER` for a classic asset; the `C…` contract id for a Soroban token. The asset's identity: a ticker alone identifies nothing.",
													},
													kind: {
														type: "string",
														enum: [...RWA_KINDS],
													},
													name: { type: "string" },
													symbol: { type: "string" },
													issuerEntity: {
														type: "string",
														nullable: true,
														description:
															"The issuer label rwa.xyz gives the row: a brand, product line or fund as often as a legal entity ('Ondo USDY', 'Circle International'), not read from the issuer's stellar.toml. A row rwa.xyz does not list (rwaxyzListed false) carries the label of that issuer's listed rows (FOCGX carries BENJI's 'Franklin Templeton Trust'), or null when it has none. For the issuer's own statement, read the toml at evidenceUrl where the row cites one.",
													},
													projectSlug: {
														type: "string",
														nullable: true,
														description:
															"Directory project this row joins onto (feeds its `products`); null = the issuer has no project row.",
													},
													code: { type: "string", nullable: true },
													issuer: {
														type: "string",
														nullable: true,
														description: "Mainnet issuer account (classic).",
													},
													contract: {
														type: "string",
														nullable: true,
														description: "Contract id (Soroban).",
													},
													productKind: {
														type: "string",
														enum: [...RWA_PRODUCT_KINDS],
													},
													assetClass: {
														type: "string",
														nullable: true,
														description:
															"rwa.xyz asset class (US Treasury Debt, Real Estate, Commodities, ...).",
													},
													network: { type: "string", enum: ["mainnet"] },
													state: {
														type: "string",
														enum: [...RWA_STATES],
														description:
															"What is minted on chain: live (at least two holders), issued-single-holder, deployed-no-supply or not-found. It is an on-chain fact, not a product status: a row whose issuer has discontinued the product (`discontinued` set) keeps state live while its tokens are minted and held.",
													},
													launchedAt: {
														type: "string",
														nullable: true,
														description:
															"Contract creation date (Soroban). null for classic assets. Horizon does not date issuance.",
													},
													verifiedAt: { type: "string" },
													evidenceUrl: {
														type: "string",
														description:
															"Where to re-verify: the issuer's stellar.toml, or the asset/contract on stellar.expert.",
													},
													verificationLevel: {
														type: "string",
														enum: [...RWA_VERIFICATION_LEVELS],
													},
													basisNote: { type: "string", nullable: true },
													decimals: { type: "integer", nullable: true },
													totalSupply: {
														type: "number",
														nullable: true,
														description:
															"Read from the contract's total_supply() (Soroban); null where no such function. Classic supply is served by Horizon/stellar.expert, not here.",
													},
													horizonNote: { type: "string", nullable: true },
													tomlStatus: {
														type: "string",
														nullable: true,
														description:
															"The issuer toml's own `status` for this asset (SEP-1: live | private | test …) on rows whose toml block was read; null = not read, never 'live'. `private` = the issuer calls it a restricted offering (SBRL: KYC-gated platform accounts, not publicly tradable) and the project row's product record carries that in `note`.",
													},
													rwaxyzListed: {
														type: "boolean",
														description:
															"true = rwa.xyz lists this token on Stellar (the original inclusion rule); false = admitted because a tracked issuer's own stellar.toml declares it under a tracked issuer account; rwa.xyz figures are null on those rows (not provided, never zero).",
													},
													rwaxyzValueUsd: {
														type: "number",
														nullable: true,
														description:
															"rwa.xyz's own USD value: a valuation, not activity. Read beside totalSupply and holders.",
													},
													rwaxyzHolders: { type: "integer", nullable: true },
													pairedWith: {
														type: "string",
														nullable: true,
														description:
															"The sibling contract when the same tranche was deployed twice (same wasm, same deployer, minutes apart, one holder each; rwa.xyz lists both). Neither is provably canonical, so both rows stay, linked; a project row receives one product per pair.",
													},
													controls: {
														type: "object",
														nullable: true,
														description:
															"The issuer's on-chain flags, read from Horizon (classic assets only): the whitelisting and clawback controls a regulated security carries, as facts: authRequired = holders must be approved by the issuer (a whitelist); authRevocable = the issuer can freeze a holder; clawbackEnabled = the issuer can pull tokens back; authImmutable = those powers are given up for good. null on Soroban tokens, whose controls live in contract logic.",
														properties: {
															authRequired: { type: "boolean" },
															authRevocable: { type: "boolean" },
															authImmutable: { type: "boolean" },
															clawbackEnabled: { type: "boolean" },
														},
													},
													controlsBasis: {
														type: "string",
														nullable: true,
														enum: ["horizon-issuer-flags"],
														description:
															"Where controls came from; null when controls is null.",
													},
													discontinued: {
														type: "object",
														nullable: true,
														description:
															"The issuer's own dated statement that it no longer offers this product (issuance wound down, exchange services ended): `note` says what it states, `sourceUrl` where, `asOf` the day it was read. The row stays, since the token still exists on chain and `state` says what is minted; the project row serves the product with status retired and this note. null = no such statement found, never a verified 'still offered'.",
														properties: {
															note: { type: "string" },
															sourceUrl: { type: "string" },
															asOf: { type: "string" },
														},
													},
													measured: {
														type: "object",
														nullable: true,
														description:
															"What the six-hour refresh lane measured about this asset: supply, holders, activityCount, dated by measuredAt. null until the lane has measured it: an admission, never zero. measureBasis live = read that cycle; unmeasured = the fetch failed and the previous good numbers were kept (note says why).",
														properties: {
															supply: { type: "number", nullable: true },
															holders: { type: "number", nullable: true },
															activityCount: {
																type: "number",
																nullable: true,
																description:
																	"Classic: lifetime payment operations. Soroban: lifetime contract events. A count, not an amount; not comparable across kinds.",
															},
															measureBasis: {
																type: "string",
																enum: ["live", "unmeasured"],
															},
															measuredAt: { type: "string" },
															note: { type: "string", nullable: true },
														},
													},
													integrations: {
														nullable: true,
														description:
															"Which directory projects support this token, per tier and SCF-funded per tier, from the weekly token integrations layer; url leads to every edge. Null when the layer holds no row for the token or could not be read this request: not known, never zero support.",
														allOf: [
															{
																$ref: "#/components/schemas/TokenIntegrationsBrief",
															},
														],
													},
												},
											},
										},
									},
								},
							},
						},
					},
					"400": {
						description:
							"Unknown query parameter, or an invalid state/level/kind value; the body names the valid values.",
					},
				},
			},
		},
		"/api/stablecoins": {
			get: {
				operationId: "getStablecoins",
				tags: ["Ecosystem"],
				summary: "Stellar stablecoins ranked by USD market cap",
				description:
					"Every tracked Stellar stablecoin, ranked by USD market cap by default (sort=marketcap|supply|holders|volume; peg filter). Rows carry marketCapUSD (comparable), raw supply + its peg (NOT comparable across pegs; ARST supply is pesos, mZAR is rand), holders, price, 24h transfer volume, full issuer account, and `basis` (live | curated-static | unmeasured) so an estimate is never mistaken for a live measurement. Measured every 6h from Horizon, Soroban RPC and live peg FX; null = not measured, never zero.",
				"x-routing": {
					purpose:
						"Authoritative USD-comparable stablecoin ranking. Answers 'biggest stablecoin', 'largest issuer', 'total stablecoin market cap' with USD market cap, NOT raw supply, which is denominated in each asset's own peg and not comparable across rows.",
					keywords: [
						"stablecoin",
						"stablecoins",
						"biggest stablecoin",
						"largest stablecoin",
						"top stablecoin",
						"market cap",
						"circulating supply",
						"usdc",
						"usdy",
						"ondo",
						"pyusd",
						"eurc",
						"issuer",
						"peg",
						"holders",
					],
					useWhen: [
						"the biggest / largest stablecoin on Stellar (by USD market cap)",
						"top stablecoin issuers, total stablecoin market cap, or a stablecoin's supply/holders/peg",
						"comparing stablecoins by size: use marketCapUSD, never raw supply across different pegs",
					],
					notFor: [
						"DeFi protocol TVL -> getLeaderboard sort=tvl",
						"a stablecoin project's full profile/funding/repos -> searchProjects",
						"non-stablecoin issued assets (governance/utility tokens) -> getLeaderboard sort=supply",
						"which apps or protocols support a stablecoin, and where it can be swapped or lent -> getTokenIntegrations",
					],
					exampleQuestions: [
						"What's the biggest stablecoin on Stellar?",
						"Which stablecoin has the most holders?",
						"List USD-pegged stablecoins by market cap",
						"What's the total stablecoin market cap on Stellar?",
					],
				},
				parameters: [
					{
						name: "sort",
						in: "query",
						description:
							"Ranking order. marketcap (default, USD-comparable) | supply (raw peg units; comparable only within one peg) | holders | volume (transferVolume24hUSD, 24h transfer volume in USD; rows not measured last). Unrecognized values return 400.",
						schema: {
							type: "string",
							enum: ["marketcap", "supply", "holders", "volume"],
							default: "marketcap",
						},
					},
					{
						name: "peg",
						in: "query",
						description:
							"Filter to one fiat peg (e.g. USD, EUR, JPY, ARS). Case-insensitive. Omit for all pegs.",
						schema: { type: "string" },
					},
					{
						name: "assetType",
						in: "query",
						description:
							"Filter on the row's assetType, case-insensitive: one class (defined on Stablecoin.assetType), e.g. Fiat-Backed for the coins whose issuer states cash or cash-equivalent reserves in the peg currency. Unclassified returns the rows whose issuer states no backing we could read; none is an alias of Unclassified, kept for compatibility, and returns the same rows. Unrecognized values return 400 with the valid set.",
						schema: {
							type: "string",
							enum: [...STABLECOIN_ASSET_TYPE_FILTERS],
						},
					},
					{
						name: "limit",
						in: "query",
						description: "Max rows (default 50, max 100).",
						schema: { type: "integer", default: 50, maximum: 100 },
					},
				],
				responses: {
					"200": {
						description: "Ranked stablecoins",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/Meta" },
												{
													type: "object",
													properties: {
														multiIssuerTickers: {
															type: "array",
															description:
																"Tickers issued on Stellar by MULTIPLE distinct companies (computed over the whole inventory, unaffected by peg/limit). A ticker listed here is not an identity; attribute by issuer account, never by ticker alone (the Circle-vs-MyKobo EURC class).",
															items: {
																type: "object",
																properties: {
																	ticker: { type: "string" },
																	companies: {
																		type: "array",
																		items: { type: "string" },
																	},
																	note: { type: "string" },
																},
															},
														},
														dataAsOf: {
															type: "string",
															format: "date-time",
															description:
																"The freshest measurement among the served rows; cite this as the as-of date for every ranking answer.",
														},
														counts: {
															type: "object",
															description:
																"`total` is the count AFTER the peg filter and BEFORE the limit slice; the same meaning as counts.total on every other endpoint. `tracked` is the whole registry regardless of filter. `byBasis` breaks the SERVED rows down by provenance, so a caller aggregating across rows can see whether any figure is a hand-checked estimate rather than a live measurement.",
															properties: {
																tracked: {
																	type: "integer",
																	minimum: 0,
																	description:
																		"Assets in the registry, before any filter.",
																},
																byBasis: {
																	type: "object",
																	description:
																		"Counts of the RETURNED rows by how they were obtained.",
																	properties: {
																		live: { type: "integer", minimum: 0 },
																		"curated-static": {
																			type: "integer",
																			minimum: 0,
																		},
																		unmeasured: { type: "integer", minimum: 0 },
																	},
																},
																total: {
																	type: "integer",
																	minimum: 0,
																	description:
																		"Rows matching the filters, before the limit slice.",
																},
																returned: {
																	type: "integer",
																	minimum: 0,
																	description: "Rows in this response.",
																},
															},
														},
														coverage: {
															type: "object",
															description:
																"What this inventory IS and IS NOT. It is a hand-curated registry of verified (code, issuer) pairs, not a census of every Stellar stablecoin. Absence here means 'not tracked in this registry', never proof an asset is not issued on Stellar.",
															properties: {
																basis: {
																	type: "string",
																	enum: ["curated-registry"],
																},
																note: { type: "string" },
															},
														},
														methodology: {
															type: "string",
															description:
																"How rows are ranked: USD MARKET CAP (unit supply × USD price at the asset's peg), never raw unit counts; a yen- or peso-denominated supply must not be read as dollars. Also states what `basis` means per row and that peg deviation is not measured.",
														},
													},
												},
											],
										},
										stablecoins: {
											type: "array",
											items: { $ref: "#/components/schemas/Stablecoin" },
										},
									},
								},
							},
						},
					},
					"400": {
						description:
							"Invalid sort, or an unknown query parameter (named with the supported set in hint); this registry rejects rather than ignores it.",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ErrorResponse" },
							},
						},
					},
				},
			},
		},
		"/api/tokens/integrations": {
			get: {
				operationId: "getTokenIntegrations",
				tags: ["Ecosystem"],
				summary:
					"Which projects support each token on Stellar, how, since when",
				description:
					"Which projects support any given token across Stellar, and how: edges per token, project/venue and kind, each with its tier (integrated means the project chose the token; used means pools with priced depth and recent trading; available; unrated), pool count, first date with its basis, recent activity, balance, USD depth, evidence, plus SCF awards. Counts stay per tier, never merged into one number. Pass token (contract address, CODE:ISSUER, bare code: several issuers return candidates, never one silent pick) and project (every token that project supports). Refreshed weekly.",
				"x-routing": {
					purpose:
						"Token to project support map on Stellar: which apps, protocols, lending markets, vaults, anchors and asset lists carry a token, tiered by evidence, and which tokens a protocol supports.",
					keywords: [
						"token support",
						"supports token",
						"which apps support",
						"which protocols support",
						"token integrations",
						"integrated",
						"where can I swap",
						"where can I lend",
						"where can I borrow",
						"lending reserves",
						"pools holding",
						"vault assets",
						"SCF-funded protocols supporting",
					],
					useWhen: [
						"which apps, protocols or SCF-funded projects support a token on Stellar, counted per tier",
						"where a token can be swapped, lent, borrowed or deposited: the pools, lending reserves and vaults holding it",
						"which tokens a protocol supports, lists or holds",
					],
					notFor: [
						"a stablecoin's market cap, supply, holders or issuer -> getStablecoins",
						"whether a real-world-asset token is issued and by whom -> getRwaAssets",
						"a project's profile, status or funding -> searchProjects",
						"an anchor's ramps, countries and services -> getPartners",
					],
					exampleQuestions: [
						"Which lending protocols and exchanges support this token, and which are SCF-funded?",
						"Where can I lend, borrow or swap this token on Stellar?",
						"Which tokens does a lending protocol support?",
					],
				},
				parameters: [
					{
						name: "token",
						in: "query",
						description:
							"The token: a contract id (C...), CODE:ISSUER (or CODE-ISSUER), XLM, or a bare code. A code is matched case-blind among tokens in this layer; when more than one issuer carries it, the response returns `meta.token.candidates` with `edges` and `summary` null, and the caller picks one by issuer. A code is never resolved to one issuer silently.",
						schema: { type: "string" },
					},
					{
						name: "project",
						in: "query",
						description:
							"Directory project slug: every token that project supports. An unknown slug answers 400.",
						schema: { type: "string" },
					},
					{
						name: "tier",
						in: "query",
						description: "Only edges of this tier.",
						schema: { type: "string", enum: [...TOKEN_INTEGRATION_TIERS] },
					},
					{
						name: "kind",
						in: "query",
						description:
							"Only edges of this kind: dex_pool, lending_reserve, vault, bridge, oracle_feed (protocol contracts), classic_amm_pool (network venue, no project), anchor_asset (an anchor's stellar.toml), asset_list (a SEP-42 list), issuer, holder (a contract, venue holder, or an account, venue account, tied to a project holds it), holder_unattributed.",
						schema: { type: "string", enum: [...TOKEN_INTEGRATION_KINDS] },
					},
					{
						name: "scfAwarded",
						in: "query",
						description:
							"true: only edges whose project row says SCF awarded; false: only edges whose project row does not. Edges with no project (network venues, unattributed holders) match neither. Read from the project row at request time.",
						schema: { type: "boolean" },
					},
					{
						name: "status",
						in: "query",
						description:
							"active (default): edges seen at the last read. ended: edges whose evidence the lane later stopped finding, kept with endedAt and endedReason, never deleted. all: both.",
						schema: {
							type: "string",
							enum: [...TOKEN_INTEGRATION_STATUSES, "all"],
							default: "active",
						},
					},
					{
						name: "limit",
						in: "query",
						description: "Max edges (default 50, max 200).",
						schema: { type: "integer", default: 50, maximum: 200 },
					},
					{
						name: "offset",
						in: "query",
						description: "Edges to skip.",
						schema: { type: "integer", default: 0, minimum: 0 },
					},
				],
				responses: {
					"200": {
						description:
							"Edges, per-tier counts and coverage. When a bare code matches more than one token, `edges`, `summary` and `meta.counts` are null and `meta.token.candidates` lists the tokens.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "summary", "edges"],
									properties: {
										meta: {
											type: "object",
											properties: {
												source: { type: "string" },
												generatedAt: { type: "string", format: "date-time" },
												asOf: {
													type: "string",
													nullable: true,
													description:
														"The newest read behind the matched edges; cite it as the as-of time. null when nothing matched.",
												},
												oldestReadAt: {
													type: "string",
													nullable: true,
													description:
														"The oldest read behind the matched edges.",
												},
												filters: {
													type: "object",
													description:
														"Echo of the request parameters, not served facts; null = not applied.",
													properties: {
														token: {
															type: "string",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
														},
														project: {
															type: "string",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
														},
														tier: {
															type: "string",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
														},
														kind: {
															type: "string",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
														},
														scfAwarded: {
															type: "boolean",
															nullable: true,
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
														},
														status: {
															type: "string",
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
														},
														limit: {
															type: "integer",
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
														},
														offset: {
															type: "integer",
															description:
																"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
														},
													},
												},
												token: {
													type: "object",
													nullable: true,
													description:
														"How `token` was resolved; null when no token was asked for.",
													properties: {
														query: { type: "string" },
														resolvedTokenId: {
															type: "string",
															nullable: true,
															description:
																"The contract id the edges are for; null when a code matched no token or several.",
														},
														matchedBy: { type: "string", nullable: true },
														note: { type: "string" },
														candidates: {
															type: "array",
															nullable: true,
															description:
																"Tokens in this layer carrying the code, most integrated plus used projects first; that order is not a verdict on which issuer is genuine. null when the token was given as a contract id or CODE:ISSUER.",
															items: {
																type: "object",
																properties: {
																	tokenId: { type: "string" },
																	code: { type: "string", nullable: true },
																	issuer: { type: "string", nullable: true },
																	homeDomain: {
																		type: "string",
																		nullable: true,
																	},
																	issuerLabel: {
																		type: "string",
																		nullable: true,
																	},
																	projectsByTier: {
																		$ref: "#/components/schemas/TokenTierCounts",
																	},
																},
															},
														},
													},
												},
												counts: {
													type: "object",
													nullable: true,
													description:
														"matched = edges matching every filter, before limit and offset; returned = edges in this response. null when a code was ambiguous.",
													properties: {
														matched: { type: "integer" },
														returned: { type: "integer" },
													},
												},
												tiers: {
													type: "object",
													description:
														"What each tier means, with the floors in force.",
													properties: {
														integrated: { type: "string" },
														used: { type: "string" },
														available: { type: "string" },
														unrated: { type: "string" },
													},
												},
												order: { type: "string" },
												holderSweeps: {
													type: "object",
													description:
														"Per token, how complete the holder sweep was (keyed by token contract id); a token not swept has no entry.",
													additionalProperties: {
														$ref: "#/components/schemas/TokenHolderSweep",
													},
												},
												coverage: {
													type: "array",
													items: { type: "string" },
													description:
														"What the layer reads and what it cannot see. Absence of an edge is not proof a project does not support a token.",
												},
												sources: { type: "array", items: { type: "string" } },
												attribution: { type: "string" },
											},
										},
										summary: {
											type: "object",
											nullable: true,
											description:
												"Counts over every matched edge (all filters applied, before paging). Never one blended number: a project counts once at its best tier; network venues and unattributed holders are counted apart and are never a project's support. The counts are not dated themselves: each counted edge carries its own readAt, and meta.asOf is the newest.",
											properties: {
												projectsByTier: {
													$ref: "#/components/schemas/TokenTierCounts",
												},
												scfFundedByTier: {
													$ref: "#/components/schemas/TokenTierCounts",
												},
												tokensByTier: {
													$ref: "#/components/schemas/TokenTierCounts",
												},
												networkVenuePoolsByTier: {
													$ref: "#/components/schemas/TokenTierCounts",
												},
												unattributedHolders: {
													type: "object",
													properties: {
														contracts: { type: "integer" },
														balanceUsd: { type: "number", nullable: true },
													},
												},
											},
										},
										edges: {
											type: "array",
											nullable: true,
											items: {
												$ref: "#/components/schemas/TokenIntegrationEdge",
											},
										},
									},
								},
							},
						},
					},
					"400": {
						description:
							"An unknown query parameter, an invalid tier, kind, status or scfAwarded value, a token that is not a contract id, CODE:ISSUER or code, or an unknown project slug; the body names the valid values.",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ErrorResponse" },
							},
						},
					},
					"503": {
						description:
							"The store could not be read, or the refresh lane has not written the layer yet. Not a claim about any token.",
						content: {
							"application/json": {
								schema: { $ref: "#/components/schemas/ErrorResponse" },
							},
						},
					},
				},
			},
		},
	},
	components: {
		parameters: {
			q: {
				name: "q",
				in: "query",
				description: "Keyword query (free text)",
				schema: { type: "string" },
			},
			limit: {
				name: "limit",
				in: "query",
				description:
					"Max results per page. The default and cap VARY by endpoint (e.g. projects/search 20/100, builders 50/200, leaderboard 50/300, research 8/25). A value below 1 or above the cap is clamped, not rejected.",
				schema: { type: "integer", minimum: 1 },
			},
			offset: {
				name: "offset",
				in: "query",
				description:
					"Number of matching rows to skip before returning (pagination). Page until offset + meta.counts.returned >= meta.counts.total.",
				schema: { type: "integer", minimum: 0, default: 0 },
			},
			fields: {
				name: "fields",
				in: "query",
				description:
					"Comma-separated top-level field names to return per row (e.g. fields=name,slug,tvlUSD), shrinking the payload. Case-insensitive. Each row's identity keys (id/slug/fullName/githubUsername/url/source, where present) are always included; unknown names are ignored, not rejected. Applies only to the rows array: meta is unaffected. Nested objects are selected whole (no dot-paths).",
				schema: { type: "string" },
			},
			view: {
				name: "view",
				in: "query",
				description:
					"Row shape. `full` (the default) returns every row field, unchanged. `compact` is for callers whose tool output is capped: each row is rebuilt from a fixed key list (identity, rank and score, and the fields that answer the usual question), and list fields left out come back as counts. A default projects/search page for q=lending measured 87,157 characters full and 23,091 compact (2026-10-23). Every compact row carries the same keys, null where there is no value; a field missing from a compact row was left out, not found empty. `meta.view` (first in meta) says the page is compact and where the left-out detail is read: repeat the request without view, or without view and with fields=<names>. The key lists are in the CompactView schema. Cannot be combined with fields (400). Any other value answers 400 with validValues.",
				schema: { type: "string", enum: [...VIEW_VALUES], default: "full" },
			},
		},
		schemas: {
			RetryableError: {
				type: "object",
				description:
					"A failure the caller should retry: the read behind the answer failed (database, upstream, or this instance's rate window). Never a claim about the data; `advisory` says what the failure is NOT a claim about. Mirrors the Retry-After header in seconds.",
				required: ["error", "retryAfterSeconds"],
				properties: {
					error: { type: "string", description: "What failed, in one line." },
					hint: {
						type: "string",
						description:
							"On a 429: the wait and the next step in words, the same number as retryAfterSeconds ('Wait 37 seconds, then resend the same request.'), for a consumer that keeps only error and hint.",
					},
					advisory: {
						type: "string",
						description:
							"What the failure is not a claim about, and what to do (retry after Retry-After, or where else to look).",
					},
					retryAfterSeconds: {
						type: "integer",
						description:
							"Seconds to wait before resending; the same value as the Retry-After header. On a 429, the seconds until the rate window resets, or the language model's own wait (at most 3600, 60 when it sent no usable number); on a 503, 2 on database reads and 60 or 300 on the skills registry.",
					},
				},
			},
			SourcePointer: {
				type: "object",
				description:
					"Where a fact lives in an allowlisted Stellar repo, never the content: fetch verificationUrl to read it. Names, a line and hashes only.",
				required: [
					"id",
					"rank",
					"repo",
					"ref",
					"path",
					"locatorKind",
					"locator",
					"line",
					"authorityRole",
					"matchReason",
					"verifiedAt",
					"blobSha",
					"verificationUrl",
					"score",
					"factors",
				],
				properties: {
					id: {
						type: "string",
						description:
							"Short id within this response (s1, s2, ...), the same order as rank.",
					},
					rank: {
						type: "integer",
						minimum: 1,
						description:
							"Position in the full ranking for this q (page 2 starts at 11). Array order is rank order.",
					},
					repo: {
						type: "string",
						enum: [...SOURCE_REPO_NAMES],
						description: "owner/name of the repo.",
					},
					ref: {
						type: "string",
						description:
							"The 40-hex commit the pointer was read at. An unchanged file keeps its first ref: the same blob and lines hold at later commits up to the repo's indexed ref (meta.index).",
					},
					path: { type: "string", description: "Repo-relative file path." },
					locatorKind: {
						type: "string",
						enum: [...LOCATOR_KINDS],
						description:
							"file = the whole file; symbol = a named definition (function, type, constant, CLI flag, config option or key, environment variable) or a Rust trait implementation, written impl Trait for Type; heading = a Markdown section.",
					},
					locator: {
						type: "string",
						nullable: true,
						description:
							"The symbol name or heading text as written; null for a file pointer.",
					},
					line: {
						type: "integer",
						nullable: true,
						description:
							"1-based line the locator sits on at ref; null for a file pointer.",
					},
					authorityRole: {
						type: "string",
						enum: [...AUTHORITY_ROLES],
						description:
							"implementation = the repo's code (core, SDKs, host, RPC, quickstart, OpenZeppelin's contract library); tooling = stellar-cli; reference-docs = any Markdown file and the soroban-examples contracts. A role, not an endorsement.",
					},
					matchReason: {
						type: "string",
						maxLength: 100,
						description:
							"Which words of q matched and how, at most 100 characters.",
					},
					verifiedAt: {
						type: "string",
						format: "date-time",
						nullable: true,
						description:
							"When the index build last confirmed this pointer's blob and line (its repo's builtAt); null only if that build time is unknown.",
					},
					blobSha: {
						type: "string",
						description:
							"git blob id of the file at ref, the id GitHub serves for it: provenance, not security.",
					},
					verificationUrl: {
						type: "string",
						format: "uri",
						description:
							"https://github.com/<repo>/blob/<ref>/<path>#L<line> (no #L for a file pointer).",
					},
					score: {
						type: "integer",
						minimum: 0,
						maximum: 100,
						description:
							"0 to 100 for this q and this pointer alone; compare within one response, not across queries.",
					},
					factors: {
						type: "string",
						description:
							"Compact score parts: words matched of q, exact, prefix (an identifier held in the name), word, path, join (adjacent words of q matched as one name), ident (identifiers typed in q found whole, counted double), cmd (stellar-cli command words the file's module path matches), repo named, name (share of the name's own words q accounts for).",
					},
				},
			},
			RequestError: {
				type: "object",
				description:
					"The request itself was wrong (a 400): fix the call, do not retry it as is.",
				required: ["error"],
				properties: {
					error: { type: "string" },
					hint: { type: "string", description: "How to correct the call." },
				},
			},
			Meta: {
				type: "object",
				description: "Standard meta block included on every list response",
				properties: {
					source: { type: "string", format: "uri" },
					generatedAt: { type: "string", format: "date-time" },
					filters: {
						type: "object",
						additionalProperties: true,
						description:
							"Echo of the filter values this response was computed under (null = filter not applied). Read it to confirm the server saw the filters you sent.",
					},
					note: {
						type: "string",
						description:
							"Optional endpoint-specific reading note: semantics a consumer needs to interpret the rows correctly (counting basis, absence semantics, handoff pointers). Present only where the endpoint has something non-obvious to say.",
					},
					hints: {
						type: "array",
						items: { type: "string" },
						description:
							"searchProjects, searchRepos, searchResearch and getPartners only, and only when the page is empty or its match is weak: fixed pointers to the endpoint that answers other question kinds ('<question kind> -> <endpoint>'). Absent on a healthy match.",
					},
					warnings: {
						type: "array",
						items: { type: "string" },
						description:
							'Present only when there is something to disclose. Two kinds of line share it. (1) A backend read that failed or timed out: the line starts with "backend read failed" and the page may be incomplete; `partial` and `failedReads` carry the same fact as fields. (2) Query parameters this endpoint does not read: names them and states the results are NOT filtered by them. Additive-contract disclosure: the request still succeeds. Two policies, by operation kind, both naming the supported set: the search operations (searchResearch, searchProjects, searchRepos, getPartners, listSkills, getHackathons, getClusters, getLeaderboard, getRfps, getChangelog, getQualityReport, verifyClaim) ignore an unknown parameter and name it here; the registry and lookup operations (listAudits, getChanges, getRwaAssets, getStablecoins, getTokenIntegrations, getBuilders, listContracts, searchHackathonBuilds, getPeople, resolveProject, getRepoTrust) reject it with 400 and list the supported parameters in the body (hint, supportedParams or validParams), because a list that looks filtered is worse than a 400.',
					},
					partial: {
						type: "boolean",
						description:
							'On searchProjects, searchRepos, getBuilders, searchResearch, listSkills and getHackathons, always present: true when at least one backend read failed or timed out and the page went out anyway, so rows may be missing; false when every read completed. A limit or a filter never sets it. Count real loss on this field, not on the 200 status. When a read that feeds the count failed, counts.total is null with totalBasis "partial-read": that page cannot count its matches. A failed read that only decorates served rows (logos, attributions, code evidence) leaves a known total in place.',
					},
					failedReads: {
						type: "array",
						description:
							"Present wherever `partial` is: the reads that failed on this page, in order; an empty array when `partial` is false. Each names what was read and the failure class only (an error name, a timeout, or the stated reason), never a raw error message.",
						items: {
							type: "object",
							required: ["read", "cause"],
							properties: {
								read: {
									type: "string",
									description:
										'What was being read, e.g. "repos search" or "research source=sep".',
								},
								cause: {
									type: "string",
									description:
										'The failure class, e.g. "timeout after 4000ms" or "MongoServerSelectionError".',
								},
							},
						},
					},
					counts: {
						type: "object",
						properties: {
							returned: {
								type: "integer",
								minimum: 0,
								description: "Rows in this page (post limit/offset slice)",
							},
							total: {
								type: "integer",
								minimum: 0,
								nullable: true,
								description:
									"Rows matching the filter before slicing (paginated endpoints). Page until offset + returned >= total. NULL means no honest total exists, never zero and never omitted, and `totalBasis` names why: 'unbounded-similarity-ranking' (searchResearch ranks a bounded candidate pool by similarity, so there is no crisp matching set to count) or 'partial-read' (`partial` is true: a backend read failed, so the matching set could not be counted). Never read a null total as 'no more rows'. Where an endpoint applies no limit, total equals returned and is stated explicitly so a complete read is verifiable rather than inferred.",
							},
							totalBasis: {
								type: "string",
								description:
									"Present only when `total` is null: names why no total exists, 'unbounded-similarity-ranking' or 'partial-read'. Disambiguates the null so it is never read as zero or as a missing field.",
							},
							semantic: {
								type: "integer",
								minimum: 0,
								description:
									'projects/search only: rows in this page served by the vector-similarity fallback rather than a keyword match (each tagged via:"semantic"; included in `returned` but NOT in `total`). `total` is the keyword match set and is stable across limit AND offset; it used to include these page-one-only rows, so the same query reported total 17 on page one and 6 on page two. On page one `returned` can therefore exceed `total`, and this count is exactly the difference.',
							},
						},
					},
				},
			},
			TokenTierCounts: {
				type: "object",
				description: "A count per tier.",
				properties: {
					integrated: { type: "integer" },
					used: { type: "integer" },
					available: { type: "integer" },
					unrated: { type: "integer" },
				},
			},
			TokenIntegrationsBrief: {
				type: "object",
				description:
					"The token integrations layer's compact count for one token, as getTokenIntegrations' summary counts it over the token's active edges: each directory project once, at its best tier, never one blended number. Only integrated and used are support; available and unrated are reported, never counted as support. Network venues and unattributed holders are not projects and are not counted here.",
				properties: {
					projectsByTier: {
						$ref: "#/components/schemas/TokenTierCounts",
					},
					scfFundedByTier: {
						$ref: "#/components/schemas/TokenTierCounts",
					},
					asOf: {
						type: "string",
						nullable: true,
						description: "The newest reading among the token's edges.",
					},
					url: {
						type: "string",
						description:
							"getTokenIntegrations for this token: every edge with its tier, basis and evidence.",
					},
				},
			},
			TokenHolderSweep: {
				type: "object",
				description:
					"How completely the holder sweep read a token's contract holders.",
				properties: {
					sweep: {
						type: "string",
						description:
							"complete (the token's whole event history was read), partial, could-not-check, candidates only (history too large to read whole), or skipped (no contract can hold it).",
					},
					holdersFound: { type: "integer" },
					foundAmountLive: {
						type: "string",
						description:
							"Exact sum held by the contracts found, live entries only.",
					},
					archivedHoldings: { type: "integer" },
					horizonContracts: {
						type: "integer",
						nullable: true,
						description:
							"Contracts holding the asset per Horizon; null for a contract token.",
					},
					horizonContractsAmount: { type: "string", nullable: true },
					coveredPct: {
						type: "number",
						nullable: true,
						description:
							"foundAmountLive as a percentage of Horizon's contract total.",
					},
					readAt: { type: "string" },
				},
			},
			TokenIntegrationEdge: {
				type: "object",
				description:
					"One token, one project or venue, one kind: a project's support for a token, or a network venue (no project) that holds it.",
				properties: {
					id: {
						type: "string",
						description: "tokenId|kind|venue|projectSlug",
					},
					tokenId: {
						type: "string",
						description:
							"The token's contract id (a classic asset's Stellar Asset Contract id). The identity: a code alone identifies nothing.",
					},
					code: { type: "string", nullable: true },
					issuer: {
						type: "string",
						nullable: true,
						description:
							"Classic issuer account, native for XLM, null for a contract token.",
					},
					tokenKind: {
						type: "string",
						nullable: true,
						description:
							"Stellar Asset Contract (sac, wrapping classic asset) versus custom contract token (custom); null when unread.",
					},
					homeDomain: { type: "string", nullable: true },
					issuerLabel: {
						type: "string",
						nullable: true,
						description:
							"The public directory's label for the issuer (or contract token) with its tags, e.g. a scam tag on a decoy; null when unlabelled.",
					},
					projectSlug: {
						type: "string",
						nullable: true,
						description:
							"Directory project; null for a network venue or an unattributed holder.",
					},
					projectName: { type: "string", nullable: true },
					venue: {
						type: "string",
						description:
							"Protocol (aquarius, soroswap, sushiswap_v3, blend, ...), publisher (anchor, list or issuer), stellar-classic-amm, holder (a contract holding the token) or account (an account the on-chain map ties to the project holding it).",
					},
					kind: { type: "string", enum: [...TOKEN_INTEGRATION_KINDS] },
					tier: { type: "string", enum: [...TOKEN_INTEGRATION_TIERS] },
					tierBasis: {
						type: "string",
						description: "Why this tier, with the numbers read.",
					},
					pools: {
						type: "integer",
						description:
							"Pools, contracts or documents behind this edge (the edge's tier is its best one's).",
					},
					poolsByTier: { $ref: "#/components/schemas/TokenTierCounts" },
					firstDate: {
						type: "string",
						nullable: true,
						description:
							"YYYY-MM-DD of the earliest pool; null when not read (anchors, lists, issuers, classic pools).",
					},
					firstDateBasis: { type: "string", nullable: true },
					lastSeenAt: {
						type: "string",
						nullable: true,
						description: "Newest event of any of its pools.",
					},
					events90d: {
						type: "integer",
						nullable: true,
						description:
							"Events (Soroban) or operations (classic) in the 90 days before the read, summed over its pools; null = not read.",
					},
					events90dBasis: { type: "string", nullable: true },
					balance: {
						type: "string",
						nullable: true,
						description:
							"Exact decimal: the token held across this edge's pools or holders; null = not read or not applicable.",
					},
					balanceUsd: { type: "number", nullable: true },
					balanceBasis: { type: "string", nullable: true },
					depthUsd: {
						type: "number",
						nullable: true,
						description:
							"Priced depth of the best pool (all its priced legs), or this holding's USD value.",
					},
					depthBasis: { type: "string", nullable: true },
					bestPool: { type: "string" },
					evidenceUrl: { type: "string" },
					method: { type: "string", description: "How the edge was read." },
					attributionBasis: {
						type: "string",
						description:
							"Why this project (or none). A holder tied by the curated on-chain map names its tier and evidence (`on-chain map strong: own-repo-interface (source)`); a strong link weighs as much as the protocol registry and a labelled one as much as a public directory label, a contract or account the map's weekly check read absent from mainnet is not attributed, and two projects tied by equal evidence leave the holder unattributed.",
					},
					holderSweep: {
						nullable: true,
						description:
							"How complete the contract holder sweep was for this token; null on every edge that is not a contract holding (venue account included).",
						allOf: [{ $ref: "#/components/schemas/TokenHolderSweep" }],
					},
					readAt: { type: "string" },
					status: { type: "string", enum: [...TOKEN_INTEGRATION_STATUSES] },
					endedAt: { type: "string", nullable: true },
					endedReason: { type: "string", nullable: true },
					scfAwarded: {
						type: "boolean",
						nullable: true,
						description:
							"From the project row at request time; null when the edge has no project. false is not proof SCF never funded it.",
					},
					scfRounds: {
						type: "array",
						nullable: true,
						description:
							"The project's SCF awards (round, award name, budget); null when the edge has no project.",
						items: {
							type: "object",
							properties: {
								round: { type: "integer", nullable: true },
								awardName: { type: "string", nullable: true },
								amountUSD: { type: "number", nullable: true },
							},
						},
					},
				},
			},
			ErrorResponse: {
				type: "object",
				required: ["error"],
				properties: {
					error: { type: "string" },
					details: { type: "object", additionalProperties: true },
				},
			},
			Audit: {
				type: "object",
				description:
					"One security-audit report row from the /api/audits registry. Null semantics: projectSlug null = the audited codebase has no directory project (NOT 'unaudited'); findingsTotal/severityCounts null = not extracted, NOT zero.",
				properties: {
					engagementId: {
						type: "string",
						nullable: true,
						description:
							"Relation metadata: shared by every report of ONE engagement, distinct across engagements; lets a consumer tell a revision from a separate yearly engagement. Null = unclassified (curation pending), never asserted independent.",
					},
					reportVersion: {
						type: "string",
						nullable: true,
						description:
							"Version the report states about itself (e.g. 'V2'); null when the source states none.",
					},
					supersededByReportId: {
						type: "integer",
						nullable: true,
						description:
							"reportId of the report that supersedes this one; null = no supersession stated by the documents (never guessed).",
					},
					engagementStart: {
						type: "string",
						nullable: true,
						description:
							"Engagement window start as stated IN the report (YYYY-MM-DD).",
					},
					engagementEnd: {
						type: "string",
						nullable: true,
						description:
							"Engagement window end as stated IN the report (YYYY-MM-DD).",
					},
					findingsExtraction: {
						type: "string",
						nullable: true,
						enum: ["extracted", "not-extracted", "partial"],
						description:
							"Completeness of the deterministic findings extraction: read findingsTotal 7 vs null as different states of KNOWLEDGE, not conflicting counts. Null on rows ingested before this field existed.",
					},
					reportId: {
						type: "integer",
						description: "stellarsecurityportal.com report id (natural key)",
					},
					title: { type: "string" },
					reportUrl: { type: ["string", "null"] },
					auditor: {
						type: ["string", "null"],
						description: "Normalized auditor firm (canonical casing)",
					},
					protocol: {
						type: ["string", "null"],
						description: "Audited protocol/codebase name as published",
					},
					projectSlug: {
						type: ["string", "null"],
						description:
							"Verified directory-project link; null = no directory project for this codebase (NOT 'unaudited')",
					},
					projectName: { type: ["string", "null"] },
					linkBasis: {
						type: ["string", "null"],
						description:
							"Provenance of the project link: name-exact | alias | unmatched (verified no-match); null = not yet triaged",
					},
					publishedAt: { type: ["string", "null"], format: "date-time" },
					dateBasis: {
						type: ["string", "null"],
						description:
							"published = real date-stamp; portal-record = wall-clock portal timestamp (likely upload time); not publication recency; null = pre-dateBasis row",
					},
					observedAt: {
						type: ["string", "null"],
						format: "date-time",
						description: "When our crawler last saw the report live",
					},
					findingsTotal: {
						type: ["integer", "null"],
						description:
							"Populated when the auditor's report format parses deterministically AND round-trips its own stated count (OtterSec, Veridise, Certora, Code4rena, Hacken). null = not extracted, NOT zero.",
					},
					severityCounts: {
						type: ["object", "null"],
						description:
							"{critical, high, medium, low, informational} counts, only for formats carrying per-finding severity that agrees with its finding-ID prefix (Certora tables, Code4rena tier headings). null = not extracted, NOT zero. A severity absent from the object had zero findings.",
						properties: {
							critical: { type: "integer" },
							high: { type: "integer" },
							medium: { type: "integer" },
							low: { type: "integer" },
							informational: { type: "integer" },
						},
					},
					chunksIndexed: {
						type: "integer",
						description:
							"Full-text chunks serving this report via /api/research?source=audit",
					},
				},
			},
			ResearchResult: {
				type: "object",
				description:
					"One ranked research chunk from /api/research (best chunk per document).",
				properties: {
					exactKeys: {
						type: "array",
						items: { type: "string" },
						description:
							"Present only when the query named an exact key (an audit finding id, a CVE or GHSA id, a repo-qualified release tag, or a CAP/SEP/SLP proposal number written as an id, e.g. CAP-0077, cap-77 or CAP 77): the named keys this row carries, an id verbatim, a release tag by its release title, a proposal number (canonical form, e.g. SLP-0006) on every chunk of that proposal\u0027s own document. [] = this row carries none of them: for those keys it is a semantic neighbour, not the record (a CAP that cites SLP-0006 is not SLP-0006). Absent = the query named no such key, or `fields` left it out.",
					},
					id: { type: "string" },
					source: { type: "string" },
					title: { type: "string" },
					section: { type: ["string", "null"] },
					url: { type: "string" },
					content: { type: "string" },
					chunkIndex: { type: "integer" },
					publishedAt: {
						type: ["string", "null"],
						description: "The source's own stated date",
					},
					observedAt: {
						type: ["string", "null"],
						description: "When ingest last crawled the page live",
					},
					auditor: {
						type: ["string", "null"],
						description: "Audit-source chunks only",
					},
					protocol: {
						type: ["string", "null"],
						description: "Audit-source chunks only",
					},
					severity: {
						type: ["string", "null"],
						description:
							"Audit-source chunks only; section-inferred and CHUNK-level (labels the matched chunk's section, not the report or a finding), 'unknown' for most PDF-derived chunks",
					},
					capStatus: {
						type: "string",
						nullable: true,
						description:
							"source=cap only: the CAP's own declared Status from its preamble (Final, Implemented, Accepted, Draft, Rejected). Cite it before treating a CAP as protocol truth; a Draft describes an intention, not the network.",
					},
					capProtocolVersion: {
						type: "integer",
						nullable: true,
						description:
							"source=cap only: the protocol version this CAP shipped in, from its own preamble. Null = not declared upstream (drafts/TBD); never guessed. The join key between protocol history and soroban-sdk versions.",
					},
					discussionCategory: {
						type: "string",
						nullable: true,
						description:
							"source=stellar-discussions only: the discussion's GitHub Discussions category slug (tokenomics, core-advancement-proposals, stellar-ecosystem-proposals, stellar-limits-proposals, general-discussion, announcements), the value the `category` filter takes. Null on every other source.",
					},
					docKind: {
						type: "string",
						nullable: true,
						enum: ["spec", "guide", "article", "data"],
						description:
							"Deterministic document class stamped at ingest: spec (canonical; old AND authoritative, e.g. SEPs/CAPs), guide (staleness-sensitive how-to), article, data. Null = not classified. Use it to weigh age: an old spec is still the truth, an old guide may not be.",
					},
					docVersionStatus: {
						type: "string",
						nullable: true,
						enum: ["current", "supported", "deprecated"],
						description:
							"SDK-version verdict for version-bearing content (e.g. a guide targeting wasm32-unknown-unknown is deprecated), from the same dated version table repo rows use. Null = the content names no version signal; not a claim it is current.",
					},
					score: { type: ["number", "null"] },
					confidence: {
						type: "object",
						additionalProperties: true,
						description:
							"0-1 trust signal: score, label (high/medium/low), relevance, freshness, authority, ageDays",
					},
				},
			},
			Partner: {
				type: "object",
				description:
					"An ecosystem partner (anchor, ramp, infrastructure, tooling, protocol, wallet, audit firm…). Partner-claimed facts and system-verified signals are SEPARATE fields: `verified` and `trust` are system-computed and cannot be self-reported; everything else is partner/curator-maintained.",
				properties: {
					slug: { type: "string" },
					name: { type: "string" },
					partnerType: {
						type: "string",
						enum: [...PARTNER_TYPES],
					},
					pilot: {
						type: "boolean",
						description:
							"Founding pilot-cohort partner (sorts first in unqueried lists).",
					},
					tagline: { type: "string", nullable: true },
					description: { type: "string", nullable: true },
					logoUrl: { type: "string", nullable: true },
					websiteUrl: { type: "string", nullable: true },
					foundedYear: { type: "integer", nullable: true },
					services: {
						type: "array",
						nullable: true,
						items: { type: "string" },
						description:
							"Curated service tags. NULL = none recorded for this partner (UNKNOWN, never 'offers no services').",
					},
					sectors: {
						type: "array",
						nullable: true,
						items: { type: "string" },
						description:
							"Curated sectors. NULL = none recorded for this partner (UNKNOWN, never 'serves no sector').",
					},
					regions: {
						type: "array",
						nullable: true,
						items: { type: "string" },
						description:
							"Curated coverage regions. NULL = none recorded for this partner (UNKNOWN, never 'covers nowhere'); the region filter does not select it.",
					},
					assets: {
						type: "array",
						nullable: true,
						items: { type: "string" },
						description:
							"Asset codes this partner issues/supports, read from their stellar.toml. NULL = no read is recorded (tomlSourceUrl and tomlFetchedAt are not both set), so this is UNKNOWN and never 'issues no assets'; a curated code is never served here. [] = a recorded read declares no CURRENCIES.",
					},
					seps: {
						type: "array",
						nullable: true,
						items: { type: "string" },
						description:
							"SEP standards implemented (sep-6, sep-24, sep-31), read from the partner's stellar.toml. NULL = no read is recorded (tomlSourceUrl and tomlFetchedAt are not both set), so we do not know. [] = a recorded read implements none, so [] with non-empty rampTypes is the checkable claim that the ramp is a proprietary API rather than SEP-based. That inference is only valid against [], never against null.",
					},
					tomlSourceUrl: {
						type: "string",
						nullable: true,
						description:
							"The stellar.toml URL the anchor-capability fields (assets/seps/rampTypes/jurisdiction) were last system-enriched from; re-verify there. Null = never toml-enriched (curated/self-reported only).",
					},
					tomlConfidence: {
						type: "object",
						nullable: true,
						description:
							"Deterministic trust score for toml-derived anchor facts (basis stellar-toml \u00d7 freshness of tomlFetchedAt). Null when no read is recorded (tomlSourceUrl and tomlFetchedAt are not both set).",
						properties: {
							score: { type: "number" },
							label: { type: "string", enum: ["high", "medium", "low"] },
							ageDays: { type: "integer", nullable: true },
						},
					},
					tomlFetchedAt: {
						type: "string",
						nullable: true,
						description:
							"ISO date of the last successful stellar.toml fetch+parse. Admin/partner edits may postdate this snapshot.",
					},
					rampTypes: {
						type: "array",
						nullable: true,
						items: { type: "string", enum: ["on-ramp", "off-ramp"] },
						description:
							"Fiat ramp directions offered (deposit = on-ramp, withdraw = off-ramp). Either confirmed from the anchor's own transfer server /info during a stellar.toml read, or entered by a curator; without a recorded read (tomlSourceUrl and tomlFetchedAt both set) they are curator-entered, so never cite them as stellar.toml facts. NULL = none recorded (UNKNOWN, never 'offers no ramps'), and never inferred from SEP presence.",
					},
					country: { type: "string", nullable: true },
					acceptingClients: { type: "boolean" },
					typicalEngagement: { type: "string", nullable: true },
					leadTime: { type: "string", nullable: true },
					pricingModel: { type: "string", nullable: true },
					pricingNotes: { type: "string", nullable: true },
					docsUrl: { type: "string", nullable: true },
					githubOrg: { type: "string", nullable: true },
					contactEmail: { type: "string", nullable: true },
					contactChannel: { type: "string", nullable: true },
					responseSla: { type: "string", nullable: true },
					caseStudies: {
						type: "array",
						nullable: true,
						items: {
							type: "object",
							properties: {
								title: { type: "string" },
								url: { type: "string", nullable: true },
								projectSlug: {
									type: "string",
									nullable: true,
									description:
										"Slug in the projects directory, when the case study's project is listed there.",
								},
							},
						},
						description:
							"Curated case studies. NULL = none recorded for this partner (UNKNOWN, never 'has no case studies'); currently null for every partner, as none have been curated yet.",
					},
					verified: {
						type: "object",
						description:
							"SYSTEM-computed activity signals (never self-reported). All-null = not yet auto-verified, NOT a negative signal.",
						properties: {
							githubLastCommitAt: { type: "string", nullable: true },
							githubCommits90d: { type: "integer", nullable: true },
							onchainActive: { type: "boolean", nullable: true },
							onchainNote: { type: "string", nullable: true },
							scfInvolvement: { type: "string", nullable: true },
							lastAutoVerifyAt: { type: "string", nullable: true },
						},
					},
					freshness: {
						type: "object",
						description:
							"Profile freshness state machine (fresh → aging → stale → archived). Consumers should down-rank or skip partners with excludeFromMatching: true.",
						properties: {
							status: {
								type: "string",
								enum: ["fresh", "aging", "stale", "archived"],
							},
							lastPartnerUpdateAt: { type: "string", nullable: true },
							isCurrent: { type: "boolean" },
							excludeFromMatching: { type: "boolean" },
						},
					},
					trust: {
						type: "object",
						description:
							"System-computed composite trust (0-1 score + label), decomposed into freshness and verification sub-signals.",
						properties: {
							score: {
								type: "number",
								description:
									"Computed when the row is served from its freshness and verification signals, so not dated itself: the ages of its inputs are freshness.lastPartnerUpdateAt and verified.lastAutoVerifyAt.",
							},
							label: {
								type: "string",
								description:
									"The score's band, computed with it, so not dated either: see score.",
							},
							freshness: { type: "number" },
							verification: { type: "number" },
						},
					},
					url: {
						type: "string",
						description: "Canonical partner profile page on stellarlight.xyz.",
					},
				},
			},
			PartnersResponse: {
				type: "object",
				properties: {
					meta: {
						allOf: [
							{ $ref: "#/components/schemas/Meta" },
							{
								type: "object",
								properties: {
									validTypes: {
										type: "array",
										items: { type: "string" },
										description:
											"Every value the type filter accepts (unknown values 400 with this list).",
									},
									validRamps: {
										type: "array",
										items: { type: "string" },
										description:
											"Every value the ramps filter accepts (unknown values 400 with this list).",
									},
									validRegions: {
										type: "array",
										items: { type: "string" },
										description:
											"Every value the region filter accepts (unknown values 400 with this list). Countries and currencies are not regions; they go in q.",
									},
									matchMode: {
										type: "string",
										enum: ["scored", "weak"],
										description:
											"Present only when q was supplied and rows were returned. scored = ranked by the shared partner scorer over structured capability fields. weak = NOTHING matched q and these are fresh/accepting partners shown as a fallback, NOT matches; treat them as candidates, never as an answer to the query.",
									},
									matchModeLabel: {
										type: "string",
										description:
											"Human-readable statement of the matchMode above, safe to surface verbatim to a user.",
									},
									advisory: EMPTY_PAGE_ADVISORY_SCHEMA,
									counts: {
										type: "object",
										properties: {
											filteredOut: {
												type: "integer",
												description:
													"Published partners that pass the structured filters (type, sector, region, ramps, accepting) but not the default quality bar (a tagline and a contact path, not archived), so this page leaves them out; 0 with all=1. q is not applied to it: above 0 beside total 0 does not mean all=1 would match q.",
											},
										},
									},
								},
							},
						],
					},
					partners: {
						type: "array",
						items: { $ref: "#/components/schemas/Partner" },
					},
				},
			},
			PopulationScope: {
				type: "object",
				nullable: true,
				description:
					"The population a quantitative response aggregated, made answer-visible. Identical `id`s across responses (e.g. analyze vs clusters) mean the numbers are mechanically comparable; different `id`s are DIFFERENT populations; never merge/sum them without labeling the scopes. `truncated: true` means the result is a sample of the population, not a census. Null when the underlying fetch failed.",
				properties: {
					id: {
						type: "string",
						description:
							"Stable digest of collection + filters (NOT count/time), e.g. 'projects|status:Development+Live+Pre-Release'. /api/status sources use 'projects|status:all' (full collection).",
					},
					basis: { type: "string" },
					statusScope: {
						type: "array",
						items: { type: "string" },
						nullable: true,
						description: "Status filter applied; null = no status filter.",
					},
					totalAvailable: {
						type: "integer",
						description:
							"Docs matching the scope in the DB at generation time.",
					},
					included: {
						type: "integer",
						description: "Docs actually aggregated into this response.",
					},
					truncated: {
						type: "boolean",
						description:
							"included < totalAvailable: the response is a sample, not the population.",
					},
					generatedAt: { type: "string", format: "date-time" },
				},
			},
			StatusResponse: {
				type: "object",
				required: ["ok", "service", "version", "generatedAt", "endpoints"],
				properties: {
					ok: { type: "boolean" },
					service: { type: "string", const: "Stellar Scout" },
					version: {
						type: "string",
						description: "Scout skill/service release line.",
					},
					apiVersion: {
						type: "string",
						description:
							"API contract (OpenAPI) version: equals /api/openapi.json info.version. Reason about the live contract from this rather than the service version.",
					},
					generatedAt: { type: "string", format: "date-time" },
					sources: {
						type: "array",
						items: {
							type: "object",
							properties: {
								name: { type: "string" },
								count: {
									type: "integer",
									nullable: true,
									description:
										"null = the source could not be read with this response (could not check), never zero.",
								},
								lastUpdatedAt: {
									type: "string",
									format: "date-time",
									nullable: true,
								},
								populationId: {
									type: "string",
									description:
										"Scope digest of what `count` counts: same format as meta.population.id on /api/analyze and /api/clusters. DB-backed sources here are `<collection>|status:all` (the FULL collection incl. Inactive), which is why projects.count is larger than analyze/clusters' active-only populations. Different ids = different populations: never merge or compare the numbers without labeling the scopes.",
								},
								notes: { type: "string" },
								indexBytes: {
									type: "integer",
									nullable: true,
									description:
										"hackathonBuilds only: the serialised size in bytes of the hackathon submissions index, as its last build on the server instance answering measured it (lastUpdatedAt dates it). Next caches the index as one item of at most 2 MB; past that every request rebuilds it from the store, so a live check reds above 1,800,000. null = that instance has not built the index yet (could not check). Absent on every other source.",
								},
							},
						},
					},
					usage: {
						type: "object",
						properties: {
							total: { type: "integer" },
							last24h: { type: "integer" },
							last7d: { type: "integer" },
							byEndpoint: {
								type: "array",
								items: {
									type: "object",
									properties: {
										endpoint: { type: "string" },
										count: { type: "integer" },
									},
								},
							},
						},
					},
					endpoints: { type: "array", items: { type: "string" } },
					docs: { type: "string", format: "uri" },
					skill: { type: "string", format: "uri" },
				},
			},
			CompactView: {
				type: "object",
				description: `Present in meta only when the request had view=compact; absent means full rows. Compact project rows (projects/search \`projects\`) carry exactly: ${[...Object.keys(PROJECT_COMPACT.keep), ...Object.keys(PROJECT_COMPACT.counts)].join(", ")}; deployment keeps only network, confidence only score and label. Compact repo rows (repos/search \`repos\`, projects/search \`codeReferences\`) carry exactly: ${[...Object.keys(REPO_COMPACT.keep), ...Object.keys(REPO_COMPACT.counts)].join(", ")}. Every key is on every row, null where there is no value.`,
				required: ["mode", "rows", "note"],
				properties: {
					mode: {
						type: "string",
						description: "Always `compact`: this page carries compact rows.",
					},
					rows: {
						type: "object",
						description:
							"One entry per compacted row array, keyed by its name in the response (projects, codeReferences, repos).",
						additionalProperties: {
							type: "object",
							required: ["counts", "detail"],
							properties: {
								counts: {
									type: "object",
									description:
										"Each count key on these rows, mapped to the left-out field it counts (a dotted path into the full row).",
									additionalProperties: { type: "string" },
								},
								detail: {
									type: "string",
									description:
										"Where the left-out fields of these rows are read, as a request to make.",
								},
							},
						},
					},
					note: {
						type: "string",
						description: "How to read compact rows, in one line.",
					},
				},
			},
			Project: {
				type: "object",
				required: ["id", "name", "slug", "category", "status"],
				properties: {
					id: { type: "string" },
					name: { type: "string" },
					slug: { type: "string" },
					category: {
						type: "string",
						enum: [...PROJECT_CATEGORIES],
					},
					shortDescription: {
						type: "string",
						nullable: true,
						description:
							"The one-line description; null when the row holds none.",
					},
					status: {
						type: "string",
						enum: [...PROJECT_STATUSES],
						description:
							"Lifecycle status of the PROJECT, never a deployment claim (sls-079). 'Live' means the product is operating for users somewhere; it does NOT assert Stellar mainnet deployment; read the sibling `deployment` field for that fact. 'Pre-Release' includes testnet-only products. 'Inactive' = defunct/archived; such projects stay name-searchable but are heavily down-ranked and excluded from the leaderboard/directory. statusAsOf/statusSourceUrl/statusBasis carry the label's provenance.",
					},
					deployment: {
						type: "object",
						description:
							"Which network the product is actually deployed on, as a SEPARATE fact from lifecycle status (sls-079: 'Live' used to be read as mainnet-deployed). This is a PROJECT-level fact: mainnet means at least one of the project's products is minted on mainnet, not that every product is; read `products` for per-product state. Populated only from evidence, kept apart from status and repository activity (sls-024): a Live status or an active repository alone never sets a network. The deployment pass writes mainnet or testnet only together with its basis, sourceUrl and asOf, and a nightly check reports any served value that lacks one. A stored network is never overwritten by the registry; only an unknown is filled. network 'unknown' means exactly that: no evidence either way, never 'not deployed'; its basis, sourceUrl and asOf are null.",
						properties: {
							network: {
								type: "string",
								enum: [...DEPLOYMENT_NETWORKS],
							},
							basis: {
								type: "string",
								nullable: true,
								enum: [...DEPLOYMENT_BASES],
								description: `The evidence class behind a mainnet or testnet value. 'human-verified' = a curator checked a source that names the network (the operator's docs, a stellar.toml, an app bundle, Stellar's developer docs or an explorer page); sourceUrl is that source. 'onchain-activity' = a contract, asset, account or transaction the record holds, observed on that network's ledger; sourceUrl is its explorer page. 'mainnet-contract-join' = a repository of the project publishes a contract id that the mainnet ledger holds; sourceUrl is the repository. 'defillama-tvl' = DefiLlama tracks the protocol on Stellar (a reading at most ${TVL_FRESH_DAYS} days old when the value was written); sourceUrl is the DefiLlama page. 'rwa-registry' = a minted product in the verified RWA registry (/api/rwa) whose attribution to this project holds both ways, verificationLevel toml-bidirectional (the issuer's own stellar.toml names it and the issuer's home_domain names that domain back); a row at any other level lends no deployment, though it still appears in the project's products; sourceUrl is that product's own evidence. 'operator-toml' = the project's own stellar.toml declares an asset that Horizon holds and whose issuer names the project's domain back; sourceUrl is the toml. Null when network is unknown.`,
							},
							sourceUrl: {
								type: "string",
								nullable: true,
								description:
									"Where a reader re-checks the mainnet or testnet value: the page the basis names. Null when network is unknown.",
							},
							asOf: {
								type: "string",
								nullable: true,
								description:
									"When the evidence behind the value was observed (ISO 8601): the date the ledger or source was read, or the date the registry or DefiLlama reading carries. Null when network is unknown.",
							},
						},
					},
					statusAsOf: {
						type: "string",
						nullable: true,
						description:
							"When the current status value was last asserted/verified (ISO 8601). Null = undated legacy label: treat the status as source-relative, not freshly confirmed.",
					},
					statusSourceUrl: {
						type: "string",
						nullable: true,
						description:
							"Primary evidence URL behind the current status (operator announcement, checked product surface, on-chain probe). Null on legacy rows.",
					},
					statusConfidence: {
						type: "object",
						nullable: true,
						description:
							"Deterministic trust score for the lifecycle status fact: basis-class weight times stepwise freshness decay. score 0 to 1, label high/medium/low, ageDays since last verification. Null = no recorded provenance (absence of evidence, never a low score). The same provenance gives the same score, so it can be cached. Halved on a Live row when a statusChecks entry is a hit (statusCaveat says why).",
						properties: {
							score: { type: "number" },
							label: { type: "string", enum: ["high", "medium", "low"] },
							ageDays: { type: "integer", nullable: true },
						},
					},
					statusChecks: {
						type: "array",
						description: `Checks of the status label against stored facts, present only on rows with a DefiLlama link (llamaSlugs) or a served availabilityCheck; absent means neither, so no check applies. availability-check, on rows serving an availabilityCheck: hit when its result is none-found and it is newer than the label's reading of the product. Only statusBasis human-verified or onchain-activity dates such a reading, so the check hits when its checkedAt day is after that statusAsOf day, and on any date for every other basis (a page that answered, a probe of a page, the operator's word, a repo or package, a seed list, or none); clear when a human-verified or onchain-activity label was observed on the check's day or later; could-not-check when the check could not read a source or carries no YYYY-MM-DD date. defillama-listing, on DefiLlama-linked rows: hit when DefiLlama marks every linked slug dead (a deadFrom date, or deprecated with nothing locked and no live listing in its parentProtocol family), clear when it lists one as active, could-not-check when it was not read yet, a slug is missing upstream (a rename or removal), or a deprecated slug looks superseded (no deadFrom while value is still locked or a family listing is live): deprecated alone is never a hit. tvl-zero-onchain-quiet, only for ${ONCHAIN_USE_TYPES_TEXT} rows: hit when a DefiLlama TVL of 0 read within the last 14 days, over a listing that found every linked slug, meets 60 or more days in which no tracked contract emitted an event (each contract's lastEventAt, on an on-chain reading no older than 14 days), clear when a fresh TVL is above 0 or a tracked contract emitted an event within those 60 days, could-not-check otherwise (no TVL figure or one that is negative, a TVL reading older than 14 days, a listing with a linked slug missing upstream, no tracked contract, an on-chain reading older than 14 days or undated, or a tracked contract with no event on record). The hit speaks of events only: a contract can be called without emitting one. A could-not-check result is not a clean bill.`,
						items: {
							type: "object",
							required: ["check", "result", "detail", "asOf", "sourceUrl"],
							properties: {
								check: { type: "string", enum: [...STATUS_CHECKS] },
								result: { type: "string", enum: [...CHECK_RESULTS] },
								detail: {
									type: "string",
									description:
										"What was read, or why it could not be read, in plain words with dates.",
								},
								asOf: {
									type: "string",
									nullable: true,
									description:
										"Date (YYYY-MM-DD) of the reading the result rests on; null when there was none.",
								},
								sourceUrl: {
									type: "string",
									format: "uri",
									description:
										"Where to check the fact: the row's tvlMethodUrl when it has one (the protocol's own page, or for several rows the parent page that sums them), else the first linked protocol's DefiLlama page; the contract readings behind the TVL check are the row's onchain block. For availability-check, the first source the check read (availabilityCheck.sources).",
								},
							},
						},
					},
					statusCaveat: {
						type: "string",
						nullable: true,
						description:
							"Present only with statusChecks. On a Live row with a hit, one sentence to relay with the status: the label may describe a product that stopped or moved (a protocol deprecated upstream can have a successor), so treat Live as unconfirmed. A check never changes the status itself. Null = no check hit, or the row is not Live; read statusChecks for what was checked.",
					},
					statusBasis: {
						type: "string",
						nullable: true,
						// nullable carries the null case; a null literal in the enum crashes
						// Spectral's JSONPath engine (see scfAmountStatus).
						// The ONE list (src/lib/project-status.ts): sls-084 found this copy
						// missing package-release while nine live rows served it.
						enum: [...STATUS_BASES],
						description:
							"What kind of evidence backs the current status, WEAKEST LAST: 'human-verified' = a curator confirmed it, 'onchain-activity' = a contract/network probe, 'repo-activity' = the project's OWN indexed repository committed inside a dated window, which for a LIBRARY or SDK is what liveness means (it is deliberately not awarded to deployed products, where a commit shows the team is working but not that the service runs), 'package-release' = a versioned artifact shipped to a package registry (npm, jsr.io) whose own metadata names this project's repository as its source, published inside a dated window; publication evidence for a library, never proof anything is deployed, 'product-integration' = the LIVE product itself was found to reference Stellar infrastructure (a SEP-1 stellar.toml naming the product's accounts or a Stellar service it runs and not declaring a test network, a public network Horizon or Soroban RPC endpoint, an on-chain address, or a Stellar SDK in its own bundle; the address and SDK signals do not say which network); an integration OBSERVED on the deployed surface, stronger than a page merely answering but NEVER a claim the product works or that a human looked (re-read weekly: a stamp whose cited stellar.toml, read twice, now declares a test network, is an HTML page or is no longer served goes to 'unverified'; that lane writes no status, and the row is then open to the weak-basis rules like any other), 'site-liveness' = the product surface was reachable when checked (reachable is not maintained; a parked domain and a dead product's marketing site both pass it; a page on somebody else's host, such as a code repository, a link-in-bio, docs or video page, a package page or the SCF project page, is not the product surface and never earns it), 'operator-announcement' = the team said so, and it can describe PLANS rather than deployment; read statusAsOf and the description. The last two are ADMISSIONS, not evidence: 'source-inherited' means the label was carried over from the upstream ecosystem database and NOBODY HAS INDEPENDENTLY CHECKED IT; it is the default and currently the majority of rows; 'unverified' means the same with no citable source. A Live label on either basis is a record of what a seed list said, never proof the project is running or that anything is deployed on mainnet. Null = provenance not recorded. statusAsOf dates the OBSERVATION behind the basis, not the last sync.",
					},
					scfConfidence: {
						type: "object",
						nullable: true,
						description:
							"Deterministic trust score for the SCF award facts: basis-class weight \u00d7 stepwise freshness decay. score 0-1, label high/medium/low, ageDays since last verification. Null = no recorded provenance (absence of evidence, never a low score). Same provenance \u21d2 same score: cacheable.",
						properties: {
							score: { type: "number" },
							label: { type: "string", enum: ["high", "medium", "low"] },
							ageDays: { type: "integer", nullable: true },
						},
					},
					feedbackSignal: {
						type: "object",
						nullable: true,
						description:
							"Aggregated consumer votes for this project (feedback→quality loop): votes = distinct voters (one per hashed IP, latest vote wins), worked = of those, how many voted 'worked'. score = worked/votes, present ONLY once votes pass the anti-gaming floor (≥5 distinct voters); null score with visible counts means 'signal accruing, no ranking influence yet'. Null object = no votes recorded. Aggregated nightly from POST /api/feedback vote kinds.",
						properties: {
							votes: {
								type: "integer",
								nullable: true,
								description:
									"Community votes on the submission, or null; the DoraHacks v1 hub API no longer serves vote counts, and this was previously 0 on every row, asserting that nobody voted rather than that we cannot see votes. An unknown count contributes nothing to build ranking; it neither boosts nor penalises.",
							},
							worked: { type: "integer" },
							score: { type: "number", nullable: true },
							asOf: { type: "string" },
						},
					},
					scfBasis: {
						type: "string",
						nullable: true,
						enum: ["official-record", "human-verified"],
						description:
							"Evidence class behind the SCF award facts: 'official-record' = parsed from the communityfund.stellar.org submission cards; 'human-verified' = curated correction where the official page is ambiguous. Null = provenance not yet stamped (legacy rows; populates as enrichment re-reaches them).",
					},
					scfAsOf: {
						type: "string",
						nullable: true,
						description:
							"ISO date the SCF award facts were last verified against the source. Pair with scfSourceUrl to re-verify a stored claim.",
					},
					scfSourceUrl: {
						type: "string",
						nullable: true,
						description:
							"Official SCF project page the award facts were read from; the citation for scfAwardedRounds/scfRoundAwards/scfTotalAwardedUSD.",
					},
					builtBy: {
						type: "object",
						nullable: true,
						description:
							"The organization/entity behind this project ('who built X'), e.g. LOBSTR → Ultra Stellar, Soroswap → Paltalabs. Null when no org is linked. Browse the org's portfolio at https://stellarlight.xyz/entities/{slug}.",
						properties: {
							name: { type: "string" },
							slug: { type: "string" },
						},
					},
					logoUrl: { type: "string", nullable: true },
					scfAwarded: {
						type: "boolean",
						description:
							"Whether an SCF award is on record for the project. false with scfBasis null means no SCF read is recorded for this row, so it is not evidence that SCF did not fund the project. Cite a false only with scfBasis and scfSourceUrl.",
					},
					scfTotalAwardedUSD: { type: "number", nullable: true },
					scfAmountStatus: {
						type: "string",
						nullable: true,
						// No null literal in the enum: legal JSON Schema, but it crashes
						// Spectral's JSONPath engine (nimma) — openapi-lint CI was red for
						// 3 days on it. `nullable: true` already carries the null case.
						enum: ["disclosed", "undisclosed"],
						description:
							"Disambiguates a null award amount: 'undisclosed' = the SCF award is confirmed but no amount is published in the source data (NOT a data gap; do not guess); 'disclosed' = scfTotalAwardedUSD carries the number; null = not awarded.",
					},
					scfAwardedRounds: {
						type: "array",
						items: { type: "integer" },
						description:
							"SCF round numbers this project was awarded in (e.g. [2, 17, 22]), from official award pages. Rounds are authoritative. EMPTY IS NOT 'NO SCF FUNDING': SCF grants awards outside the numbered rounds (a Liquidity Award carries no SCF #N), so a project can hold real award money with this array empty; check scfTotalAwardedUSD and read scfRoundAwards, where such awards appear with round null and their own awardName. Per-award official amounts live in scfRoundAwards; scfTotalAwardedUSD is the project's SCF-page total and can exceed their sum (top-ups SCF doesn't itemize per round).",
					},
					products: {
						type: "array",
						nullable: true,
						description:
							"Per-PRODUCT deployment records (#742): provider status and product-on-network status are DIFFERENT statements. A Live project row NEVER establishes that a given product is live on a given network; read this array for that, and if it is null you do not have the answer and must go to the operator. Curated only; every record carries evidenceUrl + asOf so the claim is re-verifiable at its source. NULL = no product-level records modelled for this project (UNKNOWN, never 'this project ships no products'). Fed by the verified RWA registry (/api/rwa; every row dated by its own verifiedAt) for the issuers that have a project row: WisdomTree, Spiko, Etherfuse, Ondo, Figure, Circle, Paxos, Centrifuge and others, plus hand-curated rows, and by the oracle registry for oracle providers (Band, DIA, Lightecho, Reflector, RedStone, Chainlink, Pyth): one oracle-feed record per contract the provider published for each network, each address checked on chain on asOf. On an oracle record, status live means a contract existed at contractId on asOf and retired means the published address held none; status never says whether feeds update, which is `observation`: what the chain showed at its checkedAt. Evidence tiers (sls-029) read off two fields: addressTier (official-address or directory-only) and observation.tier (observed-updating, observed-stale, published-address-absent, or not-observable-pull-model); retired status is published-address-absent as of asOf. A provider that announced Stellar support without publishing an address has no record (provider-announced is not served as a tier). Only MINTED registry rows are served here (registryState live or issued-single-holder); an asset the issuer declares or deployed with zero supply is tracked in the registry but is not a product. WHETHER THIS LIST IS COMPLETE for the issuer is a separate fact: read the sibling `productsCoverage`; declared / tracked / served against the issuer's own declaration (its stellar.toml, or its deployer's contract history), `complete` only when every declared asset is tracked and every issuer account was reconciled, null when that cannot be stated. Still null on most projects. kind: oracle-feed | rwa-asset | stablecoin | wallet-app | bridge | ramp | other; network: mainnet | testnet | futurenet; status: live | development | announced | retired. A registry product whose issuer has said it no longer offers it (getRwaAssets `discontinued`) is served as retired, with that statement in note.",
						items: {
							type: "object",
							properties: {
								name: { type: "string" },
								kind: { type: "string" },
								network: { type: "string" },
								status: { type: "string" },
								contractId: { type: "string", nullable: true },
								evidenceUrl: { type: "string" },
								asOf: { type: "string" },
								note: { type: "string", nullable: true },
								issuer: {
									type: "string",
									nullable: true,
									description:
										"The issuer label the RWA registry carries for the product (getRwaAssets issuerEntity: the rwa.xyz listing's name, a brand, product line or fund as often as a legal entity), not read from the issuer's stellar.toml. Null on hand-curated rows.",
								},
								assetId: {
									type: "string",
									nullable: true,
									description:
										"CODE-GISSUER for a classic asset, the contract id for a Soroban token; the product's identity.",
								},
								verificationLevel: {
									type: "string",
									nullable: true,
									description:
										"How the registry verified this product (see getRwaAssets methodology); null on hand-curated rows.",
								},
								registryState: {
									type: "string",
									nullable: true,
									description:
										"The registry's own state: live | issued-single-holder, since `status` (the stored enum) cannot say 'minted but held only by the issuer'.",
								},
								tomlStatus: {
									type: "string",
									nullable: true,
									description:
										"The issuer toml's own `status` for the asset where it was read (live | private | test …); null = not read. `private` = a restricted offering (minted and held, not a public market) and `note` says so. Hand-curated records: null.",
								},
								launchedAt: {
									type: "string",
									nullable: true,
									description:
										"Contract creation date (Soroban); null for classic assets, which Horizon does not date.",
								},
								controls: {
									type: "object",
									nullable: true,
									description:
										"Issuer flags from Horizon for a classic asset: authRequired (whitelist), authRevocable (freeze), clawbackEnabled, authImmutable. null on Soroban tokens and hand-curated rows.",
									properties: {
										authRequired: { type: "boolean" },
										authRevocable: { type: "boolean" },
										authImmutable: { type: "boolean" },
										clawbackEnabled: { type: "boolean" },
									},
								},
								addressTier: {
									type: "string",
									enum: [...ORACLE_ADDRESS_TIERS],
									description:
										"Oracle registry records only: who publishes the contract address (evidenceUrl). official-address = the provider itself (its docs, repository, app or config); directory-only = only a third-party directory, Stellar's oracle-providers page, lists it, as for Band, which publishes no Stellar address. A statement about the address only: what the chain showed is observation.tier.",
								},
								observation: {
									type: "object",
									nullable: true,
									description:
										"Oracle registry records only: what the chain showed at checkedAt. Written only by the refresh-oracle-feeds lane, one reading per contract, replaced by each check that runs; a check that could not run keeps the previous reading. Null = no reading is stored for this contract, or the readings could not be loaded (meta.failedReads then names the read); never 'not updating'. Every freshness claim here is as of checkedAt, not later.",
									properties: {
										checkedAt: {
											type: "string",
											description: "When the chain was read (ISO 8601).",
										},
										contract: {
											type: "string",
											enum: [...ORACLE_CONTRACT_STATES],
											description:
												"present = a contract instance exists at contractId on this network; absent = getLedgerEntries found none.",
										},
										method: {
											type: "string",
											enum: [...ORACLE_READ_METHODS],
											description:
												"How the feeds were read, each by simulating the provider's own getter: sep40-lastprice = assets(), then lastprice(asset) per asset; reflector-beam-last-timestamp = assets() and the contract's own last write, as Beam per-asset reads need prepaid access; chainlink-latest-round = latest_round(data_id, 18) per feed in Chainlink's published Stellar feed list; band-reference-data = get_reference_data against USD per seeded symbol; redstone-adapter-read = the adapter's checked read per feed id in RedStone's relayer manifest, plus its price history for a feed the check rejects; pull-verifier = existence only, as a pull-model verifier stores no prices and its freshness is not observable on chain; instance-only = existence only, no reader for this contract yet.",
										},
										maxAgeSeconds: {
											type: "integer",
											nullable: true,
											description:
												"The bound behind updating and stale: twice the longer of the contract's resolution() and a heartbeat the provider publishes for it (sep40-lastprice, reflector-beam-last-timestamp); for Chainlink, each feed is judged against twice its own heartbeat in Chainlink's feed list and this field is twice the longest; 108000 for RedStone (the 30 hours its adapter enforces); 86400 for Band, which publishes no update interval. Null when no feed is read.",
										},
										lastUpdateAt: {
											type: "string",
											nullable: true,
											description:
												"The newest price write observed on the contract: the newest feed timestamp, or the contract's own last write where it keeps one (Reflector, Lightecho). Null when none was observed.",
										},
										tier: {
											type: "string",
											nullable: true,
											enum: [...ORACLE_OBSERVATION_TIERS],
											description:
												"The evidence tier this reading supports, derived from its own fields only. observed-updating = at least one feed read this check had a value written within maxAgeSeconds before checkedAt; it says the contract is being written, not that every feed is (read feeds[].state). A contract that exists, or whose contract-wide timestamp is recent while no feed could be read, is never observed-updating. observed-stale = no feed read was updating, no feed was unreadable, and the newest write observed is older than maxAgeSeconds. published-address-absent = no contract at contractId. not-observable-pull-model = a pull-model verifier: prices are verified per call and nothing is stored on chain, so freshness is not observable on chain. Null = this check could not judge (a feed could not be read and none was updating), or the check is more than 24 hours old when served: a contract the lane stopped reading keeps its feeds and dates but loses its tier.",
										},
										feedList: {
											type: "object",
											nullable: true,
											description:
												"Where `feeds` came from and as of when. Null exactly when feeds is null.",
											properties: {
												basis: {
													type: "string",
													enum: [...ORACLE_FEED_LIST_BASES],
													description:
														"contract = the contract's own assets(), read at asOf (sourceUrl is its Stellar Lab page, where anyone can call it); provider-list = the provider's published machine-readable list, read at asOf (Chainlink's feed list, RedStone's relayer manifest); seeded = symbols copied into our registry from sourceUrl on asOf, which do not follow later changes (Band, which publishes no list).",
												},
												sourceUrl: { type: "string" },
												asOf: {
													type: "string",
													description:
														"When the list was read (ISO 8601) or, for seeded, the seeding date (YYYY-MM-DD).",
												},
											},
										},
										feeds: {
											type: "array",
											nullable: true,
											description:
												"Every feed this check read, in the order of its list (feedList; not a rank). Null when the contract is absent, and for pull-verifier and instance-only (a check that could not read the list stores nothing).",
											items: {
												type: "object",
												properties: {
													feed: {
														type: "string",
														description:
															"The key a consumer passes to read the feed: an asset symbol or Stellar asset contract address (SEP-40), a Chainlink data_id in hex, a RedStone feed id, or BASE/USD for Band.",
													},
													label: {
														type: "string",
														nullable: true,
														description:
															"The asset code a Stellar asset contract states for itself, or Chainlink's feed name; null otherwise.",
													},
													contractId: {
														type: "string",
														nullable: true,
														description:
															"The feed's own contract where it has one (RedStone MultiFeed price feed contracts); null when read through the record's contractId.",
													},
													lastUpdateAt: {
														type: "string",
														nullable: true,
														description:
															"The time the provider's own getter gives for this feed's latest value: the SEP-40 lastprice timestamp (for Reflector the round timestamp, the price period the value belongs to, not the write transaction), Chainlink's round timestamp, Band's resolve time (last_updated_base), or RedStone's write timestamp. Null when the getter returned no value or could not be read.",
													},
													state: {
														type: "string",
														enum: [...ORACLE_FEED_STATES],
														description:
															"updating = written within its bound before checkedAt (maxAgeSeconds; for Chainlink, twice that feed's own heartbeat); stale = older, or the contract's own check rejected the value as stale (RedStone), or the whole contract has not been written within maxAgeSeconds (Beam); no-value = the contract answered with no value: the SEP-40 getter returned None, or the contract's own no-data error (Chainlink #50, Band #1); could-not-check = the read failed or is not public (Beam per-asset reads), which says nothing about the feed.",
													},
												},
											},
										},
									},
								},
							},
						},
					},
					productsCoverage: {
						type: "object",
						nullable: true,
						description:
							"Whether `products` is COMPLETE for the issuer accounts this project joins (sls-083). The comparison set is what those accounts' own stellar.toml declared on asOf (the RWA registry's issuer coverage table): declared = (code, issuer) pairs the tomls declare under the covered accounts; tracked = of those, registry rows in any state; complete = declared === tracked AND issuersUnreconciled === 0; a project with an issuer whose toml could not be read is never 'complete'. served = REGISTRY-fed product records on this row (minted states only, one per paired tranche; `products` may also carry hand-curated records); it is a different count from tracked: it can be smaller (a zero-supply asset is tracked but not a product) or larger (the registry tracks an issued asset the toml omits, verificationLevel on-chain-home-domain). NULL = completeness cannot be stated: no joined issuer has a toml to reconcile and no deployer entry exists (on-chain-only classic issuers, hand-curated products); null is never 'complete'. issuersUnreconciled counts the issuer accounts the statement does NOT cover: classic issuers whose toml could not be read, plus one for the project's Soroban tokens when it has any (they have no toml).",
						properties: {
							basis: {
								type: "string",
								enum: [...PRODUCTS_COVERAGE_BASES],
								description:
									"issuer-stellar-toml = classic assets, compared against what the issuer accounts' own stellar.toml declares. deployer-contracts = Soroban tokens (no toml), compared against every SEP-41 token contract the deployer account behind this project's tokens has created, read from Horizon's create-contract history; the issuer's own act, and wider than rwa.xyz's listing (Spiko: 17 token contracts deployed, 9 listed, 8 with zero supply tracked as deployed-no-supply). A deployer can be a platform creating tokens for several issuers (Centrifuge deploys for Anemoy too), so declared counts the deployer's tokens the registry attributes to this project plus any it has attributed to nobody; test and superseded contracts are excluded with a recorded reason, and a token that is neither a row nor excluded makes complete false for every client of that deployer.",
							},
							asOf: { type: "string" },
							issuers: { type: "integer" },
							issuersUnreconciled: { type: "integer" },
							declared: { type: "integer" },
							tracked: { type: "integer" },
							served: { type: "integer" },
							complete: { type: "boolean" },
						},
					},
					scfRoundAwards: {
						type: "array",
						description:
							"The official submission record per AWARD: the reconciling basis for scfTotalAwardedUSD. Each entry: the round number (null for an award SCF does not number), the award's own name (present only on those), the published submission budget in USD (null = award confirmed, budget not published; never guessed), and the official award type (e.g. 'Legacy v5.0 Community Award'). Not every SCF award belongs to a numbered round: a Liquidity Award carries no SCF #N, so a project can hold real award money while scfAwardedRounds is empty; read this array before treating an empty scfAwardedRounds as 'no SCF funding'. scfAwardedRounds stays numeric-only by design. The page-level total can legitimately exceed the sum of these budgets; treat these as the per-award truth and the total as SCF's own aggregate.",
						items: {
							type: "object",
							properties: {
								round: { type: "integer", nullable: true },
								awardName: { type: "string", nullable: true },
								amountUSD: { type: "number", nullable: true },
								awardType: { type: "string", nullable: true },
								sourceUrl: {
									type: "string",
									nullable: true,
									description:
										"The official SCF project page this award was read from. A row that combines two SCF pages cites one as scfSourceUrl, so check each award against its own page here. Null = the page was not recorded per award (an award not yet re-read since this field shipped); scfSourceUrl is then the citation.",
								},
							},
						},
					},
					scfPaid: {
						type: "object",
						nullable: true,
						description:
							"SCF's own payment record for the project, read off its SCF project page(s) every week: SCF's awarded and paid totals and, per Build award, the share SCF has paid. A Build award is paid in tranches and the last one is the mainnet launch, so finalTranchePaid true is SCF's own record that the team delivered its mainnet launch, or the final deliverable the award allowed in its place. Legacy awards (rounds before 30) and Liquidity awards were paid in full when awarded, so they say nothing about a launch and are not listed. Null = no paid read is recorded for this row. Dates: the block changes only when a figure changes; a payment came after notSeenAt and by seenBy (per award: paidShareNotSeenAt, paidShareSeenBy). A payment made before the first read (late November 2026) has no date here: notSeenAt is null; web-archive captures of the SCF page can bound it and are not served.",
						required: [
							"totalAwardedUSD",
							"totalPaidUSD",
							"seenBy",
							"notSeenAt",
							"split",
							"buildAwards",
						],
						properties: {
							totalAwardedUSD: {
								type: "number",
								nullable: true,
								description:
									"SCF's own totalAwarded on the page (summed when the row folds two pages). Null when a page lacks it.",
							},
							totalPaidUSD: {
								type: "number",
								nullable: true,
								description:
									"SCF's own totalPaid on the page (summed when the row folds two pages). Null when a page lacks it.",
							},
							seenBy: {
								type: "string",
								format: "date-time",
								description:
									"The totals were on SCF's page by this time: the first weekly read that showed them.",
							},
							notSeenAt: {
								type: "string",
								format: "date-time",
								nullable: true,
								description:
									"Start of the read before seenBy, which showed other totals: they changed after this. Null when the totals were already these at the first read.",
							},
							split: {
								type: "string",
								enum: [...PAID_SPLITS],
								description:
									"Whether the paid total splits into one share per award. exact: one split fits, at most leaving over exactly 1% of the budget of one Build award paid in full (SCF added that to at least 20 pages' paid totals in late November 2026 without saying why on the page; no share is read for it). ambiguous: more than one split fits, so those shares are null. no-fit: none fits (e.g. more paid than awarded beyond that 1%). budgets-differ: the awarded submissions' budgets do not add up to the page's total. no-figures: the page has no paid or awarded total. no-schedule: a Build award outside rounds 30 and later. A row folding two pages reports the first page that does not split.",
							},
							buildAwards: {
								type: "array",
								description:
									"Each Build award on the page(s). [] = the page has no Build award (Legacy, Liquidity or Public Goods awards only). Order is the page's, not a rank.",
								items: {
									type: "object",
									required: [
										"round",
										"sourceUrl",
										"budgetUSD",
										"schedule",
										"paidShare",
										"tranchesPaid",
										"tranches",
										"finalTranchePaid",
										"paidShareSeenBy",
										"paidShareNotSeenAt",
									],
									properties: {
										round: { type: "integer", nullable: true },
										sourceUrl: {
											type: "string",
											description: "The SCF project page the award is on.",
										},
										budgetUSD: { type: "number", nullable: true },
										schedule: {
											type: "string",
											nullable: true,
											enum: [...PAID_SCHEDULES],
											description:
												"thirds: rounds 30 to 40, three equal tranches, the third on the mainnet launch. four-tranche: rounds 41 and later, 10% on acceptance, 20% MVP, 30% testnet, 40% mainnet launch (paid shares 0.1, 0.3, 0.6, 1). Null outside those rounds.",
										},
										paidShare: {
											type: "number",
											nullable: true,
											description:
												"Share of the budget SCF has paid, under its schedule. Null when the page's paid total does not split exactly (see split): never estimated. A share never falls while SCF's paid total for the page does not fall: an award read as paid in full stays at 1, with its dates, even when a later total does not split; a part-paid share that a later read puts lower, or cannot split, is null. That read's split is then not used for the page's other awards either: they are null too (one read as paid in full stays at 1), even beside split exact. When SCF's paid total falls, the lower share is served, dated between the two reads.",
										},
										tranchesPaid: {
											type: "integer",
											nullable: true,
											description:
												"Tranches paid, of tranches (e.g. 2 of 3, or 3 of 4 where the acceptance tranche counts as the first). Null with paidShare.",
										},
										tranches: { type: "integer", nullable: true },
										finalTranchePaid: {
											type: "boolean",
											nullable: true,
											description:
												"true = SCF paid the award in full, its final (mainnet launch) tranche. false = not yet. null = not known (paidShare null).",
										},
										paidShareSeenBy: {
											type: "string",
											format: "date-time",
											nullable: true,
											description:
												"The share was on SCF's page by this time: the first weekly read that showed it. Null with paidShare.",
										},
										paidShareNotSeenAt: {
											type: "string",
											format: "date-time",
											nullable: true,
											description:
												"Start of the read before paidShareSeenBy, which showed another share: SCF paid after this. Null when the share was already this at the first read.",
										},
									},
								},
							},
						},
					},
					coverage: {
						type: "object",
						nullable: true,
						description:
							"Structured corridor/coverage for Anchor-typed projects: answers 'which anchors serve currency/corridor X?' with filterable, dated fields instead of prose. Synced from the matching partner record; null for non-anchors or when no partner record matches.",
						properties: {
							countries: {
								type: "array",
								items: { type: "string" },
								description: "Primary market/jurisdiction country names.",
							},
							currencies: {
								type: "array",
								items: { type: "string" },
								description: "Fiat currencies supported (e.g. MXN, EUR, PHP).",
							},
							seps: {
								type: "array",
								items: { type: "string" },
								description:
									"Supported SEPs (sep-6, sep-24, sep-31); the on/off-ramp interop surface.",
							},
							asOf: {
								type: "string",
								nullable: true,
								description:
									"Date (YYYY-MM-DD) the coverage was synced from the partner record; cite as the as-of date.",
							},
						},
					},
					supportedNetworks: {
						type: "array",
						nullable: true,
						items: { type: "string" },
						description:
							"Blockchain networks this project supports, lowercase (e.g. ['stellar','xrpl']). READ THIS WITH networksBasis. Only when networksBasis is 'curated' is the array intended to be COMPLETE; that is the case where a missing chain is meaningful. For every other basis the array is DERIVED from evidence that the project operates on Stellar, lists only ['stellar'], and says NOTHING about any other chain: a derived row is not a claim of Stellar-only. NULL = we hold neither curation nor evidence (UNKNOWN, never 'supports no networks'). To establish that a project does NOT support a chain you need a source, not this field.",
					},
					networksBasis: {
						type: "string",
						nullable: true,
						enum: [...NETWORKS_BASES],
						description:
							"What evidence stands behind supportedNetworks, and therefore whether the list is exhaustive. 'curated' = curator-maintained from the project's own docs; the list is intended to be complete, so an absent chain is informative. The rest are DERIVED proofs that the project operates on Stellar, strongest first: 'onchain-activity' (contract records observed on Stellar), 'defillama-tvl' (DefiLlama tracks its Stellar TVL), 'anchor-coverage' (SEP/corridor rails), 'scf-award' (the Stellar Community Fund funds only Stellar work). 'deployment' is read last: the record's own mainnet or testnet deployment value with its sourceUrl (sls-024), so a sourced deployment never sits beside a null list. A derived basis yields exactly ['stellar'] and is NOT exhaustive; other chains are unknown, not excluded. NULL = no basis, which pairs with a null supportedNetworks.",
					},
					routes: {
						type: "array",
						nullable: true,
						description:
							"Curated ROUTE-LEVEL bridge evidence for Bridge-typed records. A project hit alone is DISCOVERY-only: it never establishes that a specific transfer route exists, which direction is supported, or what the destination asset representation is (canonical Circle-issued USDC vs a bridged representation like USDC.axl). Each row here is a curator-verified route fact grounded in the provider's own docs (sourceUrl + asOf). Null = no curated route evidence (UNKNOWN, never 'no routes exist'). Quote-time facts (fees, live availability, current quotes) are intentionally NOT encoded; confirm those with the provider at transfer time.",
						items: {
							type: "object",
							required: ["fromChain", "toChain"],
							properties: {
								fromChain: {
									type: "string",
									description:
										"Source network, lowercase: same vocabulary as supportedNetworks ('evm' is the EVM umbrella).",
								},
								toChain: { type: "string" },
								direction: {
									type: "string",
									nullable: true,
									enum: ["one-way", "bidirectional"],
									description:
										"'bidirectional' = the reverse leg is also evidenced; 'one-way' = only fromChain→toChain is. Null = direction not verified.",
								},
								assets: {
									type: "array",
									items: { type: "string" },
									description:
										"Asset codes moved on this route (e.g. USDC). Empty = asset scope not curated (unknown, not none).",
								},
								assetRepresentation: {
									type: "string",
									nullable: true,
									enum: ["canonical", "wrapped", "bridged", "interchain"],
									description:
										"What the DESTINATION asset is: 'canonical' = issuer-native (e.g. Circle-issued USDC via CCTP burn-mint), 'wrapped'/'bridged'/'interchain' = a representation (e.g. USDC.axl). Null = quote-time/unverified; never assume canonical.",
								},
								mechanism: {
									type: "string",
									nullable: true,
									description:
										"Settlement mechanism, e.g. 'cctp-burn-mint', 'native-liquidity-pool', 'lock-mint', 'aggregator-router'.",
								},
								sourceUrl: {
									type: "string",
									nullable: true,
									description:
										"Provider source the route evidence was verified from.",
								},
								asOf: {
									type: "string",
									nullable: true,
									description:
										"YYYY-MM-DD the route evidence was verified; routes are dated facts, re-verify before relying on them for a live transfer.",
								},
							},
						},
					},
					venueRole: {
						type: "string",
						nullable: true,
						enum: [...VENUE_ROLES],
						description:
							"Role in the DEX/trading landscape. 'amm' and 'native-orderbook' are INDEPENDENT LIQUIDITY VENUES; 'aggregator-router' routes across venues and runs none; 'trading-ui' is an interface over other venues (e.g. the native SDEX); 'wallet-integrated' is trading embedded in a wallet. A DEX type/cluster count is a directory TAXONOMY count, not a competitor or venue count; count venueRole in ('amm','native-orderbook') for independent venues. Null = not yet classified (unknown, NOT 'not a venue').",
					},
					anchorProfile: {
						type: "object",
						nullable: true,
						description:
							"Integration-oriented ramp/anchor profile joined from the partner directory (Anchor-typed rows only; null otherwise). Complements `coverage`: rampTypes says WHAT ramps exist, seps says over WHICH interop surface; `seps: []` with non-empty rampTypes means a proprietary ramp API rather than SEP-6/24, and only against [], never null. NULL SEMANTICS: assets and seps come only from the anchor's stellar.toml and are null unless a read is recorded (the partner's tomlSourceUrl and tomlFetchedAt both set, `profileState: 'profiled'`); rampTypes and regions are as recorded (confirmed from the transfer server or entered by a curator) and null when none is. Null is UNKNOWN, never capability-free. `url` links the full partner profile.",
						properties: {
							slug: { type: "string" },
							country: { type: "string", nullable: true },
							regions: {
								type: "array",
								nullable: true,
								items: { type: "string" },
								description: "NULL = none recorded (UNKNOWN).",
							},
							assets: {
								type: "array",
								nullable: true,
								items: { type: "string" },
								description:
									"From the anchor's stellar.toml. NULL = no read recorded (UNKNOWN); [] = the read found none.",
							},
							seps: {
								type: "array",
								nullable: true,
								items: { type: "string" },
								description:
									"From the anchor's stellar.toml. NULL = no read recorded (UNKNOWN); [] = the read found none.",
							},
							rampTypes: {
								type: "array",
								nullable: true,
								items: { type: "string", enum: ["on-ramp", "off-ramp"] },
								description:
									"Confirmed from the transfer server or entered by a curator. NULL = none recorded (UNKNOWN).",
							},
							asOf: { type: "string", nullable: true },
							url: { type: "string" },
							profileState: {
								type: "string",
								enum: ["profiled", "not-profiled"],
								description:
									"'profiled' = the anchor's stellar.toml read is recorded, so assets and seps state what it declares; 'not-profiled' = no read is recorded: assets and seps are null (UNKNOWN), and any rampTypes are as a curator entered them.",
							},
						},
					},
					onchain: {
						type: ["object", "null"],
						description:
							"On-chain readings for hand-verified contract/asset join keys, from Stellar Index, Horizon and the Soroban RPC. null = not tracked in our registry. NEVER 'no on-chain activity'. contracts[]: {address, label, lastEventAt, activeLedgers, ttlState, createdAt, verifiedRepo, tier, evidence, sourceUrl, createdLedger, dateBasis, sharedWithinFamily, endedAt}. lastEventAt = the newest event the contract emitted: proof of use on that date. A contract can be called without emitting an event, so a null or old lastEventAt is NOT proof it is unused. activeLedgers = lifetime count of ledgers in which it emitted an event. ttlState = 'live', or 'archived' when the contract's entry has outlived its TTL and must be restored before it can run. createdAt = when the contract was created: found in that ledger's metadata (createdLedger) where dateBasis says so, otherwise kept from the reading that first recorded it; null = neither holds a date. verifiedRepo = the GitHub repo the contract's code comes from: the deployed WASM is attested to it (its build metadata names the repo and GitHub lists a build attestation for that WASM there), or, for a WASM built without such metadata, a hand-verified seed names it; where the contract's code could not be read this time (a contract archived on chain may leave the live ledger state, or a read failed), the value the row already holds is kept, which for a row first read before 2026-11-06 can be the old explorer's validation; null = none of these, never a claim about the code. tier, evidence, sourceUrl, createdLedger, dateBasis and sharedWithinFamily come from the curated on-chain map and are null on a contract it does not hold: tier strong = the directory, a code proof, a protocol registry anchor (Stellar Index, stellarindex.io) or the project's own account; labelled = a stellar-expert/public-directory label (MIT) under the project's own domain, a third party's label and not a verification, or an address an issuer and its tokens share (sharedWithinFamily names them, issuer first). evidence = why, strongest first; sourceUrl = the public page it was read from. endedAt = the day the weekly check first read no contract instance at the address; null = present, or never read absent. accounts[]: the map's accounts for the row, {address, label, createdAt (the current account's opening, proved in that ledger's metadata, not a launch date), tier, evidence, sourceUrl, createdLedger, dateBasis, sharedWithinFamily, endedAt (the day Horizon first answered that the account does not exist: merged or never funded)}; [] = the map links none, never a claim the project has no account. Asset-issuer readings: assetHolders = accounts holding a balance now (contracts that hold the asset, such as smart wallets and pools, are not counted); assetTrustlines = open trustlines in every authorization state (reach, always >= assetHolders; do NOT read it as the holder count); assetSupply = units outside the issuer in whole asset units; assetLastMovedAt = the newest transfer, mint, burn or clawback of the asset, classic payments included (null = none among its newest 100 events, or no event on record). assetHoldersDelta = holder change since the previous reading of the same source, with prevAsOf + deltaDays defining the window; null = no comparable prior reading, NOT zero change. source + asOf date every payload. Gone since 1.9.151, because their source went paid and no free source holds them: assetPayments, assetPaymentsAmount, assetPaymentsDelta, assetTrades, and per contract events, eventsDelta, subinvocations, subinvocationsDelta and storageEntries.",
						properties: {
							assetCode: {
								type: "string",
								nullable: true,
								description:
									"The issued asset's code; null when the row tracks no asset.",
							},
							issuer: {
								type: "string",
								nullable: true,
								description:
									"The asset's issuer account (G...); null with no asset.",
							},
							assetHolders: { type: "integer", nullable: true },
							assetHoldersDelta: { type: "integer", nullable: true },
							assetSupply: {
								type: "number",
								nullable: true,
								description: "Whole asset units outside the issuer.",
							},
							assetTrustlines: { type: "integer", nullable: true },
							assetLastMovedAt: {
								type: "string",
								format: "date-time",
								nullable: true,
							},
							contracts: {
								type: "array",
								description: "[] when the row holds no contract.",
								items: {
									type: "object",
									properties: {
										address: { type: "string", nullable: true },
										label: { type: "string", nullable: true },
										lastEventAt: {
											type: "string",
											format: "date-time",
											nullable: true,
										},
										activeLedgers: { type: "integer", nullable: true },
										ttlState: {
											type: "string",
											nullable: true,
											description:
												"live, or archived (the entry outlived its TTL); null = not read.",
										},
										createdAt: {
											type: "string",
											format: "date-time",
											nullable: true,
										},
										verifiedRepo: { type: "string", nullable: true },
										tier: {
											type: "string",
											nullable: true,
											enum: [...MAP_TIERS],
										},
										evidence: {
											type: "array",
											nullable: true,
											items: {
												type: "string",
												enum: [...ONCHAIN_MAP_EVIDENCE],
											},
										},
										sourceUrl: { type: "string", nullable: true },
										createdLedger: { type: "integer", nullable: true },
										dateBasis: {
											type: "string",
											nullable: true,
											description:
												"How createdAt was dated, in words (for example, creation proved in the ledger); null = undated or not the map's link.",
										},
										sharedWithinFamily: {
											type: "array",
											nullable: true,
											items: { type: "string" },
										},
										endedAt: {
											type: "string",
											format: "date-time",
											nullable: true,
										},
									},
								},
							},
							accounts: {
								type: "array",
								description: "[] = the map links none.",
								items: {
									type: "object",
									properties: {
										address: { type: "string", nullable: true },
										label: { type: "string", nullable: true },
										createdAt: {
											type: "string",
											format: "date-time",
											nullable: true,
										},
										tier: {
											type: "string",
											nullable: true,
											enum: [...MAP_TIERS],
										},
										evidence: {
											type: "array",
											nullable: true,
											items: {
												type: "string",
												enum: [...ONCHAIN_MAP_EVIDENCE],
											},
										},
										sourceUrl: { type: "string", nullable: true },
										createdLedger: { type: "integer", nullable: true },
										dateBasis: { type: "string", nullable: true },
										sharedWithinFamily: {
											type: "array",
											nullable: true,
											items: { type: "string" },
										},
										endedAt: {
											type: "string",
											format: "date-time",
											nullable: true,
										},
									},
								},
							},
							source: {
								type: "string",
								nullable: true,
								description: "Where the readings came from.",
							},
							asOf: {
								type: "string",
								format: "date-time",
								description: "When the readings were taken.",
							},
							prevAsOf: {
								type: "string",
								format: "date-time",
								nullable: true,
							},
							deltaDays: {
								type: "number",
								nullable: true,
								description:
									"Days between prevAsOf and asOf: the window of assetHoldersDelta.",
							},
						},
					},
					publicGoods: {
						type: ["object", "null"],
						description:
							"SCF Public Goods Award recipient data: {awardRounds[] (e.g. 2025Q4: CSV-confirmed rounds only, requested-amount tranches with Status=Awarded, not payout proof), evidenceUrl}. null = not a confirmed recipient at our source. NEVER 'not a public good'. Q2'26 outcomes live on Tansu and are excluded until readable.",
						properties: {
							awardRounds: { type: "array", items: { type: "string" } },
							evidenceUrl: { type: ["string", "null"] },
						},
					},
					audits: {
						type: ["object", "null"],
						description:
							"Security-audit rollup from the /api/audits registry (hand-verified projectSlug links): {count, auditors[] (normalized firm names), latestAt (YYYY-MM-DD of the newest report)}. Drift context: driftDays = whole days since the latest report; codeChangedSinceAudit = whether any of the project's joined repos committed on a later day than that report (day-granular; null when either side lacks a date). 'Audited' with high drift is a materially weaker claim; read both. null rollup = no audit on record at our source; NOT a claim the project is unaudited (same absence semantics as /api/audits). Full report rows via /api/audits?project=<slug>; findings text via searchResearch with source=audit.",
						properties: {
							count: { type: "integer" },
							auditors: { type: "array", items: { type: "string" } },
							latestAt: { type: ["string", "null"] },
							driftDays: { type: ["integer", "null"] },
							codeChangedSinceAudit: { type: ["boolean", "null"] },
						},
					},
					tvlUSD: {
						type: "number",
						nullable: true,
						description:
							"Total value locked in USD per DefiLlama, summed across the protocol's tracked components. null = no figure, never 'zero TVL': with llamaSlugs null the row is not linked to DefiLlama here (most non-DeFi projects); with llamaSlugs set, tvlUnavailable says why there is none, dated (for example, the linked DefiLlama protocol publishes no Stellar figure: an aggregator, or a protocol DefiLlama stopped computing). Refreshed weekly; see tvlAsOf, and tvlStale for a reading more than 14 days old.",
					},
					tvlAsOf: {
						type: "string",
						nullable: true,
						description:
							"When tvlUSD was fetched from DefiLlama (ISO 8601); with tvlUnavailable set, when DefiLlama was read and gave no figure.",
					},
					tvlStale: {
						type: "boolean",
						nullable: true,
						description:
							"true = tvlAsOf is more than 14 days before this response, or missing, unparseable or in the future: cite tvlUSD with its tvlAsOf as a past reading, not today's TVL. Only the date is checked, not why the figure is old. false = read within 14 days. null = no tvlUSD.",
					},
					tvlUnavailable: {
						type: "string",
						nullable: true,
						description: TVL_UNAVAILABLE_DESCRIPTION,
					},
					tvlSource: {
						type: "string",
						nullable: true,
						description:
							"Source that produced tvlUSD (e.g. 'defillama'). Null = legacy value predating provenance. Concurrent sources (operator site, DefiLlama, Dune) legitimately differ by pricing time and inclusion scope; cite tvlUSD as '<tvlSource> as of <tvlAsOf>', never as exact universal truth.",
					},
					tvlMethod: {
						type: "string",
						nullable: true,
						description:
							"How tvlUSD was computed (e.g. sum of the mapped DefiLlama protocol rows in llamaSlugs, USD at DefiLlama pricing time): the inclusion-scope note that lets a consumer reconcile modest cross-source differences instead of calling them contradictions.",
					},
					llamaSlugs: {
						type: "array",
						nullable: true,
						items: { type: "string" },
						description:
							"The curated DefiLlama protocol slugs whose rows SUM to tvlUSD (several per project, e.g. Blend = pools + backstops). The mapped-provider identifiers tvlMethod refers to: follow each as https://defillama.com/protocol/{slug} for the provider's own page and full TVL time series (history/peak/record live at the provider; this API serves the current dated point only). Null = not llama-mapped (matches tvlUSD null with tvlUnavailable null: not linked here).",
					},
					tvlMethodUrl: {
						type: "string",
						nullable: true,
						format: "uri",
						description:
							"The DefiLlama page that shows the whole tvlUSD, to cite alongside it: the protocol's own page when llamaSlugs has one entry; when it has several, the parent page whose child rows were exactly those slugs at the last TVL refresh (e.g. Blend: https://defillama.com/protocol/blend, its pools and backstop rows combined). Null when not llama-mapped, or when no single DefiLlama page sums the mapped rows (the family changed upstream, or was not read yet); llamaSlugs then lists each contributing page (https://defillama.com/protocol/{slug}).",
					},
					canonicalSlug: {
						type: "string",
						nullable: true,
						description:
							"When this record is a known duplicate/rename, the slug of the CANONICAL record to prefer; null for canonical records themselves. Follow it before citing counts or funding.",
					},
					identity: {
						type: "object",
						nullable: true,
						description:
							"Rename continuity. Present when this project has former names: aliases resolve to this record in search, and this block carries the provenance. Cite the CURRENT name; mention the alias when the user asked by it.",
						properties: {
							currentName: { type: "string" },
							aliases: { type: "array", items: { type: "string" } },
							renamedAt: {
								type: "string",
								format: "date",
								nullable: true,
								description: "When the current name took effect (if known).",
							},
							sourceUrl: { type: "string", nullable: true },
						},
					},
					lifecycle: {
						type: "object",
						nullable: true,
						description:
							"Historical-archive context, present when a record carries a lifecycle note or wasLive is true; null otherwise. A note is dated context and implies no launch. Narrate as 'used to be live' only when wasLive is true, never as a current offering.",
						properties: {
							wasLive: {
								type: "boolean",
								description:
									"True when the product once reached Live: operating for users, not on testnet only. False means no record of a launch, not proof it never ran. A correction from a mistaken Live label to Development or Pre-Release clears it; a project that really launched keeps it.",
							},
							note: { type: "string", nullable: true },
						},
					},
					hackathon: { type: "string", nullable: true },
					hackathonPlacement: { type: "string", nullable: true },
					placementRank: {
						type: "integer",
						nullable: true,
						description:
							"Numeric rank parsed from hackathonPlacement (1 = best), handling both digit ('1st Place') and word ('First Place') ordinals, or null when the source gives no ordinal (a flat 'Winners' bucket). winners[] is sorted by placementRank, so winners[0] is the 1st-place entry when the event has ranked placements; unranked winners (placementRank: null) sort last and their order is not significant. Sort/filter on placementRank instead of parsing the label.",
					},
					hackathonPrize: { type: "number", nullable: true },
					hackathonPrizeTrack: { type: "string", nullable: true },
					score: {
						type: "number",
						description:
							"Relevance score for the current query (higher = better match)",
					},
					confidence: {
						type: "object",
						nullable: true,
						description:
							"Blended confidence for this result: overall score (0-1) + label, decomposed into relevance / freshness / authority sub-signals (each 0-1) and ageDays.",
						properties: {
							score: { type: "number" },
							label: { type: "string" },
							relevance: { type: "number" },
							freshness: { type: "number" },
							authority: { type: "number" },
							ageDays: { type: "integer", nullable: true },
						},
					},
					reposCount: {
						type: "integer",
						nullable: true,
						description:
							"view=compact rows only: how many entries the left-out `repos` list has (0 = that list is empty on the full row). Null = not known. Absent on full rows, which carry `repos` itself.",
					},
					onchainContractsCount: {
						type: "integer",
						nullable: true,
						description:
							"view=compact rows only: how many entries the left-out `onchain.contracts` list has. Null = no on-chain record was read for this project, not zero contracts. Absent on full rows, which carry `onchain` itself.",
					},
					repos: {
						type: "array",
						description:
							"This project\u2019s top indexed GitHub repos, surfaced inline (same shape as /api/repos/search items). Cite as the project\u2019s code references. A repo marked gone (GitHub answered 404 to the gone-repos probe; scanState `gone` on /api/repos/trust) is left out, as on /api/repos/search, and still counts toward lastActivityAt, since a repo going private is not the project stopping. A repo that went 404 after the probe last marked rows is still listed until it is marked.",
						items: { $ref: "#/components/schemas/Repo" },
					},
					lastActivityAt: {
						type: "string",
						format: "date-time",
						nullable: true,
						description:
							"Most recent commit across the project's own indexed repos; attach as the as-of date for 'is this project active?' answers. Null = no indexed repo with a known commit date (an INDEX gap, e.g. a closed-source product), never 'no activity'.",
					},
					via: {
						type: "string",
						nullable: true,
						description:
							"How this result was matched: keyword (token or synonym overlap) or semantic (vector-similarity fallback, a guess to verify, not a match). Null only on a view=compact row whose full row had no via.",
					},
					url: { type: "string", format: "uri" },
					prominence: {
						type: "number",
						description:
							"Editorial ranking boost (0-100); higher = more canonical for its category.",
					},
					verificationLevel: { type: "string", nullable: true },
					productKind: {
						type: "string",
						nullable: true,
						enum: [...PRODUCT_KINDS],
						description:
							"What kind of wallet-landscape product a Wallet row is, curated from the operator's own description: end-user-wallet (an app people or organizations hold funds in), hardware-wallet (a physical signing device), connectivity-protocol (a wallet-to-dApp connection protocol, not a wallet), wallet-sdk (a library or platform for building wallets), integration-kit (a library for connecting existing wallets to dApps), smart-account-tooling (passkey or smart-account infrastructure). Null = not yet classified (unknown, never 'not a wallet').",
					},
					availability: {
						type: "array",
						nullable: true,
						items: {
							type: "object",
							properties: {
								platform: {
									type: "string",
									enum: [...AVAILABILITY_PLATFORMS],
									description:
										"Where the product is offered. sms is a wallet used by text message, with no app.",
								},
								state: {
									type: "string",
									enum: [...AVAILABILITY_STATES],
									description:
										"Whether the product could be used on this platform on checkedAt. The array description says what each value means.",
								},
								storeUrl: {
									type: "string",
									nullable: true,
									description:
										"The store listing or product surface a user opens: App Store, Google Play, an extension store, a vendor shop or a web app. Null on an unavailable row whose listing is gone or not out yet; sourceUrl then names what was read.",
								},
								sourceUrl: {
									type: "string",
									nullable: true,
									description:
										"The URL that was read on checkedAt for this row. On a row with a storeUrl it is that storeUrl, unless a separate page was recorded: the operator notice that says the product ended, or the developer page that ties the listing to the operator. On an unavailable row with storeUrl null it is the store listing or operator page that was read: a listing or app the operator linked that no longer answers, or the operator page that shows no app yet. The note says what it returned. Null = the row was recorded with no URL: a gap in our record, never a statement about the product.",
								},
								checkedAt: {
									type: "string",
									nullable: true,
									description:
										"YYYY-MM-DD the state was last checked. A dated fact: check again before relying on it.",
								},
								note: {
									type: "string",
									nullable: true,
									description:
										"One line on what the check found: what the URL returned, and where its link came from.",
								},
							},
						},
						description:
							"Per-platform app availability, each row dated by checkedAt (YYYY-MM-DD). platform sms is a wallet used by text message, with no app; its storeUrl is the operator's page for that service. available = the store listing or product surface at storeUrl was reachable on checkedAt; unavailable = the operator listed or announced the product for that platform but it could not be used there on checkedAt: the listing is gone or 404s, the product is not out yet, or the operator says it has shut down (the note says which; storeUrl is null unless a listing is still up, and sourceUrl names the URL that was read). Rows say where the product's app is offered, not that it supports Stellar on that platform, and are separate from `status` (lifecycle). Null = no platform fact recorded: unknown, never 'unavailable'; availabilityCheck says whether a check found none.",
					},
					availabilityCheck: {
						type: "object",
						nullable: true,
						properties: {
							result: { type: "string", enum: [...AVAILABILITY_CHECK_RESULTS] },
							checkedAt: { type: "string", format: "date" },
							sources: {
								type: "array",
								items: { type: "string", format: "uri" },
							},
							note: { type: "string" },
						},
						description:
							"A dated check behind a null availability. result none-found = the sources (the operator's site, docs or repo and the store links they give) were read on checkedAt and offer no app, extension, device, web app or SMS service, or the operator's domain no longer resolves (the note says which); could-not-check = a source could not be read on checkedAt. Unknown either way, never 'unavailable'; note says what the sources showed. Null when availability has rows or no check is recorded. A none-found check newer than the status label's observation is a statusChecks availability-check hit, which caveats a Live status (statusCaveat).",
					},
					types: {
						type: "array",
						items: { type: "string" },
						description:
							"Capability tags (Wallet, DEX, Lending, Oracle, SDK, RPC, Faucet, NFT, RWA, Anchor, Stablecoin, Indexer, Explorer, Security, Gaming).",
					},
					links: {
						type: "object",
						description:
							"The project OWN canonical homes - cite these as the primary source, not StellarLight or any directory. Only present, non-empty fields are included.",
						properties: {
							website: { type: "string" },
							github: { type: "string" },
							docs: { type: "string" },
							twitter: { type: "string" },
							discord: { type: "string" },
						},
					},
				},
			},
			ProjectSearchResponse: {
				type: "object",
				required: ["meta", "projects"],
				properties: {
					meta: {
						allOf: [
							{ $ref: "#/components/schemas/Meta" },
							{
								type: "object",
								properties: {
									view: { $ref: "#/components/schemas/CompactView" },
									matchMode: {
										type: "string",
										enum: [...PROJECT_MATCH_MODES],
										description:
											'Tier of match relaxation that produced these results. `semantic` means NO keyword tier matched: every row is a vector-similarity fallback guess (each tagged `via: "semantic"`, confidence capped at medium), so verify relevance before relying on them. `corrected` means the rows matched only through a spelling correction, either a known one (e.g. strupey to stroopy) or a typo-distance name recovery reported in `didYouMean` (e.g. frieghter to Freighter): the query token does not occur in them, so verify the identity before treating them as evidence about the queried name.',
									},
									matchModeLabel: { type: "string" },
									didYouMean: {
										type: "object",
										description:
											"Present when the query as typed matched NOTHING and a fuzzy name lookup recovered exactly one project within a typo's distance: the results are for `to`, not for what was asked, and `matchMode` is `corrected`. Only fires for short (≤2 token) queries against names of 5+ characters, and only when a single candidate wins outright, so it never guesses between similar names and never touches 3 to 4 character asset tickers. Relay the correction to the user rather than presenting the rows as a match for the original spelling.",
										properties: {
											from: {
												type: "string",
												description: "The query as the caller typed it.",
											},
											to: {
												type: "string",
												description: "The project name actually searched.",
											},
											slug: { type: "string" },
											note: { type: "string" },
										},
									},
									advisory: {
										type: "object",
										description:
											"Present when the page does NOT contain a keyword match for the query; either nothing was found at all, or `matchMode` is `semantic`, meaning every row is a vector neighbour rather than a match. In the semantic case the rows are still returned (a neighbour is occasionally the right answer for a conceptual query) but they must NOT be reported as the thing asked for: a query for a project name that lands here means we hold no project by that name. `suggestions[]` carries the endpoints that can still answer it (repo search for code-only entities, the research corpus for prose mentions).",
										properties: {
											summary: { type: "string" },
											suggestions: {
												type: "array",
												items: {
													type: "object",
													properties: {
														action: { type: "string" },
														url: { type: "string" },
														why: { type: "string" },
													},
												},
											},
										},
									},
									anchorProfileBasis: {
										type: "string",
										description:
											"Present only when the page carries anchor rows: null semantics for the anchorProfile join. assets and seps are null without a recorded stellar.toml read (see each profile's profileState), rampTypes and regions null when none is recorded; a null is never a negative capability claim.",
									},
									scfCountBasis: {
										type: "string",
										description:
											"Counting basis for the SCF fields on rows: scfTotalAwardedUSD is the project's own SCF-page total (SDF's figure); scfRoundAwards carries each awarded round's official submission record, and the total can exceed the sum of round budgets (un-itemized top-ups).",
									},
									semantic: {
										type: "boolean",
										description:
											"True when the keyword pass was thin and vector-similarity rows filled the page (each such row tagged via:'semantic'). Distinct from matchMode='semantic', which means NO keyword tier matched at all.",
									},
								},
							},
						],
					},
					projects: {
						type: "array",
						items: { $ref: "#/components/schemas/Project" },
					},
					codeReferences: {
						type: "array",
						description:
							"Top graded repos matching the same query, surfaced inline (max 5, first page only; same shape as /api/repos/search). Cite as existing code references for prior-art questions.",
						items: { $ref: "#/components/schemas/Repo" },
					},
				},
			},
			HackathonsResponse: {
				type: "object",
				properties: {
					meta: {
						allOf: [
							{ $ref: "#/components/schemas/Meta" },
							{
								type: "object",
								properties: {
									matchMode: {
										type: "string",
										enum: ["all", "filtered"],
										description:
											"How rows matched q: filtered = rows contain the query terms literally; all = no text query (structured filters only).",
									},
									matchModeLabel: { type: "string" },
									counts: {
										type: "object",
										properties: {
											curated: {
												type: "integer",
												nullable: true,
												description:
													"Matching events whose own source is curated, before limit; null when a feed read failed (meta.warnings), unknown and not zero.",
											},
											dorahacks: {
												type: "integer",
												nullable: true,
												description:
													"Matching events whose own source is dorahacks, before limit; null when a feed read failed.",
											},
										},
									},
									fallbackChannels: {
										type: "object",
										description:
											"Present when the query returns 0 events: a summary plus live announcement channels to point the user at. NOTE: an OBJECT, not an array.",
										properties: {
											summary: {
												type: "string",
												description:
													"What this feed shows for the selected status, naming any other filter (q, organizer, source): not a claim that no Stellar hackathon is upcoming or active elsewhere. When part of the feed could not be read (meta.warnings, partial true), it says so, counts.total is null, and the empty result is not a check.",
											},
											channels: {
												type: "array",
												items: {
													type: "object",
													properties: {
														name: { type: "string" },
														url: { type: "string", format: "uri" },
														why: { type: "string" },
													},
												},
											},
										},
									},
								},
							},
						],
					},
					hackathons: {
						type: "array",
						items: { $ref: "#/components/schemas/Hackathon" },
					},
				},
			},
			HackathonDetailResponse: {
				type: "object",
				properties: {
					meta: { $ref: "#/components/schemas/Meta" },
					hackathon: {
						type: "object",
						additionalProperties: true,
						properties: {
							description: {
								type: "string",
								nullable: true,
								description:
									"The event page as the organizer published it, in markdown: the description, then each custom tab under its name as a heading (some organizers publish judging criteria or submission requirements only in a tab). Stored daily for DoraHacks events.",
							},
							rules: {
								type: "object",
								description:
									"What the organizer published about submitting and judging. On a DoraHacks event, from its stored event page: absent = the page was not read; a null section = the page has none (on 2026-10-05, 5 of 20 Stellar event pages had a requirements section and 6 a judging section). On an event off DoraHacks (source curated), from its record: the judging sentence it copies from the organizer's page, as judgingCriteria with source and checkedOn, and rubric when the organizer publishes a weighted one; or, when that page was checked and publishes no judging criteria, judgingCriteria null with source, checkedOn and judgingNote. The other keys are absent, not known. Absent on such an event: its organizer's page was not checked (no page on record), which is not a claim that it publishes none.",
								properties: {
									rubric: HACKATHON_RUBRIC_SCHEMA,
									source: {
										type: "string",
										description:
											"Curated events only: the page the judging sentence, or its absence, was checked against.",
									},
									judgingNote: {
										type: "string",
										description:
											"Present only when judgingCriteria is null: that the page publishes no judging criteria, with the page and the day it was read or checked. A DoraHacks page's note rests on its sections as read now (a heading, a line of its own or a bold label naming judging, scoring or criteria, in English, Spanish or Portuguese; a list of judges is not criteria).",
									},
									checkedOn: {
										type: "string",
										format: "date",
										description:
											"Curated events only: the day that page was checked.",
									},
									repoRequired: { type: "boolean" },
									videoRequired: { type: "boolean" },
									submissionQuestions: {
										type: "array",
										items: { type: "string" },
									},
									requirements: {
										type: "string",
										nullable: true,
										description:
											"The page's submission-requirements section, in markdown. null = the page was read (readAt) and has no requirements section: the organizer published none there.",
									},
									judgingCriteria: {
										type: "string",
										nullable: true,
										description:
											"The page's judging section, in markdown, read from the stored page by the current reader: under the event's own heading that names judging, scoring or criteria (Spanish and Portuguese too), a line of its own or a bold label; sections that sit under different tracks come each under its track's name, and a heading that names both sections serves its criteria part. null = the page was read (readAt) or checked (checkedOn) and has no judging section, as judgingNote says: the organizer published no judging criteria there. It is not an unread page; an unread page has no `rules` at all.",
									},
									readAt: { type: "string", format: "date-time" },
								},
							},
							profile: EVENT_PROFILE_SCHEMA,
							coverage: EVENT_COVERAGE_SCHEMA,
							tracks: HACKATHON_TRACKS_SCHEMA,
							prizeTiers: {
								type: "array",
								nullable: true,
								description:
									"The per-place split parsed from the event page. [] = the organizer's page itemizes no prize by place. null = an event off DoraHacks whose record, a summary, itemizes none, so whether the organizer did is not known; notes says so.",
								items: {
									type: "object",
									properties: {
										place: { type: "string" },
										rank: { type: "integer", nullable: true },
										amountUSD: { type: "number", nullable: true },
										asset: { type: "string", nullable: true },
									},
								},
							},
							notes: {
								type: "array",
								items: { type: "string" },
								description:
									"Present only when tracks or prizeTiers is null: why each one is not known.",
							},
							stats: {
								type: "object",
								description:
									"Counts for the event. totalSubmissions counts the submissions served here (null = no submission list, or only the winners or a partial list are on record).",
								properties: {
									totalSubmissions: {
										type: "integer",
										nullable: true,
										description:
											"The submissions served here. null when no submission list is held, and when coverage is winners-only or partial: the stored rows are its winners alone or a partial list from another source, so the size of the field is unknown, never the winner or row count.",
									},
									totalPrizeUSD: {
										type: "number",
										nullable: true,
										description:
											"Prize money in USD: the event's prize pool, else the sum of its winners' recorded prizes. null = no USD figure is known (a prize not yet announced, or prizes that are not cash); never 0 for unknown.",
									},
									upstreamSubmissions: {
										type: "integer",
										nullable: true,
										description:
											"DoraHacks' own count of the event's submissions (its buidls_count), read daily with the stored event page. null = not a DoraHacks event, or the page has not been read.",
									},
									hiddenWinners: {
										type: "array",
										nullable: true,
										description:
											"Winning submissions of this event that this page does not serve because their teams hid or deleted them on DoraHacks: each one's placement, award and awardCategory (read as on winners), never the submission itself. placementRank is parsed as served winners' is (placement, else the award's text), so a missing ranked tier joins to it. [] = none; null = no stored DoraHacks roster backs this page, or the read failed.",
										items: {
											type: "object",
											properties: {
												placement: { type: "string", nullable: true },
												award: { type: "string", nullable: true },
												awardCategory: { type: "string", nullable: true },
												placementRank: { type: "integer", nullable: true },
											},
										},
									},
									winnersNote: {
										type: "string",
										nullable: true,
										description:
											"Why the winners are what they are, so a missing winner or a 0 is explained rather than silent. When hiddenWinners is non-empty: how many winning submissions are not served and why, with each one's placement and award. On an event off DoraHacks: a dated note that its winners are published only in part, not announced upstream, or secondhand (named only by the list its rows come from, which winnerSource gives); on one that ended with no winner on record and no dated check yet, that its 0 is not a count. When winners carry winnerSource: the page that names them and which named winners are not served. On an ended DoraHacks event with no winner served: DoraHacks' winner_announced flag, from its event listing (refreshed hourly), says not announced upstream, or announced but not recorded here. Not announced is never a claim that no one won. null = nothing to add, or the flag could not be read.",
									},
									coverageNote: {
										type: "string",
										nullable: true,
										description:
											"Present when upstreamSubmissions and totalSubmissions differ: which submissions are not served here (hidden or deleted by their teams, or a same-name resubmission counted once), or that a stored submission DoraHacks no longer lists is kept. When coverage is winners-only: that only the winners are on record, so the size and mix of the field are unknown and the counts of it are null. When coverage is partial: that the rows are a partial list from a source other than the organizer, how many, the same nulls, then the event's dated note on where the list comes from and what Scout checked.",
									},
									winners: {
										type: "integer",
										description: "The number of rows in `winners`.",
									},
									outcomes: {
										type: "object",
										nullable: true,
										description:
											"Submissions by status after the event, summing to totalSubmissions; null when no submission list is held, or only the winners or a partial list are (coverage winners-only or partial). Only submissions that are directory projects carry a status; DoraHacks submissions are not classified, so on a DoraHacks event built, inProgress and abandoned are 0 and unknown counts every submission. `profile` says what they became.",
										properties: {
											built: { type: "integer" },
											inProgress: { type: "integer" },
											abandoned: { type: "integer" },
											unknown: { type: "integer" },
										},
									},
								},
							},
						},
					},
					winners: {
						type: "array",
						description:
							"Winner entries. Ordering contract: placementRank is the ONLY per-entry ordering signal; never infer finishing order from array position; check winnersRanked first.",
						items: {
							type: "object",
							properties: {
								id: {
									type: "string",
									description:
										"Stable row id (dorahacks-buidl-{id} for live rows, curated-{event}-{name} for a stored submission from an event off DoraHacks, winner-{event}-{name} for a curated roster, from the winner's name).",
								},
								name: { type: "string" },
								hackathonPlacement: { type: "string", nullable: true },
								placementRank: { type: "integer", nullable: true },
								hackathonPrize: { type: "number", nullable: true },
								description: {
									type: "string",
									nullable: true,
									description:
										"Project blurb from the submission (markdown stripped).",
								},
								track: { type: "string", nullable: true },
								award: {
									type: "string",
									nullable: true,
									description:
										"This winner's own award as DoraHacks published it: one award per winner ('1st Place - $5,000'), or one prize several winners each won. null = no award named, or an award that names a category (`awardCategory`); what this winner won is then `hackathonPlacement` and `prizeUsd`.",
								},
								awardCategory: {
									type: "string",
									nullable: true,
									description:
										"The award this winner placed in, when its title names a category or pool, never this winner's prize: this event's winners of other placements share it (a hidden winner's placement counts), or the title states more than this winner's placement. All five Real-World ZK winners share '$10,000 XLM Prize' while placing 1st ($5,000) to 5th ($750); reading it as a winner's prize overstates 3rd place 8 times. null = no other placement of this event is on record under the award and its title states no more than this winner's placement, so the award, if any, reads as the winner's own.",
								},
								prizeUsd: {
									type: "number",
									nullable: true,
									description:
										"What THIS project won, in USD, parsed from its own placement string ('3rd Place - $1,250 in XLM' -> 1250); on curated roster rows, the roster's own figure. null when the placement carries no amount (tier-labelled winners like 'Track Winner'), never 0, which would assert a prize of nothing.",
								},
								isWinner: { type: "boolean" },
								winnerSource: BUILD_WINNER_SOURCE_SCHEMA,
								entryBasis: BUILD_ENTRY_BASIS_SCHEMA,
								contracts: BUILD_CONTRACTS_SCHEMA,
								githubUrl: { type: "string", nullable: true },
								demoUrl: { type: "string", nullable: true },
								videoUrl: { type: "string", nullable: true },
								url: {
									type: "string",
									description:
										"The submission's DoraHacks buidl page; on a curated-{event}-{name} row, the page the win was verified against.",
								},
								voteCount: {
									type: "integer",
									nullable: true,
									description:
										"null on every row since 2026-08: the DoraHacks v1 hub API no longer exposes vote counts. Kept for shape stability; null is unknown, never zero votes.",
								},
								source: {
									type: "string",
									description:
										"'dorahacks' for a DoraHacks submission; 'curated' for a winner stored from a curated record (a curated-{event}-{name} id, an event off DoraHacks). The submissions rows carry the same. Absent on curated roster and directory rows.",
								},
								security: BUILD_HOLD_SCHEMA,
								project: BUILD_PROJECT_SCHEMA,
								...BUILD_AFTER_EVENT_PROPERTIES,
								slug: {
									type: "string",
									nullable: true,
									description:
										"Curated roster rows: the directory project the winner links; null when it links none.",
								},
								scfAwarded: {
									type: "boolean",
									nullable: true,
									description:
										"Curated roster rows: whether the linked directory project has an SCF award on record (scf.awarded); null when the winner links no project on record or that project has no SCF record. Stored DoraHacks winners carry this as project.scfAwarded.",
								},
								shortDescription: {
									type: "string",
									nullable: true,
									description:
										"Curated roster and directory rows: the project's one-line description. DoraHacks rows carry `description` instead.",
								},
								category: {
									type: "string",
									nullable: true,
									description:
										"Directory rows: the project's directory category; null on curated roster rows.",
								},
								hackathonStatus: {
									type: "string",
									nullable: true,
									description:
										"Directory rows: the project's status after the event (Built, In Progress or Abandoned); null when none is recorded, and on curated roster rows.",
								},
								hackathonPrizeTrack: {
									type: "string",
									nullable: true,
									description:
										"Directory rows: the prize track the project placed in; null when none is recorded, and on curated roster rows. DoraHacks rows carry `track`.",
								},
								builder: {
									type: "string",
									description:
										"Curated roster rows: who built it, as the roster names them; absent when it names no one.",
								},
							},
						},
					},
					winnersRanked: {
						type: "boolean",
						nullable: true,
						description:
							"Whether the winners array order is a ranking. true = ordinal placements (sorted by placementRank, winners[0] is 1st place); false = tier-labeled winners (all placementRank null; array order is meaningless, treat as an unordered set); null = no winners recorded.",
					},
					submissions: {
						type: "array",
						nullable: true,
						description:
							"Every submission served for the event: [] = a roster read that found none. null = no roster is held (an event off DoraHacks with no curated roster) or none could be read just now (meta.note says which): not checked, never none. On a DoraHacks row `award` and `awardCategory` read as on `winners`: an award its winners of different placements share is `awardCategory`, never a row's `award`. On a partial event (hackathon.coverage partial) the rows of that list, not the organizer's list of entries: each says why it is stored (entryBasis).",
						items: {
							type: "object",
							additionalProperties: true,
							properties: {
								award: { type: "string", nullable: true },
								awardCategory: { type: "string", nullable: true },
								winnerSource: BUILD_WINNER_SOURCE_SCHEMA,
								entryBasis: BUILD_ENTRY_BASIS_SCHEMA,
								contracts: BUILD_CONTRACTS_SCHEMA,
							},
						},
					},
					tracks: HACKATHON_TRACKS_SCHEMA,
				},
			},
			Repo: {
				type: "object",
				description:
					"An indexed Stellar ecosystem GitHub repository graded by repoScore. Cite the repo's url / homepageUrl as the primary source.",
				required: ["fullName", "repoScore"],
				properties: {
					renamedFrom: {
						type: "string",
						nullable: true,
						description:
							"The renamed path the request named, when the index holds no row for it and this repo, where GitHub redirects it, stands in for it on searchRepos (issue #1901: the Stellar docs link github.com/theahaco/scaffold-stellar, now stellar-scaffold/cli). null when the repo was found under the name asked for.",
					},
					successorRepo: {
						type: "string",
						nullable: true,
						description:
							"Analog: this repo is a SUPERSEDED generation and the named fullName is its successor (curated, verified against the repos' own statements, never inferred from names). Null = not superseded or not yet classified. In searchRepos, when the successor (this field, else supersededBy) is also in the results, the successor takes this repo's place and this repo moves below it, unless q is an exact alias of this repo's owner, name or path.",
					},
					supersededBy: {
						type: "string",
						nullable: true,
						description:
							"Where to go instead, as GitHub spells it; from the curated dated supersession map (P5), falling back to the stored successorRepo. null = no curated supersession statement for this repo, never 'not superseded'.",
					},
					deprecatedAt: {
						type: "string",
						nullable: true,
						description:
							"The date the repo ITSELF gives for its archive or deprecation (YYYY-MM-DD): GitHub's archive banner, a release notice. null when the repo gives none; never the date we read it.",
					},
					supersessionKind: {
						type: "string",
						nullable: true,
						enum: ["archived", "renamed", "deprecated", "superseded"],
						description:
							"archived = GitHub archived the repo; renamed = the path 301s to a new one; deprecated = the package or repo carries a deprecation notice; superseded = a newer generation exists and the repo says so.",
					},
					fullName: { type: "string", description: "owner/name" },
					owner: { type: "string", nullable: true },
					name: { type: "string", nullable: true },
					url: { type: "string", format: "uri", nullable: true },
					description: { type: "string", nullable: true },
					topics: { type: "array", items: { type: "string" } },
					primaryLanguage: { type: "string", nullable: true },
					stars: { type: "integer" },
					openIssues: { type: "integer" },
					lastCommitAt: { type: "string", format: "date-time", nullable: true },
					homepageUrl: { type: "string", nullable: true },
					isFork: { type: "boolean" },
					isArchived: { type: "boolean" },
					activityState: {
						type: "string",
						enum: ["active", "maintained", "dormant", "archived", "unknown"],
						description:
							"Observable activity state derived at serve time from lastCommitAt + isArchived: active = commit ≤45d; maintained = ≤180d; dormant = a KNOWN commit older than 180d (an observation; dormant repos can be complete, not dead); archived = the owner's own declaration (the only death verdict); unknown = no commit date held; never read unknown or dormant as defunct.",
					},
					...REPO_KIND_PROPS,
					activitySignals: {
						type: "object",
						nullable: true,
						description:
							"Velocity + release snapshot captured by the enrich pass, dated by asOf. Null = not yet captured for this repo (rows backfill on the weekly refresh), never zero-activity. commits90d counts default-branch commits in the 90 days before asOf; the velocity discriminator WITHIN activityState (two 'active' repos can differ 50x here).",
						properties: {
							commits90d: { type: "integer", nullable: true },
							lastReleaseAt: {
								type: "string",
								format: "date-time",
								nullable: true,
							},
							releaseTag: { type: "string", nullable: true },
							openPRs: { type: "integer", nullable: true },
							asOf: { type: "string", format: "date-time", nullable: true },
						},
					},
					ciPresent: {
						type: ["boolean", "null"],
						deprecated: true,
						description:
							"Never served at this level: rows serve it as codeVerified.ciPresent. Kept so typed clients built on it still compile.",
					},
					testsPresent: {
						type: ["boolean", "null"],
						deprecated: true,
						description:
							"Never served at this level: rows serve it as codeVerified.testsPresent. Kept so typed clients built on it still compile.",
					},
					codeInUse: {
						type: ["object", "null"],
						description:
							"Mainnet usage rollup for the contracts attributed to this repo (the deployed WASM is attested to it, the code scan proved the repo's own source defines the contract, or a hand-verified seed names it; refreshed weekly): contracts = attributed contract count; activeLedgers = ledgers in which those contracts emitted an event, summed across them (lifetime; a ledger in which two of them emitted counts twice); lastEventAt = the newest event across them. A contract can be in use with no event, so a null or old lastEventAt is NOT proof of disuse. null object = no verified mainnet contract joined to this repo: absence of a join, never a claim the code is unused. The dynamic half of code truth: codeDepth says the code is serious, codeInUse says it is on mainnet and when it last emitted an event.",
						properties: {
							contracts: { type: "integer" },
							activeLedgers: { type: ["integer", "null"] },
							lastEventAt: { type: ["string", "null"], format: "date-time" },
							asOf: { type: "string" },
						},
					},
					knowledgeNotesCount: {
						type: "integer",
						nullable: true,
						description:
							"view=compact rows only: how many entries the left-out `knowledgeNotes` list has (0 = none on record). Null = not known. Absent on full rows, which carry `knowledgeNotes` itself.",
					},
					knowledgeNotes: {
						type: "array",
						description:
							"Dated FACTS about this repo with named sources: curated (hand-verified: packaging, doc maps, companion repos) or derived:audit (the owning project has verified security-audit reports in the registry; exact projectSlug join). Never summaries, never guesses; empty when nothing is on record. A note that pins its value carries sourceCheck, checked against this row's codeVerified.scannedRef, once the stored note holds its pin (until the nightly knowledge-notes backfill stamps it, sourceCheck is null); unless its state is verified, read the note as the value on its asOf date, not the current one.",
						items: {
							type: "object",
							required: ["note", "source", "asOf", "sourceCheck"],
							properties: {
								note: { type: "string" },
								source: { type: "string" },
								asOf: { type: "string", nullable: true },
								sourceCheck: NOTE_SOURCE_CHECK_SCHEMA,
							},
						},
					},
					project: {
						type: "object",
						nullable: true,
						description: "The curated project this repo is linked to, if any.",
						properties: {
							slug: { type: "string" },
							name: { type: "string", nullable: true },
						},
					},
					hackathonWinner: { type: "boolean" },
					scfAwarded: { type: "boolean" },
					builderReputation: { type: "number" },
					judgeScore: { type: "number", nullable: true },
					judgedHackathon: { type: "string", nullable: true },
					repoScore: {
						type: "number",
						minimum: 0,
						maximum: 100,
						description:
							"Quality grade (0-100) = freshness + traction + hackathon/SCF/builder authority. Lead with high-score repos.",
					},
					repoScoreLabel: { type: "string", nullable: true },
					tierReason: {
						type: "array",
						nullable: true,
						items: { type: "string" },
						description:
							"WHY the tier is what it is: the enum reasons the code-tier lane recorded when it last judged this row (e.g. curated-canonical, or the archive keys). Null until that lane has judged the row: a bare tier with no reason means the value is the schema default, not a verdict.",
					},
					tierChangedAt: {
						type: "string",
						format: "date-time",
						nullable: true,
						description:
							"When the tier last changed: the date that covers `tier` and `tierReason`. Null when the lane has never judged the row; do not date the tier from scannedAt or lastCommitAt, which describe the scan and the repo.",
					},
					tier: {
						type: "string",
						enum: ["quality", "community", "archive"],
						description:
							"Quality tier (tag-and-demote): quality = high-grade, community = alive but unproven, archive = GitHub-archived or dead-and-unstarred; demoted in ranking and excluded from inline code references, but never deleted (name lookups still find it). Lead with quality-tier repos.",
					},
					source: {
						type: "string",
						enum: [...REPO_SOURCES],
						description:
							"Discovery provenance: project-link = from the curated directory's github links; ec-taxonomy = from Electric Capital's public crypto-ecosystems list; builder-owned = owned by a tracked builder, indexed with no owning directory project.",
					},
					score: {
						type: "number",
						description:
							"Keyword-relevance score for the current query (higher = better match).",
					},
					deepWikiUrl: {
						type: "string",
						description:
							"DeepWiki AI-generated wiki of this repo's internals (deepwiki.com/{owner}/{name}). Hand off here for deep 'where/how' code questions (e.g. where error codes / consensus / XDR are defined) beyond which-repo discovery.",
					},
					canonical: {
						type: "boolean",
						description:
							"True when surfaced as a curated canonical answer for an infra, protocol or developer-product query (e.g. error codes → stellar-core and the SDKs; Horizon → stellar/stellar-horizon; Scaffold Stellar → stellar-scaffold/cli; Stellar Lab → stellar/laboratory; smart contract examples → stellar/soroban-examples). Floated to the top; meta.canonical lists them. A query that is a full owner/name path fires no canonical entry and ranks the repo it names first; a bare name that fires one ranks the canonical repo first and repos with that exact name next (q=sep-10: stellar/stellar-protocol, then a repo named sep10); a bare name that fires none ranks the repo with that exact name first.",
					},
					stellarEvidence: {
						type: "string",
						enum: ["code-verified", "sdf-org", "curated", "mentioned", "none"],
						description:
							"WHY this repo ranks as Stellar-relevant: ranking puts Stellar evidence ABOVE raw keyword score, and this names the tier: code-verified (scan found real Stellar/Soroban code) / sdf-org / curated (canonical or flagship map) / mentioned (stellar|soroban in its own name/topics/description/README) / none: a general-purpose toolchain or dependency with NO direct Stellar evidence. 'none' rows can still topic-match a query (e.g. a ZK language for q=zero-knowledge): treat them as toolchains, never cite them as Stellar reference implementations.",
					},
					codeVerified: {
						type: "object",
						nullable: true,
						description:
							"Code-verified truth from analyzing the repo's ACTUAL source (not stars/topics): the discriminator between 'popular' and 'real, current, deep Soroban code'. Null until the repo has been code-scanned. Use to qualify an answer: prefer a deployable contract on a supported soroban-sdk over tooling that merely uses Stellar.",
						properties: {
							stellarProof: {
								type: "string",
								enum: [
									"cargo-sdk",
									"contract-macros",
									"lang-sdk",
									"js-sdk",
									"stellar-toml",
									"none",
								],
								description:
									"How we verified it's Stellar, strongest→weakest: cargo-sdk (soroban-sdk dep) / contract-macros (#[contract] usage) / lang-sdk (Swift/Kotlin/Go/Python Stellar SDK) / js-sdk / stellar-toml. 'none' = the repo WAS scanned and no direct Stellar code evidence was found (a scanned general-purpose dependency); such repos rank below Stellar-evidenced ones and carry stellarEvidence 'none' unless their own text mentions Stellar.",
							},
							codeDepth: {
								type: "number",
								nullable: true,
								description:
									"0-1 substance of the actual contract code (auth/storage/arith/branch, not mere presence). ~0.6+ = a real, non-trivial contract; low = scaffold/template. Null for non-Rust proofs.",
							},
							isDeployableContract: {
								type: "boolean",
								description:
									"This repo's PRODUCT is a deployable Soroban contract (Cargo cdylib; vs a CLI/indexer/frontend that only uses Stellar). Known platform/SDK/tooling repos (stellar-core, rs-soroban-env, the SDKs/CLI/RPC…) are pinned FALSE even though they vendor cdylib crates; those are runtime/fixtures, not a deployable contract product.",
							},
							ciPresent: {
								type: "boolean",
								nullable: true,
								description:
									"CI config present in-tree (.github/workflows, CircleCI, GitLab CI) per the latest code scan. Presence only. NOT a claim CI passes. null = not yet scanned for this fact.",
							},
							testsPresent: {
								type: "boolean",
								nullable: true,
								description:
									"Test files/dirs present in-tree (tests/, __tests__, *.test.*, *_test.*) per the latest code scan. Presence only. NOT a coverage or quality claim. null = not yet scanned for this fact.",
							},
							sorobanSdkVersion: {
								type: "string",
								nullable: true,
								description:
									"Raw soroban-sdk version requirement (a sourced fact; never a bare protocol integer).",
							},
							sorobanSdkStatus: {
								type: "string",
								enum: [...VERSION_STATUSES],
								description:
									"The Rust soroban-sdk pin's own status, read through the dated table at request time: current = the newest major, deprecated = below our floor (major < 21). 'unknown' (rc/git/unpinned or none) never implies staleness. supported is our floor, not the publisher's: rs-soroban-sdk supports only its two newest majors.",
							},
							stellarJsDep: {
								type: "string",
								nullable: true,
								description:
									"The repo's JavaScript Stellar dependency as scanned (name@range, e.g. @stellar/stellar-sdk@^17.0.1). null = the scan found none.",
							},
							jsSdkStatus: {
								type: "string",
								enum: [...VERSION_STATUSES],
								description:
									"stellarJsDep's own status: @stellar/stellar-sdk by major (deprecated below 14), and the npm publisher-deprecated packages stellar-sdk, @stellar/stellar-base and soroban-client at any version. 'unknown' = no JS dependency the table covers, or one whose range names no released major (pre-release, unpinned, git, workspace, or a range without a dotted version).",
							},
							versionStatus: {
								type: "string",
								enum: [...VERSION_STATUSES],
								nullable: true,
								description:
									"Combined SDK status: deprecated when EITHER sorobanSdkStatus or jsSdkStatus is deprecated, else sorobanSdkStatus when readable, else jsSdkStatus. Not a soroban-sdk claim on its own: a supported soroban-sdk with a deprecated JS dependency reads deprecated here. 'unknown' never implies staleness.",
							},
							codeConfidence: {
								type: "object",
								nullable: true,
								description:
									"Deterministic trust score for the code facts (basis code-scan \u00d7 freshness of scannedAt). Null when never scanned.",
								properties: {
									score: { type: "number" },
									label: { type: "string", enum: ["high", "medium", "low"] },
									ageDays: { type: "integer", nullable: true },
								},
							},
							scannedAt: {
								type: "string",
								format: "date-time",
								nullable: true,
								description: "When the code was last scanned.",
							},
							scannedRef: {
								type: "string",
								nullable: true,
								description:
									"Commit SHA the facts were computed at; cite github.com/<fullName>/tree/<scannedRef>. Null on scans before 2026-08-12.",
							},
							symbols: {
								type: "array",
								items: { type: "string" },
								description:
									"Public code-symbol surface (pub fn/struct/enum/trait names) extracted from the scanned Rust sources: what the repo IMPLEMENTS (e.g. release_escrow, swap_exact_tokens). Also a search signal: queries match these. Empty for repos scanned before 2026-07-08 or non-Rust proofs.",
							},
							contractInterface: {
								type: "array",
								items: { type: "string" },
								description:
									"Soroban contract ABI: full pub fn signatures per #[contractimpl] block, formatted `Contract.fn(arg: Type, …) -> Ret` (host-injected env param stripped, matching the SDK contractspec). Symbols say WHAT a repo implements; this says HOW TO CALL IT. Empty for non-contract repos or repos scanned before 2026-08-08.",
							},
							contractInterfacePaths: {
								type: "array",
								items: { type: "string" },
								nullable: true,
								description:
									"The repo-relative source file of each contractInterface entry, same order and length: contractInterfacePaths[i] is where contractInterface[i] is defined at scannedRef. Interfaces in test code (tests/, __tests__/, fixtures/, testdata/, e2e/, fuzz targets, test helpers, suites and contracts, test wasm workspaces, test files such as foo_test.rs, and test contracts inside an integration/ folder) are left out of contractInterface; one under an examples or template folder is kept, and its path says so. Only contractInterface, symbols and sdkCapabilities leave test code out; stellarProof, codeDepth, isDeployableContract and stellarDeps still read every fetched file until a measured follow-up, so a repo whose only Soroban crate is a test fixture can serve an empty contractInterface beside a cargo-sdk proof. [] when the scan that recorded paths found no interface. null when no paths were recorded: the repo was scanned before 2026-11-04, and such a scan also read integration-test, testdata, e2e and test wasm folders, so an entry may be a test fixture until the next scan.",
							},
							targetProtocol: {
								type: "integer",
								nullable: true,
								description:
									"Stellar protocol the pinned soroban-sdk MAJOR targets, derived from the maintained sdk→protocol table (dated; the mapping has documented irregularities: 23.x spans P24→P25). ADVISORY, not an attestation: null = unknown major, never guessed.",
							},
							protocolCaps: {
								type: "array",
								items: {
									type: "object",
									properties: {
										cap: { type: "integer" },
										title: { type: "string" },
										status: { type: "string", nullable: true },
										url: { type: "string" },
									},
								},
								description:
									"CAPs (Core Advancement Proposals) whose declared protocolVersion matches targetProtocol: the protocol-change grounding for this repo's SDK line, joined from the committed cap-registry. Answers 'which consensus/protocol changes are relevant to this contract's SDK pin'. Empty when targetProtocol is null, or when the registry holds no CAP for that protocol (Protocol 29 introduced none).",
							},
							stellarDeps: {
								type: "array",
								items: { type: "string" },
								description:
									"Stellar-ecosystem dependencies from the repo's manifests (Cargo.toml dependency sections + package.json dep maps), allowlist-matched package names stored verbatim: the dependency graph. Forward read: the repo's stack. Reverse read: search the package name to find dependents (adoption evidence no README mention can fake). Empty until a post-2026-08-10 scan.",
							},
							mainnetContractId: {
								type: "string",
								nullable: true,
								description:
									"A contract id the README names, confirmed on Stellar mainnet at scan time by an RPC read of its contract instance; a confirmed id is kept when a later scan cannot run the check or no longer sees the instance. Existence is not ownership: mainnetContractBasis says whose it is, and cited means a contract the repo calls, not its deployment. Null when no confirmed address.",
							},
							mainnetContractBasis: MAINNET_CONTRACT_BASIS_SCHEMA,
							sdkCapabilities: {
								type: "array",
								items: { type: "string" },
								description:
									"Stellar SDK capability tags detected in the repo's JS/TS sources; what a dapp actually DOES with the SDK: tx-building, signing, x402/mpp agent payments, soroban-rpc, contract-invoke, horizon, sep10-auth, sep24-ramp, wallet-kit, passkey, fee-bump. Closed tag set; [] = no JS sources analyzed yet or none detected (scan-dated, not a negative).",
							},
							codeDomains: {
								type: "array",
								items: { type: "string" },
								description:
									"Evidence-only domain labels derived at scan time from ecosystem dependencies + capability tags + contract-interface traits; what the CODE proves the repo does, never README self-description: defi-lending, defi-amm, defi-yield, oracle, payments-x402, wallet-infra, anchor-ramp, indexer. [] = nothing domain-specific proven (an honest null).",
							},
						},
					},
				},
			},
			RepoSearchResponse: {
				type: "object",
				required: ["meta", "repos"],
				properties: {
					meta: {
						allOf: [
							{ $ref: "#/components/schemas/Meta" },
							{
								type: "object",
								properties: {
									canonical: {
										type: "object",
										nullable: true,
										description:
											"The curated canonical repos floated to the top for an infra, protocol or developer-product query (e.g. error codes \u2192 stellar/stellar-core; Scaffold Stellar \u2192 stellar-scaffold/cli), the same on every page: the query's canonical repos the index holds, whether or not this page or a filter serves them. null when the query isn\u2019t a canonical-routed concept.",
										properties: {
											repos: {
												type: "array",
												items: { type: "string" },
												description: "fullNames, in canonical priority order.",
											},
											note: { type: "string" },
										},
									},
									note: {
										type: "string",
										description:
											"How to read the results (e.g. code references graded by repoScore 0-100).",
									},
									view: { $ref: "#/components/schemas/CompactView" },
									matchMode: {
										type: "string",
										enum: [...REPO_MATCH_MODES],
										description:
											"How well this page matched the query, judged by its best row. strict = the best row matched every query term (other rows may match fewer; counts.total counts every row that matched at least one term, plus curated canonical and flagship repos and exact owner or name matches); partial = the best row matched some terms; corrected = the best rows matched only through a known spelling correction (e.g. strupey \u2192 stroopy), so the query token does not occur in them: verify the identity before treating them as evidence about the queried name; weak = NONE did and the rows are ranked neighbours, not matches; all = no query supplied; none = the search failed (NOT evidence of absence). Treat corrected/weak/none rows as candidates requiring verification, never as findings.",
									},
									matchModeLabel: {
										type: "string",
										description:
											"Human-readable statement of the matchMode above, safe to surface verbatim to a user.",
									},
									counts: {
										type: "object",
										properties: {
											truncated: {
												type: "boolean",
												description:
													"True when the ranking was cut at its candidate window: the top 200 rows by repoScore for a browse with no q, the top 600 for a search or a capability, domain or dependsOn filter. Rows past the window were never ranked, so total counts the window and paging ends at it; read eligible for the number of matching rows. False when the ranking holds every row the filters admit.",
											},
											eligible: {
												type: "integer",
												minimum: 0,
												nullable: true,
												description:
													"Rows the request's filters admit in the index. Equals total when truncated is false. When truncated is true: the database's count for a browse with no q whose filters all run there (language, minScore), and null for a search or an activity, capability, domain or dependsOn filter, where only ranking every row could count the matches. Never read null as zero.",
											},
										},
									},
								},
							},
						],
					},
					repos: {
						type: "array",
						items: { $ref: "#/components/schemas/Repo" },
					},
				},
			},
			Builder: {
				type: "object",
				description:
					"A builder profile row from /api/builders. Profile text (bio/roleTitle) is builder-claimed, NOT verified experience; when the request had a q/skill filter, `match` and `codeEvidence` carry the match provenance. Nullable profile fields are null (or empty-string) when unset; never a negative claim.",
				properties: {
					githubUsername: {
						type: "string",
						description:
							"Natural key; also the stellarlight.xyz/builders/{githubUsername} page slug. A profile whose login GitHub no longer has (its users API answers 404 for it) is not served, as a profile or as a row built from the repos the login owned.",
					},
					displayName: {
						type: "string",
						description:
							"Display name; falls back to githubUsername when unset.",
					},
					bio: { type: "string", nullable: true },
					roleTitle: { type: "string", nullable: true },
					location: {
						type: "string",
						nullable: true,
						description:
							"Free-text location as entered (e.g. 'Rio de Janeiro, RJ, Brasil'); the ?location= filter substring-matches this.",
					},
					websiteUrl: { type: "string", nullable: true },
					twitterHandle: {
						type: "string",
						nullable: true,
						description:
							"As entered by the builder: can be a bare handle OR a full profile URL; normalize before constructing links.",
					},
					avatarUrl: { type: "string", nullable: true },
					isFeatured: { type: "boolean" },
					projectCount: {
						type: "integer",
						description:
							"Length of `projects`: the builder's own synced entries, not an ecosystem-wide attribution count.",
					},
					projects: {
						type: "array",
						description:
							"Projects synced from the builder's Stellar Passport profile. Raw sync rows: keys are snake_case, and extra passthrough fields (id, website_url, demo_url, docs_url, contract_address, repos, heatmap…) may ride along.",
						items: {
							type: "object",
							properties: {
								name: { type: "string" },
								slug: { type: "string" },
								short_description: { type: "string" },
								status: { type: "string" },
							},
							additionalProperties: true,
						},
					},
					url: {
						type: "string",
						format: "uri",
						description: "Canonical builder profile page on stellarlight.xyz.",
					},
					match: {
						type: "object",
						nullable: true,
						description:
							"WHY this row matched (null without a q/skill filter). Free-text profile evidence: treat bio/role text as claims, not verified experience.",
						properties: {
							matchedFields: {
								type: "array",
								items: { type: "string" },
								description:
									"Profile fields the query hit (bio, roleTitle, displayName, githubUsername, location, projects).",
							},
							matchedProjects: {
								type: "array",
								items: {
									type: "object",
									properties: {
										name: { type: "string" },
										slug: { type: "string", nullable: true },
									},
								},
								description:
									"Projects whose name/description matched the query.",
							},
							matchedTerms: {
								type: "object",
								additionalProperties: { type: "string" },
								description:
									"Per query token, the literal term that hit: a token can match via a synonym (e.g. 'payments' via 'remittance').",
							},
							basis: {
								type: "string",
								enum: ["profile-text", "repo-owner", "code-language"],
								description:
									"'profile-text' = free-text hit over a Stellar Passport builder's profile/project prose. 'repo-owner' = a CODE-DERIVED row: the query is a GitHub login that owns indexed Stellar repos but has no Passport profile, so bio/roleTitle are null and the evidence is entirely in codeEvidence (P2 builders-by-name). 'code-language' = admitted by CODE, not prose: at least one query token IS the primary language of a repo this builder owns in the index while their profile never says it (matchedFields INCLUDES 'codeEvidence', matchedTerms naming the language as indexed, proving repos in codeEvidence, null like every row when the code-evidence read failed); every other token still had to hit the prose, so a MIXED row (one token by code, another by prose) also lists the prose fields in matchedFields and still keeps the 'code-language' basis; these candidate rows sort below all prose hits.",
							},
						},
					},
					codeEvidence: {
						type: "array",
						nullable: true,
						description:
							"Indexed repos owned by this builder's GitHub account that match the query: observable facts (language, last activity), kept SEPARATE from subjective profile text. [] = every repo in the index that this GitHub account owns was read and none matched (a weaker match, not a disqualification). Owners match as GitHub logins do, whole and in any case; repos GitHub reports gone are left out. null = not checked: no q/skill filter, or the code-evidence read failed (meta.failedReads names it), on every row including code-language ones; never 'none'.",
						items: {
							type: "object",
							properties: {
								fullName: { type: "string" },
								url: { type: "string", nullable: true },
								primaryLanguage: { type: "string", nullable: true },
								stars: { type: "integer" },
								lastCommitAt: {
									type: "string",
									format: "date-time",
									nullable: true,
								},
								repoScore: { type: "number" },
							},
						},
					},
					onStellar: {
						type: "object",
						nullable: true,
						description:
							"What this person has actually shipped on Stellar, from the repos we index; QUERY-INDEPENDENT and present on every row (the profile page's 'On Stellar' card as data). Attribution rule: `builds` = projects reached through repos they OWN or an org that IS them; `contributesTo` = projects reached only through repos they committed to; `commits90d` counts OWN repos only; `contributedCommits12m` is their own share of others' repos; a repo's total is never credited to a contributor. `null` = the join could not run (never 'nothing'); an all-zero block = the join ran and found no indexed code for this login. `projects` above stays Passport-declared and `codeEvidence` stays query-scoped, unchanged.",
						properties: {
							repoCount: { type: "integer" },
							stars: { type: "integer" },
							commits90d: {
								type: "integer",
								description:
									"Commits in the last 90 days across repos this person OWNS.",
							},
							contributedCommits12m: {
								type: "integer",
								description:
									"This person's own commits into repos they don't own, last 12 months (contributor pass).",
							},
							lastCommitAt: {
								type: "string",
								format: "date-time",
								nullable: true,
							},
							languages: {
								type: "array",
								items: { type: "string" },
								description:
									"Primary languages across their indexed repos, most common first.",
							},
							builds: {
								type: "array",
								items: {
									type: "object",
									properties: {
										slug: { type: "string" },
										name: { type: "string" },
									},
								},
							},
							contributesTo: {
								type: "array",
								items: {
									type: "object",
									properties: {
										slug: { type: "string" },
										name: { type: "string" },
									},
								},
							},
							topRepos: {
								type: "array",
								description:
									"Up to 5: owned repos first, then by this person's own commits, then the repo's 90d activity. Never ordered by the repo's total alone.",
								items: {
									type: "object",
									properties: {
										fullName: { type: "string" },
										url: { type: "string" },
										stars: { type: "integer" },
										lastCommitAt: {
											type: "string",
											format: "date-time",
											nullable: true,
										},
										commits90d: {
											type: "integer",
											description:
												"The REPO's 90-day commits (everyone's work); context, not this person's count.",
										},
										projectSlug: { type: "string", nullable: true },
										via: {
											type: "string",
											enum: ["owner", "declared", "contributor"],
										},
										myCommits12m: {
											type: "integer",
											nullable: true,
											description:
												"This person's own commits into this repo, last 12 months; null for owned repos (their own repo; the whole history is theirs).",
										},
									},
								},
							},
						},
					},
					hackathonBuilds: {
						type: "array",
						nullable: true,
						description:
							"Stored hackathon builds (the /api/hackathons/builds rows, one per event entered) this login entered, each with its proof in basis: the submission links a repo under the login's own GitHub account, or the login is a human contributor to the build's repo (GitHub's contributors API; for a fork, the commits its parent does not hold; bots and AI agent accounts left out) with a commit on its default branch dated on or before the day the event ended. QUERY-INDEPENDENT, on every row, newest event first; the order is not a rank. A contributor whose commits all came after the event is not listed: they joined the repo later and did not enter. It cannot see a teammate who never committed, a build with no repo link, a repo that was never readable (deleted or private), or this person's work under another GitHub account; a build whose repo is held for malware credits no one. [] = no stored build is this login's entry; null = could not check, never 'none': the read failed (meta.warnings names it), or no entry is proved and the login is a contributor to a build repo whose commit dates have not been read yet. A list with entries can still miss one on a repo not read yet.",
						items: {
							type: "object",
							properties: {
								id: {
									type: "string",
									description:
										"The build's id, as /api/hackathons/builds serves it and /api/hackathons/builds/{id} opens it.",
								},
								name: { type: "string" },
								hackathon: { type: "string", description: "The event's name." },
								hackathonSlug: { type: "string" },
								endedAt: { type: "string", nullable: true },
								placement: {
									type: "string",
									nullable: true,
									description:
										"The build's placement in this event as /api/hackathons/builds serves it; null when it placed nowhere or no placement was published.",
								},
								isWinner: { type: "boolean" },
								url: {
									type: "string",
									description:
										"The build's own page: its DoraHacks submission, or the list a curated row comes from.",
								},
								basis: {
									type: "string",
									enum: [...BUILDER_BUILD_BASES],
									description:
										"What proves the entry. repo-owner: the repo the submission links sits under this login's own GitHub account. commit-by-event-end: the login has a commit on that repo's default branch dated on or before the day the event ended (GitHub's committer date, UTC day).",
								},
								contributorCount: {
									type: "integer",
									description:
										"Human contributors the repo listed when read, those who joined after the event included: context for how central this person was (1 of 2 is not 1 of 200).",
								},
								contributorsReadAt: {
									type: "string",
									format: "date-time",
									description: "When the repo's contributors were read.",
								},
							},
						},
					},
				},
			},
			Person: {
				type: "object",
				description:
					"One SDF roster entry from /api/people: person, current role, section, and affiliation: quoted from stellar.org/foundation/team with provenance (sourceUrl + observedAt). Roster facts, not verified availability.",
				properties: {
					name: { type: "string" },
					role: {
						type: "string",
						description:
							"Current role/title, e.g. 'VP of Ecosystem', 'CEO of Stripe'.",
					},
					section: {
						type: "string",
						description:
							"Roster section: 'Leadership' | 'Board of directors' | 'Advisors'.",
					},
					org: {
						type: "string",
						description:
							"Affiliation: 'Stellar Development Foundation' for leadership, the external org for board/advisors, '' when the role names none.",
					},
					sourceUrl: { type: "string" },
					observedAt: {
						type: "string",
						description:
							"Date this entry was last observed from the source (YYYY-MM-DD).",
					},
				},
			},
			Rfp: {
				type: "object",
				description:
					"An RFP row from /api/rfps. rowType discriminates real briefs from the synthetic live-round row; count/render briefs by filtering rowType === 'rfp'.",
				properties: {
					id: {
						type: "string",
						description:
							"Brief slug (also the stellarlight.xyz/ideas/{id} page). Synthetic rows use 'scf-round-{n}'.",
					},
					title: { type: "string" },
					description: { type: "string" },
					technicalRequirements: {
						type: "string",
						nullable: true,
						description:
							"The idea's own summary of what to build, as stellarlight.xyz/ideas shows it: not the brief SCF published, and it can differ from it (some were written before the brief). The published brief is publishedBrief. Null when the idea carries none, and always null on synthetic scf-round rows.",
					},
					publishedBrief: {
						type: "object",
						description:
							"The brief SCF published for this idea on its RFP Track page: a commit-pinned copy of that page (the live page drops a quarter's briefs when the next arrive) and the day it was read. Absent: no published brief is linked, which is not a claim that SCF published none; always absent on synthetic scf-round rows.",
						properties: {
							title: {
								type: "string",
								description: "The brief's title on the page.",
							},
							url: { type: "string", format: "uri" },
							checkedOn: { type: "string", format: "date" },
							functionalRequirements: {
								type: "array",
								items: { type: "string" },
								description:
									"The brief's functional requirements, restated short, in its order. Absent: not restated here; the brief at url has them, with its non-functional requirements, evaluation criteria and deliverables, which are not restated.",
							},
							outOfScope: {
								type: "array",
								items: { type: "string" },
								description:
									"What the brief rules out of scope, restated short. Absent: not restated here.",
							},
						},
					},
					category: {
						type: "string",
						description:
							"Category slug: the ?category= filter vocabulary (an unrecognized filter value returns 400 with validCategories). 'scf' is carried by the synthetic live-round row.",
					},
					categoryLabel: {
						type: "string",
						description: "Display label for category (e.g. 'DeFi').",
					},
					authorName: {
						type: "string",
						description:
							"Sponsor/author of the brief; 'Stellar Community Fund' on synthetic rows.",
					},
					quarter: {
						type: "string",
						description:
							"Quarter slug (e.g. 'q1-2026'): the ?quarter= filter vocabulary. Synthetic rows carry the active quarter.",
					},
					quarterLabel: {
						type: "string",
						description:
							"Display label ('Q1 2026'); 'Live round' on synthetic rows.",
					},
					status: {
						type: "string",
						enum: ["open", "closed"],
						description:
							"'open' = the brief is still soliciting; not a claim that SCF submissions are open today (see meta.scfRound). 'closed' = a prior round, surfaced for context.",
					},
					url: {
						type: "string",
						format: "uri",
						description:
							"Brief page (stellarlight.xyz/ideas/{id}); the SCF awards page on synthetic scf-round rows.",
					},
					rowType: {
						type: "string",
						enum: ["rfp", "scf-round"],
						description:
							"'rfp' = a curated sponsor brief. 'scf-round' = a SYNTHETIC row representing the live SCF round's open submission window (served as a row so row-reading agents don't miss the open round). Synthetic rows are NOT briefs: count/render briefs by filtering rowType === 'rfp'.",
					},
					synthetic: {
						type: "boolean",
						description:
							"True only on synthetic scf-round rows: mirror of rowType.",
					},
				},
			},
			Hackathon: {
				type: "object",
				description:
					"One hackathon event row from /api/hackathons: merged from the curated collection and the live DoraHacks feed (`source` says which). prizePoolUSD/hackersCount are ABSENT when the source publishes none: unknown, never zero.",
				properties: {
					id: {
						type: "string",
						description:
							"'dorahacks-{id}' for DoraHacks rows; the curated collection id otherwise.",
					},
					name: { type: "string" },
					slug: {
						type: "string",
						description:
							"Event slug: the key /api/hackathons/{slug} (getHackathon) resolves.",
					},
					description: {
						type: "string",
						nullable: true,
						description: "Event description (DoraHacks rows carry markdown).",
					},
					startDate: { type: "string", format: "date", nullable: true },
					endDate: { type: "string", format: "date", nullable: true },
					status: {
						type: "string",
						enum: ["upcoming", "active", "completed"],
						description:
							"Derived from start/end vs now for DoraHacks rows; curated rows carry their stored status.",
					},
					externalUrl: {
						type: "string",
						nullable: true,
						description:
							"The event's own page (the DoraHacks detail page for dorahacks rows). Null when the curated row has none.",
					},
					organizer: {
						type: "object",
						nullable: true,
						description:
							"Organizing org; slug is the ?organizer= filter value. Null when the source names none.",
						properties: {
							id: { type: "string" },
							name: { type: "string" },
							slug: { type: "string" },
						},
					},
					url: {
						type: "string",
						format: "uri",
						description:
							"Canonical link: the DoraHacks detail page for dorahacks rows, stellarlight.xyz/hackathons/{slug} for curated rows.",
					},
					source: {
						type: "string",
						enum: ["curated", "dorahacks"],
						description:
							"Which feed served this row: the ?source= filter vocabulary.",
					},
					prizePoolUSD: {
						type: "number",
						description:
							"Total prize pool in USD. ABSENT when the source publishes none: unknown, not zero.",
					},
					hackersCount: {
						type: "integer",
						description:
							"Registered hackers (DoraHacks). Absent when unknown; individual builder names are not available from the source.",
					},
				},
			},
			Skill: {
				type: "object",
				description:
					"One installable Stellar AI skill/tool from /api/skills: SDF's skills.stellar.org set, curated entries, and approved community submissions mapped onto one unified shape. Optional fields are OMITTED when not applicable (absent = not applicable, never null and never false).",
				properties: {
					slug: {
						type: "string",
						description:
							"Skill slug: resolves via /api/skills/{name} (getSkill).",
					},
					name: { type: "string" },
					tagline: {
						type: "string",
						description: "One-line summary. Absent on some rows.",
					},
					description: { type: "string" },
					source: {
						type: "string",
						enum: ["sdf", "stellarlight", "lumenloop", "external", "community"],
						description:
							"Who stands behind the entry. sdf = SDF authored (the registry's Included Stellar Skills section). community = community-built: listed on skills.stellar.org under its author's maintenance and not reviewed by SDF (registry present), or an approved submission to this directory (registry absent). stellarlight and lumenloop = curated by those teams; external = an SDK, CLI or tool we list.",
					},
					kind: {
						type: "string",
						enum: ["skill-md", "mcp-server", "sdk", "cli", "agent-kit", "tool"],
					},
					registry: {
						type: "string",
						description:
							"'skills.stellar.org' when the entry is listed on SDF's registry (either section), including a curated entry the registry lists under another name. Absent for entries we curate or host that the registry does not list.",
					},
					install: {
						type: "string",
						description:
							"Primary install command, e.g. 'npx skills add https://github.com/stellar/stellar-dev-skill' for the SDF set (the registry's own command) or 'npx skills add <that repository>' for a community-built entry. Absent when the entry has no one-line install.",
					},
					installAlt: {
						type: "array",
						description:
							"Alternate install commands for other agent runtimes: an ARRAY of {label, command} entries (label = the runtime, e.g. 'Codex'). Absent when only the primary install applies.",
						items: {
							type: "object",
							properties: {
								label: { type: "string" },
								command: { type: "string" },
							},
						},
					},
					repository: {
						type: "string",
						description: "Source repository URL. Absent when not published.",
					},
					homepage: { type: "string" },
					docs: {
						type: "string",
						description: "Docs URL. Absent on most rows.",
					},
					rawUrl: {
						type: "string",
						description:
							"Direct raw SKILL.md URL for entries listed on skills.stellar.org (SDF authored and community-built). Absent elsewhere.",
					},
					compatibility: {
						type: "array",
						items: { type: "string" },
						description:
							"Agent runtimes the skill is known to work in (e.g. 'Claude Code', 'Codex', 'Cursor').",
					},
					targetUser: {
						type: "array",
						items: { type: "string" },
						description: "Intended audience tags (dev, founder, agent).",
					},
					tags: { type: "array", items: { type: "string" } },
					featured: {
						type: "boolean",
						description:
							"Editorially featured. Absent (not false) on most rows.",
					},
					userInvocable: {
						type: "boolean",
						description:
							"Registry entries only (SDF authored and community-built): whether the skill is user-invocable in skills.stellar.org's sense. Absent elsewhere.",
					},
					argumentHint: {
						type: "string",
						description:
							"Registry entries only: argument hint (e.g. '[payment task]'). Absent elsewhere.",
					},
				},
			},
			Cluster: {
				type: "object",
				description:
					"One category/type cluster from /api/clusters: crowdedness/whitespace over the active project directory. size is a directory TAXONOMY count (how many projects carry the tag), NOT a venue or competitor count: the DEX cluster, e.g., includes aggregators and trading UIs alongside independent venues.",
				properties: {
					key: {
						type: "string",
						description:
							"The cluster label: a category (dimension=category) or a types[] value (dimension=types), e.g. 'RWA'.",
					},
					dimension: {
						type: "string",
						enum: ["category", "types"],
						description:
							"Which taxonomy this cluster was computed over (echoes ?dimension=).",
					},
					size: {
						type: "integer",
						description:
							"Projects in the cluster: a taxonomy count (see component description).",
					},
					scfFundedCount: {
						type: "integer",
						description: "Cluster projects with an SCF award.",
					},
					scfTotalUSD: {
						type: "number",
						description:
							"Sum of known SCF award amounts across the cluster; an in-house reconstruction (per-award amounts aren't published for all rounds): comparable across clusters, not an official figure.",
					},
					hackathonWinnerCount: {
						type: "integer",
						description: "Cluster projects with a top hackathon placement.",
					},
					crowdedness: {
						type: "integer",
						minimum: 1,
						maximum: 10,
						description:
							"1-10 log-scaled crowding score: round(log2(size+1) + log2(scfFundedCount+1) + 0.5*log2(hackathonWinnerCount+1)), clamped to 1..10. SCF funding and winners add a modifier, so a well-funded small cluster can outrank a huge unfunded one. Sort descending for 'most crowded', ascending for whitespace.",
					},
					sampleProjects: {
						type: "array",
						description:
							"A few showcase projects, sorted by SCF funding + hackathon prize; a SAMPLE of the cluster, not its full membership (enumerate via searchProjects).",
						items: {
							type: "object",
							properties: {
								name: { type: "string" },
								slug: { type: "string" },
								shortDescription: { type: "string", nullable: true },
								scfAwarded: { type: "boolean" },
								url: { type: "string", format: "uri" },
							},
						},
					},
				},
			},
			LeaderboardProject: {
				type: "object",
				description:
					"One ranked project row from /api/leaderboard. Every github.* number is as-of meta.dataAsOf (the repo-index rollup timestamp), NOT a live GitHub read; meta.metricDefinitions states what each metric IS.",
				properties: {
					rank: {
						type: "integer",
						description:
							"1-based position under THIS response's sort/range/category/type scope; recomputed per request, not a stable global rank. Cite alongside the applied filters (meta.filters).",
					},
					id: { type: "string" },
					name: { type: "string" },
					slug: {
						type: "string",
						description:
							"Directory slug: join key to searchProjects for the full profile.",
					},
					category: { type: "string" },
					types: {
						type: "array",
						items: { type: "string" },
						description:
							"Granular product-type tags: the same types[] taxonomy as project-search rows, echoed so a consumer can see WHY a row matched a ?type= filter (#524).",
					},
					shortDescription: { type: "string", nullable: true },
					scfAwarded: { type: "boolean" },
					tvlUSD: {
						type: "number",
						nullable: true,
						description:
							"DefiLlama-verified TVL in USD. null = no figure, never 'zero TVL': the row is not linked to DefiLlama (most non-DeFi projects), or it is and tvlUnavailable says why. Dated by tvlAsOf.",
					},
					tvlAsOf: {
						type: "string",
						format: "date-time",
						nullable: true,
						description:
							"When tvlUSD was fetched from DefiLlama (dated-metrics rule); with tvlUnavailable set, when DefiLlama was read and gave no figure. Null when not linked to DefiLlama, or not read yet.",
					},
					tvlStale: {
						type: "boolean",
						nullable: true,
						description:
							"true = tvlAsOf is more than 14 days before this response, or missing, unparseable or in the future. Only the date is checked, not why the figure is old, and sort=tvl still orders by tvlUSD alone, stale or not. false = read within 14 days. null = no tvlUSD.",
					},
					tvlUnavailable: {
						type: "string",
						nullable: true,
						description: TVL_UNAVAILABLE_DESCRIPTION,
					},
					assetCode: {
						type: "string",
						nullable: true,
						description:
							"Code of the project's issued on-chain asset (USDC, CETES, …). Null = no verified issued asset in our on-chain seed set.",
					},
					assetSupply: {
						type: "number",
						nullable: true,
						description:
							"Supply of the issued asset outside its issuer, in whole asset units, from Horizon (sort=supply orders by this). null = NOT TRACKED; never 'zero supply'; untracked issuers sort below every tracked one.",
					},
					assetHolders: {
						type: "number",
						nullable: true,
						description:
							"Accounts holding a balance of the issued asset now; contracts that hold it are not counted. Null when untracked.",
					},
					github: {
						type: "object",
						description:
							"Rollup across the project's INDEXED repos, as-of meta.dataAsOf.",
						properties: {
							totalStars: {
								type: "integer",
								description: "Sum of stargazer counts across indexed repos.",
							},
							openIssuesTotal: {
								type: "integer",
								description:
									"Sum of OPEN issues (EXCLUDES pull requests; will not match GitHub's REST open_issues_count). A backlog snapshot, not an activity or quality ranking.",
							},
							commits90d: {
								type: "integer",
								nullable: true,
								description:
									"Default-branch commits over the trailing 90 days, summed across the project's indexed repos whose scanned code proves Stellar use (stellarProof other than none), from the enrich pass's activitySignals. The sort=activity key. null = no such repo carries a count (an INDEX gap, never zero activity); such rows sort last. This service's own rows are excluded from every ranking; the directory is the instrument, not a subject.",
							},
							commits90dAsOf: {
								type: "string",
								format: "date-time",
								nullable: true,
								description:
									"The newest activitySignals.asOf among the repos summed into commits90d; the date the count is good for. null when commits90d is null.",
							},
							lastActivityAt: {
								type: "string",
								format: "date-time",
								nullable: true,
								description:
									"Latest default-branch commit (fallback: last push) across indexed repos. Null when no indexed repo has a known date.",
							},
							repoCount: {
								type: "integer",
								description:
									"Indexed repos attributed to the project, the ones in goneRepos included: our index's coverage, not the project's total GitHub footprint.",
							},
							repos: {
								type: "array",
								items: { type: "string" },
								description:
									"The repositories (owner/name) the stats above aggregate over, minus any marked gone, sorted; repoCount === repos.length + goneRepos.length. Lets a consumer reconcile 'activity' against a known set instead of trusting an opaque count; the members are our INDEX's attribution, so a repo absent here may still exist on GitHub (coverage, not a negative claim). Also served in the CSV export as a ';'-joined `repos` column.",
							},
							goneRepos: {
								type: "array",
								items: { type: "string" },
								description:
									"Aggregated repositories (owner/name) marked gone: GitHub answered 404 to the gone-repos probe (scanState `gone` on /api/repos/trust), which it does for a private repo and a deleted one alike. Counted in every number above, since a repo going private is not the project stopping, and never listed in repos. [] = none marked. Sorted; also the CSV's last column, gone_repos.",
							},
						},
					},
				},
			},
			Stablecoin: {
				type: "object",
				description:
					"One Stellar stablecoin from /api/stablecoins, measured every 6h from Horizon, Soroban RPC and live peg FX. marketCapUSD is the ONLY cross-row-comparable size metric; `supply` is raw units in the asset's own `peg`. null on any metric = not measured, never 'zero'. Identity is (code, issuer); two live assets can share a ticker (Circle's EURC and MyKobo's EURC are different assets), so never merge or match on `ticker` alone; join on `assetId` or `issuer`.",
				properties: {
					assetId: {
						type: "string",
						nullable: true,
						description:
							"`CODE-<first 8 of issuer>`: the stable natural key, and the safe join key when a ticker is ambiguous.",
					},
					ticker: {
						type: "string",
						description:
							"Asset code (USDC, USDY, ARST, …). NOT unique on its own: see assetId.",
					},
					name: { type: "string", nullable: true },
					issuer: {
						type: "string",
						nullable: true,
						description:
							"Full mainnet issuer account (G…): the universal join key. With `ticker` this IS the asset's identity.",
					},
					issuerDomain: {
						type: "string",
						nullable: true,
						description:
							"The asset's web domain as this registry curates it (the logo is read from its stellar.toml). Not always the issuer account's on-chain home_domain; the issuer's own toml, the source of issuerOfRecord, is at issuerOfRecordSourceUrl.",
					},
					company: {
						type: "string",
						nullable: true,
						description:
							"The brand the asset is marketed under, as this registry curates it (Novatti Group for AUDD, Currency One for C1USD). A display name, NOT the legal issuer: for who issues the asset, read issuerOfRecord.",
					},
					issuerOfRecord: {
						type: "string",
						nullable: true,
						description:
							"The organization the issuer's own stellar.toml names: ORG_NAME in the stellar.toml at the issuer account's home_domain (from Horizon), counted only when that toml lists the account in ACCOUNTS or as a currency issuer, so both sides of the link agree (SEP-1). AUDD: AUDC PTY LTD. It is the legal issuer unless the issuer's own disclosure names another entity: ORG_NAME names the toml's publisher, and where the issuer's terms say a different entity issues this currency, issuerOfRecordNote quotes them and that entity is the legal issuer (EURC: Circle's EURC terms name Circle Internet Financial Europe SAS as issuer and Circle Internet Financial, LLC, the ORG_NAME, as a reseller). Set only when issuerOfRecordCheck is named; read by the 6-hourly writer, never at request time, and never derived from company. Cite it with issuerOfRecordAsOf.",
					},
					issuerOfRecordCheck: {
						type: "string",
						nullable: true,
						enum: [...ISSUER_OF_RECORD_CHECKS],
						description:
							"What the stored check of that toml found. named = it lists the account and gives an ORG_NAME (issuerOfRecord). not-named = the read completed and named no issuer: the account is not on Horizon, sets no home_domain or one that is not a plain host name, or a stellar.toml was read there that does not list the account or gives no ORG_NAME (issuerOfRecordNote says which); a checked absence, dated by issuerOfRecordAsOf. could-not-read = a read was tried and could not be made, and no named or not-named check is stored: issuerOfRecordAsOf dates the latest try and issuerOfRecordNote says what failed (BRLT: the account's home_domain does not resolve); it is not a checked absence. null = never tried. After a named or not-named check, a read that could not be made changes nothing, so the stored check and its date stay as they were. A read that could not be made: a network failure or a body that fails mid-read, any HTTP error, a not found too (a lapsed or parked home_domain answers the same, so it does not prove the issuer stopped issuing), a redirect off the home_domain or to http, and a body over 100 KB or one that does not read as a stellar.toml (HTML, a Not Found text, a JSON error, an empty body). A toml read that cannot answer changes nothing either: an ORG_NAME in a form the parser cannot read, or an account the toml does not list where it holds a listing the parser cannot read (a currency linked to its own toml, a code it cannot read).",
					},
					issuerOfRecordSourceUrl: {
						type: "string",
						nullable: true,
						description:
							"The stellar.toml URL the stored check read, after same-host https redirects (https://<home_domain>/.well-known/stellar.toml unless the host moved it); re-verify there. Null when the account sets no home_domain, when no toml could be read (could-not-read), or nothing was read yet.",
					},
					issuerOfRecordAsOf: {
						type: "string",
						format: "date-time",
						nullable: true,
						description:
							"When the stored check was made; on could-not-read, when the latest read was tried. A failed read does not move a named or not-named check's date, so a date well before updatedAt means the latest runs could not reach the toml. Date issuerOfRecord by this, not by updatedAt. Null = never tried.",
					},
					issuerOfRecordNote: {
						type: "string",
						nullable: true,
						description:
							"On a named check: the issuer's own terms, quoted with their URL and the day read, where they say an entity other than issuerOfRecord issues this currency (EURC: 'issued by Circle Internet Financial Europe SAS'), and that toml's own desc for this currency, quoted, where it names an issuing party other than issuerOfRecord (MGUSD: 'issued by Bridge on behalf of MoneyGram'); else null. On a could-not-read check: what failed, with what the registry found elsewhere where it has checked (BRLT: the toml at pubnet-sep.latamex.com names Relay Tech Services Ltd and lists the account, but the account's home_domain does not point there, so the link is not confirmed from the account side). On a not-named check: why no issuer of record was named, with what that leaves unconfirmed where the registry has checked it (USDT0: the toml at usdt0.to names Everdawn Labs Limited and lists the account, but the account sets no home_domain pointing there, so the link is not confirmed from the account side).",
					},
					website: { type: "string", nullable: true },
					peg: {
						type: "string",
						nullable: true,
						description:
							"Fiat the asset tracks (USD, JPY, ARS, …). `supply` is in THIS unit, so raw supply is NOT comparable across rows with different pegs; use marketCapUSD.",
					},
					country: {
						type: "string",
						nullable: true,
						description:
							"Home country code of the PEG currency (US for USD, EU for EUR), or Global, for flag display. It describes the peg, NOT the issuer's jurisdiction or place of incorporation.",
					},
					assetType: {
						type: "string",
						enum: [...STABLECOIN_ASSET_TYPES],
						description:
							"What backs the unit as its issuer states it, never null; read by hand from the issuer's own page (assetTypeSourceUrl, read on assetTypeAsOf), never from a stellar.toml's anchor fields. Fiat-Backed = backed by its peg currency in cash, deposits or cash equivalents (short-dated government debt, government money market funds). Crypto-Backed = backed by crypto it holds or locks, another stablecoin included (USDT0: USDT locked on Ethereum). Multi-Asset-Backed = a reserve mixing asset types, fiat with crypto, gold or bonds (USDV, EURMTL). Treasury-Backed = a bond secured by US Treasuries, with par redemption and a coupon (USDM1); a bond takes this class though it pays yield. Yield Stablecoin = a stablecoin on which yield accrues or is paid, whatever backs it (USDY). Unclassified = no issuer statement of the backing could be read; assetTypeNote says what was checked. A class is the issuer's claim, not an audit. Filter with ?assetType=.",
					},
					assetTypeSourceUrl: {
						type: "string",
						nullable: true,
						description:
							"The issuer's own page or document the class rests on (a reserve, attestation or product page, a whitepaper or token terms, or its stellar.toml's description); re-verify there. Null for an Unclassified row. Served from the registry until the six-hourly refresh stores it, then as stored.",
					},
					assetTypeAsOf: {
						type: "string",
						format: "date-time",
						nullable: true,
						description:
							"The day assetTypeSourceUrl was read, or for an Unclassified row the day the sources in assetTypeNote were checked.",
					},
					assetTypeNote: {
						type: "string",
						nullable: true,
						description:
							"What the issuer's page states about the backing, in short, and anything that qualifies it (a suspended platform, a page that refused automated reads); for an Unclassified row, what was checked and why it names no class.",
					},
					supply: {
						type: "number",
						nullable: true,
						description:
							"Circulating supply in whole asset units of its own peg. NOT USD, NOT comparable across pegs. Null = not measured.",
					},
					marketCapUSD: {
						type: "number",
						nullable: true,
						description:
							"Supply valued in USD (supply × priceUSD). THE comparable ranking metric (default sort). Null = unpriced. Read it with `priceBasis`: on an assumed-peg row this is supply at par, not a market valuation.",
					},
					priceUSD: {
						type: "number",
						nullable: true,
						description:
							"USD price of one unit. At the peg's live FX rate for a par-redeemable asset (≈1 for USD pegs); the token's own market price where the unit is NOT 1:1 with its peg. `priceBasis` says which; do not assume ≈1 on a USD row.",
					},
					priceBasis: {
						type: "string",
						nullable: true,
						enum: [...PRICE_BASES],
						description:
							"How priceUSD was obtained. assumed-peg = the peg's live FX rate; the asset claims par and peg DEVIATION IS NOT MEASURED. measured-market = the unit's own market price, used where the unit is not 1:1 with its peg. Ondo's USDY accrues (it was $1.14 against a $1.00 peg on 2026-09-09) and USDM1 is a bond trading above par. Null exactly when priceUSD is null.",
					},
					holders: {
						type: "number",
						nullable: true,
						description: "Trustline holder count.",
					},
					volume24hUSD: {
						type: "number",
						nullable: true,
						description:
							"24h SDEX trade volume in USD, read from Stellar Expert until its API became paid on 2026-11-06; null on every row since. Not transfer volume: for value moved on-chain read transferVolume24hUSD.",
					},
					transferVolume24h: {
						type: "number",
						nullable: true,
						description:
							"Units of the asset, in its own peg, moved in the 24 hours before updatedAt: the sum of the `transfer` events of its token contract (Stellar Asset Contract), read from Soroban RPC. Since protocol 23 every movement of a classic asset emits one: payments, each leg of a path payment or crossed offer, liquidity pool deposits, withdrawals and swaps, claimable balances and contract transfers. Issuer mints and burns (`mint` and `burn` events) are excluded; DEX trade legs are included; gross, so units moved A to B to C count twice. Null = not measured (an unmeasured or hand-checked row, or the read did not complete), never zero; 0 = read in full and nothing moved. Never carried from an earlier run.",
					},
					transferVolume24hUSD: {
						type: "number",
						nullable: true,
						description:
							"transferVolume24h × priceUSD, comparable across rows (read it with priceBasis: at par on an assumed-peg row). Null when either is null.",
					},
					paymentsCount24h: {
						type: "number",
						nullable: true,
						description:
							"Count, not a dollar amount, of payment operations over the last 24 hours: Stellar Expert's lifetime payments counter diffed against our own reading of it from 20 to 28 hours earlier, the one nearest 24 hours (each row keeps two days of its six-hourly readings). Mint, redemption and peer-to-peer payments undifferentiated, not adjusted for exchange, DeFi or infrastructure activity. Null when no reading falls in that window, so also for about a day after the readings start; never a longer or shorter span, never 0 for no data.",
					},
					supplyChange7d: {
						type: "number",
						nullable: true,
						description:
							"Percent change in supply vs our snapshot measured 6 to 8 days back, the one nearest 7 days (e.g. -5.8 means down 5.8%). Null when no snapshot falls in that window, never a longer span; never 0 for 'no data'.",
					},
					basis: {
						type: "string",
						nullable: true,
						// NOT `null` in the enum — a null enum member crashes spectral
						// ("Cannot read properties of null (reading 'enum')");
						// `nullable: true` already carries it.
						enum: ["live", "curated-static", "unmeasured"],
						description:
							"How THIS row's numbers were obtained. live = measured this cycle. curated-static = hand-checked figures for an asset no public API reports reliably (an as-of estimate, NOT a live measurement; say so when citing). unmeasured = the fetch failed this cycle and the row is retained deliberately so its absence is never read as a delisting; its metrics are the last known values, dated by updatedAt.",
					},
					note: {
						type: "string",
						nullable: true,
						description:
							"Plain-words reason a row is curated-static or unmeasured, followed by any standing caveat the registry carries for the row (USDM1's bond terms; BRLT's home_domain, which did not resolve when checked). Null when there is neither.",
					},
					logoUrl: {
						type: "string",
						nullable: true,
						description:
							"The issuer's own mark, when one resolves. Null means render your own fallback (e.g. a peg flag); absence is not itself an error.",
					},
					logoSource: {
						type: "string",
						nullable: true,
						// NOT `null` in the enum — a null enum member crashes spectral
						// ("Cannot read properties of null (reading 'enum')");
						// `nullable: true` already carries it.
						enum: ["toml", "toml-org", "fallback", "country-flag", "none"],
						description:
							"Provenance of logoUrl. toml = the issuer's own per-currency image. toml-org = the same toml's org-level mark, used when no per-currency image exists but the org one resolves. fallback = a hand-curated override. country-flag = the peg's flag IS the intended mark, not a stand-in. none = nothing resolved, logoUrl is null.",
					},
					verified: {
						type: "boolean",
						description:
							"True by construction: every issuer in the registry is hand-verified against the issuer's own domain. It does NOT discriminate between rows and is not a quality signal.",
					},
					updatedAt: {
						type: "string",
						format: "date-time",
						nullable: true,
						description:
							"When these figures were measured (dated-metrics rule). Always cite it.",
					},
					integrations: {
						nullable: true,
						description:
							"Which directory projects support this token, per tier and SCF-funded per tier, from the weekly token integrations layer; url leads to every edge. Null when the layer holds no row for the token or could not be read this request: not known, never zero support.",
						allOf: [{ $ref: "#/components/schemas/TokenIntegrationsBrief" }],
					},
				},
			},
			FeedbackRequest: {
				type: "object",
				required: ["kind"],
				description:
					"Optional reporting context is NESTED under `context` (matches the live endpoint + the GET /api/feedback self-schema). Per-kind requiredness: report kinds (bug/missing-data/wrong-answer/suggestion/other) require `message` (≥10 chars); vote kinds (worked/did-not-work) require `target` and may omit `message`. Votes aggregate nightly into per-target feedbackSignal (distinct voters, floor-gated).",
				properties: {
					kind: {
						type: "string",
						enum: [
							"bug",
							"missing-data",
							"wrong-answer",
							"suggestion",
							"other",
							"worked",
							"did-not-work",
						],
					},
					message: { type: "string", minLength: 10, maxLength: 4000 },
					target: {
						type: "object",
						description:
							"Required on vote kinds: what the vote is about. surface 'projects' targets a directory slug; 'repos' targets a repo fullName (owner/name).",
						properties: {
							surface: { type: "string", enum: ["projects", "repos"] },
							slug: { type: "string", maxLength: 200 },
						},
					},
					context: {
						type: "object",
						description: "Optional context about what triggered the feedback.",
						properties: {
							query: { type: "string" },
							endpoint: { type: "string" },
							skillVersion: { type: "string" },
							agentName: { type: "string" },
						},
					},
				},
			},
		},
	},
};

/**
 * The partner document: the public contract plus the partner-only cohort
 * operations (x-partner-only), served only to keys on the cohort allowlist
 * (src/lib/sdf-cohort.ts). They stay out of `spec`, so /api/openapi.json,
 * specs/openapi.json, the api-client and Raven never list endpoints that
 * answer 401 to everyone else. sdf-cohort.test.ts holds the cohort bodies
 * to this document.
 */
export const partnerSpec: OpenAPISpec = {
	...spec,
	tags: [
		...spec.tags,
		{
			name: "Partner-only",
			description:
				"Endpoints that need a partner key on an allowlist; 401 without one.",
		},
	],
	paths: {
		...spec.paths,
		"/api/cohort": {
			get: {
				operationId: "getCohortStart",
				tags: ["Partner-only"],
				summary: "Start here: what the data is and which call answers what",
				description:
					"Needs a key on the cohort allowlist (401 without one). How to read the data, the usual questions with the call that answers each, the headline counts, every definition and every limit. No parameters: any parameter answers 400. A path under /api/cohort that is no endpoint answers 404 with the list of endpoints.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				responses: {
					"200": {
						description: "The guide, with the headline counts.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: [
										"meta",
										"what",
										"answer",
										"start",
										"questions",
										"headline",
									],
									properties: {
										meta: { $ref: "#/components/schemas/CohortMeta" },
										what: { type: "string" },
										answer: {
											type: "string",
											description:
												"The one figure to quote, with its range: active at day 180 among SCF-funded projects that launched since Soroban, beside everyone else.",
										},
										start: { type: "array", items: { type: "string" } },
										questions: {
											type: "array",
											items: {
												type: "object",
												properties: {
													ask: { type: "string" },
													get: {
														type: "string",
														description: "The call, ready to send.",
													},
													read: {
														type: "string",
														description: "Which fields hold the answer.",
													},
												},
											},
										},
										headline: {
											type: "object",
											properties: {
												cohort: { $ref: "#/components/schemas/CohortCounts" },
												sinceSoroban: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortSorobanGroup",
													},
												},
												note: { type: "string" },
											},
										},
										alsoWithThisKey: {
											type: "object",
											description:
												"Calls on the public Scout API, which the same key opens, for what this snapshot does not hold.",
											properties: {
												what: { type: "string" },
												rule: {
													type: "string",
													description:
														"Which of the two to quote when they differ.",
												},
												calls: {
													type: "array",
													items: {
														type: "object",
														properties: {
															ask: { type: "string" },
															get: { type: "string" },
															read: { type: "string" },
														},
													},
												},
											},
										},
										definitions: {
											$ref: "#/components/schemas/CohortDefinitions",
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"503": COHORT_503,
				},
			},
		},
		"/api/cohort/checkpoints": {
			get: {
				operationId: "listCohortCheckpoints",
				tags: ["Partner-only"],
				summary: "One row per project and checkpoint",
				description:
					"Needs a key on the cohort allowlist (401 without one). Whether each dated launch was live at day 30, 90, 180 and 365: the reading, the kinds seen and read, and whether a person has to settle it. The list behind checkpointTable on /api/cohort/retention; needsReview=true is the review list.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				parameters: [
					COHORT_SLUGS,
					{
						name: "launchYear",
						in: "query",
						description: "Launches of this year, e.g. 2026.",
						schema: { type: "integer" },
					},
					{
						name: "checkpointYear",
						in: "query",
						description: "Checkpoints whose date falls in this year.",
						schema: { type: "integer" },
					},
					{
						name: "day",
						in: "query",
						description: "One checkpoint day.",
						schema: { type: "integer", enum: [...CHECKPOINT_DAYS] },
					},
					{
						name: "reading",
						in: "query",
						description: "One reading.",
						schema: { type: "string", enum: [...CHECKPOINT_READINGS] },
					},
					{
						name: "needsReview",
						in: "query",
						description:
							"true: the checkpoints a person has to settle. false: those a program settled.",
						schema: { type: "boolean" },
					},
					{
						name: "limit",
						in: "query",
						description: "Rows per page (default 1000, max 5000).",
						schema: { type: "integer", default: 1000, maximum: 5000 },
					},
					{
						name: "offset",
						in: "query",
						description: "Rows to skip.",
						schema: { type: "integer", default: 0, minimum: 0 },
					},
					COHORT_FORMAT,
				],
				responses: {
					"200": {
						description:
							"Rows by project, then checkpoint day, with meta.counts.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "checkpoints"],
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/CohortMeta" },
												{
													type: "object",
													properties: {
														filters: {
															type: "object",
															description:
																"Echo of the request parameters; absent = not applied.",
															properties: {
																slug: {
																	type: "array",
																	items: { type: "string" },
																},
																launchYear: { type: "integer" },
																checkpointYear: { type: "integer" },
																day: { type: "integer" },
																reading: { type: "string" },
																needsReview: { type: "boolean" },
																limit: { type: "integer" },
																offset: { type: "integer" },
															},
														},
														unknownSlugs: COHORT_UNKNOWN_SLUGS,
														counts: {
															type: "object",
															description:
																"total = rows matching every filter before limit and offset; returned = rows in this page.",
															properties: {
																returned: { type: "integer" },
																total: { type: "integer" },
																nextOffset: {
																	type: "integer",
																	nullable: true,
																	description:
																		"The offset of the next page, null on the last one.",
																},
															},
														},
														order: { type: "string" },
														definitions: {
															type: "object",
															properties: {
																checkpoints: { type: "string" },
																checkpointRows: { type: "string" },
															},
														},
													},
												},
											],
										},
										checkpoints: {
											type: "array",
											items: { $ref: "#/components/schemas/CohortCheckpoint" },
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"404": COHORT_404,
					"503": COHORT_503,
				},
			},
		},
		"/api/cohort/monthly": {
			get: {
				operationId: "listCohortMonths",
				tags: ["Partner-only"],
				summary: "One row per project and month",
				description:
					"Needs a key on the cohort allowlist (401 without one). Commits, releases, package downloads, contract events, outside callers, account operations, TVL, SCF awards and hackathon entries by month. null: we could not see it. 0: read, and none.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				parameters: [
					COHORT_SLUGS,
					{
						name: "from",
						in: "query",
						description: "First month, e.g. 2025-01.",
						schema: { type: "string", pattern: "^\\d{4}-\\d{2}$" },
					},
					{
						name: "to",
						in: "query",
						description:
							"Last month, e.g. 2025-12. A month before from answers 400 with the range the right way round.",
						schema: { type: "string", pattern: "^\\d{4}-\\d{2}$" },
					},
					{
						name: "limit",
						in: "query",
						description: "Rows per page (default 1000, max 5000).",
						schema: { type: "integer", default: 1000, maximum: 5000 },
					},
					{
						name: "offset",
						in: "query",
						description: "Rows to skip.",
						schema: { type: "integer", default: 0, minimum: 0 },
					},
					COHORT_FORMAT,
				],
				responses: {
					"200": {
						description: "Rows by slug, then month, with meta.counts.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "months"],
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/CohortMeta" },
												{
													type: "object",
													properties: {
														filters: {
															type: "object",
															description:
																"Echo of the request parameters; absent = not applied.",
															properties: {
																slug: {
																	type: "array",
																	items: { type: "string" },
																},
																from: { type: "string" },
																to: { type: "string" },
																limit: { type: "integer" },
																offset: { type: "integer" },
															},
														},
														unknownSlugs: COHORT_UNKNOWN_SLUGS,
														slugsWithNoMonths: {
															type: "array",
															items: { type: "string" },
															description:
																"Only when some of the slugs asked for have no rows in the table at all: no monthly source can see them, which is not the same as quiet.",
														},
														counts: {
															type: "object",
															description:
																"total = rows matching every filter before limit and offset; returned = rows in this page.",
															properties: {
																returned: { type: "integer" },
																total: { type: "integer" },
																nextOffset: {
																	type: "integer",
																	nullable: true,
																	description:
																		"The offset of the next page, null on the last one.",
																},
															},
														},
														order: { type: "string" },
														definitions: {
															type: "object",
															properties: { months: { type: "string" } },
														},
													},
												},
											],
										},
										months: {
											type: "array",
											items: { $ref: "#/components/schemas/CohortMonth" },
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"404": COHORT_404,
					"503": COHORT_503,
				},
			},
		},
		"/api/cohort/projects": {
			get: {
				operationId: "listCohortRows",
				tags: ["Partner-only"],
				summary: "One row per project",
				description:
					"Needs a key on the cohort allowlist (401 without one). Rows of a dated cohort snapshot, one per directory project: stage dates, launch date and basis, day-180 reading, operating-now evidence, SCF tranche payments and named gaps. A full row is about 3 KB: for many projects ask for fewer columns with fields, or for a file with format=csv.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				parameters: [
					COHORT_SLUGS,
					{
						name: "fields",
						in: "query",
						description:
							"Only these columns, with commas, in this order (names as in CohortProject). slug is always served, first, so rows can be joined. An unknown one answers 400 with the valid names.",
						schema: { type: "string" },
					},
					{
						name: "inCohort",
						in: "query",
						description:
							"true: projects the directory lists Live or Inactive, the set every total counts (a status, not proof of a launch: see launchPeriod). false: rows it lists as Development or Pre-Release.",
						schema: { type: "boolean" },
					},
					{
						name: "planType",
						in: "query",
						description: "SDF's plan's project type.",
						schema: { type: "string", enum: [...PLAN_TYPES] },
					},
					{
						name: "confidence",
						in: "query",
						description:
							"Confidence of the record's reading (meta.definitions.confidence). low gives the records to review.",
						schema: { type: "string", enum: [...CONFIDENCE_LEVELS] },
					},
					{
						name: "launchPeriod",
						in: "query",
						description:
							"Launched before or since Soroban's mainnet (2024-02-20), not launched, or not known.",
						schema: { type: "string", enum: [...LAUNCH_PERIODS] },
					},
					{
						name: "statusDisputed",
						in: "query",
						description:
							"true: projects whose recorded status our own measured data contradicts.",
						schema: { type: "boolean" },
					},
					{
						name: "launchedSince",
						in: "query",
						description:
							"Launched on or after this day, counted only for a launch with a day of its own (launchKnownBasis dated). A launch known only by an upper bound is left out, since the bound says nothing about the earliest day. A day that does not exist answers 400.",
						schema: { type: "string", format: "date" },
					},
					{
						name: "day180TwoSignals",
						in: "query",
						description:
							"Day 180 by SDF's plan definition: rows whose day180TwoSignals is this reading.",
						schema: { type: "string", enum: [...DAY180_TWO_SIGNAL_READINGS] },
					},
					{
						name: "scfAwarded",
						in: "query",
						description:
							"true: projects with an SCF award on record; false: the rest.",
						schema: { type: "boolean" },
					},
					{
						name: "firstAwardYear",
						in: "query",
						description: "Year of the first SCF award, four digits.",
						schema: { type: "string", pattern: "^\\d{4}$" },
					},
					{
						name: "awardType",
						in: "query",
						description:
							"Type of the project's FIRST SCF award: build, legacy (v1 to v5), public-goods, liquidity or unknown. A project whose Build award came later is not matched: use awardKind for that.",
						schema: { type: "string", enum: [...AWARD_TYPES] },
					},
					{
						name: "awardKind",
						in: "query",
						description:
							"Projects that hold at least one SCF award of this kind, first or later (scfAwardKinds). awardKind=build is every project with a Build award.",
						schema: { type: "string", enum: [...AWARD_TYPES] },
					},
					{
						name: "category",
						in: "query",
						description:
							"Directory category, matched whole and case-blind. An unknown value answers 400 with the valid values.",
						schema: { type: "string" },
					},
					{
						name: "status",
						in: "query",
						description:
							"Directory status on the live read; the cohort is Live and Inactive. Drafts are not served.",
						schema: { type: "string", enum: [...RESOLVABLE_PROJECT_STATUSES] },
					},
					{
						name: "limit",
						in: "query",
						description:
							"Rows per page (default 100, max 500). format=csv returns every matching row.",
						schema: { type: "integer", default: 100, maximum: 500 },
					},
					{
						name: "offset",
						in: "query",
						description: "Rows to skip.",
						schema: { type: "integer", default: 0, minimum: 0 },
					},
					COHORT_FORMAT,
				],
				responses: {
					"200": {
						description:
							"Rows alphabetical by slug (not a rank), with meta.counts.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "projects"],
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/CohortMeta" },
												{
													type: "object",
													properties: {
														filters: {
															type: "object",
															description:
																"Echo of the request parameters, not served facts; absent or null = not applied.",
															properties: {
																slug: {
																	type: "array",
																	items: { type: "string" },
																},
																fields: {
																	type: "array",
																	items: { type: "string" },
																},
																inCohort: { type: "boolean" },
																planType: { type: "string" },
																confidence: { type: "string" },
																launchPeriod: { type: "string" },
																statusDisputed: { type: "boolean" },
																launchedSince: { type: "string" },
																day180TwoSignals: { type: "string" },
																scfAwarded: { type: "boolean", nullable: true },
																firstAwardYear: {
																	type: "string",
																	nullable: true,
																},
																awardType: { type: "string", nullable: true },
																awardKind: { type: "string", nullable: true },
																category: { type: "string", nullable: true },
																status: {
																	type: "string",
																	nullable: true,
																	description:
																		"Echo of the request parameter, not a served fact; it cannot be dated, because nothing was measured to produce it.",
																},
																limit: { type: "integer" },
																offset: { type: "integer" },
															},
														},
														unknownSlugs: COHORT_UNKNOWN_SLUGS,
														hint: {
															type: "string",
															description:
																"Only on an answer of several whole rows: how to ask for a shorter one.",
														},
														counts: {
															type: "object",
															description:
																"total = rows matching every filter before limit and offset; returned = rows in this page.",
															properties: {
																returned: { type: "integer" },
																total: { type: "integer" },
																inCohort: {
																	type: "integer",
																	description:
																		"Of total, rows in the cohort (Live or Inactive). Every headline total counts only these, so a filter's total can be larger than the headline figure it resembles; add inCohort=true to match it.",
																},
																nextOffset: {
																	type: "integer",
																	nullable: true,
																	description:
																		"The offset of the next page, null on the last one.",
																},
															},
														},
														order: { type: "string" },
														definitions: {
															$ref: "#/components/schemas/CohortDefinitions",
														},
													},
												},
											],
										},
										projects: {
											type: "array",
											items: { $ref: "#/components/schemas/CohortProject" },
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"404": COHORT_404,
					"503": COHORT_503,
				},
			},
		},
		"/api/cohort/contracts": {
			get: {
				operationId: "listCohortIds",
				tags: ["Partner-only"],
				summary: "One row per contract, account, asset or deployer",
				description:
					"Needs a key on the cohort allowlist (401 without one). One row per mainnet contract, account, asset or deployer to leave out, with the project it belongs to, what ties it and how strongly; plus contracts a project's repositories only name, and verified contracts no listed project holds (slug null). Filter by slug, kind, tier, or look ids up with id.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				parameters: [
					{
						name: "id",
						in: "query",
						description:
							"Look ids up: up to 200 with commas. A contract (C...), an account (G...) or an asset written CODE-ISSUER. meta.notInOurMap lists the ones we do not hold, which says nothing about whether they exist; meta.malformedIds lists the ones that are not a Stellar id at all (cut off or mistyped).",
						schema: { type: "string" },
					},
					{
						...COHORT_SLUGS,
						description:
							"The ids of one project, or of several with commas. Slugs the snapshot does not hold are named in meta.unknownSlugs and the rest are served; 404 when none is known, or when the answer is CSV.",
					},
					{
						name: "kind",
						in: "query",
						description: "One kind of id.",
						schema: { type: "string", enum: [...ID_KINDS] },
					},
					{
						name: "tier",
						in: "query",
						description: "One strength of tie (meta.definitions.idTiers).",
						schema: { type: "string", enum: [...ID_TIERS] },
					},
					{
						name: "limit",
						in: "query",
						description: "Rows per page (default 1000, max 5000).",
						schema: { type: "integer", default: 1000, maximum: 5000 },
					},
					{
						name: "offset",
						in: "query",
						description: "Rows to skip.",
						schema: { type: "integer", default: 0, minimum: 0 },
					},
					COHORT_FORMAT,
				],
				responses: {
					"200": {
						description:
							"Ids by project slug, kind, then id (not a rank), with meta.counts.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "ids"],
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/CohortMeta" },
												{
													type: "object",
													properties: {
														filters: {
															type: "object",
															description:
																"Echo of the request parameters, not served facts; absent or null = not applied.",
															properties: {
																ids: {
																	type: "array",
																	nullable: true,
																	items: { type: "string" },
																},
																slug: {
																	type: "array",
																	items: { type: "string" },
																},
																kind: { type: "string", nullable: true },
																tier: { type: "string", nullable: true },
																limit: { type: "integer" },
																offset: { type: "integer" },
															},
														},
														counts: {
															type: "object",
															description:
																"total = ids matching every filter before limit and offset; returned = ids in this page.",
															properties: {
																returned: { type: "integer" },
																total: { type: "integer" },
																nextOffset: {
																	type: "integer",
																	nullable: true,
																	description:
																		"The offset of the next page, null on the last one.",
																},
															},
														},
														unknownSlugs: COHORT_UNKNOWN_SLUGS,
														notInOurMap: {
															type: "array",
															items: { type: "string" },
															description:
																"Only with id: the well-formed ids asked for that we do not hold, in their plain form. Not a statement that they do not exist.",
														},
														malformedIds: {
															type: "array",
															items: { type: "string" },
															description:
																"Only when some ids asked for are not a Stellar id at all (a failed checksum, a cut-off or mistyped id): those ids, as they were sent.",
														},
														order: { type: "string" },
														definitions: {
															type: "object",
															properties: {
																tiers: { type: "string" },
																onchainIds: { type: "string" },
															},
														},
													},
												},
											],
										},
										ids: {
											type: "array",
											items: {
												type: "object",
												properties: {
													slug: cs(
														"The project; null for a contract no listed project holds.",
													),
													project: cs("The project's name."),
													kind: { type: "string", enum: [...ID_KINDS] },
													id: {
														type: "string",
														description:
															"Contract or account address; an asset as CODE-ISSUER.",
													},
													tier: {
														type: "string",
														enum: [...ID_TIERS],
														description:
															"How strongly it is tied (meta.definitions.idTiers).",
													},
													evidence: {
														type: "string",
														description: "What ties it, in words.",
													},
													evidenceUrl: cs("Where that can be checked."),
													created: cd("First day on the ledger, when proved."),
													lastSeen: cd("Latest event or movement seen."),
													note: cs(
														"Anything else known, such as why it is not proved or whose repository names it.",
													),
												},
											},
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"404": {
						...COHORT_404,
						description:
							"None of the slugs asked for is in the snapshot; or the answer is CSV and some slugs or ids cannot be answered. The body lists them in unknownSlugs, notInOurMap and malformedIds.",
					},
					"503": COHORT_503,
				},
			},
		},
		"/api/cohort/awards": {
			get: {
				operationId: "listCohortAwards",
				tags: ["Partner-only"],
				summary: "Partner-only SCF awards",
				description:
					"Needs a key on the cohort allowlist (401 without one). One row per award on SCF's own project pages: round, amount, how far SCF has paid a Build award and when that was first seen, the team's planned mainnet date and on-chain metric, with links. Filter by slug, round, kind, mainnetPaid.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				parameters: [
					{
						...COHORT_SLUGS,
						description:
							"The awards of one directory project, or of several with commas. Slugs the snapshot does not hold are named in meta.unknownSlugs and the rest are served; 404 when none is known, or when the answer is CSV.",
					},
					{
						name: "round",
						in: "query",
						description:
							"One SCF round number, such as 45, or a range, such as 35-42.",
						schema: { type: "string", pattern: "^\\d{1,3}(-\\d{1,3})?$" },
					},
					{
						name: "kind",
						in: "query",
						description: "One kind of award.",
						schema: { type: "string", enum: [...AWARD_TYPES] },
					},
					{
						name: "mainnetPaid",
						in: "query",
						description:
							"true: SCF paid the mainnet tranche. false: it has not yet. unknown: it cannot be read, which includes every award that is not a Build award. With true or false, meta.counts.mainnetPaidUnknown says how many awards were left out.",
						schema: { type: "string", enum: [...TRUE_FALSE_UNKNOWN] },
					},
					{
						name: "limit",
						in: "query",
						description: "Rows per page (default 1000, max 2000).",
						schema: { type: "integer", default: 1000, maximum: 2000 },
					},
					{
						name: "offset",
						in: "query",
						description: "Rows to skip.",
						schema: { type: "integer", default: 0, minimum: 0 },
					},
					COHORT_FORMAT,
				],
				responses: {
					"200": {
						description:
							"Awards, newest round first, then by project name (not a rank), with meta.counts.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "awards"],
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/CohortMeta" },
												{
													type: "object",
													properties: {
														filters: {
															type: "object",
															description:
																"Echo of the request parameters, not served facts; absent or null = not applied.",
															properties: {
																slug: {
																	type: "array",
																	items: { type: "string" },
																},
																round: { type: "string", nullable: true },
																kind: { type: "string", nullable: true },
																mainnetPaid: {
																	description:
																		"true or false as asked, or the word unknown.",
																},
																limit: { type: "integer" },
																offset: { type: "integer" },
															},
														},
														unknownSlugs: COHORT_UNKNOWN_SLUGS,
														counts: {
															type: "object",
															description:
																"total = awards matching every filter before limit and offset; returned = awards in this page.",
															properties: {
																returned: { type: "integer" },
																total: { type: "integer" },
																nextOffset: {
																	type: "integer",
																	nullable: true,
																	description:
																		"The offset of the next page, null on the last one.",
																},
																mainnetPaidUnknown: {
																	type: "integer",
																	description:
																		"Only with mainnetPaid true or false: awards matching the other filters where it cannot be read, which the filter left out.",
																},
															},
														},
														order: { type: "string" },
														definitions: {
															type: "object",
															properties: { awards: { type: "string" } },
														},
													},
												},
											],
										},
										awards: {
											type: "array",
											items: {
												type: "object",
												properties: {
													id: {
														type: "string",
														description:
															"The award's key: the same across builds, made from SCF's page, the submission, the round and the award type. Join on it, not on project, which is SCF's name and can differ from the directory's.",
													},
													slug: cs(
														"The directory project; null when the directory does not list it.",
													),
													project: {
														type: "string",
														description:
															"Its name on SCF's page, which can differ from the directory's name (projects.name): join on slug.",
													},
													scfPage: cs("SCF's project page."),
													submission: cs("The winning submission's title."),
													submissionUrl: cs("SCF's submission page."),
													roundName: { type: "string" },
													round: ci(
														"SCF round number; null for awards outside a numbered round.",
													),
													awardType: cs(
														"SCF's own wording; null when SCF records none.",
													),
													kind: { type: "string", enum: [...AWARD_TYPES] },
													status: {
														type: "string",
														description: "As SCF shows it.",
													},
													decided: cd("Day the round was decided."),
													amountUsd: {
														type: "number",
														nullable: true,
														description:
															"Award amount; null when SCF shows none (Public Goods awards and some Legacy awards).",
													},
													schedule: cs(
														"Build awards: thirds (rounds 30 to 40) or four-tranche (rounds 41 on).",
													),
													paidShare: {
														type: "number",
														nullable: true,
														description:
															"Part of a Build award SCF has paid, 0 to 1; null when it cannot be read (meta.definitions.awards).",
													},
													paidThrough: cs(
														"The last tranche paid, in the schedule's words.",
													),
													paidShareSeenBy: cd(
														"The read that first showed this share.",
													),
													paidShareNotSeenAt: cd(
														"The last read that did not show it.",
													),
													mainnetTranchePaid: {
														type: "boolean",
														nullable: true,
														description:
															"SCF has paid the mainnet tranche; null when it cannot be read or the award has none.",
													},
													tranchesPaid: ci(
														"Tranches the paid share covers; null when the share cannot be read.",
													),
													tranchesTotal: ci(
														"Tranches in the award's schedule.",
													),
													pagePaidAtLeastAwarded: cb(
														"SCF's page shows at least the project's whole awarded total paid.",
													),
													plannedMainnetOverdueDays: ci(
														"Days the team's planned mainnet date is past with the mainnet tranche not paid, counted to meta.launchAgesCountedTo; null when not past, paid, or no date.",
													),
													plannedMainnetBy: cd(
														"The team's own planned mainnet date.",
													),
													plannedMainnetBasis: cs(
														"How that date is stated in the submission.",
													),
													onchainMetric: cs(
														"The on-chain success metric in the submission, in the team's words.",
													),
												},
											},
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"404": COHORT_404,
					"503": COHORT_503,
				},
			},
		},
		"/api/cohort/journey": {
			get: {
				operationId: "getCohortJourney",
				tags: ["Partner-only"],
				summary: "One project's dated events, with links",
				description:
					"Needs a key on the cohort allowlist (401 without one). One cohort row's dated events, oldest first, each with its date precision, stage, detail, evidence link, source, strength and basis.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				parameters: [
					{
						name: "slug",
						in: "query",
						required: true,
						description:
							"A project slug from GET /api/cohort/projects, one project per call. Missing, or several with commas, answers 400; unknown answers 404.",
						schema: { type: "string" },
					},
				],
				responses: {
					"200": {
						description: "The project's events, oldest first.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta", "project", "events"],
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/CohortMeta" },
												{
													type: "object",
													properties: {
														counts: {
															type: "object",
															properties: {
																events: { type: "integer" },
																withEvidenceUrl: { type: "integer" },
															},
														},
														order: { type: "string" },
														strengths: {
															type: "object",
															description: "What each strength value means.",
															properties: {
																strong: { type: "string" },
																medium: { type: "string" },
																labelled: { type: "string" },
																weaker: { type: "string" },
																derived: { type: "string" },
															},
														},
														stages: {
															type: "object",
															description:
																"What each stage value means. Several events can share a stage, so a stage is never a date of its own.",
															properties: Object.fromEntries(
																Object.keys(JOURNEY_STAGES).map((k) => [
																	k,
																	{ type: "string" },
																]),
															),
														},
													},
												},
											],
										},
										project: {
											type: "object",
											properties: {
												slug: { type: "string" },
												name: { type: "string", nullable: true },
												status: {
													type: "string",
													nullable: true,
													description:
														"Directory status when the snapshot was built; not dated in this object: meta.asOf dates the snapshot. null when the project was neither Live nor Inactive then.",
												},
												category: { type: "string", nullable: true },
												gaps: {
													type: "array",
													items: { type: "string" },
													description:
														"What is not known about the project, never filled in. [] when nothing is named.",
												},
											},
										},
										summary: {
											allOf: [{ $ref: "#/components/schemas/CohortProject" }],
											description:
												"The project on one screen: a short set of the fields of its row in /api/cohort/projects (meta.definitions.journeySummary).",
										},
										events: {
											type: "array",
											items: {
												$ref: "#/components/schemas/CohortJourneyEvent",
											},
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"404": {
						...COHORT_404,
						description: "No project with that slug in the snapshot.",
					},
					"503": COHORT_503,
				},
			},
		},
		"/api/cohort/hackathons": {
			get: {
				operationId: "listCohortHackathons",
				tags: ["Partner-only"],
				summary: "Stellar hackathons we found, and the entries we can name",
				description:
					"Needs a key on the cohort allowlist (401 without one). table=events (the default): one row per hackathon, contest or reward programme with a Stellar prize or track, with whether its winners and entries are published. table=entries: one row per entry we can name, with the listed project it is tied to (slug null when none). meta.coverage counts both.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				parameters: [
					{
						name: "table",
						in: "query",
						description: "Which rows to return.",
						schema: {
							type: "string",
							enum: [...HACKATHON_TABLES],
							default: "events",
						},
					},
					{
						...COHORT_SLUGS,
						description:
							"table=entries only: entries tied to these projects, slugs with commas.",
					},
					{
						name: "event",
						in: "query",
						description: "table=entries only: one event, by its id.",
						schema: { type: "string" },
					},
					{
						name: "matched",
						in: "query",
						description:
							"table=entries only. true: entries tied to a listed project. false: the rest.",
						schema: { type: "boolean" },
					},
					{
						name: "basis",
						in: "query",
						description:
							"table=entries only. product: entries that became the listed project. team: another entry by the same team, which is not this project's.",
						schema: { type: "string", enum: [...COHORT_ENTRY_BASES] },
					},
					{
						name: "winner",
						in: "query",
						description:
							"table=entries only. true: the results, or at an event with none another named source, say it won. false: results are published and do not name it. unknown: no results and no source. With true or false, meta.counts.winnerUnknown says how many entries were left out.",
						schema: { type: "string", enum: [...TRUE_FALSE_UNKNOWN] },
					},
					{
						name: "limit",
						in: "query",
						description: "Rows per page (default 1000, max 5000).",
						schema: { type: "integer", default: 1000, maximum: 5000 },
					},
					{
						name: "offset",
						in: "query",
						description: "Rows to skip.",
						schema: { type: "integer", default: 0, minimum: 0 },
					},
					COHORT_FORMAT,
				],
				responses: {
					"200": {
						description:
							"events or entries, newest event first (not a rank), with meta.counts and meta.coverage.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: ["meta"],
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/CohortMeta" },
												{
													type: "object",
													properties: {
														filters: {
															type: "object",
															description:
																"Echo of the request parameters; absent = not applied.",
															properties: {
																table: { type: "string" },
																slug: {
																	type: "array",
																	items: { type: "string" },
																},
																event: { type: "string" },
																matched: { type: "boolean" },
																winner: {
																	description:
																		"true or false as asked, or the word unknown.",
																},
																limit: { type: "integer" },
																offset: { type: "integer" },
															},
														},
														unknownSlugs: COHORT_UNKNOWN_SLUGS,
														counts: {
															type: "object",
															description:
																"total = rows matching every filter before limit and offset; returned = rows in this page.",
															properties: {
																returned: { type: "integer" },
																total: { type: "integer" },
																nextOffset: {
																	type: "integer",
																	nullable: true,
																	description:
																		"The offset of the next page, null on the last one.",
																},
																winnerUnknown: {
																	type: "integer",
																	description:
																		"Only with winner true or false: entries matching the other filters at events with no published results, which the filter left out.",
																},
															},
														},
														coverage: {
															type: "object",
															description:
																"What the two tables cover, over the whole snapshot and whatever the filters. An entry tied to two projects counts once.",
															properties: {
																events: { type: "integer" },
																eventsOnPublicApi: {
																	type: "integer",
																	description:
																		"Events whose entries the public hackathon API also serves. It says nothing about whether an event took place.",
																},
																eventsWithWinnersPublished: { type: "integer" },
																eventsWithEntryListPublished: {
																	type: "integer",
																},
																entries: {
																	type: "integer",
																	description:
																		"Distinct entries by event, name and page, as each event's entriesNamed counts them: one tied to two projects counts once.",
																},
																entryRows: {
																	type: "integer",
																	description:
																		"Rows in the entries table and its CSV: an entry tied to two projects is two rows.",
																},
																entriesTiedToAProject: { type: "integer" },
																projectsWithAnEntry: { type: "integer" },
																projectsFundedAfterAnEntry: {
																	type: "integer",
																	description:
																		"Projects whose first SCF award came after an event they entered with the entry that became the project (basis product).",
																},
																projectsFundedAfterATeamEntryOnly: {
																	type: "integer",
																	description:
																		"Projects that get there only through a basis team row: the same team's earlier entry, not this project's. Not in projectsFundedAfterAnEntry.",
																},
															},
														},
														order: { type: "string" },
														definitions: {
															type: "object",
															properties: {
																hackathonEvents: { type: "string" },
																hackathonEntries: { type: "string" },
															},
														},
													},
												},
											],
										},
										events: {
											type: "array",
											description: "Present with table=events.",
											items: {
												$ref: "#/components/schemas/CohortHackathonEvent",
											},
										},
										entries: {
											type: "array",
											description: "Present with table=entries.",
											items: {
												$ref: "#/components/schemas/CohortHackathonEntry",
											},
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"404": {
						...COHORT_404,
						description:
							"No project with that slug, or no event with that id, in the snapshot.",
					},
					"503": COHORT_503,
				},
			},
		},
		"/api/cohort/retention": {
			get: {
				operationId: "getCohortFigures",
				tags: ["Partner-only"],
				summary: "Every total, and the day-180 breakdown table",
				description:
					"Needs a key on the cohort allowlist (401 without one). The cohort snapshot's figures, each with its denominator: launch basis and coverage, day-180 readings, operating now, operating after an SCF-paid mainnet tranche, splits by SCF funding and by first award year, type and size, SCF delivery by round, the day-180 breakdown table (sorobanEra.table) and the facts register rows. format=csv answers the breakdown table alone.",
				"x-partner-only": true,
				security: COHORT_SECURITY,
				parameters: [
					{
						...COHORT_FORMAT,
						description:
							"csv answers sorobanEra.table as a spreadsheet file, one line per group, cut and value (meta.definitions.retentionTable). The two project lists are joined with spaces.",
					},
					{
						name: "slugs",
						in: "query",
						description:
							"false leaves the project lists (slugs, activeSlugs) out of sorobanEra.table, for a short answer.",
						schema: { type: "boolean", default: true },
					},
				],
				responses: {
					"200": {
						description:
							"Every figure, computed from the same rows GET /api/cohort/projects serves.",
						content: {
							"application/json": {
								schema: {
									type: "object",
									required: [
										"meta",
										"cohort",
										"scf",
										"notScf",
										"funnel",
										"operatingNow",
										"scfConfirmedRetention",
										"deliveryByRound",
										"register",
									],
									properties: {
										meta: {
											allOf: [
												{ $ref: "#/components/schemas/CohortMeta" },
												{
													type: "object",
													properties: {
														definitions: {
															allOf: [
																{
																	$ref: "#/components/schemas/CohortDefinitions",
																},
															],
															description:
																"Only the terms these figures use; GET /api/cohort has every term.",
														},
													},
												},
											],
										},
										checkpointTable: {
											type: "object",
											description:
												"Checkpoints counted by reading (meta.definitions.checkpointTable): by launch year, where the four days of a year follow one set of launches, and by the calendar year the checkpoint date falls in, where they do not.",
											required: ["byLaunchYear", "byCheckpointYear", "leftOut"],
											properties: {
												byLaunchYear: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortCheckpointRow",
													},
												},
												byCheckpointYear: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortCheckpointRow",
													},
												},
												leftOut: {
													type: "object",
													description:
														"The cohort's projects with no dated launch: they have no checkpoints and are in no row.",
													required: [
														"withoutDatedLaunch",
														"launchBoundedInsideOneYear",
														"launchBoundedOtherwise",
														"noLaunchBound",
													],
													properties: {
														withoutDatedLaunch: { type: "integer" },
														launchBoundedInsideOneYear: {
															type: "array",
															description:
																"Launches proved to fall inside one calendar year, with no day known.",
															items: {
																type: "object",
																required: ["year", "projects"],
																properties: {
																	year: { type: "integer" },
																	projects: { type: "integer" },
																},
															},
														},
														launchBoundedOtherwise: { type: "integer" },
														noLaunchBound: { type: "integer" },
													},
												},
											},
										},
										liveNowTable: {
											type: "object",
											description:
												"Live now counted by reading (meta.definitions.liveNowTable): one row per group and launch year, every project in the cohort read over the same window.",
											required: ["windowFrom", "windowTo", "rows"],
											properties: {
												windowFrom: {
													type: "string",
													format: "date",
													nullable: true,
												},
												windowTo: {
													type: "string",
													format: "date",
													nullable: true,
												},
												rows: {
													type: "array",
													items: {
														type: "object",
														required: [
															"launched",
															"group",
															"projects",
															"active",
															"activeWithoutOutsideCallers",
															"oneSignalKind",
															"noActivitySeen",
															"couldNotCheck",
															"needsReview",
															"activeShareFloor",
															"activeShareCeiling",
															"smallGroup",
														],
														properties: {
															launched: {
																type: "string",
																description:
																	"any (every project), a launch year such as 2025, or no dated launch.",
															},
															group: {
																type: "string",
																enum: [...CHECKPOINT_GROUPS],
															},
															projects: { type: "integer" },
															active: { type: "integer" },
															activeWithoutOutsideCallers: { type: "integer" },
															oneSignalKind: { type: "integer" },
															noActivitySeen: { type: "integer" },
															couldNotCheck: { type: "integer" },
															needsReview: { type: "integer" },
															activeShareFloor: {
																type: "number",
																nullable: true,
															},
															activeShareCeiling: {
																type: "number",
																nullable: true,
															},
															smallGroup: { type: "boolean" },
														},
													},
												},
											},
										},
										cohort: { $ref: "#/components/schemas/CohortCounts" },
										scf: {
											allOf: [
												{ $ref: "#/components/schemas/CohortLaunchSplit" },
												{
													type: "object",
													properties: {
														readable: {
															type: "object",
															description:
																"SCF-funded projects with each kind of readable signal (columns overlap), none at all, and any on-chain id: the most an on-chain usage measure can cover.",
															properties: {
																of: { type: "integer" },
																contractIds: { type: "integer" },
																asset: { type: "integer" },
																accounts: { type: "integer" },
																storeData: { type: "integer" },
																codeActive: { type: "integer" },
																nothingReadable: {
																	type: "integer",
																	description:
																		"No on-chain id, no store data and no public code to read. A project whose public code is quiet still has code to read, so it is not counted here.",
																},
																anyOnchainId: { type: "integer" },
															},
														},
														byAwardKind: {
															type: "object",
															description:
																"SCF-funded projects holding at least one award of each kind; a project can hold several.",
															additionalProperties: { type: "integer" },
														},
														launchBeforeFirstAward: {
															type: "integer",
															description:
																"SCF projects whose visible launch is more than 30 days older than the first award.",
														},
														launchedOnOrAfterFirstAward: {
															type: "object",
															description:
																"Dated launches not older than the first award; by our reading, those with a verdict (activity or no activity seen) and those active; by SDF's plan definition, those with a verdict (active, one signal kind, no activity seen) and those active.",
															properties: {
																projects: { type: "integer" },
																withDay180Verdict: { type: "integer" },
																activeAtDay180: { type: "integer" },
																withTwoSignalVerdict: { type: "integer" },
																activeTwoSignals: { type: "integer" },
															},
														},
														launchKnown: {
															type: "object",
															description:
																"Launch known (dated, or SCF paid the mainnet tranche) of SCF-funded projects.",
															properties: {
																projects: { type: "integer" },
																of: { type: "integer" },
																dated: { type: "integer" },
																bySCFPaymentOnly: { type: "integer" },
																byWindowOnly: { type: "integer" },
															},
														},
														buildFunded: {
															type: "object",
															description:
																"SCF projects with a Build award: how many SCF paid the mainnet tranche for, how many of those had no dated launch, and launch known against launch dated.",
															properties: {
																projects: { type: "integer" },
																mainnetTranchePaid: { type: "integer" },
																mainnetPaidWithoutDatedLaunch: {
																	type: "integer",
																},
																launchKnown: { type: "integer" },
																launchDated: { type: "integer" },
															},
														},
													},
												},
											],
										},
										notScf: { $ref: "#/components/schemas/CohortLaunchSplit" },
										sorobanEra: {
											type: "object",
											description:
												"Launches since Soroban's mainnet and how many were active at day 180 by SDF's plan definition, SCF-funded and everyone else (meta.definitions.sorobanEra).",
											properties: {
												since: { type: "string", format: "date" },
												groups: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortSorobanGroup",
													},
												},
												table: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortRetentionRow",
													},
												},
											},
										},
										ids: {
											type: "object",
											description:
												"Contracts in GET /api/cohort/contracts by strength of tie, and how many projects hold a proved or labelled one, or only mentioned ones. Counted over every served project, in the cohort or not, as the contract list is.",
											properties: {
												byTier: {
													type: "object",
													description:
														"Ids of kind contract only. Assets, accounts, asset token contracts and deployers left out are not counted here: /api/cohort/contracts?kind= lists them.",
													properties: {
														proved: { type: "integer" },
														labelled: { type: "integer" },
														weaker: { type: "integer" },
														mentioned: { type: "integer" },
														unattached: { type: "integer" },
													},
												},
												projectsWithProvedOrLabelledContract: {
													type: "integer",
													description:
														"Every directory row, in the cohort or not.",
												},
												projectsWithMentionedOnly: {
													type: "integer",
													description:
														"Every directory row: a contract only mentioned, none proved or labelled.",
												},
												inCohort: {
													type: "object",
													description:
														"The same two counts, for cohort rows only.",
													properties: {
														provedOrLabelled: { type: "integer" },
														mentionedOnly: { type: "integer" },
													},
												},
											},
										},
										funnel: {
											type: "array",
											description:
												"SCF-funded, launch known, past day 180, operating now: each stage's projects and its denominator (of). Operating now is of the rows past day 180 whose operating state was read; the rest are funnelNotRead. Order is the funnel's order.",
											items: {
												type: "object",
												properties: {
													stage: { type: "string" },
													projects: { type: "integer" },
													of: { type: "integer" },
													definition: { type: "string" },
												},
											},
										},
										funnelPastDay180Evidence: {
											type: "object",
											description:
												"Projects past day 180 and read, by their operating-now evidence.",
											additionalProperties: { type: "integer" },
										},
										funnelNotRead: {
											type: "integer",
											description:
												"Projects past day 180 whose first award is under 180 days old: operating now was not read, so they are out of the denominator.",
										},
										funnelByLaunchTiming: {
											type: "array",
											items: {
												$ref: "#/components/schemas/CohortLaunchTiming",
											},
										},
										operatingNow: {
											type: "object",
											description:
												"SCF projects whose first award is at least 180 days old (eligible), and those operating now, by evidence and by group.",
											properties: {
												eligible: { type: "integer" },
												operating: {
													type: "integer",
													description:
														"Seen operating: a floor, since notRead rows have no reading either way. Give it as at least operating of eligible, never as the share that survive.",
												},
												operatingNotLaunched: {
													type: "integer",
													description:
														"Of operating, rows whose launchPeriod reads not-launched: the product, app or person's check answers, while our evidence shows no mainnet launch (often a product running on testnet). Leave them out for operating on mainnet.",
												},
												notRead: {
													type: "integer",
													description:
														"Of eligible, rows with no reading (byEvidence none): not operating was never observed for them.",
												},
												byEvidence: {
													type: "object",
													additionalProperties: { type: "integer" },
												},
												onChainByCallers: {
													allOf: [
														{ $ref: "#/components/schemas/CohortCallerBands" },
													],
													description:
														"The projects counted on-chain operating, by distinct non-team callers in 90 days: on-chain operating counts any event, the team's own included.",
												},
												withEvidenceNotes: {
													type: "integer",
													description:
														"Projects counted operating whose row carries an evidence note.",
												},
												byFirstAwardYear: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortOperatingGroup",
													},
												},
												byFirstAwardType: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortOperatingGroup",
													},
												},
												byFirstAwardSize: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortOperatingGroup",
													},
												},
											},
										},
										scfByFirstAwardYear: {
											type: "array",
											description:
												"SCF-funded projects by year of first award, oldest first.",
											items: {
												allOf: [
													{ $ref: "#/components/schemas/CohortLaunchSplit" },
													{
														type: "object",
														properties: {
															year: { type: "string" },
															launchKnown: { type: "integer" },
															pastDay180: { type: "integer" },
															pastDay180Read: { type: "integer" },
															operatingNowPastDay180: { type: "integer" },
														},
													},
												],
											},
										},
										scfByPlanType: {
											type: "array",
											description:
												"SCF-funded projects by SDF's plan's project type (mapped from the category): launch known, past day 180, read, operating, and how many other projects name each in code.",
											items: {
												type: "object",
												properties: {
													type: { type: "string" },
													projects: { type: "integer" },
													launchKnown: { type: "integer" },
													pastDay180: { type: "integer" },
													pastDay180Read: { type: "integer" },
													operatingNowPastDay180: { type: "integer" },
													withDownstreamUser: { type: "integer" },
												},
											},
										},
										usage: {
											type: "object",
											description:
												"Distinct non-team callers in 90 days (the larger tier per project), over the cohort (all) and its SCF-funded rows (scf); cohort projects with 1,000 or more events in the latest 60 days (every caller counted).",
											properties: {
												all: { $ref: "#/components/schemas/CohortCallerBands" },
												scf: { $ref: "#/components/schemas/CohortCallerBands" },
												eventsLatest60dAtLeast1000: { type: "integer" },
											},
										},
										scfConfirmedRetention: {
											type: "object",
											description:
												"Projects whose Build award SCF paid in full; those with a launch at least 180 days old, by launch basis and by operating-now evidence (of those read).",
											properties: {
												paidInFull: { type: "integer" },
												launchAtLeast180DaysOld: { type: "integer" },
												read: { type: "integer" },
												notRead: { type: "integer" },
												noReadingByCode: {
													type: "object",
													description:
														"The no-reading rows by their code activity now: no public code read, quiet, silent.",
													additionalProperties: { type: "integer" },
												},
												byLaunchTiming: {
													type: "array",
													items: {
														$ref: "#/components/schemas/CohortLaunchTiming",
													},
												},
												launchBasis: {
													type: "object",
													properties: {
														dated: { type: "integer" },
														bounded: {
															type: "integer",
															description:
																"Launch inside a proved window that is not SCF's payment (launchKnownBasis bounded).",
														},
														scfPaidBy: {
															type: "integer",
															description:
																"Launch known only from SCF's mainnet payment (paid by, or paid with no date).",
														},
													},
												},
												operatingNow: { type: "integer" },
												codeOnly: { type: "integer" },
												noReading: { type: "integer" },
												recordedInactive: { type: "integer" },
											},
										},
										deliveryByRound: {
											type: "object",
											description:
												"Build awards read exactly on SCF's pages, those with the mainnet tranche paid, the SCF projects they belong to, and the same by round (ascending).",
											properties: {
												awardsRead: { type: "integer" },
												mainnetTranchePaid: { type: "integer" },
												scfProjects: { type: "integer" },
												rounds: {
													type: "array",
													items: {
														type: "object",
														properties: {
															round: { type: "integer" },
															read: { type: "integer" },
															mainnetPaid: { type: "integer" },
														},
													},
												},
											},
										},
										register: {
											type: "array",
											description:
												"The facts register's rows for these figures, as written: the value, what it was measured from, when, and what it cannot see.",
											items: {
												type: "object",
												properties: {
													section: { type: "string" },
													fact: { type: "string" },
													value: { type: "string" },
													measuredFrom: { type: "string" },
													asOf: { type: "string" },
													cannotSee: { type: "string" },
												},
											},
										},
									},
								},
							},
						},
					},
					"400": COHORT_400,
					"401": COHORT_401,
					"429": COHORT_429,
					"503": COHORT_503,
				},
			},
		},
	},
	components: {
		...spec.components,
		securitySchemes: {
			cohortPartnerKey: {
				type: "http",
				scheme: "bearer",
				description:
					"A partner key whose name is on the cohort allowlist, as Authorization: Bearer <key>.",
			},
			cohortPartnerApiKey: {
				type: "apiKey",
				in: "header",
				name: "x-api-key",
				description: "The same key as an x-api-key header.",
			},
		},
		schemas: {
			...(spec.components.schemas as Record<string, unknown>),
			CohortProject: COHORT_PROJECT,
			CohortCheckpointRow: {
				type: "object",
				description:
					"One year, checkpoint day and group of the checkpoint counts (meta.definitions.checkpointTable). year is the launch year in byLaunchYear and the checkpoint date's year in byCheckpointYear.",
				required: [
					"year",
					"day",
					"group",
					"windowClosed",
					"windowStillOpen",
					"active",
					"activeWithoutOutsideCallers",
					"oneSignalKind",
					"noActivitySeen",
					"couldNotCheck",
					"needsReview",
					"activeShareFloor",
					"activeShareCeiling",
					"smallGroup",
				],
				properties: {
					year: { type: "integer" },
					day: { type: "integer", enum: [...CHECKPOINT_DAYS] },
					group: { type: "string", enum: [...CHECKPOINT_GROUPS] },
					windowClosed: {
						type: "integer",
						description:
							"Checkpoints whose window has closed: active + oneSignalKind + noActivitySeen + couldNotCheck.",
					},
					windowStillOpen: {
						type: "integer",
						description: "Checkpoints not yet readable (reading too early).",
					},
					active: { type: "integer" },
					activeWithoutOutsideCallers: {
						type: "integer",
						description:
							"The active rows that stay active without an outside caller as a kind: outside callers are read from the same transactions as on-chain, so this is the count where every kind comes from a separate source.",
					},
					oneSignalKind: { type: "integer" },
					noActivitySeen: { type: "integer" },
					couldNotCheck: { type: "integer" },
					needsReview: {
						type: "integer",
						description: "Closed rows a person has to settle.",
					},
					activeShareFloor: {
						type: "number",
						nullable: true,
						description:
							"active / windowClosed; null where no window has closed.",
					},
					activeShareCeiling: {
						type: "number",
						nullable: true,
						description:
							"(active + needsReview) / windowClosed: every row needing review counted as active.",
					},
					smallGroup: {
						type: "boolean",
						description:
							"Fewer than 20 closed windows: one project moves the share by more than 5 points.",
					},
				},
			},
			CohortCheckpoint: {
				type: "object",
				description:
					"One cohort project at one checkpoint (meta.definitions.checkpointRows): the checkpoint entry of the project row with the project's own fields beside it.",
				required: [
					"slug",
					"name",
					"category",
					"scfAwarded",
					"launchDate",
					"launchYear",
					"checkpointYear",
					...CHECKPOINT_ENTRY_REQUIRED,
				],
				properties: {
					slug: { type: "string" },
					name: { type: "string", nullable: true },
					category: { type: "string", nullable: true },
					scfAwarded: {
						type: "boolean",
						description:
							"Funded by SCF at any time, also after the checkpoint.",
					},
					launchDate: { type: "string", format: "date" },
					launchYear: { type: "integer" },
					checkpointYear: {
						type: "integer",
						description: "The year the checkpoint date falls in.",
					},
					...CHECKPOINT_ENTRY,
				},
			},
			CohortCounts: {
				type: "object",
				description:
					"Projects in the cohort (Live or Inactive), split by SCF funding; SCF-funded rows outside the cohort by status (not launched); cohort rows with an evidence note.",
				properties: {
					projects: { type: "integer" },
					scfFunded: { type: "integer" },
					notScf: { type: "integer" },
					scfFundedOutsideCohort: {
						type: "object",
						additionalProperties: { type: "integer" },
					},
					withEvidenceNotes: { type: "integer" },
					onchainOutsideCohort: {
						type: "array",
						items: { type: "string" },
						description:
							"Slugs of projects with an on-chain event on record (lastOnchainEvent) while the directory still lists them as Development or Pre-Release: outside the cohort, so in no launch or retention figure.",
					},
					mainnetPaidOutsideCohort: {
						type: "array",
						items: { type: "string" },
						description:
							"Slugs of projects SCF paid the mainnet tranche to while the directory still lists them as Development or Pre-Release: outside the cohort, so in no launch or retention figure. SCF's record and the directory disagree on these.",
					},
				},
			},
			CohortSorobanGroup: {
				type: "object",
				description:
					"Launches since Soroban's mainnet in one group, and how many were active at day 180 (meta.definitions.sorobanEra). launched plus the four counts after tooEarly add up to the group.",
				properties: {
					group: { type: "string" },
					launched: { type: "integer" },
					dated: { type: "integer" },
					bySCFPaymentOnly: { type: "integer" },
					byWindowOnly: { type: "integer" },
					reachedDay180: { type: "integer" },
					withReading: { type: "integer" },
					backlog: {
						type: "integer",
						description:
							"SDF's plan's Soroban-era backlog: launched minus withReading, the launches with no day-180 reading yet.",
					},
					active: { type: "integer" },
					oneSignalKind: { type: "integer" },
					noActivitySeen: { type: "integer" },
					couldNotCheck: { type: "integer" },
					couldStillPass: {
						type: "integer",
						description:
							"Of reachedDay180: not shown active, and we could not see enough to say no.",
					},
					activeShareFloor: {
						type: "number",
						nullable: true,
						description:
							"active over reachedDay180, never over launched: the share if every project we could not read was inactive. null when reachedDay180 is 0.",
					},
					activeShareCeiling: {
						type: "number",
						nullable: true,
						description:
							"active plus couldStillPass, over reachedDay180. The true share lies between floor and ceiling: give both.",
					},
					tooEarly: { type: "integer" },
					launchedBeforeSoroban: { type: "integer" },
					launchedPeriodUnknown: { type: "integer" },
					notLaunched: { type: "integer" },
					launchUnknown: { type: "integer" },
					launchedSameTeamAsAnother: {
						type: "integer",
						description:
							"Of launched, rows another cohort row's team or issuer made (sameTeamAs): count teams by leaving them out.",
					},
					scfAwardedUsd: {
						type: "object",
						description:
							"SCF money awarded (scfTotalAwardedUsd) to the group's launches, in all and by day-180 reading. A floor: an award with no amount adds nothing.",
						properties: {
							launched: { type: "number" },
							active: { type: "number" },
							oneSignalKind: { type: "number" },
							noActivitySeen: { type: "number" },
							couldNotCheck: { type: "number" },
							tooEarly: { type: "number" },
							noLaunchDay: { type: "number" },
						},
					},
				},
			},
			CohortRetentionRow: {
				type: "object",
				description:
					"One group, cut and value of the day-180 breakdown (meta.definitions.retentionTable).",
				properties: {
					group: {
						type: "string",
						description:
							"SCF-funded, Everyone else, or All projects (the two together).",
					},
					cut: {
						type: "string",
						description:
							"What the group is split by; all is the whole group. Never add rows of different cuts.",
					},
					value: { type: "string" },
					launched: {
						type: "integer",
						description: "Launched on or after 2024-02-20.",
					},
					withLaunchDay: {
						type: "integer",
						description:
							"Of those, launches with a day of their own: the only ones day 180 can be placed for.",
					},
					reachedDay180: {
						type: "integer",
						description: "Of those, day 210 has passed.",
					},
					active: {
						type: "integer",
						description: "Two or more independent signal kinds in the window.",
					},
					oneSignalKind: { type: "integer" },
					noActivitySeen: { type: "integer" },
					couldNotCheck: { type: "integer" },
					activeNotCountingScf: {
						type: "integer",
						description:
							"Active with SCF awards and tranches left out as a signal.",
					},
					bothReadable: {
						type: "integer",
						description:
							"Reached day 180 with data for both code and on-chain activity.",
					},
					activeOfBoth: {
						type: "integer",
						description: "Of bothReadable, how many were active.",
					},
					activeShareOfBoth: {
						type: "number",
						nullable: true,
						description:
							"activeOfBoth over bothReadable, a fraction of 1 to three places: the share among projects we could read on both code and chain. Its denominator is that smaller group, so it can sit outside activeShareFloor to activeShareCeiling; quote it as that group's rate. null when bothReadable is 0.",
					},
					activeShareFloor: {
						type: "number",
						nullable: true,
						description:
							"active over reachedDay180: the share if every project we could not read was inactive. null when reachedDay180 is 0.",
					},
					activeShareCeiling: {
						type: "number",
						nullable: true,
						description:
							"active plus couldStillPass, over reachedDay180: the share if every project we could not rule out was active. The true share lies between floor and ceiling.",
					},
					couldStillPass: {
						type: "integer",
						description:
							"Not shown active, and we could not see enough to say no.",
					},
					smallGroup: {
						type: "boolean",
						description:
							"true when reachedDay180 is under 20: give this row's counts and not its shares, which move a long way on one project.",
					},
					eventsBarMet: {
						type: "integer",
						description:
							"At least 1,000 on-chain events in the window, the team left out.",
					},
					eventsBarChecked: {
						type: "integer",
						description: "How many that bar could be checked for.",
					},
					outsideCallerInWindow: {
						type: "integer",
						description:
							"Past day 180, with an account outside the team calling inside the window (day180OutsideCaller in the window).",
					},
					outsideCallerEdgeMonthOnly: {
						type: "integer",
						description:
							"Past day 180, whose only outside caller is in a month the window covers in part (day180OutsideCaller edge month only).",
					},
					outsideCallerNoneInWindow: {
						type: "integer",
						description:
							"Past day 180, read with no outside caller inside the window (day180OutsideCaller none in the window).",
					},
					outsideCallerCouldNotCheck: {
						type: "integer",
						description:
							"Past day 180, with a chain block and no reading of outside callers (day180OutsideCaller could not check).",
					},
					eventsBarNotMetOutsideCallerInWindow: {
						type: "integer",
						description:
							"Under the 1,000-event bar (not met) and still called by an outside account inside the window.",
					},
					activeSlugs: {
						type: "array",
						items: { type: "string" },
						description:
							"The projects counted in active. Absent with slugs=false.",
					},
					slugs: {
						type: "array",
						items: { type: "string" },
						description:
							"The launched projects in this row. Absent with slugs=false.",
					},
				},
			},
			CohortHackathonEvent: {
				type: "object",
				description:
					"One hackathon, contest or reward programme with a Stellar prize or track (meta.definitions.hackathonEvents).",
				properties: {
					id: { type: "string", description: "Use it as ?event=." },
					name: { type: "string" },
					kind: {
						type: "string",
						description: "What kind of event, in words.",
					},
					organiser: cs("Who ran it."),
					start: cd("First day."),
					end: cd("Last day, or the day results went out."),
					place: cs("Where; null for online or not stated."),
					prizeAsStated: cs("The Stellar prize, in the organiser's words."),
					onPublicApi: {
						type: "boolean",
						description:
							"Its entries are also on the public hackathon API (GET /api/hackathons). false says only that; the event still took place.",
					},
					winnersPublished: {
						type: "string",
						enum: [...PUBLISHED],
						description:
							"no: we looked and the organiser publishes none. could not check: the page refused or is gone.",
					},
					entryListPublished: { type: "string", enum: [...PUBLISHED] },
					entriesStated: ci(
						"The organiser's own count; null when it gives none.",
					),
					entriesNamed: {
						type: "integer",
						description: "Entries we can name: its rows in table=entries.",
					},
					winnersNamed: { type: "integer" },
					projectsMatched: {
						type: "integer",
						description: "Listed projects tied to an entry here.",
					},
					url: cs("The organiser's, platform's or SDF's page."),
					note: cs("What is partial or could not be read."),
				},
			},
			CohortHackathonEntry: {
				type: "object",
				description:
					"One entry at one event; two rows when it is tied to two projects (meta.definitions.hackathonEntries).",
				properties: {
					slug: cs("The listed project it is tied to; null when tied to none."),
					project: cs("That project's name."),
					status: {
						type: "string",
						nullable: true,
						enum: [...RESOLVABLE_PROJECT_STATUSES, null],
						description:
							"The tied project's status in this snapshot; null when tied to none.",
					},
					scfAwarded: cb(
						"The tied project has an SCF award on record; null when tied to none.",
					),
					firstScfAward: cd(
						"The tied project's first SCF award; null with no award or no project.",
					),
					scfAwardAfterEntry: cb(
						"true: the tied project's first SCF award came after this event ended. false: it has no award, or one on or before that day. null: tied to no project, or the event has no end day.",
					),
					eventId: { type: "string" },
					event: { type: "string", description: "The event's name." },
					endedAt: cd("When the event ended."),
					name: { type: "string", description: "The entry's own name." },
					basis: {
						type: "string",
						nullable: true,
						enum: [...COHORT_ENTRY_BASES, null],
						description:
							"product: the entry is this project. team: the project's own organisation entered another product. null: tied to no project.",
					},
					placement: cs("Placement, in the organiser's words."),
					winner: cb(
						"The results name it; false when results are published and do not; null when no results are published.",
					),
					prizeUsd: {
						type: "number",
						nullable: true,
						description:
							"Only where a dollar amount is written for this entry.",
					},
					prizeAsStated: cs("The prize, in the organiser's words."),
					url: cs("The entry's own page."),
					evidenceUrl: cs("What ties it to the project."),
				},
			},
			CohortMonth: {
				type: "object",
				description:
					"One project's month (meta.definitions.months). null: we could not see it. 0: read, and none.",
				properties: {
					slug: { type: "string" },
					month: { type: "string", description: "YYYY-MM." },
					partial: {
						type: "boolean",
						description: "The month was not over at the read.",
					},
					commits: ci("Commits on its repositories' default branches."),
					activeRepos: ci("Repositories with a commit."),
					releases: ci("GitHub releases."),
					packageVersions: ci("Versions published to npm, crates.io or PyPI."),
					npmDownloads: ci(
						"npm's own download counter, build servers included.",
					),
					contractEvents: ci(
						"Events of its own contracts and asset, from any caller.",
					),
					contractEventsIsFloor: cb(
						"The count stopped at a cap: the real figure is higher.",
					),
					outsideCaller: cb(
						"An account outside the team sent a transaction that made an event; null when not checked.",
					),
					outsideCallerTx: cs("The transaction that shows it."),
					accountOps: ci(
						"Operations of its own accounts, from 2025-10 on. A payment from outside the team worth under one US cent is not counted in the months after the account's newest other operation; earlier months may include such payments.",
					),
					accountOpsIsFloor: cb(
						"The count stopped at a cap: the real figure is higher.",
					),
					tvlUsd: ci("Month-end value locked on Stellar, DefiLlama."),
					scfAwards: ci("SCF awards decided that month."),
					hackathonEntries: ci("Hackathon entries, by the event's end."),
				} satisfies Record<(typeof MONTH_FIELDS)[number], unknown>,
			},
			CohortBuildAward: {
				type: "object",
				properties: {
					round: { type: "integer" },
					budgetUsd: { type: "number" },
					schedule: {
						type: "string",
						nullable: true,
						description:
							"thirds (rounds 30 to 40, inferred from paid shares) or four-tranche (rounds 41 on, the Handbook's).",
					},
					paidShare: {
						type: "number",
						nullable: true,
						description:
							"Share SCF reports paid; null when the page's figures do not split exactly.",
					},
					mainnetTranchePaid: { type: "boolean", nullable: true },
				},
			},
			CohortJourneyEvent: {
				type: "object",
				properties: {
					date: {
						type: "string",
						description:
							"YYYY-MM-DD, or YYYY-MM when only the month is known; for a window, the earliest.",
					},
					datePrecision: {
						type: "string",
						description:
							"day, month, quarter (only the quarter is known), window (between date and dateUpper) or by (no later than date).",
					},
					dateUpper: {
						type: "string",
						nullable: true,
						description: "For a window: the latest the event can be.",
					},
					stage: {
						type: "string",
						description: `One of ${Object.keys(JOURNEY_STAGES).join(", ")} (meta.stages). A launched event is not by itself the launch we count: that is summary.launchDate.`,
					},
					event: { type: "string" },
					detail: { type: "string", nullable: true },
					evidenceUrl: {
						type: "string",
						nullable: true,
						description:
							"The record the event was read from; null for computed day-180 rows and the few with no stable link.",
					},
					source: {
						type: "string",
						description:
							"Where the event was read, in words: a registry, a store, SCF's pages, GitHub, the ledger, a web archive capture.",
					},
					strength: {
						type: "string",
						description:
							"strong, medium, labelled, weaker or derived (meta.strengths).",
					},
					basis: { type: "string", description: "How the date was set." },
				},
			},
			CohortLaunchSplit: {
				type: "object",
				properties: {
					projects: { type: "integer" },
					launchBasis: {
						type: "object",
						description:
							"Launch evidence: on chain, announced, product, a planned date only, none.",
						properties: {
							onChain: { type: "integer" },
							announced: { type: "integer" },
							product: { type: "integer" },
							plannedOnly: { type: "integer" },
							none: { type: "integer" },
						},
					},
					day180TwoSignals: {
						type: "object",
						description: "Day 180 by SDF's plan definition (the headline).",
						properties: {
							active: { type: "integer" },
							oneSignalKind: { type: "integer" },
							noActivitySeen: { type: "integer" },
							couldNotCheck: { type: "integer" },
							tooEarly: { type: "integer" },
							noLaunchDate: { type: "integer" },
						},
					},
					day180: {
						type: "object",
						description: "Day 180 by our reading (one signal).",
						properties: {
							activitySeen: { type: "integer" },
							noActivitySeen: { type: "integer" },
							couldNotCheck: { type: "integer" },
							tooEarly: { type: "integer" },
							noLaunchDate: { type: "integer" },
						},
					},
					confidence: {
						type: "object",
						properties: {
							high: { type: "integer" },
							medium: { type: "integer" },
							low: { type: "integer" },
						},
					},
				},
			},
			CohortLaunchTiming: {
				type: "object",
				description:
					"Past day 180, split three ways by launchBeforeFirstAward (true, false, null): read = operating state read, operating = of those read.",
				properties: {
					group: { type: "string" },
					pastDay180: { type: "integer" },
					read: { type: "integer" },
					operating: { type: "integer" },
				},
			},
			CohortCallerBands: {
				type: "object",
				description:
					"Projects by distinct non-team callers in 90 days; notMeasured = no callers read.",
				properties: {
					measured: { type: "integer" },
					notMeasured: { type: "integer" },
					bands: {
						type: "array",
						items: {
							type: "object",
							properties: {
								band: { type: "string" },
								projects: { type: "integer" },
							},
						},
					},
				},
			},
			CohortOperatingGroup: {
				type: "object",
				description:
					"Operating now in one group, overall and split by whether operating can be observed (an on-chain id or app). Compare groups within the same column.",
				properties: {
					group: { type: "string" },
					projects: { type: "integer" },
					operating: { type: "integer" },
					observable: {
						type: "object",
						properties: {
							projects: { type: "integer" },
							operating: { type: "integer" },
						},
					},
					notObservable: {
						type: "object",
						properties: {
							projects: { type: "integer" },
							operating: { type: "integer" },
						},
					},
				},
			},
			CohortError: {
				type: "object",
				description:
					"Every cohort error: one line saying what is wrong, and where it helps, what to send instead. A 400 or 404 carries the X-Cohort-Built-At header of the build it was checked against.",
				required: ["error", "start"],
				properties: {
					error: { type: "string" },
					start: {
						type: "string",
						description:
							"Where to start again: GET /api/cohort lists every endpoint.",
					},
					hint: { type: "string", description: "How to put it right." },
					validParams: {
						type: "array",
						items: { type: "string" },
						description: "On an unknown parameter: the ones this call takes.",
					},
					validValues: {
						type: "array",
						items: { type: "string" },
						description: "On an unknown value: the ones the parameter takes.",
					},
					unknownSlugs: {
						type: "array",
						items: { type: "string" },
						description: "On a 404: the slugs the snapshot does not hold.",
					},
					notInOurMap: {
						type: "array",
						items: { type: "string" },
						description:
							"On a CSV id lookup: well-formed ids we do not hold. Not a statement that they do not exist.",
					},
					malformedIds: {
						type: "array",
						items: { type: "string" },
						description:
							"On a CSV id lookup: ids that are not a Stellar id at all, as they were sent.",
					},
					endpoints: {
						type: "array",
						items: { type: "string" },
						description: "On an unknown path: the cohort endpoints.",
					},
				},
			},
			CohortDefinitions: {
				type: "object",
				description: "What each term means.",
				properties: Object.fromEntries(
					Object.keys(COHORT_DEFINITIONS).map((k) => [k, { type: "string" }]),
				),
			},
			CohortMeta: {
				type: "object",
				description:
					"What an answer says about itself. endpoints, sources and the whole cannotSee list are served by GET /api/cohort and GET /api/cohort/retention only; other answers carry the limits of their own rows, if any, and point to the start page.",
				properties: {
					partnerOnly: { type: "boolean" },
					start: {
						type: "string",
						description: "Where every field, limit and source is explained.",
					},
					endpoints: {
						type: "object",
						description:
							"A short note on each cohort endpoint: what it answers and its parameters.",
						additionalProperties: { type: "string" },
					},
					asOf: {
						type: "string",
						description:
							"The day the directory statuses and SCF's payments were read: the headline date. Launch ages, operating readings and some dates run to launchAgesCountedTo, and a few sources were read later still; asOfDates gives each source's read day.",
					},
					launchAgesCountedTo: {
						type: "string",
						description: "The date launch ages (past day 180) are counted to.",
					},
					asOfDates: {
						type: "object",
						description:
							"When each kind of reading was made: the snapshot mixes dates (statuses, SCF awards and paid totals, operating and day-180 readings, on-chain events, commits, stores, the product probe, toml networks, callers, archive captures, the incident record).",
						additionalProperties: { type: "string" },
					},
					builtAt: { type: "string", format: "date-time" },
					apiVersion: {
						type: "string",
						description:
							"The API version this answer was built with. Counts are comparable across answers only on the same version; the changelog says what changed between two.",
					},
					sources: { type: "array", items: { type: "string" } },
					cannotSee: {
						type: "array",
						items: { type: "string" },
						description:
							"What the data cannot see. Absence of a reading is never inactivity.",
					},
				},
			},
		},
	},
};

/** GET /api/cohort/openapi.json: the cohort operations alone, with the
 * schemas they use, for a partner's agents and code generators. */
// An operation that takes format=csv also answers text/csv: say so.
function withCsv(item: unknown): unknown {
	const get = (item as { get?: Record<string, unknown> }).get;
	const params = (get?.parameters ?? []) as { name?: string }[];
	if (!get || !params.some((x) => x.name === "format")) return item;
	const responses = get.responses as Record<
		string,
		{ content?: Record<string, unknown> }
	>;
	return {
		...(item as object),
		get: {
			...get,
			responses: {
				...responses,
				"200": {
					...responses["200"],
					content: {
						...responses["200"].content,
						"text/csv": {
							schema: {
								type: "string",
								description:
									"With format=csv: one header line, then one record per row (a quoted cell can hold a line break).",
							},
						},
					},
				},
			},
		},
	};
}
export const cohortSpec: OpenAPISpec = {
	...partnerSpec,
	// these operations use nullable and no 3.1-only keyword: say so, so a
	// code generator reads them by the rules they were written to
	openapi: "3.0.3",
	info: {
		version: VERSION,
		contact: partnerSpec.info.contact,
		title: "Stellar Light cohort data",
		description:
			"Launch, retention, SCF and on-chain data on Stellar projects, for named partners. Start at GET /api/cohort. A field marked nullable that lists its values can also be null: the list names the values it takes when it is known.",
	},
	tags: partnerSpec.tags.filter((t) => t.name === "Partner-only"),
	paths: Object.fromEntries(
		Object.entries(partnerSpec.paths)
			.filter(([p]) => p in COHORT_ENDPOINTS)
			.map(([p, item]) => [p, withCsv(item)]),
	),
	components: {
		securitySchemes: partnerSpec.components.securitySchemes,
		schemas: Object.fromEntries(
			Object.entries(
				partnerSpec.components.schemas as Record<string, unknown>,
			).filter(([k]) => k.startsWith("Cohort") || k === "ErrorResponse"),
		),
	},
};
