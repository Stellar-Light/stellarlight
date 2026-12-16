/**
 * Identity resolutions of 2026-11-12: rows the audit found sharing a site, a
 * repo or a GitHub account. Each was decided from the project's own site,
 * repo, README and SCF page (see the comments beside each map entry). Merge
 * only when two rows are the same product; otherwise fix the shared or wrong
 * link and keep both rows, since a wrong merge deletes a real project.
 *
 * DUPE_MERGES lives inside scripts/data/curate-projects.ts, so the merge half
 * drives that script with a fake Payload (the curate-waslive-callsites
 * harness) and reads its dry-run plan.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	ALIAS_ADD,
	curatedFieldsFor,
	DESCRIPTION_FIXES,
	GITHUB_LINK_FIX,
	GITHUB_LINK_REMOVE,
	GITHUB_REPOS_ADD,
	GITHUB_REPOS_SET,
	NAME_FIXES,
	OWNERSHIP_COVERAGE,
	SEEDS,
	STATUS_FIX,
	STATUS_SOURCE_RETRACT,
	statusFixHold,
	TWITTER_LINK_FIX,
	WEBSITE_FIXES,
	WEBSITE_REMOVE,
} from "../../../scripts/data/curation-maps";
import { isDenied } from "../repo-allowlist";

// biome-ignore lint/suspicious/noExplicitAny: fake Payload rows
type Row = Record<string, any>;
const state: { rows: Row[]; updates: Array<{ id: string; data: Row }> } = {
	rows: [],
	updates: [],
};

vi.mock("../../../scripts/load-env", () => ({}));
// The harness ends a pass by throwing from a mocked process.exit; a flushed
// exit would call it from a write callback, outside the script.
vi.mock("../../../scripts/lib/exit-after-flush", () => ({
	exitAfterFlush: (code?: number) => process.exit(code),
}));
vi.mock("../../payload.config", () => ({ default: Promise.resolve({}) }));
vi.mock("payload", () => ({
	getPayload: async () => ({
		// biome-ignore lint/suspicious/noExplicitAny: Payload query shape
		find: async ({ collection, where }: any) => {
			const want = where?.slug?.equals;
			const docs =
				collection === "projects" && typeof want === "string"
					? state.rows.filter((r) => r.slug === want)
					: [];
			return { docs, totalDocs: docs.length };
		},
		findByID: async ({ id }: { id: string }) =>
			state.rows.find((r) => r.id === id),
		update: async (a: { id: string; data: Row }) => {
			state.updates.push({ id: a.id, data: a.data });
			return {};
		},
		create: async () => ({}),
	}),
}));

class Exit extends Error {}

/** Runs the curate pass once and returns what it printed. */
async function curate(rows: Row[], execute: boolean): Promise<string[]> {
	state.rows = rows;
	state.updates = [];
	const lines: string[] = [];
	const argv = process.argv;
	process.argv = execute ? [...argv, "--execute"] : [...argv];
	vi.spyOn(console, "log").mockImplementation((...a) => {
		lines.push(a.join(" "));
	});
	vi.spyOn(console, "error").mockImplementation(() => {});
	vi.stubGlobal("fetch", async () => new Response("", { status: 200 }));
	let finish: () => void = () => {};
	const exited = new Promise<void>((r) => {
		finish = r;
	});
	let calls = 0;
	vi.spyOn(process, "exit").mockImplementation(() => {
		if (calls++ === 0) {
			finish();
			throw new Exit();
		}
		return undefined as never;
	});
	vi.resetModules();
	try {
		await import("../../../scripts/data/curate-projects");
		await exited;
	} finally {
		process.argv = argv;
	}
	return lines;
}

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

const scf = (slug: string, rounds: number[], total: number) => ({
	awarded: true,
	slug,
	sourceUrl: `https://communityfund.stellar.org/project/${slug}`,
	totalAwarded: total,
	awardedRounds: rounds,
	basis: "official-record",
	asOf: "2026-11-12",
});
const row = (slug: string, extra: Row = {}): Row => ({
	id: `id-${slug}`,
	slug,
	name: slug,
	status: "Live",
	links: {},
	github: { repos: [] },
	scf: {},
	...extra,
});

/** Same product twice: [shadow, canonical, does the award move]. */
const MERGES: Array<[string, string, boolean]> = [
	["safu-protocol", "safu", true],
	["cryptix", "stellar-token-launchpad", false],
	["net-sdk", "net-stellar-sdk", true],
	["ios-mac-stellar-sdk", "ios-stellar-sdk", false],
	["lusty-finance", "lusty", true],
	["autowhale", "renesis", true],
	["stellar-vrf", "vrf-soroban", false],
	["soroban-elk", "stellar-command-insights", false],
];
/** One maker, two products: never folded. */
const KEPT_APART = [
	["estrela", "allbridge"],
	["inference", "inferera"],
	["octarine", "mystic"],
	["chaincerts", "chaincred"],
	["catalyst", "chef"],
	["rampmedaddy", "wellspring"],
	["pakananet", "stellar-razor-and-blazor-suite"],
];

function rows(): Row[] {
	const out: Row[] = [];
	for (const [dupe, canonical, award] of MERGES) {
		out.push(
			row(dupe, award ? { scf: scf(`${dupe}-page`, [44], 30000) } : {}),
			row(canonical),
		);
	}
	for (const pair of KEPT_APART) for (const s of pair) out.push(row(s));
	const set = (slug: string, extra: Row) => {
		const r = out.find((x) => x.slug === slug);
		if (r) Object.assign(r, extra);
		else out.push(row(slug, extra));
	};
	set("estrela", {
		links: { github: "https://github.com/allbridge-io/allbridge-core-js-sdk" },
		github: {
			orgLogin: "allbridge-io",
			repos: [
				{ owner: "allbridge-io", name: "allbridge-core-js-sdk" },
				{ owner: "allbridge-io", name: "dex-soroban-contracts" },
			],
		},
	});
	set("catalyst", {
		links: { github: "https://github.com/stellar-chef/stellar-chef" },
		github: {
			orgLogin: "stellar-chef",
			repos: [{ owner: "stellar-chef", name: "stellar-chef" }],
		},
	});
	set("wellspring", {
		github: {
			orgLogin: "trustek-io",
			repos: [
				{ owner: "trustek-io", name: "wellspring-mvp-treasurymanagement" },
				{ owner: "trustek-io", name: "rampmedaddy-frontend" },
			],
		},
	});
	set("moneygram", {
		links: {
			github: "https://github.com/stellar/moneygram-access-wallet-mvp",
		},
		github: {
			orgLogin: "stellar",
			repos: [{ owner: "stellar", name: "moneygram-access-wallet-mvp" }],
		},
	});
	// Already at the target, in another case: the set must read as done.
	set("pakananet", {
		links: {
			github: "https://github.com/lockb0x-llc/pakana-stellar-razor-components",
		},
		github: {
			orgLogin: "lockb0x-llc",
			repos: [
				{ owner: "lockb0x-llc", name: "pakana-stellar-razor-components" },
			],
		},
	});
	set("stellar-razor-and-blazor-suite", {
		types: ["SDK"],
		links: {
			github: "https://github.com/lockb0x-llc/Pakana-Stellar-Razor-Components",
		},
		github: {
			orgLogin: "lockb0x-llc",
			repos: [
				{ owner: "lockb0x-llc", name: "pakana-stellar-razor-components" },
			],
		},
	});
	// Already at the target, in another case: the set must read as done.
	set("chaincred", {
		links: { github: "https://github.com/Prince29chouhan/ChainCred" },
		github: {
			orgLogin: "prince29chouhan",
			repos: [{ owner: "prince29chouhan", name: "chaincred" }],
		},
	});
	set("vrf-soroban", {
		status: "Development",
		statusBasis: "human-verified",
	});
	set("stellar-registry", {
		github: {
			orgLogin: "theahaco",
			repos: [
				{ owner: "theahaco", name: "scaffold-stellar" },
				{ owner: "stellar-registry", name: "contracts" },
				{ owner: "stellar-registry", name: "cli" },
			],
		},
	});
	// The canonical keeps its human Inactive verdict.
	set("stellar-token-launchpad", {
		status: "Inactive",
		statusBasis: "human-verified",
		statusSourceUrl: "https://tokenlaunchpad.eu/",
	});
	set("allbridge", {});
	return out;
}

describe("the 2026-11-12 duplicate merges", () => {
	it("folds each same-product pair onto its canonical row", async () => {
		const lines = await curate(rows(), false);
		for (const [dupe, canonical] of MERGES)
			expect(
				lines.some((l) =>
					l.startsWith(`  ${dupe}: → shadow of ${canonical} (`),
				),
				`${dupe} → ${canonical}`,
			).toBe(true);
	});

	it("moves the award with the fold where only the shadow held one", async () => {
		const lines = await curate(rows(), false);
		for (const [dupe, canonical, award] of MERGES)
			expect(
				lines.some((l) =>
					l.startsWith(`  ${canonical}: SCF record ← ${dupe} (`),
				),
				`${dupe} → ${canonical}`,
			).toBe(award);
	});

	it("never folds two products of one maker", async () => {
		const lines = await curate(rows(), false);
		for (const pair of KEPT_APART)
			for (const s of pair)
				expect(
					lines.filter((l) => l.startsWith(`  ${s}: → shadow of `)),
					s,
				).toEqual([]);
	});

	it("parks the shadow at Draft and leaves the canonical's status alone", async () => {
		await curate(rows(), true);
		const shadow = state.updates.find((u) => u.id === "id-cryptix");
		expect(shadow?.data).toMatchObject({
			canonicalSlug: "stellar-token-launchpad",
			status: "Draft",
		});
		const canon = state.updates.filter(
			(u) => u.id === "id-stellar-token-launchpad",
		);
		expect(canon.some((u) => "status" in u.data)).toBe(false);
	});
});

describe("links shared by two products move to the right one", () => {
	it("each pair's wrong link is replaced or removed, value-guarded", async () => {
		const lines = await curate(rows(), false);
		expect(lines).toContain(
			"  estrela: github https://github.com/allbridge-io/allbridge-core-js-sdk → https://github.com/allbridge-io/dex-soroban-contracts",
		);
		expect(lines).toContain(
			"  catalyst: github REMOVED (was https://github.com/stellar-chef/stellar-chef)",
		);
		expect(lines).toContain(
			"  moneygram: github REMOVED (was https://github.com/stellar/moneygram-access-wallet-mvp)",
		);
	});

	it("the github group follows, so no project keeps claiming a repo it lost", async () => {
		const lines = await curate(rows(), false);
		expect(lines).toContain(
			"  wellspring: github {orgLogin trustek-io, repos trustek-io/wellspring-mvp-treasurymanagement trustek-io/rampmedaddy-frontend} → {orgLogin trustek-io, repos trustek-io/wellspring-mvp-treasurymanagement}",
		);
		expect(lines).toContain(
			"  moneygram: github {orgLogin stellar, repos stellar/moneygram-access-wallet-mvp} → {orgLogin (none), repos (none)}",
		);
		expect(lines).toContain(
			"  catalyst: github {orgLogin stellar-chef, repos stellar-chef/stellar-chef} → {orgLogin (none), repos (none)}",
		);
		expect(lines).toContain(
			"  estrela: github {orgLogin allbridge-io, repos allbridge-io/allbridge-core-js-sdk allbridge-io/dex-soroban-contracts} → {orgLogin allbridge-io, repos allbridge-io/dex-soroban-contracts}",
		);
		// GitHub logins are case-insensitive: a case difference is no write.
		expect(lines).toContain("  chaincred: github group already set, skip");
	});

	it("the repo a row lost is claimed by its own project, so the next repo pass rejoins it", async () => {
		const lines = await curate(rows(), false);
		// theahaco/attest-contract now answers 301 to stellar-registry/actions:
		// listed under its old path, the repo pass finds the stored row and
		// rewrites it under the new name and the registry's slug.
		expect(lines).toContain(
			"  stellar-registry: github.repos +theahaco/attest-contract",
		);
		expect(lines).toContain(
			"  allbridge: github.repos +allbridge-io/allbridge-core-js-sdk",
		);
	});

	it("a group set owns the github group, so the feed sync cannot put a lost repo back", () => {
		expect(OWNERSHIP_COVERAGE.map((c) => c.name)).toContain("GITHUB_REPOS_SET");
		for (const slug of Object.keys(GITHUB_REPOS_SET))
			expect(curatedFieldsFor(slug), slug).toContain("github");
	});

	it("the github group set matches the link each row ends with", () => {
		for (const [slug, g] of Object.entries(GITHUB_REPOS_SET)) {
			if (slug in GITHUB_LINK_REMOVE) {
				expect(g, slug).toEqual({ orgLogin: null, repos: [] });
				continue;
			}
			const link = GITHUB_LINK_FIX[slug];
			if (!link) continue;
			const [owner, name] = link.replace("https://github.com/", "").split("/");
			expect(g.orgLogin?.toLowerCase(), slug).toBe(owner.toLowerCase());
			if (name)
				expect(
					g.repos.map((r) => `${r.owner}/${r.name}`.toLowerCase()),
					slug,
				).toContain(`${owner}/${name}`.toLowerCase());
		}
	});

	it("names each link fix after the evidence-tied target", () => {
		expect(GITHUB_LINK_FIX.estrela).toBe(
			"https://github.com/allbridge-io/dex-soroban-contracts",
		);
		expect(GITHUB_LINK_FIX.chaincred).toBe(
			"https://github.com/Prince29chouhan/ChainCred",
		);
		expect(GITHUB_LINK_FIX.inferera).toBe(
			"https://github.com/Inferara/soroban-ret",
		);
		expect(GITHUB_LINK_FIX.pretium).toBe(
			"https://github.com/derrickbundi/pretium-mcp",
		);
		expect(WEBSITE_FIXES.inference).toBe("https://inference-lang.org/");
		expect(TWITTER_LINK_FIX.lusty).toBe("https://x.com/Lustyfinance");
		expect(GITHUB_REPOS_ADD.allbridge).toContainEqual({
			owner: "allbridge-io",
			name: "allbridge-core-js-sdk",
		});
	});
});

describe("a status that rested on another product's evidence is withdrawn", () => {
	it("estrela's rested on the Allbridge Core bridge SDK", () => {
		// Owner call 2026-12-07: retired on the AMM's own repository, not
		// the bridge's, with no launch recorded.
		expect(STATUS_FIX.estrela).toMatchObject({
			from: "Live",
			to: "Inactive",
			basis: "human-verified",
			asOf: "2026-12-07",
			sourceUrl:
				"https://github.com/allbridge-io/dex-soroban-contracts/commits/main",
			wasLive: false,
		});
		expect(
			statusFixHold(STATUS_FIX.estrela, {
				status: "Live",
				statusBasis: "repo-activity",
			}),
		).toBeNull();
		expect(STATUS_SOURCE_RETRACT.estrela).toBe(
			"https://github.com/allbridge-io/allbridge-core-js-sdk",
		);
	});
	it("mystic's rested on Octarine's repo", () => {
		expect(STATUS_FIX.mystic).toMatchObject({
			from: "Development",
			to: "Development",
			basis: "unverified",
			withdraw: true,
			replaceNote: true,
		});
		expect(STATUS_SOURCE_RETRACT.mystic).toBe(
			"https://github.com/mystic-finance/Stellar-RFQ/blob/main/docs/MILESTONE_1.md",
		);
	});
});

describe("Inferera is Inferara's Soroban decompiler, under its own name", () => {
	it("renamed, with the old spelling kept as an alias", () => {
		expect(NAME_FIXES.inferera).toBe("soroban-ret");
		expect(ALIAS_ADD.inferera).toEqual(
			expect.arrayContaining(["Inferara", "Inferera"]),
		);
	});
	it("describes the decompiler, not the Inference language", () => {
		expect(DESCRIPTION_FIXES.inferera).toMatch(/decompil/i);
		expect(DESCRIPTION_FIXES.inferera).not.toMatch(/specification language/);
	});
});

describe("kedgeway is seeded from its npm release", () => {
	const seed = SEEDS.find((s) => s.slug === "kedgeway");
	it("a Live tooling row on package-release, citing the registry record", () => {
		expect(seed).toMatchObject({
			name: "kedgeway",
			category: "Tooling",
			status: "Live",
			types: ["SDK"],
			supportedNetworks: [],
			statusBasis: "package-release",
			statusAsOf: "2026-11-12",
			statusSourceUrl: "https://registry.npmjs.org/kedgeway",
			links: {
				website: "https://kedgeway.vercel.app/",
				github: "https://github.com/Klorenn/kedgeway",
			},
		});
	});
	it("the dry run plans its create", async () => {
		const lines = await curate(rows(), false);
		expect(lines).toContain("  kedgeway: CREATE (Live, SDK)");
	});
});

describe("BLNT is created by the curation lane's seed path (2026-11-24)", () => {
	it("the dry run plans its create, and skips it once the row exists", async () => {
		expect(await curate(rows(), false)).toContain(
			"  blnt: CREATE (Live, Lending)",
		);
		const again = await curate([...rows(), row("blnt")], false);
		expect(again.some((l) => /^ {2}blnt: exists, skip/.test(l))).toBe(true);
	});
});

/** The GitHub link a row ends with once the maps apply to its stored one. */
const endLink = (slug: string, stored: string): string | null => {
	const norm = (u: string) => u.replace(/\/+$/, "");
	if (
		GITHUB_LINK_REMOVE[slug] &&
		norm(GITHUB_LINK_REMOVE[slug]) === norm(stored)
	)
		return null;
	return GITHUB_LINK_FIX[slug] ?? stored;
};
/** enrich-repos fans a bare owner link (github.com/<login>) out to every
 * repo that owner holds (orgLoginOf); a repo link it does not. */
const fansOut = (link: string | null) =>
	!!link && /^https?:\/\/(www\.)?github\.com\/[^/\s]+\/?$/i.test(link);

describe("Pakana.Net publishes no repo of its own (gate M2)", () => {
	const stored =
		"https://github.com/lockb0x-llc/pakana-stellar-razor-components";
	it("its link is removed, not pointed at the company org", () => {
		expect(endLink("pakananet", stored)).toBeNull();
		expect(fansOut(endLink("pakananet", stored))).toBe(false);
		// The org link would have fanned out to all 29 of lockb0x-llc's repos.
		expect(fansOut("https://github.com/lockb0x-llc")).toBe(true);
		expect(GITHUB_REPOS_SET.pakananet).toEqual({ orgLogin: null, repos: [] });
	});
	// Its status moves on its own evidence (find-active round 3, 2026-12-16);
	// what this gate guards is its GitHub link.
	it("the Razor suite keeps its own repo and gets no GitHub write", async () => {
		const lines = await curate(rows(), false);
		expect(lines).toContain(`  pakananet: github REMOVED (was ${stored})`);
		expect(
			lines.filter(
				(l) =>
					l.startsWith("  stellar-razor-and-blazor-suite:") &&
					/github/i.test(l),
			),
		).toEqual([]);
		await curate(rows(), true);
		expect(
			state.updates.filter(
				(u) =>
					u.id === "id-stellar-razor-and-blazor-suite" &&
					("links" in u.data || "orgLogin" in u.data),
			),
		).toEqual([]);
	});
});

describe("VRF-Soroban runs on mainnet (gate B2)", () => {
	it("a dated, sourced Live verdict from the chain", () => {
		expect(STATUS_FIX["vrf-soroban"]).toMatchObject({
			from: "Development",
			to: "Live",
			basis: "human-verified",
			asOf: "2026-11-12",
			sourceUrl:
				"https://horizon.stellar.org/transactions/5f1f72ba18ec312ab3a033905a2687ec2b56d33606b008f2499c92928bc82f51",
		});
		expect(STATUS_FIX["vrf-soroban"].note).toContain(
			"CAW6KECQMHRTX2GS3JVHWBMOB5JNNOHNOCE635RQS4SWJ72YF56EUPRX",
		);
	});
	it("the dry run moves it while folding stellar-vrf into it", async () => {
		const lines = await curate(rows(), false);
		expect(lines).toContain("  vrf-soroban: status Development → Live");
		expect(
			lines.some((l) =>
				l.startsWith("  stellar-vrf: → shadow of vrf-soroban ("),
			),
		).toBe(true);
	});
});

describe("gate lows", () => {
	it("soroban-ret rests on its crates.io release, not the maker's site", () => {
		expect(STATUS_FIX.inferera).toMatchObject({
			from: "Live",
			to: "Live",
			basis: "package-release",
			asOf: "2026-07-26",
			sourceUrl: "https://crates.io/api/v1/crates/soroban-ret",
		});
	});
	it("stellar-command-insights carries the site its SCF page names", () => {
		expect(WEBSITE_FIXES["stellar-command-insights"]).toBe(
			"https://voluble-fairy-844611.netlify.app/",
		);
	});
	it("an exact group set and an additive repo list never name the same row", () => {
		const both = Object.keys(GITHUB_REPOS_SET).filter(
			(s) => s in GITHUB_REPOS_ADD,
		);
		expect(both).toEqual([]);
	});
});

describe("claims on taken-over GitHub paths are removed (2026-11-12)", () => {
	/** [slug, stored links.github, stored github group]. */
	const TAKEN: Array<[string, string, Row]> = [
		[
			"planet-pay",
			"https://github.com/scalemote/flow",
			{ orgLogin: "scalemote", repos: [{ owner: "scalemote", name: "flow" }] },
		],
		[
			"web3-antivirus",
			"https://github.com/web3-antivirus",
			{
				orgLogin: "web3-antivirus",
				repos: [{ owner: "web3-antivirus", name: "chrome-extension" }],
			},
		],
		[
			"sora",
			"https://github.com/yk-labs-dev/soroban-cli-gui",
			{
				orgLogin: "yk-labs-dev",
				repos: [{ owner: "yk-labs-dev", name: "soroban-cli-gui" }],
			},
		],
		[
			"hermes",
			"https://github.com/orbit-cdp/hermes",
			{
				orgLogin: "orbit-cdp",
				repos: [{ owner: "orbit-cdp", name: "hermes" }],
			},
		],
	];
	const stored = () =>
		TAKEN.map(([slug, github, group]) =>
			row(slug, {
				links: {
					github,
					website: slug === "hermes" ? github : null,
				},
				github: group,
			}),
		);

	it("each row ends with no link, no group and nothing to fan out", () => {
		for (const [slug, github] of TAKEN) {
			expect(endLink(slug, github), slug).toBeNull();
			expect(GITHUB_REPOS_SET[slug], slug).toEqual({
				orgLogin: null,
				repos: [],
			});
			expect(curatedFieldsFor(slug), slug).toContain("links.github");
		}
		expect(WEBSITE_REMOVE.hermes).toBe("https://github.com/orbit-cdp/hermes");
	});

	it("the dry run plans each removal", async () => {
		const lines = await curate(stored(), false);
		for (const [slug, github, group] of TAKEN) {
			expect(lines).toContain(`  ${slug}: github REMOVED (was ${github})`);
			expect(lines).toContain(
				`  ${slug}: github {orgLogin ${group.orgLogin}, repos ${group.repos[0].owner}/${group.repos[0].name}} → {orgLogin (none), repos (none)}`,
			);
		}
		expect(lines).toContain(
			"  hermes: website REMOVED (was https://github.com/orbit-cdp/hermes)",
		);
	});

	it("a row relinked since is left alone", async () => {
		const lines = await curate(
			[row("planet-pay", { links: { github: "https://github.com/a/b" } })],
			false,
		);
		expect(lines).toContain(
			"  planet-pay: github is https://github.com/a/b, not the recorded dead value — skip (relinked since)",
		);
	});

	it("the rows already serving those repos are denied, so a prune removes them", () => {
		for (const name of [
			"Moon-Launch/flow",
			"orbit-cdp/hermes",
			"Moon-Launch/hermes",
			"web3-antivirus/soroban-cli-gui",
			"web3-antivirus/FADA",
		])
			expect(isDenied(name), name).toBe(true);
		// The paths' honest neighbours stay indexable.
		expect(isDenied("zenith-protocols/hermes")).toBe(false);
		expect(isDenied("tolgayayci/sora")).toBe(false);
	});
});

describe("rows that stored another project's SCF page lose it (2026-12-04)", () => {
	/** [row, the other project's page it stored, with no award]. */
	const NO_AWARD: Array<[string, string]> = [
		["rails", "agtrail-stellar-food-traceability-rpw"],
		["trace", "agtrail-stellar-food-traceability-rpw"],
		["mesh", "bpv-stellarmesh-anchor-afq"],
		["dd", "choppaddi-vmf"],
		["merkl", "merkle-science-plattform-for-soroban-lhx"],
		[
			"brl",
			"regulated-brl-settlement-for-fx-and-institutional-payments-on-stellar-2vu",
		],
		["ars", "stellar-surge-1gh"],
		["lemon", "unstoppable-money-eii"],
		["usdc", "vank-anchor-usdc-cop-onoff-ramp-for-the-stellar-ecosystem-xeq"],
		["velo", "wirex-vottun-stellar-sdk-a-scalable-development-framework-icl"],
		["arf", "stellar-flutter-sdk-mw3"],
	];
	const stored = () =>
		NO_AWARD.map(([slug, page]) =>
			row(slug, {
				scf: {
					awarded: false,
					lastAwardedRound: null,
					slug: page,
					totalAwarded: null,
					awardedRounds: [],
					roundAwards: [],
					// a payment record read off the page goes with the page
					paid: { totalAwarded: 0, totalPaid: 1, builds: [] },
				},
			}),
		);
	const all = NO_AWARD;

	it("the dry run names the page each row loses", async () => {
		const lines = await curate(stored(), false);
		for (const [slug, page] of NO_AWARD)
			expect(lines).toContain(
				`  ${slug}: scf awarded=false→false total=null→null rounds=[]→[] page=${page}→null`,
			);
		expect(state.updates).toEqual([]);
	});

	it("an execute leaves no page, award, round award or payment record", async () => {
		await curate(stored(), true);
		for (const [slug] of all) {
			const written = state.updates.find((u) => u.id === `id-${slug}`)?.data
				.scf;
			expect(written, slug).toMatchObject({
				awarded: false,
				totalAwarded: null,
				awardedRounds: [],
				roundAwards: [],
				slug: null,
				sourceUrl: null,
				lastAwardedRound: null,
				paid: null,
				// curate's record: the SCF sync holds it and writes nothing back
				basis: "human-verified",
			});
		}
	});

	it("a second run plans nothing", async () => {
		await curate(stored(), true);
		const after = stored().map((r) => ({
			...r,
			scf: state.updates.find((u) => u.id === r.id)?.data.scf,
		}));
		const lines = await curate(after, true);
		for (const [slug] of all)
			expect(lines).toContain(`  ${slug}: scf already in sync, skip`);
		expect(state.updates.filter((u) => "scf" in u.data)).toEqual([]);
	});

	// An unlink kept whatever round awards the row stored. hermes, unlinked on
	// 2026-09-06, still served ZENEX's SCF #32 Build award of $150,000 as a
	// round award on 2026-12-04, with no page to cite:
	// https://stellarlight.xyz/api/projects?where[slug][equals]=hermes
	it("a round award read off the other project's page goes with the page", async () => {
		const copied = (round: number, amountUSD: number) => ({
			round,
			awardName: null,
			amountUSD,
			awardType: "Build",
			sourceUrl: null,
		});
		const rows = () => [
			// the state hermes served: unlinked and stamped, the list left behind
			row("hermes", {
				scf: {
					awarded: false,
					lastAwardedRound: null,
					slug: null,
					sourceUrl: null,
					totalAwarded: null,
					awardedRounds: [],
					roundAwards: [copied(32, 150000)],
					paid: null,
					basis: "human-verified",
				},
			}),
			// one of the eleven, had the SCF sync written the page's award first
			row("rails", {
				scf: {
					awarded: false,
					lastAwardedRound: null,
					slug: "agtrail-stellar-food-traceability-rpw",
					totalAwarded: null,
					awardedRounds: [],
					roundAwards: [copied(30, 50000)],
					paid: null,
				},
			}),
		];
		const lines = await curate(rows(), false);
		expect(lines).toContain(
			"  hermes: scf awarded=false→false total=null→null rounds=[]→[] page=null→null roundAwards=1→0",
		);
		expect(lines).toContain(
			"  rails: scf awarded=false→false total=null→null rounds=[]→[] page=agtrail-stellar-food-traceability-rpw→null roundAwards=1→0",
		);
		await curate(rows(), true);
		for (const slug of ["hermes", "rails"])
			expect(
				state.updates.find((u) => u.id === `id-${slug}`)?.data.scf.roundAwards,
				slug,
			).toEqual([]);
	});

	// bridge and blink served lomi.'s SCF #45 and Blink Wallet's SCF #44.
	// Both recipients are seeded and the SCF sync moves the awards, so no
	// hand record is left to hold either row against it.
	it("bridge and blink are left to the SCF sync: curate plans nothing for their awards", async () => {
		const rows = [
			row("bridge", {
				scf: scf("bridgeanchor-xofusdc-for-lomi-xpb", [45], 95000),
			}),
			row("blink", { scf: scf("blink-4xa", [44], 75000) }),
		];
		const lines = await curate(rows, true);
		expect(lines.filter((l) => /^ {2}(bridge|blink): scf /.test(l))).toEqual(
			[],
		);
		expect(state.updates.filter((u) => "scf" in u.data)).toEqual([]);
	});
});
