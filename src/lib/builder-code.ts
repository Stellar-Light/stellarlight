/**
 * What a builder has actually shipped on Stellar, from the repos WE index,
 * keyed by GitHub login. Used by /builders (cards) and /builders/[username]
 * (repo table). Three ways a person connects to a repo/project:
 *   1. they own the repo (repos.owner === login)
 *   2. they declared the repo on Stellar Passport (matched by fullName)
 *   3. a project's GitHub org IS the person (projects.github.orgLogin === login)
 * Contributions to org repos come from the GitHub contributor pass
 * (builders.contributions, filled by scripts/enrich-builder-contributions.ts)
 * and are merged in here when present.
 */
import type { Payload } from "payload";
import { ACTIVE_PROJECT_STATUSES } from "./project-status";
import { NOT_GONE } from "./repo-grade";
import { findWholeSet, IncompleteRead } from "./whole-set";

export type CodeRepo = {
	fullName: string;
	url: string;
	stars: number;
	lastCommitAt: string | null;
	commits90d: number;
	projectSlug: string | null;
	projectName: string | null;
	/** how this person connects to the repo */
	via: "owner" | "declared" | "contributor";
	/** commits by this person in the last 12 months (contributor pass only) */
	myCommits12m?: number;
};

export type CodeActivity = {
	repos: CodeRepo[];
	/** stars across repos this person OWNS, by the same rule as commits90d */
	stars: number;
	lastCommitAt: string | null;
	/**
	 * 90-day commits across repos this person OWNS. Contributor repos are
	 * excluded on purpose: a repo's commits90d is everyone's work, and adding
	 * it here credited one contributor with the whole org's output
	 * (0xdevcollins read "318 commits, 90d" against 35 real). See
	 * `contributedCommits12m` for their share of others' repos.
	 */
	commits90d: number;
	/** commits by this person into repos they don't own, last 12 months (contributor pass) */
	contributedCommits12m: number;
	/** slug -> name of the projects this person BUILDS: their own repos, or the project's GitHub org is them */
	projects: Map<string, string>;
	/** slug -> name of projects they only CONTRIBUTE to (org repos they committed to or declared) */
	contributesTo: Map<string, string>;
	/** primary languages across their indexed repos, most common first */
	languages: string[];
};

export type BuilderLike = {
	github_username?: string | null;
	projects?: Array<{
		repos?: Array<{ full_name?: string | null }> | null;
	} | null> | null;
	contributions?: Array<{
		fullName: string;
		commits12m?: number | null;
	}> | null;
};

/**
 * A where clause matching any of `logins` as GitHub matches a login: whole
 * and case-insensitive. Payload's `in` is exact and case-sensitive, so a
 * profile stored as "Bob" never met repos owned by "bob", and a join read
 * that as none. One anchored pattern, not one per login: Mongo tests every
 * pattern in an `$in` list against each value.
 */
export function loginIn(logins: readonly string[]): { in: RegExp[] } {
	const alts = [...new Set(logins.filter(Boolean).map((l) => l.toLowerCase()))]
		.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
		.join("|");
	return { in: alts ? [new RegExp(`^(?:${alts})$`, "i")] : [] };
}

const empty = (): CodeActivity => ({
	repos: [],
	stars: 0,
	lastCommitAt: null,
	commits90d: 0,
	contributedCommits12m: 0,
	projects: new Map(),
	contributesTo: new Map(),
	languages: [],
});

export async function builderCodeActivity(
	payload: Payload,
	builders: BuilderLike[],
): Promise<Map<string, CodeActivity>> {
	const out = new Map<string, CodeActivity>();
	const logins = builders
		.map((b) => String(b.github_username ?? ""))
		.filter(Boolean);
	if (!logins.length) return out;
	const lower = new Set(logins.map((l) => l.toLowerCase()));
	const get = (k: string) => {
		const e = out.get(k) ?? empty();
		out.set(k, e);
		return e;
	};

	// repos this person named on Passport, or that the contributor pass found
	// keyed by lowercase name for matching; the QUERY uses names as stored, because
	// Payload's `in` is exact-match and "moonlight-protocol/provider-platform"
	// never matched Moonlight-Protocol/provider-platform
	//
	// A list per repo, one claim per login. One slot per repo gave a repo
	// that two builders in the same call both committed to (or that one of
	// them owns) to a single person, so the 200-row listing served fewer
	// links than the same builder read alone (2026-12-11: offer-hub and
	// kindfi were missing from one row, 66 contributed commits against 916).
	type Claim = {
		login: string;
		via: "declared" | "contributor";
		myCommits12m?: number;
		asStored: string;
	};
	const declared = new Map<string, Claim[]>();
	// The first claim a login makes on a repo stands: declared before contributed.
	const claim = (c: Claim) => {
		const k = c.asStored.toLowerCase();
		const list = declared.get(k) ?? [];
		if (!list.some((x) => x.login === c.login)) list.push(c);
		declared.set(k, list);
	};
	for (const b of builders) {
		const login = String(b.github_username ?? "").toLowerCase();
		if (!login) continue;
		for (const pr of b.projects ?? []) {
			for (const rp of pr?.repos ?? []) {
				if (rp?.full_name)
					claim({ login, via: "declared", asStored: String(rp.full_name) });
			}
		}
		for (const c of b.contributions ?? []) {
			if (c?.fullName)
				claim({
					login,
					via: "contributor",
					myCommits12m: c.commits12m ?? undefined,
					asStored: String(c.fullName),
				});
		}
	}

	// A cut read is not a finished join: onStellar would read as a short
	// block the spec calls complete, so it throws and the caller says the
	// join could not run.
	const repos = await findWholeSet(payload, {
		collection: "repos",
		where: {
			and: [
				{
					or: [
						{ owner: loginIn(logins) },
						...(declared.size
							? [
									{
										fullName: {
											in: [
												...new Set(
													[...declared.values()].flat().map((d) => d.asStored),
												),
											],
										},
									},
								]
							: []),
					],
				},
				{ tier: { not_equals: "archive" } },
				// A repo GitHub 404s is not evidence of anyone's work — same cut as
				// the archive tier, one state later in the lifecycle.
				NOT_GONE,
			],
		},
		limit: 5000,
		depth: 0,
		select: {
			owner: true,
			fullName: true,
			url: true,
			projectSlug: true,
			stars: true,
			lastCommitAt: true,
			activitySignals: true,
			primaryLanguage: true,
		},
	} as any);
	if (!repos.complete) throw new IncompleteRead("repos", repos);
	const langCount = new Map<string, Map<string, number>>();

	const projectSlugs = new Set<string>();
	// Everyone a repo belongs under: its owner when they are in this call,
	// then each other builder who declared it or committed to it.
	const held = (repos.docs as any[]).flatMap((r) => {
		const owner = String(r.owner ?? "").toLowerCase();
		const claims = (
			declared.get(String(r.fullName ?? "").toLowerCase()) ?? []
		).filter((c) => c.login !== owner);
		return [
			...(lower.has(owner) ? [{ r, login: owner, d: undefined }] : []),
			...claims.map((d) => ({ r, login: d.login, d })),
		];
	});
	for (const { r, login, d } of held) {
		const full = String(r.fullName ?? "");
		const e = get(login);
		const commits90d = Number(r.activitySignals?.commits90d ?? 0);
		const owns = !d;
		e.repos.push({
			fullName: full,
			url: r.url || `https://github.com/${full}`,
			stars: Number(r.stars ?? 0),
			lastCommitAt: r.lastCommitAt ?? null,
			commits90d,
			projectSlug: r.projectSlug ?? null,
			projectName: null,
			via: owns ? "owner" : (d?.via ?? "declared"),
			myCommits12m: owns ? undefined : d?.myCommits12m,
		});
		// Only their own repos' activity and stars go under their name. A
		// repo they merely committed to counts through myCommits12m: their
		// share, not the org's total. Stars have no per-person share, so a
		// contributed repo's stars stay on its row in `repos`.
		if (owns) {
			e.commits90d += commits90d;
			e.stars += Number(r.stars ?? 0);
		} else e.contributedCommits12m += Number(d?.myCommits12m ?? 0);
		if (r.primaryLanguage) {
			const m = langCount.get(login) ?? new Map<string, number>();
			m.set(
				String(r.primaryLanguage),
				(m.get(String(r.primaryLanguage)) ?? 0) + 1,
			);
			langCount.set(login, m);
		}
		if (r.lastCommitAt && (!e.lastCommitAt || r.lastCommitAt > e.lastCommitAt))
			e.lastCommitAt = r.lastCommitAt;
		if (r.projectSlug) {
			// contributing to (or naming) a project's repo is not building that project
			(owns ? e.projects : e.contributesTo).set(String(r.projectSlug), "");
			projectSlugs.add(String(r.projectSlug));
		}
	}

	// project names + projects whose GitHub org is the person
	const projs = await findWholeSet(payload, {
		collection: "projects",
		where: {
			and: [
				{ status: { in: [...ACTIVE_PROJECT_STATUSES] } },
				{
					or: [
						{ "github.orgLogin": loginIn(logins) },
						...(projectSlugs.size ? [{ slug: { in: [...projectSlugs] } }] : []),
					],
				},
			],
		},
		limit: 2000,
		depth: 0,
		select: { name: true, slug: true, github: true },
	} as any);
	if (!projs.complete) throw new IncompleteRead("projects", projs);
	const nameOf = new Map<string, string>();
	for (const pj of projs.docs as any[]) {
		nameOf.set(String(pj.slug), String(pj.name));
		const org = String(pj.github?.orgLogin ?? "").toLowerCase();
		if (org && lower.has(org))
			get(org).projects.set(String(pj.slug), String(pj.name));
	}
	for (const [login, e] of out) {
		e.languages = [...(langCount.get(login) ?? new Map()).entries()]
			.sort((a, b) => b[1] - a[1])
			.map(([l]) => l);
		for (const m of [e.projects, e.contributesTo]) {
			for (const [slug, name] of m) {
				if (name) continue;
				const n = nameOf.get(slug);
				if (n) m.set(slug, n);
				else m.delete(slug); // inactive/unknown project: don't advertise it
			}
		}
		// a project they build is not also one they merely contribute to
		for (const slug of e.projects.keys()) e.contributesTo.delete(slug);
		for (const r of e.repos)
			r.projectName = r.projectSlug
				? (nameOf.get(r.projectSlug) ?? null)
				: null;
		// most recently touched first
		e.repos.sort(
			(a, b) =>
				Date.parse(b.lastCommitAt ?? "0") - Date.parse(a.lastCommitAt ?? "0"),
		);
	}
	return out;
}

export function ago(iso: string | null | undefined): string | null {
	if (!iso) return null;
	const d = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
	if (!Number.isFinite(d)) return null;
	// Short, capitalised units — these sit in stat cells and table columns
	// where "10 days ago" breaks the baseline (2026-08-22).
	if (d <= 0) return "Today";
	if (d < 30) return `${d}D`;
	if (d < 365) return `${Math.floor(d / 30)}M`;
	return `${Math.floor(d / 365)}Y`;
}

/** Prose form for sentences: "today" / "10D ago". */
export function agoSentence(iso: string | null | undefined): string | null {
	const a = ago(iso);
	if (!a) return null;
	return a === "Today" ? "today" : `${a} ago`;
}
