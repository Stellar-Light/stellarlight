/**
 * Code-truth answer-key probes — the engine's question-level gate over the
 * scan-derived layers (interfaces, domains, deps, usage, depth, contracts).
 *
 * The existing repo-search probes freeze IDENTITY truth (query → repo).
 * These freeze CODE truth: what the serve paths must answer about code we
 * have scanned. Every expected value was read from the live DB on
 * 2026-08-15 (reflector row: codeDomains ["oracle"], 48 interface entries,
 * codeDepth 0.74, codeInUse.contracts 1, stellarDeps ["soroban-sdk"];
 * dependsOn=soroban-sdk true count 299). Probes 1-2 and the explain
 * interface/usage keys also GATE the 2026-08-15 serve-path fixes: the
 * pool-cap defect (filter-only browse capped candidates at the top-200 by
 * repoScore, serving [] for domain= and 9/299 for dependsOn=) and the
 * explain assembly missing contractInterface/stellarDeps/codeInUse.
 *
 *   npx tsx scripts/eval/code-truth-probes.ts
 *   BASE_URL=http://localhost:3000 npx tsx scripts/eval/code-truth-probes.ts
 *
 * Exits 1 on any miss. Cache-busted (repos CDN cache ~5min).
 */

import { exitAfterFlush } from "../lib/exit-after-flush";

const BASE = process.env.BASE_URL || "https://stellarlight.xyz";

const REFLECTOR = "reflector-network/reflector-contract";

type Probe = {
	name: string;
	path: string;
	/** Endpoint 400s unknown params by design — no cache-buster. */
	strict?: boolean;
	/** null = pass, string = failure detail, couldNotCheck = the API answered
	 * without the fact this probe grades (a partial page): not a pass, not a miss. */
	// biome-ignore lint/suspicious/noExplicitAny: probe bodies are shape-checked inline
	test: (body: any) => string | null | { couldNotCheck: string };
};

const lower = (v: unknown) => String(v ?? "").toLowerCase();

const PROBES: Probe[] = [
	{
		name: "filter-only browse: domain=oracle surfaces reflector",
		path: "/api/repos/search?domain=oracle&limit=50",
		test: (b) =>
			(b.repos ?? []).some((r: { fullName?: string }) =>
				lower(r.fullName).includes(REFLECTOR),
			)
				? null
				: `reflector absent from ${b.repos?.length ?? 0} rows`,
	},
	{
		name: "filter-only browse: dependsOn=soroban-sdk sees the whole corpus",
		path: "/api/repos/search?dependsOn=soroban-sdk&limit=50",
		test: (b) => {
			// A partial page (a backend read failed) serves total null and may
			// be missing rows, so neither the count nor membership can be graded.
			if (b.meta?.partial === true || b.meta?.counts?.total == null)
				return {
					couldNotCheck: `total ${b.meta?.counts?.total}, partial ${b.meta?.partial}`,
				};
			const total = b.meta?.counts?.total ?? 0;
			if (total < 250) return `total ${total} < 250 (pool-cap regression)`;
			return (b.repos ?? []).some((r: { fullName?: string }) =>
				lower(r.fullName).includes("blend-capital/blend-contracts"),
			)
				? null
				: "blend-contracts absent from served rows";
		},
	},
	{
		name: "filtered search: q=oracle&domain=oracle ranks reflector top-3",
		path: "/api/repos/search?q=oracle&domain=oracle&limit=3",
		test: (b) =>
			(b.repos ?? []).some((r: { fullName?: string }) =>
				lower(r.fullName).includes(REFLECTOR),
			)
				? null
				: `top-3 was [${(b.repos ?? []).map((r: { fullName?: string }) => r.fullName).join(", ")}]`,
	},
	{
		name: "explain: scan-derived layers all served",
		path: `/api/repos/explain?q=${encodeURIComponent("what price feeds does this oracle expose")}&repo=${REFLECTOR}`,
		test: (b) => {
			const cv = b.codeVerified;
			if (!cv) return "codeVerified null";
			if (!(cv.codeDomains ?? []).includes("oracle"))
				return `codeDomains ${JSON.stringify(cv.codeDomains)}`;
			if (!(typeof cv.codeDepth === "number" && cv.codeDepth > 0.5))
				return `codeDepth ${cv.codeDepth}`;
			const iface: string[] = cv.contractInterface ?? [];
			if (iface.length < 40)
				return `contractInterface ${iface.length} entries (< 40)`;
			if (!iface.some((s) => lower(s).includes("lastprice")))
				return "no lastprice entry in contractInterface";
			if (!(cv.stellarDeps ?? []).includes("soroban-sdk"))
				return `stellarDeps ${JSON.stringify(cv.stellarDeps)}`;
			const contracts = cv.codeInUse?.contracts;
			if (!(typeof contracts === "number" && contracts >= 1))
				return `codeInUse.contracts ${contracts}`;
			return null;
		},
	},
	{
		name: "contracts registry: reflector fully joined (id + audits + domain)",
		// By name, not the default first page: the registry outgrew page one
		// (2026-11-24) and reflector fell off it while its row stayed whole.
		path: "/api/contracts?q=reflector&limit=20",
		strict: true,
		test: (b) => {
			const row = (b.contracts ?? []).find(
				(c: { repo?: { fullName?: string } }) =>
					lower(c.repo?.fullName) === REFLECTOR,
			);
			if (!row) return "reflector row absent";
			const id = row.contractId ?? row.mainnetContractId ?? "";
			if (!String(id).startsWith("CAFJZQWSED6Y")) return `contractId ${id}`;
			if ((row.audits ?? []).length < 3)
				return `audits ${(row.audits ?? []).length} (< 3)`;
			return null;
		},
	},
	{
		name: "contracts registry: domain=oracle filter",
		path: "/api/contracts?domain=oracle&limit=20",
		strict: true,
		test: (b) =>
			(b.contracts ?? []).some(
				(c: { repo?: { fullName?: string } }) =>
					lower(c.repo?.fullName) === REFLECTOR,
			)
				? null
				: "reflector absent from domain=oracle",
	},
	{
		name: "trust composite: reflector fully joined with drift + signals",
		path: `/api/repos/trust?repo=${REFLECTOR}`,
		strict: true,
		test: (b) => {
			const r = b.report;
			if (!r) return "report absent";
			if (r.codeTruth?.interfaceSize < 40)
				return `interfaceSize ${r.codeTruth?.interfaceSize}`;
			if ((r.audits?.count ?? 0) < 3) return `audits ${r.audits?.count}`;
			for (const want of ["live-on-mainnet", "multi-audited", "scanned"])
				if (!(r.signals ?? []).includes(want)) return `signal ${want} missing`;
			// Reflector's two oracle contracts emitted events in about 789,000
			// ledgers by 2026-11-22; the floor only has to tell "in use" from
			// "not read".
			if (!(r.usage?.activeLedgers > 100_000))
				return `usage.activeLedgers ${r.usage?.activeLedgers}`;
			return null;
		},
	},
	{
		name: "vet-idea composite: lending idea joins all blocks",
		path: "/api/vet-idea?q=lending%20protocol%20for%20rwas",
		strict: true,
		test: (b) => {
			const r = b.report;
			if (!r) return "report absent";
			if (r.vertical !== "Lending" && r.vertical !== "RWA")
				return `vertical ${r.vertical}`;
			if (!(r.competitors?.repos?.length >= 1)) return "no competitor repos";
			if (!r.gap) return "gap block absent";
			if (!(r.maturity?.auditedProjects >= 1))
				return `auditedProjects ${r.maturity?.auditedProjects} (blend should count)`;
			return null;
		},
	},
	{
		name: "scf-pitch composite: lending idea joins round + peers + angles",
		path: "/api/scf-pitch?q=lending%20protocol%20for%20rwas",
		strict: true,
		test: (b) => {
			const r = b.report;
			if (!r) return "report absent";
			if (!r.round?.source) return "round block absent";
			if (!Array.isArray(r.fundedPeers)) return "fundedPeers absent";
			if (!(r.fundingBar?.fundedProjects >= 1))
				return `fundedProjects ${r.fundingBar?.fundedProjects} (blend should count)`;
			if (!(Array.isArray(r.angles) && r.angles.length >= 1))
				return "no angles derived";
			return null;
		},
	},
	{
		name: "row plumbing floor: reflector scan state + usage persisted",
		path: `/api/repos?where%5BfullName%5D%5Bequals%5D=${encodeURIComponent(REFLECTOR)}&limit=1&depth=0`,
		test: (b) => {
			const d = b.docs?.[0];
			if (!d) return "row absent";
			if (d.codeScanState !== "scanned")
				return `codeScanState ${d.codeScanState}`;
			if (!(Array.isArray(d.codeDomains) && d.codeDomains.includes("oracle")))
				return `codeDomains ${JSON.stringify(d.codeDomains)}`;
			if (!((d.codeInUse?.activeLedgers ?? 0) > 100_000))
				return `codeInUse.activeLedgers ${d.codeInUse?.activeLedgers}`;
			return null;
		},
	},
];

async function main(): Promise<number> {
	let failed = 0;
	let unchecked = 0;
	for (const p of PROBES) {
		const url = p.strict
			? `${BASE}${p.path}`
			: `${BASE}${p.path}${p.path.includes("?") ? "&" : "?"}_probe=${Date.now()}`;
		let detail: ReturnType<Probe["test"]>;
		try {
			const res = await fetch(url);
			if (!res.ok) throw new Error(`http ${res.status}`);
			detail = p.test(await res.json());
		} catch (err) {
			detail = `request failed: ${(err as Error).message}`;
		}
		if (detail === null) {
			console.log(`✓ ${p.name}`);
		} else if (typeof detail === "object") {
			console.log(`? ${p.name}: could not check (${detail.couldNotCheck})`);
			unchecked += 1;
		} else {
			console.error(`✗ ${p.name} — ${detail}`);
			failed += 1;
		}
	}
	// could-not-check is neither passed nor a miss: it does not exit 1 (a red
	// here reads as "code answers regressed") and is never counted as passed.
	console.log(
		`\n${PROBES.length - failed - unchecked}/${PROBES.length} code-truth probes passed, ${unchecked} could not check`,
	);
	return failed === 0 ? 0 : 1;
}

main().then((code) => exitAfterFlush(code));

// Global-scope collision guard: with no import/export, tsc puts this file
// in the shared global scope where every script's main/BASE/PROBES collide —
// and WHICH file draws the error depends on enumeration order, which differs
// macOS vs linux (the baseline divergence of 2026-09-01). export{} makes it a
// module; tsx runtime behavior is unchanged.
export {};
