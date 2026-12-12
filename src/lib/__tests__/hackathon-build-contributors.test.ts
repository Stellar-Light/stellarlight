import { describe, expect, it, vi } from "vitest";
import {
	fetchCommitsBy,
	fetchRepoActivity,
	fetchRepoContributors,
	type Gh,
} from "../../../scripts/scan/fetch-repo-code";
import {
	type ContributorBuildRow,
	contributorBuildsByLogin,
	humanLogins,
	isHumanContributor,
} from "../hackathon-build-contributors";

describe("isHumanContributor: the bot and agent rule", () => {
	it("keeps people, including logins that only contain bot or ai", () => {
		for (const login of [
			"josuebrenes",
			"Robotron2",
			"bamiebot-maker",
			"codeX-james",
			"Helton-AI",
			"agentina",
		])
			expect(isHumanContributor(login, "User")).toBe(true);
	});

	it("drops GitHub App and bot accounts, AI coding agents and bot or agent named accounts", () => {
		expect(isHumanContributor("dependabot[bot]", "Bot")).toBe(false);
		expect(isHumanContributor("Copilot", "Bot")).toBe(false);
		// A [bot] login is dropped even when the type is missing.
		expect(isHumanContributor("lovable-dev[bot]")).toBe(false);
		// Agents GitHub lists as plain User accounts.
		for (const login of [
			"claude",
			"codex",
			"cursoragent",
			"copilot",
			"v0",
			"openhands-agent",
			"replit-agent",
			"emergent-agent-e1",
			"rhoggs-bot-test-account",
			"ebuks-bot",
		])
			expect(isHumanContributor(login, "User")).toBe(false);
	});

	it("lowercases, keeps first-seen order, drops repeats and unlinked authors", () => {
		expect(
			humanLogins([
				{ login: "Alice", type: "User" },
				null,
				{ login: "claude", type: "User" },
				{ login: "bob", type: "User" },
				{ login: "alice", type: "User" },
				{ login: null },
			]),
		).toEqual(["alice", "bob"]);
	});
});

const json = (status: number, body: unknown) =>
	status === 204
		? new Response(null, { status })
		: new Response(JSON.stringify(body), { status });
const user = (login: string, type = "User") => ({ login, type });

describe("fetchRepoContributors", () => {
	it("reads every page of the contributors API, humans only", async () => {
		const first = Array.from({ length: 100 }, (_, i) => user(`p${i}`));
		const gh = vi.fn(async (url: string) =>
			url.endsWith("&page=1")
				? json(200, first)
				: json(200, [user("Late"), user("dependabot[bot]", "Bot")]),
		);
		const got = await fetchRepoContributors(gh as Gh, "a/b");
		expect(got.state).toBe("read");
		expect(got.state === "read" && got.logins.length).toBe(101);
		expect(got.state === "read" && got.logins.at(-1)).toBe("late");
		expect(gh).toHaveBeenCalledTimes(2);
	});

	it("says read-empty for an empty repo, missing on 404, and concludes nothing otherwise", async () => {
		expect(
			await fetchRepoContributors(async () => json(204, null), "a/b"),
		).toEqual({ state: "read", logins: [] });
		expect(
			await fetchRepoContributors(async () => json(404, {}), "a/b"),
		).toEqual({ state: "missing" });
		expect(
			(await fetchRepoContributors(async () => json(403, {}), "a/b")).state,
		).toBe("error");
	});

	it("reads a fork as the authors of the commits its parent does not hold", async () => {
		const gh = vi.fn(async (url: string) => {
			// The fork's own contributors list would name the parent's authors.
			if (url.includes("/contributors"))
				return json(200, [user("leighmcculloch"), user("JoseCToscano")]);
			expect(url).toContain(
				"/repos/josectoscano/stellar-cli/compare/stellar:main...main",
			);
			return json(200, {
				total_commits: 2,
				commits: [{ author: user("JoseCToscano") }, { author: null }],
			});
		});
		expect(
			await fetchRepoContributors(gh as Gh, "josectoscano/stellar-cli", {
				parent: "stellar/stellar-cli",
				parentBranch: "main",
				branch: "main",
			}),
		).toEqual({ state: "read", logins: ["josectoscano"] });
	});

	it("never reads a fork it cannot compare: a gone parent, a 404 or too many commits", async () => {
		const fork = { parent: "x/y", parentBranch: "main", branch: "main" };
		expect(
			(
				await fetchRepoContributors(async () => json(200, []), "a/b", {
					...fork,
					parent: null,
				})
			).state,
		).toBe("error");
		// A 404 on compare can be the parent's branch: not "missing".
		expect(
			(await fetchRepoContributors(async () => json(404, {}), "a/b", fork))
				.state,
		).toBe("error");
		const page = Array.from({ length: 100 }, () => ({ author: user("a") }));
		expect(
			(
				await fetchRepoContributors(
					async () => json(200, { total_commits: 900, commits: page }),
					"a/b",
					fork,
				)
			).state,
		).toBe("error");
	});
});

describe("fetchCommitsBy", () => {
	it("names the logins with a commit by the given time, one call each", async () => {
		const gh = vi.fn(async (url: string) =>
			url.includes("author=early")
				? json(200, [
						{ commit: { committer: { date: "2026-04-10T11:46:20Z" } } },
					])
				: json(200, []),
		);
		expect(
			await fetchCommitsBy(
				gh as Gh,
				"a/b",
				["early", "late"],
				"2026-04-13T23:59:59Z",
			),
		).toEqual({
			state: "read",
			commits: { early: "2026-04-10T11:46:20Z", late: null },
		});
		expect(gh.mock.calls.map((c) => c[0])).toEqual([
			"/repos/a/b/commits?author=early&until=2026-04-13T23%3A59%3A59Z&per_page=1",
			"/repos/a/b/commits?author=late&until=2026-04-13T23%3A59%3A59Z&per_page=1",
		]);
	});

	it("says missing on 404, read-empty for an empty repo, and concludes nothing otherwise", async () => {
		const ask = (status: number) =>
			fetchCommitsBy(async () => json(status, {}), "a/b", ["x"], "2026-01-01");
		expect(await ask(404)).toEqual({ state: "missing" });
		expect(await ask(409)).toEqual({ state: "read", commits: { x: null } });
		expect((await ask(403)).state).toBe("error");
	});
});

describe("fetchRepoActivity: fork facts", () => {
	it("names a fork's parent and both default branches, and nothing on a non-fork", async () => {
		const post = vi.fn(async () =>
			json(200, {
				data: {
					r0: {
						nameWithOwner: "JoseCToscano/stellar-cli",
						isArchived: false,
						isFork: true,
						parent: {
							nameWithOwner: "stellar/stellar-cli",
							defaultBranchRef: { name: "main" },
						},
						defaultBranchRef: { name: "dev", target: null },
					},
					r1: {
						isArchived: false,
						isFork: false,
						parent: null,
						defaultBranchRef: null,
					},
				},
			}),
		);
		const got = await fetchRepoActivity(
			"t",
			["josectoscano/stellar-cli", "a/b"],
			post as unknown as typeof fetch,
		);
		const fork = got.get("josectoscano/stellar-cli");
		expect(fork?.state === "read" && fork.fork).toEqual({
			parent: "stellar/stellar-cli",
			parentBranch: "main",
			branch: "dev",
		});
		expect(got.get("a/b")).toEqual({
			state: "read",
			lastCommitAt: null,
			archived: false,
		});
	});
});

/** A stored row whose every contributor committed by the day the event
 * ended, unless `over` says otherwise. */
const row = (
	over: Partial<ContributorBuildRow> & { buildId: string },
): ContributorBuildRow => {
	const r = {
		name: "Build",
		hackathonTitle: "HackMeridian 2026",
		hackathonSlug: "hackmeridian-2026",
		endedAt: "2026-10-26T12:00:00.000Z",
		url: "https://example.org/build",
		repoFullName: "team/build",
		contributors: ["josuebrenes", "ana"],
		contributorsReadAt: "2026-11-24T00:00:00.000Z",
		...over,
	};
	return {
		commitsByEventEnd: {
			repo: r.repoFullName,
			until: r.endedAt?.slice(0, 10),
			readAt: "2026-12-12T00:00:00.000Z",
			commits: Object.fromEntries(
				(r.contributors ?? []).map((l) => [l, "2025-01-01T00:00:00Z"]),
			),
		},
		...r,
	};
};

describe("contributorBuildsByLogin", () => {
	it("gives each login its builds, newest event first, with the basis and the read", () => {
		const got = contributorBuildsByLogin(
			[
				row({
					buildId: "dorahacks-buidl-1",
					name: "Old",
					hackathonSlug: "stellarhack",
					hackathonTitle: "Stellar Hack",
					endedAt: "2025-05-01",
					placement: "1st Place",
					isWinner: true,
				}),
				row({ buildId: "curated-hackmeridian-2026-nomad", name: "Nomad" }),
			],
			["JosueBrenes", "nobody"],
		);
		expect(got.get("nobody")).toEqual([]);
		expect(got.get("josuebrenes")).toEqual([
			{
				id: "curated-hackmeridian-2026-nomad",
				name: "Nomad",
				hackathon: "HackMeridian 2026",
				hackathonSlug: "hackmeridian-2026",
				endedAt: "2026-10-26T12:00:00.000Z",
				placement: null,
				isWinner: false,
				url: "https://example.org/build",
				basis: "commit-by-event-end",
				contributorCount: 2,
				contributorsReadAt: "2026-11-24T00:00:00.000Z",
			},
			expect.objectContaining({
				id: "dorahacks-buidl-1",
				placement: "1st Place",
				isWinner: true,
			}),
		]);
	});

	it("counts a row only once its contributors were read", () => {
		expect(
			contributorBuildsByLogin(
				[row({ buildId: "dorahacks-buidl-2", contributorsReadAt: null })],
				["ana"],
			).get("ana"),
		).toEqual([]);
	});

	// 2026-12-11: 143 of the 359 entries served were people whose every
	// commit in the build's repo came after the event closed.
	it("lists a build only for an entrant: the repo's owner, or a commit by the day the event ended", () => {
		const got = contributorBuildsByLogin(
			[
				row({
					buildId: "dorahacks-buidl-9",
					repoFullName: "ana/build",
					endedAt: "2026-04-13",
					contributors: ["ana", "early", "late"],
					commitsByEventEnd: {
						repo: "ana/build",
						until: "2026-04-13",
						readAt: "2026-12-12T00:00:00.000Z",
						commits: { early: "2026-04-10T11:46:20Z", late: null },
					},
				}),
			],
			["Ana", "early", "late"],
		);
		expect(got.get("ana")?.map((b) => b.basis)).toEqual(["repo-owner"]);
		expect(got.get("early")?.map((b) => b.basis)).toEqual([
			"commit-by-event-end",
		]);
		// Joined the repo after the event: checked, and not an entry.
		expect(got.get("late")).toEqual([]);
	});

	it("says could not check, never none, while a repo's commit dates are not read", () => {
		const unread = row({
			buildId: "dorahacks-buidl-10",
			repoFullName: "ana/build",
			contributors: ["ana", "bo"],
			commitsByEventEnd: null,
		});
		const got = contributorBuildsByLogin([unread], ["ana", "bo"]);
		expect(got.get("ana")?.map((b) => b.basis)).toEqual(["repo-owner"]);
		expect(got.get("bo")).toBeNull();
		// A proof read for another repo or another end day is not this row's.
		for (const stale of [{ repo: "old/build" }, { until: "2026-10-27" }])
			expect(
				contributorBuildsByLogin(
					[
						row({
							buildId: "dorahacks-buidl-11",
							contributors: ["bo"],
							commitsByEventEnd: {
								repo: "team/build",
								until: "2026-10-26",
								readAt: "2026-12-12T00:00:00.000Z",
								commits: { bo: "2026-10-25T00:00:00Z" },
								...stale,
							},
						}),
					],
					["bo"],
				).get("bo"),
			).toBeNull();
		// A contributor listed after the commits were read is not asked yet.
		expect(
			contributorBuildsByLogin(
				[
					row({
						buildId: "dorahacks-buidl-12",
						contributors: ["bo", "new"],
						commitsByEventEnd: {
							repo: "team/build",
							until: "2026-10-26",
							readAt: "2026-12-12T00:00:00.000Z",
							commits: { bo: null },
						},
					}),
				],
				["bo", "new"],
			),
		).toEqual(
			new Map([
				["bo", []],
				["new", null],
			]),
		);
	});

	it("keys builds as the index does: a resubmission is one, two events are two, two curated repos are two, two repos under one name are two", () => {
		const got = contributorBuildsByLogin(
			[
				row({ buildId: "dorahacks-buidl-3", name: "Pay" }),
				row({ buildId: "dorahacks-buidl-4", name: "pay ", isWinner: true }),
				row({
					buildId: "dorahacks-buidl-5",
					name: "Pay",
					repoFullName: "x/pay",
				}),
				row({
					buildId: "dorahacks-buidl-3",
					name: "Pay",
					hackathonSlug: "other",
					endedAt: "2026-01-01",
				}),
				row({ buildId: "curated-hackmeridian-2026-nomad-vault", name: "V" }),
				row({ buildId: "curated-hackmeridian-2026-nomad-vault-2", name: "V" }),
			],
			["ana"],
		);
		const ids = got.get("ana")?.map((b) => `${b.hackathonSlug}:${b.id}`);
		expect(ids?.sort()).toEqual([
			"hackmeridian-2026:curated-hackmeridian-2026-nomad-vault",
			"hackmeridian-2026:curated-hackmeridian-2026-nomad-vault-2",
			// the placed entry of the resubmission wins its key
			"hackmeridian-2026:dorahacks-buidl-4",
			// the same name from another repo is another build
			"hackmeridian-2026:dorahacks-buidl-5",
			"other:dorahacks-buidl-3",
		]);
	});
});
