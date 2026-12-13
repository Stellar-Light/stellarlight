/**
 * Who contributed to a stored hackathon build's repo, and the builds a
 * builder row shows from it.
 *
 * The sync lane (scripts/sync-hackathon-builds.ts) reads each build repo's
 * human contributors from GitHub and stores them, lowercased, on the build
 * row with the read date, then which of them had a commit by the day the
 * event ended. /api/builders and the profile page join a login to those
 * lists. A contributor has commits on the repo's default branch; that is
 * not the same as a person who entered the event, so a build is listed for
 * a login only with proof of that (BUILDER_BUILD_BASES).
 */
import type { Payload } from "payload";
import { overlayWinnerOf } from "@/data/winner-overlay";
import { CURATED_BUILD_ID } from "@/lib/hackathon-build-links";

/** AI coding agents GitHub lists as plain User accounts. */
const AGENT_LOGINS = new Set([
	"claude",
	"codex",
	"copilot",
	"cursoragent",
	"v0",
]);

/** A person: not a GitHub App or bot account (type), not a `[bot]` login,
 * not an account named as a bot or agent (`ebuks-bot`, `openhands-agent`,
 * `emergent-agent-e1`), not a known AI coding agent. */
export function isHumanContributor(
	login: string,
	type?: string | null,
): boolean {
	const l = login.toLowerCase();
	if (type && type !== "User") return false;
	if (l.endsWith("[bot]") || AGENT_LOGINS.has(l)) return false;
	return !/(^|[-_])(bot|agent)([-_]|$)/.test(l);
}

/** The human logins in a contributor or commit-author list: lowercased,
 * first seen first, each once. An author GitHub links to no account is
 * left out. */
export function humanLogins(
	list: Array<{ login?: string | null; type?: string | null } | null>,
): string[] {
	const out = new Set<string>();
	for (const c of list)
		if (c?.login && isHumanContributor(c.login, c.type))
			out.add(c.login.toLowerCase());
	return [...out];
}

/** Why a build is on a builder row: what shows the person took part in the
 * event. The list the spec serves as the enum.
 *  repo-owner           the submission links a repo under the login's own
 *                       account.
 *  commit-by-event-end  the login has a commit on the repo's default branch
 *                       dated on or before the day the event ended. */
export const BUILDER_BUILD_BASES = [
	"repo-owner",
	"commit-by-event-end",
] as const;

/** What the sync lane stores on a build row as commitsByEventEnd: for each
 * stored contributor it asked, the date of their latest commit on `repo`'s
 * default branch on or before `until` (the UTC day the event ended;
 * GitHub's committer date), or null for none: they joined the repo after
 * the event. A contributor it does not name was not asked yet. */
export interface CommitsByEventEnd {
	repo: string;
	until: string;
	readAt: string;
	commits: Record<string, string | null>;
}

/** The UTC day an event ended, from a stored endedAt (a day, or a full
 * timestamp on a curated row). */
export const eventEndDay = (endedAt?: string | null): string | null =>
	endedAt?.slice(0, 10) || null;

/** A row's stored commit proof when it was read for the repo the row links
 * and the day its event ended; null when it was not read, or was read
 * before either changed. */
export function commitsProofOf(r: {
	repoFullName?: string | null;
	endedAt?: string | null;
	commitsByEventEnd?: unknown;
}): CommitsByEventEnd | null {
	const p = r.commitsByEventEnd as Partial<CommitsByEventEnd> | null;
	return p &&
		typeof p.commits === "object" &&
		p.commits &&
		p.repo === r.repoFullName &&
		p.until === eventEndDay(r.endedAt)
		? (p as CommitsByEventEnd)
		: null;
}

/** One stored build a login entered, as /api/builders serves it. Names
 * follow /api/hackathons/builds rows: `id` is the build id there. */
export interface BuilderHackathonBuild {
	id: string;
	name: string;
	hackathon: string;
	hackathonSlug: string;
	endedAt: string | null;
	placement: string | null;
	isWinner: boolean;
	url: string;
	basis: (typeof BUILDER_BUILD_BASES)[number];
	contributorCount: number;
	contributorsReadAt: string;
}

export interface ContributorBuildRow {
	buildId: string;
	name: string;
	hackathonTitle: string;
	hackathonSlug: string;
	endedAt?: string | null;
	placement?: string | null;
	isWinner?: boolean | null;
	url: string;
	/** owner/name of the repo the submission links, lowercased. */
	repoFullName?: string | null;
	contributors?: string[] | null;
	contributorsReadAt?: string | null;
	/** CommitsByEventEnd as stored; anything else = not read. */
	commitsByEventEnd?: unknown;
}

/** The builds each login entered, from the stored rows: newest event first,
 * then by name (the order is not a rank). A row counts only once its
 * contributors were read, and only for a login it proves took part: the
 * owner of the repo the submission links, or a contributor with a commit by
 * the day the event ended (2026-12-11: 143 of the 359 entries served were
 * people whose every commit came after the event closed). Every login asked
 * for gets an answer: [] = no stored build is its entry; null = none is
 * proved and it is a contributor to a build repo whose commit dates are not
 * read yet, so an entry cannot be ruled out. A list with entries can still
 * miss one on a repo not read yet. One entry per event, keyed as
 * the builds index keys a build (dedupeBuilds): a DoraHacks resubmission
 * under a new id with the same name and the same repo in the same event is
 * one build there and one here. */
export function contributorBuildsByLogin(
	rows: ContributorBuildRow[],
	logins: string[],
): Map<string, BuilderHackathonBuild[] | null> {
	const want = new Set(logins.map((l) => l.toLowerCase()));
	const out = new Map<string, BuilderHackathonBuild[]>();
	const unchecked = new Set<string>();
	const seen = new Set<string>();
	// A placed entry of a resubmitted build wins its key.
	const ordered = [...rows].sort(
		(a, b) => Number(!!b.isWinner) - Number(!!a.isWinner),
	);
	for (const r of ordered) {
		if (!r.contributorsReadAt || !r.contributors?.length) continue;
		const key = CURATED_BUILD_ID.test(r.buildId)
			? `${r.hackathonSlug}::${r.buildId}`
			: `${r.hackathonSlug}::${r.name.trim().toLowerCase()}::${r.repoFullName ?? ""}`;
		// The same off-DoraHacks win every reader applies (winner-overlay.ts).
		const won = r.isWinner ? null : overlayWinnerOf(r.buildId, r.hackathonSlug);
		const owner = r.repoFullName?.split("/")[0];
		const proof = commitsProofOf(r);
		for (const login of new Set(r.contributors)) {
			if (!want.has(login) || seen.has(`${login}|${key}`)) continue;
			const basis =
				login === owner
					? "repo-owner"
					: proof?.commits[login]
						? "commit-by-event-end"
						: null;
			if (!basis) {
				if (!proof || !(login in proof.commits)) unchecked.add(login);
				continue;
			}
			seen.add(`${login}|${key}`);
			const list = out.get(login) ?? [];
			list.push({
				id: r.buildId,
				name: r.name,
				hackathon: r.hackathonTitle,
				hackathonSlug: r.hackathonSlug,
				endedAt: r.endedAt ?? null,
				placement: won?.placement ?? r.placement ?? null,
				isWinner: !!r.isWinner || !!won,
				url: r.url,
				basis,
				contributorCount: r.contributors.length,
				contributorsReadAt: r.contributorsReadAt,
			});
			out.set(login, list);
		}
	}
	for (const list of out.values())
		list.sort(
			(a, b) =>
				(b.endedAt ?? "").localeCompare(a.endedAt ?? "") ||
				a.name.localeCompare(b.name),
		);
	return new Map(
		[...want].map((l) => [l, out.get(l) ?? (unchecked.has(l) ? null : [])]),
	);
}

/** The served builds each login entered, by lowercased login
 * (contributorBuildsByLogin). Throws when the read fails: the caller serves
 * null (could not check), never []. */
export async function readContributorBuilds(
	payload: Payload,
	logins: string[],
): Promise<Map<string, BuilderHackathonBuild[] | null>> {
	const lower = [...new Set(logins.map((l) => l.toLowerCase()))].filter(
		Boolean,
	);
	if (!lower.length) return new Map();
	const res = await payload.find({
		collection: "hackathon-builds",
		where: {
			and: [
				{ hiddenUpstream: { not_equals: true } },
				// A repo held for malware can name anyone as an author (commit
				// emails are not verified): it credits no one.
				{ securityHeld: { not_equals: true } },
				// Exact element match on the stored lowercased logins.
				{ contributors: { in: lower } },
			],
		},
		pagination: false,
		depth: 0,
		// repoFullName is read to key a build and to name its owner, never
		// served: the held-repo read hook blanks it for a repo held since the
		// last security sweep, which then proves no one by ownership.
		select: {
			buildId: true,
			name: true,
			hackathonTitle: true,
			hackathonSlug: true,
			endedAt: true,
			placement: true,
			isWinner: true,
			url: true,
			repoFullName: true,
			contributors: true,
			contributorsReadAt: true,
			commitsByEventEnd: true,
		},
	});
	return contributorBuildsByLogin(
		res.docs as unknown as ContributorBuildRow[],
		lower,
	);
}
