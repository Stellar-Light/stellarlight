/**
 * Public read-only Stellar builders endpoint.
 *
 *   GET /api/builders
 *   GET /api/builders?q=soroban
 *   GET /api/builders?location=Lagos
 *
 * Returns curated Stellar builder profiles (synced from Stellar Passport).
 * Used by the Stellar Scout SKILL.md so AI agents can answer
 * teammate-matching questions like "show me Stellar devs in Lagos who've
 * worked on Soroban".
 */

import { type NextRequest, NextResponse } from "next/server";
import {
	applyBuilderNameOverride,
	handleForName,
	nameCandidatesFor,
} from "@/data/builder-name-overrides";
import { isGoneBuilderLogin } from "@/data/gone-builder-logins";
import { apiError } from "@/lib/api-error";
import { logApiHit } from "@/lib/api-usage";
import {
	type BuilderLike,
	builderCodeActivity,
	loginIn,
} from "@/lib/builder-code";
import {
	type BuilderCodeEvidence,
	type BuilderProject,
	type BuilderRow,
	codeDerivedBuilderRow,
	emptyOnStellar,
	isHandleQuery,
	onStellarBlock,
	SKILL_HINT,
} from "@/lib/builder-code-derived";
import {
	admitByCodeLanguage,
	CODE_EVIDENCE_CAP,
	languageCandidates,
} from "@/lib/builder-code-language";
import { BUILDER_SYNONYMS } from "@/lib/builder-vocabulary";
import {
	DEFAULT_READ_TIMEOUT_MS,
	degradedRead,
	degradedWarning,
	isDegraded,
	partialFor,
	REQUEST_READ_BUDGET_MS,
	withReadDeadline,
	withReadTimeout,
} from "@/lib/degraded-read";
import { readContributorBuilds } from "@/lib/hackathon-build-contributors";
import { clampLimit, parseFields, pickFields } from "@/lib/http-params";
import { PUBLIC_BUILDERS } from "@/lib/integrations/stellar-passport";
import { matchModeMeta } from "@/lib/match-mode";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import { getPayloadSafe } from "@/lib/payload-client";
import { NOT_GONE } from "@/lib/repo-grade";
import { findPeopleByName } from "@/lib/sdf-people";
import { serverTiming } from "@/lib/server-timing";

// sls-089: reads that only decorate served rows. Their failure leaves the
// page partial but its total known; any other failed read nulls the total.
const ROW_DECORATION_READ =
	/^builders (code evidence|on-Stellar activity|hackathon builds|collection count)/;
const withBuildersPartial = partialFor(
	(read) => !ROW_DECORATION_READ.test(read),
);

export const dynamic = "force-dynamic";
// The caller gives up at 10 s; a request still working past 20 s is a
// stall, and finishing it helps nobody.
export const maxDuration = 20;
export const revalidate = 300;

// BuilderRow / BuilderMatch / BuilderCodeEvidence / BuilderProject + SKILL_HINT
// + isHandleQuery + codeDerivedBuilderRow live in @/lib/builder-code-derived — a
// Next.js route.ts may only export HTTP handlers + route config, so those helpers
// can't be exported from here (it breaks `next build`).

// Region umbrella → the free-text country values builder profiles actually
// carry. Directory coverage note (sls-010): Argentina/Mexico/Peru/Venezuela
// currently have zero profiles — a Passport-sync gap, not a filter bug —
// but they stay in the maps so profiles match as soon as they exist.
const REGION_LOCATIONS: Record<string, string[]> = {
	latam: [
		"brazil",
		"mexico",
		"argentina",
		"colombia",
		"chile",
		"peru",
		"costa rica",
		"venezuela",
		"ecuador",
		"uruguay",
		"bolivia",
		"guatemala",
	],
	"latin america": [
		"brazil",
		"mexico",
		"argentina",
		"colombia",
		"chile",
		"peru",
		"costa rica",
		"venezuela",
		"ecuador",
		"uruguay",
		"bolivia",
		"guatemala",
	],
	africa: [
		"nigeria",
		"kenya",
		"ghana",
		"south africa",
		"uganda",
		"tanzania",
		"egypt",
		"morocco",
		"rwanda",
	],
	asia: [
		"india",
		"philippines",
		"indonesia",
		"vietnam",
		"singapore",
		"japan",
		"korea",
		"thailand",
		"pakistan",
		"bangladesh",
	],
	europe: [
		"germany",
		"france",
		"spain",
		"portugal",
		"italy",
		"united kingdom",
		"uk",
		"netherlands",
		"poland",
		"ukraine",
		"switzerland",
	],
};

// sls-010: the `q` filter was strict-literal substring, so a payments-relevant
// profile ("boleto/PIX infra", "remittances") didn't match q="payments". Expand
// each query token to a small set of high-precision synonyms + a plural/singular
// stem, then match if ANY expanded form is present — so concepts match by
// meaning, not exact spelling. Mirrors the synonym expansion projects-search has.
function expandBuilderTerm(t: string): string[] {
	const out = new Set<string>([t]);
	// plural/singular stem (payments↔payment, wallets↔wallet)
	if (t.length > 3 && t.endsWith("s")) out.add(t.slice(0, -1));
	else if (t.length > 2) out.add(`${t}s`);
	for (const s of BUILDER_SYNONYMS[t] ?? []) out.add(s);
	return [...out];
}

// A zero-result query that looks like a specific PERSON lookup (2–4 all-letter
// tokens, none a skill/tech term). This index only carries GitHub-contributor
// builder profiles from Stellar Passport — SDF team members and ecosystem
// leadership (e.g. a VP of Ecosystem) are not "builders" in that sense and
// won't appear here, so a name lookup must be routed to where people/authorship
// live (/api/research) instead of getting a generic "broaden your filter".
function looksLikePersonName(query: string): boolean {
	const toks = query.split(/\s+/).filter(Boolean);
	if (toks.length < 2 || toks.length > 4) return false;
	if (!toks.every((t) => /^[\p{L}.'-]+$/u.test(t))) return false;
	return !toks.some((t) => BUILDER_SYNONYMS[t] || SKILL_HINT.has(t));
}

// The FULL query-param vocabulary this endpoint honors. Anything else 400s —
// see the unknown-param rejection below.
const SUPPORTED_PARAMS = [
	"q",
	"skill",
	"tech",
	"location",
	"limit",
	"offset",
	"fields",
] as const;

/** Every bounded read in this request shares one budget, so a stalled
 * database answers as a partial page or a 503 by about 6 s instead of
 * holding the caller to its own deadline (2026-10-03). */
export function GET(req: NextRequest) {
	return withReadDeadline(REQUEST_READ_BUDGET_MS, () => handle(req));
}

async function handle(req: NextRequest) {
	const startedAt = Date.now();
	const sp = req.nextUrl.searchParams;
	// Strict unknown-param rejection (sls-040 / #521): `?scfTier=high` (and any
	// other unsupported key) was silently ignored — the caller got the full
	// unfiltered roster while believing they'd filtered it. No SCF-tier data
	// exists on builder profiles (the never-populated `scfTier` response field
	// was removed in 1.7.19), so the honest contract is a machine-readable 400
	// naming the supported vocabulary — mirroring the strict-reject pattern
	// leaderboard uses for sort/range.
	const unknownParams = [...new Set(sp.keys())].filter(
		(k) => !(SUPPORTED_PARAMS as readonly string[]).includes(k),
	);
	if (unknownParams.length) {
		return NextResponse.json(
			{
				error: `Unsupported query parameter(s): ${unknownParams.join(", ")}. This endpoint does not filter by them (no SCF-tier/award data exists on builder profiles: a project's award history lives on /api/projects/search rows).`,
				supportedParams: SUPPORTED_PARAMS,
			},
			{ status: 400 },
		);
	}
	// `skill`/`tech` alias `q` — the free-text filter below already searches
	// bio + role + projects, which is exactly "find a builder who's done X".
	// Agents commonly pass the tech under `skill`; without this it was dropped.
	const q = (sp.get("q") ?? sp.get("skill") ?? sp.get("tech"))
		?.toLowerCase()
		.trim();
	const location = sp.get("location");
	const limit = clampLimit(sp.get("limit"), 50, 200);
	const fieldsWanted = parseFields(sp.get("fields"));
	const offset = Math.max(Number(sp.get("offset") || "0") || 0, 0);

	const payload = await getPayloadSafe();
	let builders: BuilderRow[] = [];
	let totalMatching = 0;
	// Every backend read below that fails or times out adds ONE line here
	// (degraded-read.ts) and the page is served from whatever did load.
	// Before this a failed read was a quiet 200 with 0 rows — 13 of 100 login
	// lookups under the 2026-09-14 eval load — which an agent reads as "no
	// such builder" and the eval read as a miss.
	const warnings: string[] = [];
	const rawByLogin = new Map<string, Record<string, unknown>>();

	if (!payload)
		warnings.push(degradedWarning("builders roster", "no database handle"));
	if (payload) {
		try {
			// biome-ignore lint/suspicious/noExplicitAny: Payload Where type is awkward
			// Public profiles only: a private one is never listed, counted or
			// searched (the field holds public or private, never "hidden").
			const where: any = { ...PUBLIC_BUILDERS };
			if (location) {
				// Region umbrellas → country vocabulary (sls-010): profile locations
				// are free-text country/city strings, so "Latin America" matched
				// nothing even with 18 LatAm profiles present. Mirror of the
				// region synonyms /api/projects/search ships.
				// F1: common non-English country spellings normalize before matching
				// (free-text profile locations store the English form).
				const LOCATION_ALIASES: Record<string, string> = {
					"south america": "latam", // F2: umbrella alias (audit: honest-0 miss)
					"central america": "latam",
					brasil: "brazil",
					méxico: "mexico",
					españa: "spain",
					deutschland: "germany",
				};
				const locNorm =
					LOCATION_ALIASES[location.trim().toLowerCase()] ??
					location.trim().toLowerCase();
				const regionCountries = REGION_LOCATIONS[locNorm];
				if (regionCountries) {
					where.or = regionCountries.map((c) => ({ location: { like: c } }));
				} else {
					where.location = { like: locNorm };
				}
			}

			// Value form (not the surrounding catch): a failed roster read still
			// lets the code-derived owner rung below answer a handle query.
			const roster = await degradedRead(
				"builders roster",
				() =>
					payload.find({
						collection: "builders",
						where,
						// limit 0 = every eligible profile (#1915). A fixed 300 counted,
						// paged and q-searched the newest 300 of 401 while the label
						// said full set: the oldest were reachable only by a location
						// filter. counts.total below is this set, under this `where`.
						// ponytail: one read of the whole set per request (about 400
						// rows, CDN-cached); page in the DB for the unfiltered listing
						// if the collection grows past a few thousand.
						limit: 0,
						depth: 0,
						sort: "-is_featured",
						// Only what the rows and the page's onStellar join read.
						select: {
							github_username: true,
							display_name: true,
							bio: true,
							role_title: true,
							location: true,
							website_url: true,
							twitter_handle: true,
							avatar_url: true,
							is_featured: true,
							projects: true,
							contributions: true,
						},
					}),
				{ docs: [] as unknown[] },
				DEFAULT_READ_TIMEOUT_MS,
			);
			if (roster.warning) warnings.push(roster.warning);
			const result = roster.value;

			// Raw docs by login: the page-level onStellar join needs the Passport
			// repo declarations + the contributor pass (builders.contributions),
			// which the mapped BuilderRow deliberately does not carry.
			for (const d of result.docs as unknown as Array<
				Record<string, unknown>
			>) {
				const login = String(d.github_username ?? "");
				if (login) rawByLogin.set(login.toLowerCase(), d);
			}
			builders = (
				result.docs as Array<{
					github_username: string;
					display_name?: string;
					bio?: string;
					role_title?: string;
					location?: string;
					website_url?: string;
					twitter_handle?: string;
					avatar_url?: string;
					is_featured?: boolean;
					projects?: BuilderProject[];
				}>
			).map((b) => {
				// Overlay a curated real name when the stored profile is thin (a
				// GitHub-derived builder falls back to their bare handle), so the
				// person is findable by the name humans use — not only their handle.
				const named = applyBuilderNameOverride({
					githubUsername: b.github_username,
					displayName: b.display_name ?? b.github_username,
					bio: b.bio ?? null,
				});
				return {
					githubUsername: b.github_username,
					displayName: named.displayName,
					bio: named.bio,
					roleTitle: b.role_title ?? null,
					location: b.location ?? null,
					websiteUrl: b.website_url ?? null,
					twitterHandle: b.twitter_handle ?? null,
					avatarUrl: b.avatar_url ?? null,
					isFeatured: !!b.is_featured,
					projectCount: (b.projects ?? []).length,
					projects: b.projects ?? [],
					url: `https://stellarlight.xyz/builders/${b.github_username}`,
					match: null,
					codeEvidence: null,
					onStellar: null,
					hackathonBuilds: null,
				};
			});

			// Free-text filter across bio + role + projects — done in-memory so
			// we don't need full-text indexes in the DB. sls-041: while filtering,
			// record WHERE each token hit (field + literal term + project) so a
			// row carries its own match provenance instead of presenting a bio
			// mention as if it were verified experience.
			// The repos that admitted a code-language row become its codeEvidence
			// only once the code-evidence read below succeeds, so a failed read
			// leaves every row null alike.
			const admittedBy = new Map<string, BuilderCodeEvidence[]>();
			if (q) {
				const tokens = q.split(/\s+/).filter(Boolean);
				// A query token that IS a primary language in the repo index admits
				// the builders who OWN such a repo, even when their profile prose
				// never says the word. Measured 2026-09-05: ?q=rust returned 8 rows
				// while 40 of the 170 served carry "Rust" in onStellar.languages —
				// "who are experienced Rust Soroban devs" missed most of them.
				// The match is EXACT and case-insensitive, via GitHub's own casing
				// (languageCandidates). `primaryLanguage: { like: t }` was a
				// SUBSTRING test, so `java` matched every JavaScript repo: the page
				// filled with rows the exact check below discards and the real Java
				// owners fell off the end. 1-char tokens are skipped rather than
				// flooding the net (so q="c" stays prose-only).
				const langProbes = [...new Set(tokens)]
					.filter((t) => t.length > 1)
					.slice(0, 4);
				const langReposByOwner = new Map<string, Record<string, unknown>[]>();
				if (langProbes.length && builders.length) {
					try {
						// ponytail: paged to LANG_REPO_MAX repos; beyond that the roster
						// is capped and `meta.warnings` says so rather than silently
						// dropping owners. Raise the ceiling if a real query hits it.
						const LANG_PAGE = 500;
						const LANG_REPO_MAX = 2000;
						// biome-ignore lint/suspicious/noExplicitAny: Payload Where type is awkward
						const langWhere: any = {
							and: [
								{ owner: loginIn(builders.map((b) => b.githubUsername)) },
								// A 404 repo must not admit a builder to a language
								// roster — nor be counted in the capped-roster warning.
								NOT_GONE,
								{
									or: langProbes.flatMap((t) =>
										languageCandidates(t).map((v) => ({
											primaryLanguage: { equals: v },
										})),
									),
								},
							],
						};
						let page = 1;
						let read = 0;
						let langTotal = 0;
						for (;;) {
							const lres = await payload.find({
								collection: "repos",
								where: langWhere,
								limit: LANG_PAGE,
								page,
								depth: 0,
								select: {
									owner: true,
									fullName: true,
									url: true,
									primaryLanguage: true,
									stars: true,
									lastCommitAt: true,
									repoScore: true,
								},
							});
							langTotal = lres.totalDocs;
							for (const d of lres.docs as unknown as Array<
								Record<string, unknown>
							>) {
								const k = String(d.owner ?? "").toLowerCase();
								const arr = langReposByOwner.get(k);
								if (arr) arr.push(d);
								else langReposByOwner.set(k, [d]);
							}
							read += lres.docs.length;
							if (
								!lres.docs.length ||
								!lres.hasNextPage ||
								read >= LANG_REPO_MAX
							)
								break;
							page++;
						}
						if (read < langTotal)
							warnings.push(
								`Code-language admission read ${read} of ${langTotal} owned repos matching [${langProbes.join(", ")}] (roster capped at ${LANG_REPO_MAX}): builders whose only repo in that language falls outside the page are missing from these results. Narrow the query or filter by location to shrink the roster.`,
							);
					} catch {
						// best-effort: on failure admission stays prose-only, as before
						warnings.push(
							"Code-language admission could not run (repo index lookup failed): results are prose-only, so builders proven only by an owned repo's language may be missing.",
						);
					}
				}
				builders = builders.filter((b) => {
					const fields: Array<[field: string, text: string]> = [
						// F1: githubUsername is the record's primary key — q must match it
						["githubUsername", b.githubUsername],
						["displayName", b.displayName],
						["bio", b.bio ?? ""],
						["roleTitle", b.roleTitle ?? ""],
						["location", b.location ?? ""],
					];
					const projectTexts = (b.projects ?? []).map(
						(p) =>
							[p, `${p.name} ${p.short_description ?? ""}`.toLowerCase()] as [
								BuilderProject,
								string,
							],
					);
					const matchedFields = new Set<string>();
					const matchedProjects = new Map<string, string | null>();
					const matchedTerms: Record<string, string> = {};
					const code = admitByCodeLanguage(
						tokens,
						langReposByOwner.get(b.githubUsername.toLowerCase()) ?? [],
					);
					let viaCode = false;
					// Each concept must be present (AND across tokens), but a token
					// matches via any of its synonyms/stems (sls-010) — so
					// "payments" also hits a "boleto/PIX/remittance" bio.
					for (const t of tokens) {
						let tokenHit = false;
						for (const v of expandBuilderTerm(t)) {
							for (const [field, text] of fields) {
								if (text.toLowerCase().includes(v)) {
									matchedFields.add(field);
									if (!tokenHit) matchedTerms[t] = v;
									tokenHit = true;
								}
							}
							for (const [p, text] of projectTexts) {
								if (text.includes(v)) {
									matchedFields.add("projects");
									matchedProjects.set(p.name, p.slug ?? null);
									if (!tokenHit) matchedTerms[t] = v;
									tokenHit = true;
								}
							}
						}
						// AND still holds: a token the prose missed is admitted ONLY if
						// it names a language this builder ships in. Anything else
						// (a location, a product word) still has to hit the prose.
						if (!tokenHit) {
							if (!(t in code.terms)) return false;
							viaCode = true;
						}
					}
					if (viaCode) {
						// Provenance for the code path: the evidence is the repo, not
						// the profile — say so, and name the language as INDEXED.
						matchedFields.add("codeEvidence");
						for (const [t, lang] of Object.entries(code.terms))
							matchedTerms[t] ??= lang;
						admittedBy.set(b.githubUsername.toLowerCase(), code.repos);
					}
					b.match = {
						matchedFields: [...matchedFields],
						matchedProjects: [...matchedProjects.entries()].map(
							([name, slug]) => ({ name, slug }),
						),
						matchedTerms,
						basis: viaCode ? "code-language" : "profile-text",
					};
					return true;
				});
			}

			totalMatching = builders.length;
			// Prose hits outrank code-language candidates, so a candidate never
			// pushes a real prose match off the page. Sort is stable, so the DB's
			// -is_featured order survives inside each group.
			if (q)
				builders.sort(
					(a, b) =>
						Number(a.match?.basis === "code-language") -
						Number(b.match?.basis === "code-language"),
				);
			builders = builders.slice(offset, offset + limit);

			// sls-041: repository-backed evidence, fetched ONLY for the returned
			// page — indexed repos owned by each builder's GitHub account that
			// match the query. Kept separate from the profile-text match: the
			// repo/language/last-commit are observable facts, the bio is a claim.
			// [] is a claim ("checked, none"), so a row gets it only once every
			// repo its builder owns has been read; a failed read leaves the row
			// null (could not check) and meta.failedReads names the read.
			if (q && builders.length) {
				const tokens = q.split(/\s+/).filter(Boolean);
				try {
					const byOwner = new Map(
						builders.map((b) => [b.githubUsername.toLowerCase(), b]),
					);
					const rres = await withReadTimeout(
						payload.find({
							collection: "repos",
							where: {
								...NOT_GONE,
								owner: loginIn(builders.map((b) => b.githubUsername)),
							},
							// limit 0 = every repo the page's builders own (at most a page
							// of logins). A fixed 300 cut a page that owned more, and a
							// builder past the cut read [] without being checked.
							limit: 0,
							depth: 0,
							select: {
								fullName: true,
								owner: true,
								url: true,
								description: true,
								topics: true,
								primaryLanguage: true,
								stars: true,
								lastCommitAt: true,
								repoScore: true,
							},
						}),
						DEFAULT_READ_TIMEOUT_MS,
					);
					// Every repo each builder owns was read: from here [] is a checked
					// "none". A code-language row starts from the repos that admitted it.
					for (const b of builders)
						b.codeEvidence = [
							...(admittedBy.get(b.githubUsername.toLowerCase()) ?? []),
						];
					for (const d of rres.docs as unknown as Array<
						Record<string, unknown>
					>) {
						const ownerKey = String(d.owner ?? "").toLowerCase();
						const holder = byOwner.get(ownerKey);
						if (!holder?.codeEvidence) continue;
						const hay = [
							d.fullName,
							d.description,
							Array.isArray(d.topics) ? (d.topics as unknown[]).join(" ") : "",
							d.primaryLanguage,
						]
							.map((x) => String(x ?? ""))
							.join(" ")
							.toLowerCase();
						const hits = tokens.some((t) =>
							expandBuilderTerm(t).some((v) => hay.includes(v)),
						);
						if (!hits || holder.codeEvidence.length >= CODE_EVIDENCE_CAP)
							continue;
						const full = String(d.fullName ?? "");
						// already seeded by the code-language admission above
						if (holder.codeEvidence.some((e) => e.fullName === full)) continue;
						holder.codeEvidence.push({
							fullName: full,
							url: (d.url as string) ?? null,
							primaryLanguage: (d.primaryLanguage as string) ?? null,
							stars: typeof d.stars === "number" ? d.stars : 0,
							lastCommitAt: (d.lastCommitAt as string) ?? null,
							repoScore: typeof d.repoScore === "number" ? d.repoScore : 0,
						});
					}
				} catch (e) {
					// rows this read could not check keep codeEvidence null, never []
					warnings.push(degradedWarning("builders code evidence", e));
				}
			}

			// P2 (builders-by-name): the builders collection is Stellar-Passport
			// only, so a prolific GitHub contributor with indexed Stellar repos but
			// no Passport profile (e.g. `kalepail` — passkey-kit, kale-sc, …)
			// returned a bare 0 — and a single-token login doesn't even trip the
			// person-lookup steer. When a handle-shaped query matched NO profile
			// but IS an indexed repo owner, synthesize ONE builder row from repo
			// OWNERSHIP: code evidence (observable facts), never fuzzy (exact owner
			// login), clearly marked basis "repo-owner" (not a Passport profile,
			// so bio/roleTitle stay null). Skill/topic queries never reach here —
			// they either matched profiles above or aren't handle-shaped.
			// Resolve q to a GitHub handle: a handle-shaped query IS one; a curated
			// real name ("tyler van der hoeven") reverse-resolves to its handle
			// ("kalepail"), so a builder with only a code-derived (handle-named)
			// profile is still findable by the name humans use.
			const derivedHandle = q
				? isHandleQuery(q)
					? q
					: handleForName(q)
				: null;
			// A login GitHub no longer has is not rebuilt from the repos it
			// used to own (src/data/gone-builder-logins.ts).
			if (
				q &&
				!location &&
				totalMatching === 0 &&
				derivedHandle &&
				!isGoneBuilderLogin(derivedHandle)
			) {
				// Exact and case-insensitive (loginIn): q="kale" never becomes owner
				// kalepail. Every repo the login owns, not a newest-first window: the
				// top 5 by repoScore below needs all of them.
				const owned = await degradedRead(
					"builders code-derived owner lookup",
					() =>
						payload.find({
							collection: "repos",
							where: { ...NOT_GONE, owner: loginIn([derivedHandle]) },
							limit: 0,
							depth: 0,
							select: {
								fullName: true,
								owner: true,
								url: true,
								primaryLanguage: true,
								stars: true,
								lastCommitAt: true,
								repoScore: true,
								projectSlug: true,
								projectName: true,
							},
						}),
					{ docs: [] as unknown[] },
					DEFAULT_READ_TIMEOUT_MS,
				);
				if (owned.warning) warnings.push(owned.warning);
				const mine = (
					owned.value.docs as unknown as Array<Record<string, unknown>>
				).filter((d) => String(d.owner ?? "").toLowerCase() === derivedHandle);
				const row = codeDerivedBuilderRow(derivedHandle, mine);
				if (row) {
					builders = [row];
					totalMatching = 1;
				}
			}
		} catch (e) {
			// Every read above is wrapped; this is the filter/sort pass throwing
			// on a data-shape surprise — still an incomplete page, still said.
			warnings.push(degradedWarning("builders search", e));
		}

		// onStellar — what each RETURNED builder has actually shipped, from the
		// repos we index: the same join the /builders/[username] page renders
		// (owned repos + Passport-declared repos + the contributor pass + a
		// project whose GitHub org IS the person). Query-independent and on
		// every row, unlike `codeEvidence` (query-scoped) and `projects`
		// (Passport-declared). Before this, the unfiltered listing — the call
		// Raven makes 450+ times a week — read projectCount 0 / codeEvidence
		// null on every row: an empty ecosystem. Page-scoped (≤ limit rows),
		// best-effort: null on failure, never a block of zeros.
		if (builders.length) {
			try {
				const activity = await withReadTimeout(
					builderCodeActivity(
						payload,
						builders.map((b) => {
							const raw = rawByLogin.get(b.githubUsername.toLowerCase());
							return {
								github_username: b.githubUsername,
								projects: (raw?.projects as BuilderLike["projects"]) ?? null,
								contributions:
									(raw?.contributions as BuilderLike["contributions"]) ?? null,
							};
						}),
					),
					DEFAULT_READ_TIMEOUT_MS,
				);
				for (const b of builders) {
					const a = activity.get(b.githubUsername.toLowerCase());
					b.onStellar = a ? onStellarBlock(a) : emptyOnStellar();
				}
				// Order by the activity we just joined. The DB sort is
				// `-is_featured`, and onStellar is computed AFTER it, so until
				// now the roster came back featured-first then effectively
				// arbitrary: a builder with 833 commits in 90 days sat below
				// three with zero, one of whose last commit was a year old
				// (observed 2026-09-03). This endpoint is for finding someone
				// to recruit or collaborate with — it never promised a ranking,
				// but showing an inactive profile above an active one serves
				// that badly when the evidence to order by is already in hand.
				// Featured profiles keep their place at the top; a builder whose
				// activity could not be computed (onStellar null) sorts last
				// rather than being treated as a zero.
				const rank = (b: (typeof builders)[number]) => {
					const o = b.onStellar;
					if (!o) return [-1, -1, -1] as const;
					return [
						o.commits90d ?? 0,
						o.contributedCommits12m ?? 0,
						o.lastCommitAt ? Date.parse(o.lastCommitAt) || 0 : 0,
					] as const;
				};
				// A code-language row is a candidate, not a prose match: it sorts
				// below every prose hit (featured or not), and among themselves by
				// how recently the repo that admitted them was committed to.
				const candidate = (b: (typeof builders)[number]) =>
					b.match?.basis === "code-language";
				const evidenceAt = (b: (typeof builders)[number]) =>
					Date.parse(
						b.codeEvidence?.[0]?.lastCommitAt ??
							b.onStellar?.lastCommitAt ??
							"",
					) || 0;
				builders.sort((x, y) => {
					if (candidate(x) !== candidate(y)) return candidate(x) ? 1 : -1;
					if (candidate(x)) return evidenceAt(y) - evidenceAt(x);
					if (!!y.isFeatured !== !!x.isFeatured) return y.isFeatured ? 1 : -1;
					const a = rank(x);
					const b2 = rank(y);
					return b2[0] - a[0] || b2[1] - a[1] || b2[2] - a[2];
				});
			} catch (e) {
				// leave onStellar null — "could not compute", not "nothing" — and
				// say which read could not compute it
				warnings.push(degradedWarning("builders on-Stellar activity", e));
			}
			// The stored hackathon builds each returned login entered: it owns
			// the repo the submission links, or committed there by the day the
			// event ended (the sync lane's contributors and commits steps).
			// Page-scoped and query-independent like onStellar. The join answers
			// for every login: a list, or null when an entry cannot be ruled
			// out yet. null on every row when the read failed.
			try {
				const hb = await withReadTimeout(
					readContributorBuilds(
						payload,
						builders.map((b) => b.githubUsername),
					),
					DEFAULT_READ_TIMEOUT_MS,
				);
				for (const b of builders)
					b.hackathonBuilds = hb.get(b.githubUsername.toLowerCase()) ?? null;
			} catch (e) {
				warnings.push(degradedWarning("builders hackathon builds", e));
			}
		}
	}

	// An empty page behind a failed read is an outage, not a checked-empty.
	if (isDegraded(warnings) && builders.length === 0) {
		logApiHit({
			req,
			startedAt,
			status: 503,
			endpoint: "/api/builders",
			query: q,
		});
		return apiError({
			status: 503,
			error: "builders read failed",
			advisory: `${warnings.join("; ")}. This is an outage, NOT a claim that no builder matches. Retry after a moment.`,
			retryAfterSeconds: 2,
			startedAt,
		});
	}

	logApiHit({
		req,
		startedAt,
		status: 200,
		endpoint: "/api/builders",
		query: q,
		filters: { location, limit },
	});

	// Distinguish "collection is empty / unseeded" from "this filter matched
	// nothing". The advisory must NOT claim the directory is empty when the
	// collection actually has builders and the query just filtered them all out
	// — agents relay this copy verbatim, so the wrong branch is a false
	// statement about the ecosystem. Gate on the real collection size.
	let collectionTotal = totalMatching;
	if (payload && totalMatching === 0) {
		try {
			const c = await withReadTimeout(
				payload.count({
					collection: "builders",
					where: PUBLIC_BUILDERS,
				}),
				DEFAULT_READ_TIMEOUT_MS,
			);
			collectionTotal = c.totalDocs;
		} catch (e) {
			// keep collectionTotal as-is on a count failure — and say so: the
			// advisory below reads 0 as "unseeded", which a failed count is not
			warnings.push(degradedWarning("builders collection count", e));
		}
	}

	const builderChannels = [
		{
			name: "Stellar Discord: Looking for Collaborators",
			url: "https://discord.gg/stellardev",
			why: "The active channel where Stellar devs post 'looking for X' calls",
		},
		{
			name: "GitHub topic:stellar",
			url: "https://github.com/topics/stellar",
			why: "Browse repos by Stellar dev contributions",
		},
	];

	// Person-lookup steer: a name query (e.g. "justin rice", "tomer weller") that
	// matched no builder is almost never a filter miss — this Passport-sourced
	// index only holds GitHub-contributor profiles, so SDF team members and
	// ecosystem leadership don't appear here even though they're well-known
	// ecosystem people. Say that honestly and point at where people/authorship
	// live, instead of "broaden your filter" (which implies the person is here).
	const personLookup = !!q && !location && looksLikePersonName(q);
	// Cross-link into the SDF people index: if the name IS on the SDF roster,
	// identify them concretely (name/role/section) instead of just saying "not a
	// builder" — this is the honest, positive answer to "who is <person>".
	const sdfMatches = personLookup && q ? findPeopleByName(q) : [];
	// Curated builders whose name partially matches — offered as candidates in
	// the empty-state advisory, never auto-resolved into a row.
	const nameSuggestions = q ? nameCandidatesFor(q) : [];

	const builderAdvisory =
		totalMatching > 0
			? undefined
			: isDegraded(warnings) && totalMatching === 0
				? {
						summary:
							"A builders read failed during this request (see meta.warnings). The empty result is an outage, NOT a filter miss and NOT an empty directory. Retry after a moment.",
						channels: builderChannels,
					}
				: collectionTotal === 0 && !isDegraded(warnings)
					? {
							summary:
								"The /api/builders directory is currently empty: Stellar Passport sync is queued but hasn't seeded the collection yet. Treat this as a known data gap, not a finding about the Stellar builder community. For teammate-matching today, point the user at GitHub-Stellar topic searches and the Stellar Discord #looking-for-collaborator channel.",
							channels: builderChannels,
						}
					: sdfMatches.length
						? {
								summary: `${sdfMatches
									.map((p) => `${p.name}: ${p.role} (SDF ${p.section})`)
									.join(
										"; ",
									)}. That's an SDF ROSTER role, not a GitHub-contributor/builder profile; /api/builders only indexes Stellar Passport builders, so this person isn't a "no result" here, they're out of this index's scope. Full people records with provenance are at /api/people.`,
								scope:
									"github-contributor builder profiles (Stellar Passport); not a people/staff directory",
								sdfPeople: sdfMatches,
								tryInstead: [
									{
										endpoint: `/api/people?q=${encodeURIComponent(q ?? "")}`,
										why: "the SDF team/people index (leadership, board, advisors): this person's canonical record",
									},
								],
								channels: builderChannels,
							}
						: personLookup
							? {
									summary: `No builder profile matches "${q}". /api/builders indexes GitHub-contributor builder profiles synced from Stellar Passport; it is NOT a people/staff directory, so SDF team members and ecosystem leadership (e.g. a VP of Ecosystem) won't appear here even when they're well-known in the ecosystem. This is a scope boundary, not a finding that the person doesn't exist. For a named person or their role, query /api/people (SDF roster); for doc/spec/blog authorship, /api/research.`,
									scope:
										"github-contributor builder profiles (Stellar Passport); not a people/staff directory",
									tryInstead: [
										{
											endpoint: "/api/people",
											why: "the SDF team/people index: leadership, board of directors, advisors (name → role)",
										},
										{
											endpoint: "/api/research",
											why: "doc/spec/blog authorship across the SDF corpus",
										},
									],
									channels: builderChannels,
								}
							: {
									// The last-resort branch used to end the conversation: a flat
									// "none match these filters" with nowhere to go. That reads as
									// "we don't know this", when for the real queries that land
									// here we usually DO hold the answer somewhere else — `rice`
									// is Justin Rice in /api/people, `reflector` and `strupey` are
									// projects, `tyler` is a curated builder under @kalepail. An
									// index answering only for itself turns its own scope
									// boundary into a claim about the ecosystem.
									summary: `No builders matched this query. The directory has ${collectionTotal} builder profiles, but none match these filters; broaden or drop a filter (q / location / skill). This is a filter miss, not an empty or unseeded directory${
										nameSuggestions.length
											? `. The directory does hold ${nameSuggestions
													.map((c) => `${c.name} (@${c.handle})`)
													.join(
														", ",
													)}. If that's who was meant, query the full name or the handle. Do NOT report it as the answer to "${q}" unless the caller confirms it.`
											: ""
									}`,
									...(nameSuggestions.length
										? { didYouMean: nameSuggestions }
										: {}),
									// Named surfaces, not a shrug: whatever this is, one of these
									// indexes is the one that would hold it.
									tryInstead: [
										{
											endpoint: `/api/people?q=${encodeURIComponent(q ?? "")}`,
											why: "if the query is a person's name: the SDF roster (leadership, board, advisors) is a separate index from Passport builder profiles",
										},
										{
											endpoint: `/api/projects/search?q=${encodeURIComponent(q ?? "")}`,
											why: "if the query is a PROJECT or product name rather than a person: single-word queries here are very often a project",
										},
										{
											endpoint: `/api/repos/search?q=${encodeURIComponent(q ?? "")}`,
											why: "if the query is a GitHub org/repo name: indexed code the builder directory doesn't mirror",
										},
									],
									channels: builderChannels,
								};

	return NextResponse.json(
		{
			meta: withBuildersPartial({
				...matchModeMeta(q ? "expanded" : "all"),
				source: "https://stellarlight.xyz/builders",
				generatedAt: new Date().toISOString(),
				filters: { q, location, limit, offset },
				counts: { returned: builders.length, total: totalMatching },
				...(warnings.length ? { warnings } : {}),
				// sls-041: what a skill match IS (and is not). Rows are candidate
				// discovery, not verified experience/seniority/availability.
				matchBasis:
					"Skill/q matches are FREE-TEXT hits over profile + project prose; each row's `match` names the fields, projects and literal terms that hit (a token can match via a synonym). This is candidate discovery, NOT verified experience: treat bio/role text as claims. `codeEvidence` lists indexed repos owned by the builder's GitHub account that match the query (language + last activity are observable facts); an empty list means every repo the account owns in our index was read and none matched (owners matched as GitHub logins, case-insensitively; repos GitHub reports gone are left out): a weaker match, not a disqualification. null means the evidence could not be checked (the code-evidence read failed: see meta.failedReads), never none. A row with match.basis 'repo-owner' is CODE-DERIVED: the query is a GitHub login that owns indexed Stellar repos but has no Stellar Passport profile, so bio/roleTitle are null and the evidence lives entirely in codeEvidence (P2 builders-by-name). A row with match.basis 'code-language' was admitted by CODE, not prose: at least one query token IS the primary language of a repo this builder OWNS in our index while their profile never says the word; matchedFields INCLUDES 'codeEvidence', matchedTerms names the language as indexed, and codeEvidence holds the proving repos, or null like every row when the code-evidence read failed. Every other token still had to hit the prose, so a MIXED row (one token by code, another by prose) lists the prose fields in matchedFields too and still keeps the 'code-language' basis; the weaker evidence sets the basis, and these rows sort BELOW all prose hits because owning a Rust repo is a candidate signal, not verified experience.",
				...(builderAdvisory ? { advisory: builderAdvisory } : {}),
				// sls-025 shape, ported from /api/repos/search: a zero-result page
				// says exactly what WAS searched. `strupey` was the 4th-most-asked
				// query on this endpoint (17 real hits in 14d) and answered `[]`
				// with no signal — which an agent reads as "no such person",
				// though the only honest claim is "not in these two indexes".
				...(q && builders.length === 0
					? {
							searched: {
								tokens: q.split(/\s+/).filter(Boolean),
								indexes: [
									"builder profiles (Stellar Passport: displayName, githubUsername, bio, roleTitle, projects)",
									"code-derived owners (GitHub logins owning indexed Stellar repos, no profile required)",
									"primary language of the repos each builder owns (a language token admits its owners even when their prose never says it)",
								],
								note: "0 builders matched. All three identity paths were searched (the curated profile index, the code-derived owner index AND the owned-repo language index), including the curated handle→real-name overlay, so a person findable by either their GitHub login or their real name would have surfaced. An empty result is NOT evidence the person doesn't exist: they may have no Stellar Passport profile and own no repo our index covers, or contribute under a different handle (we key on repo OWNER, so a contributor to someone else's repo is invisible here). Try the bare GitHub login, the real name, or an org name; for code authorship use /api/repos/search, and for SDF roster/leadership use /api/people. If the builder exists publicly but is missing here, report it via POST /api/feedback.",
							},
						}
					: {}),
			}),
			builders: builders.map((b) => pickFields(b, fieldsWanted)),
		},
		{
			headers: {
				...serverTiming(startedAt),
				// A page a failed read thinned is never pinned — an hour of a
				// degraded roster served to every caller is the wrong trade.
				"Cache-Control": isDegraded(warnings)
					? "no-store"
					: "public, s-maxage=3600, stale-while-revalidate=7200",
			},
		},
	);
}

// sls-004: method misuse answers JSON (Next's automatic 405 has an empty body).
export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
