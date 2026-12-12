/**
 * Dry check, public data only: do the hackathon builds on builder rows hold
 * up as entries?
 *
 *   pnpm exec tsx scripts/check-builder-hackathon-entries.ts          # counts
 *   pnpm exec tsx scripts/check-builder-hackathon-entries.ts --list   # and each failing entry
 *
 * Reads the live /api/builders and /api/hackathons/builds (one request a
 * second) and GitHub through the gh CLI, which uses its own sign-in: no
 * token is read, printed or stored here. Writes nothing.
 *
 * For every hackathonBuilds entry it asks what the API's own rule asks
 * (src/lib/hackathon-build-contributors.ts): does the login own the repo the
 * submission links, or have a commit on its default branch dated on or
 * before the day the event ended? It also counts entries naming a build id
 * that /api/hackathons/builds does not serve.
 *
 * Exit 1 when an entry fails either check, 0 otherwise. An entry that could
 * not be checked (its repo is gone) is counted and never called a pass.
 */
import { execFileSync } from "node:child_process";
import { eventEndDay } from "../src/lib/hackathon-build-contributors";
import { repoFullNameOf } from "../src/lib/hackathon-build-links";

const BASE = "https://stellarlight.xyz";
const LIST = process.argv.includes("--list");

let last = 0;
/** One request a second to the site, as a named client. */
async function site(path: string): Promise<Response> {
	const wait = last + 1100 - Date.now();
	if (wait > 0) await new Promise((r) => setTimeout(r, wait));
	last = Date.now();
	return fetch(`${BASE}${path}`, {
		headers: { "user-agent": "api-check/1.0" },
	});
}
async function siteJson<T>(path: string): Promise<T> {
	const res = await site(path);
	if (!res.ok) throw new Error(`${path}: ${res.status}`);
	return (await res.json()) as T;
}

interface Entry {
	id: string;
	name: string;
	hackathonSlug: string;
	endedAt: string | null;
	basis: string;
	contributorCount: number;
}
interface Builder {
	githubUsername: string;
	hackathonBuilds: Entry[] | null;
}

/** How many commits (0 or 1) the login has on the repo's default branch by
 * the end of `day`; null when GitHub could not say (the repo is gone). */
function committedBy(repo: string, login: string, day: string): number | null {
	try {
		const out = execFileSync(
			"gh",
			[
				"api",
				`repos/${repo}/commits?author=${encodeURIComponent(login)}&until=${day}T23:59:59Z&per_page=1`,
				"--jq",
				"length",
			],
			{ encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
		);
		return Number(out.trim());
	} catch (e) {
		// 409 = an empty repository: read, and no one has committed.
		return /HTTP 409/.test(String((e as { stderr?: unknown }).stderr))
			? 0
			: null;
	}
}

async function main() {
	// Every builder row, with what it serves as hackathon builds.
	const builders: Builder[] = [];
	for (let offset = 0; ; offset += 200) {
		const page = await siteJson<{ builders: Builder[] }>(
			`/api/builders?limit=200&offset=${offset}`,
		);
		builders.push(...page.builders);
		if (page.builders.length < 200) break;
	}
	const unread = builders.filter((b) => b.hackathonBuilds === null).length;
	const entries = builders.flatMap((b) =>
		(b.hackathonBuilds ?? []).map((e) => ({
			login: b.githubUsername.toLowerCase(),
			e,
		})),
	);

	// Every build the builds API serves, with the repo it links.
	const served = new Map<string, string | null>();
	for (let offset = 0; ; offset += 100) {
		const page = await siteJson<{
			builds: Array<{ id: string; githubUrl: string | null }>;
		}>(`/api/hackathons/builds?limit=100&offset=${offset}`);
		for (const b of page.builds) served.set(b.id, repoFullNameOf(b.githubUrl));
		if (page.builds.length < 100) break;
	}
	// A build the list leaves out still opens by its id.
	const unserved = [...new Set(entries.map((x) => x.e.id))].filter(
		(id) => !served.has(id),
	);
	const repoOf = new Map(served);
	for (const id of unserved) {
		const res = await site(`/api/hackathons/builds/${id}`);
		const body = res.ok
			? ((await res.json()) as { build?: { repo?: string | null } })
			: null;
		repoOf.set(id, body?.build?.repo ?? null);
	}

	const tally = { owner: 0, commit: 0, later: 0, unknown: 0 };
	const asked = new Map<string, number | null>();
	const failing: string[] = [];
	const failsByRepo = new Map<string, number>();
	let largeRepoPasses = 0;
	for (const { login, e } of entries) {
		const repo = repoOf.get(e.id) ?? null;
		const day = eventEndDay(e.endedAt);
		if (repo?.split("/")[0] === login) {
			tally.owner++;
			continue;
		}
		if (!repo || !day) {
			tally.unknown++;
			continue;
		}
		const key = `${repo}|${login}|${day}`;
		if (!asked.has(key)) asked.set(key, committedBy(repo, login, day));
		const n = asked.get(key);
		if (n == null) tally.unknown++;
		else if (n > 0) {
			tally.commit++;
			if (e.contributorCount > 10) largeRepoPasses++;
		} else {
			tally.later++;
			failsByRepo.set(repo, (failsByRepo.get(repo) ?? 0) + 1);
			failing.push(
				`  ${login}: ${e.id} (${e.hackathonSlug}, ended ${day}), no commit in ${repo} by then`,
			);
		}
	}
	const unservedEntries = entries.filter((x) => !served.has(x.e.id)).length;
	const bases = new Map<string, number>();
	for (const { e } of entries)
		bases.set(e.basis, (bases.get(e.basis) ?? 0) + 1);

	console.log(
		`${builders.length} builder rows, ${entries.length} hackathonBuilds entries on ${builders.filter((b) => b.hackathonBuilds?.length).length} of them (${unread} rows serve null); basis as served: ${[...bases].map(([b, n]) => `${b} ${n}`).join(", ") || "none"}`,
	);
	console.log(
		`pass: ${tally.owner + tally.commit} (${tally.owner} own the repo the submission links, ${tally.commit} have a commit by the day the event ended; ${largeRepoPasses} of those in a repo with more than 10 contributors)`,
	);
	console.log(
		`fail: ${tally.later} (every commit by the login in the build's repo is dated after the event ended)`,
	);
	console.log(
		`could not check: ${tally.unknown} (no repo link is served, or GitHub does not answer for the repo)`,
	);
	console.log(
		`entries naming a build id /api/hackathons/builds does not serve: ${unservedEntries} (${unserved.length} ids${unserved.length ? `: ${unserved.join(", ")}` : ""})`,
	);
	if (failsByRepo.size)
		console.log(
			`repos behind most failing entries: ${[...failsByRepo]
				.sort((a, b) => b[1] - a[1])
				.slice(0, 5)
				.map(([r, n]) => `${r} ${n}`)
				.join(", ")}`,
		);
	if (LIST) for (const line of failing) console.log(line);
	if (tally.later || unservedEntries) process.exitCode = 1;
}

main().catch((e) => {
	console.error("Fatal:", e);
	process.exit(1);
});
