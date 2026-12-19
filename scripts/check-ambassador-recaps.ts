/**
 * Ambassador recap intake. Reads every Stellar Ambassador Program recap that
 * stellar.org's sitemap lists, takes the projects its spotlight and Instaward
 * sections name, and checks each against the directory from the PUBLIC
 * projects API (no store credentials).
 *
 *   pnpm exec tsx scripts/check-ambassador-recaps.ts [--json]
 *
 * Verdicts per project (src/lib/ambassador-recap.ts): found (a recap link is
 * one of the row's links), unconfirmed (same name, nothing to compare),
 * conflict (same name, a different link of the same kind) and missing.
 * Missing and conflict rows go to the improvement ledger for a person to
 * review. The intake never creates a row: a recap naming a project does not
 * make it Live, or even real on Stellar.
 *
 * Trinary exit: 0 every named project is found or unconfirmed, 1 a finding
 * (missing or conflict), 2 blind (the sitemap, a recap or the directory did
 * not answer, or a recap parsed to nothing). A blind run writes no artifact,
 * so the ledger keeps the last real one instead of reading silence as fixed.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
	type DirectoryRow,
	matchProject,
	normalizeName,
	parseRecap,
	type RecapProject,
	recapUrls,
} from "../src/lib/ambassador-recap";
import { exitAfterFlush } from "./lib/exit-after-flush";

const BASE = (process.env.BASE_URL || "https://stellarlight.xyz").replace(
	/\/$/,
	"",
);
const SITEMAP = "https://stellar.org/sitemap.xml";
const UA = { "user-agent": "stellarlight-ambassador-recap-intake" };
const OUT = join(
	process.cwd(),
	"improvements/audits/ambassador-recap-latest.json",
);

async function get(url: string): Promise<string | null> {
	try {
		const res = await fetch(url, { headers: UA });
		return res.ok ? await res.text() : null;
	} catch {
		return null;
	}
}

async function directory(): Promise<DirectoryRow[] | null> {
	const rows: DirectoryRow[] = [];
	for (let page = 1; page < 50; page++) {
		const body = await get(
			`${BASE}/api/projects?depth=0&limit=500&page=${page}&select[slug]=true&select[name]=true&select[status]=true&select[aliases]=true&select[links]=true`,
		);
		if (!body) return null;
		const d = JSON.parse(body) as {
			docs?: DirectoryRow[];
			hasNextPage?: boolean;
		};
		rows.push(...(d.docs ?? []));
		if (!d.hasNextPage) return rows;
	}
	return null; // more pages than the loop allows: refuse to report a partial directory
}

/** One row per project across every recap: a later recap often names a
 *  project again, and the ledger should hold it once. */
type Row = RecapProject & { recaps: string[] };
function addTo<T extends Row>(
	list: T[],
	p: RecapProject,
	url: string,
	extra: Omit<T, keyof Row>,
) {
	const k = normalizeName(p.name);
	const had = list.find((x) => normalizeName(x.name) === k);
	if (!had)
		return void list.push({
			...p,
			links: [...p.links],
			recaps: [url],
			...extra,
		} as T);
	if (!had.recaps.includes(url)) had.recaps.push(url);
	for (const l of p.links) if (!had.links.includes(l)) had.links.push(l);
	had.country ??= p.country;
	had.stage ??= p.stage;
	had.description ??= p.description;
}

async function main() {
	const json = process.argv.includes("--json");
	const sitemap = await get(SITEMAP);
	const urls = sitemap
		? recapUrls(
				[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()),
			)
		: [];
	if (!urls.length) {
		console.error(`BLIND: ${SITEMAP} did not answer or lists no recap.`);
		return 2;
	}
	const rows = await directory();
	if (!rows) {
		console.error(`BLIND: ${BASE}/api/projects did not answer in full.`);
		return 2;
	}

	const recaps: Array<{
		url: string;
		named: number;
		found: number;
		unconfirmed: number;
		conflict: number;
		missing: number;
	}> = [];
	const missing: Row[] = [];
	const conflicts: Array<
		Row & { slug: string; recapIds: string[]; rowIds: string[] }
	> = [];
	const unconfirmed: Array<Row & { slug: string }> = [];
	for (const url of urls) {
		const html = await get(url);
		const projects = html ? parseRecap(html) : [];
		if (!projects.length) {
			console.error(
				`BLIND: ${url} ${html ? "parsed to no projects (the page layout changed?)" : "did not answer"}.`,
			);
			return 2;
		}
		const tally = {
			url,
			named: projects.length,
			found: 0,
			unconfirmed: 0,
			conflict: 0,
			missing: 0,
		};
		for (const p of projects) {
			const v = matchProject(p, rows);
			tally[v.kind]++;
			if (v.kind === "missing") addTo(missing, p, url, {});
			if (v.kind === "conflict")
				addTo(conflicts, p, url, {
					slug: v.slug,
					recapIds: v.recapIds,
					rowIds: v.rowIds,
				});
			if (v.kind === "unconfirmed")
				addTo(unconfirmed, p, url, { slug: v.slug });
		}
		recaps.push(tally);
	}

	const artifact = {
		generatedAt: new Date().toISOString(),
		source: SITEMAP,
		directory: `${BASE}/api/projects`,
		directoryRows: rows.length,
		recaps,
		missing,
		conflicts,
		unconfirmed,
	};
	mkdirSync(dirname(OUT), { recursive: true });
	writeFileSync(OUT, `${JSON.stringify(artifact, null, "\t")}\n`);

	for (const r of recaps)
		console.log(
			`${r.url}\n  named ${r.named}: found ${r.found}, unconfirmed ${r.unconfirmed}, conflict ${r.conflict}, missing ${r.missing}`,
		);
	if (conflicts.length) {
		console.log(`\nSame name, different links (review the identity):`);
		for (const c of conflicts)
			console.log(
				`  ${c.name} (${c.country ?? "?"}) vs ${c.slug}: recap ${c.recapIds.join(", ")}; row ${c.rowIds.join(", ")}`,
			);
	}
	if (missing.length) {
		console.log(
			`\nNot in the directory (review, then seed as Development if real):`,
		);
		for (const m of missing)
			console.log(
				`  ${m.name} (${m.country ?? "?"})${m.stage ? `: ${m.stage}` : ""} ${m.links.join(" ")}`,
			);
	}
	if (json) console.log(`\nwrote ${OUT}`);
	return missing.length || conflicts.length ? 1 : 0;
}

main().then(
	(code) => exitAfterFlush(code),
	(e) => {
		console.error(e);
		exitAfterFlush(2);
	},
);
