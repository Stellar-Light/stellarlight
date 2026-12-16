/**
 * Standalone script to sync projects and entities from the Lumenloop stellar-ecosystem-db.
 *
 * Usage:
 *   npx tsx scripts/sync-lumenloop.ts                  # Dry run (default)
 *   npx tsx scripts/sync-lumenloop.ts --execute        # Actually write to DB
 *   npx tsx scripts/sync-lumenloop.ts --execute --skip-entities  # Skip entity creation
 */
import "./load-env";
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import yaml from "js-yaml";
import {
	changedFields,
	feedStampsProvenance,
} from "../src/lib/utils/curated-fields";
import {
	extractEntryId,
	type LumenloopEntry,
	mapLumenloopEntry,
} from "../src/lib/utils/lumenloop-mapper";
import { generateSlug } from "../src/lib/utils/normalize";
import { exitAfterFlush } from "./lib/exit-after-flush";

// --- CLI args ---
const args = process.argv.slice(2);
const dryRun = !args.includes("--execute");
const skipEntities = args.includes("--skip-entities");

// --- Stats ---
const stats = {
	projects: {
		inserted: 0,
		skipped: 0,
		errors: 0,
	},
	entities: { created: 0, linked: 0, skipped: 0, errors: 0 },
	total_files: 0,
};
const errors: string[] = [];

/** Fields compared on rows we hold. The feed's status is a constant "Live"
 * and its verificationLevel a constant "Unverified", so neither says anything. */
const FEED_NOISE = new Set(["provenance", "status", "verificationLevel"]);
const DIFF_FIELDS = [
	"name",
	"shortDescription",
	"category",
	"types",
	"links.website",
	"links.github",
	"links.twitter",
	"links.docs",
];
const valueAt = (o: Record<string, unknown>, path: string): unknown =>
	path
		.split(".")
		.reduce<unknown>(
			(v, k) =>
				v && typeof v === "object"
					? (v as Record<string, unknown>)[k]
					: undefined,
			o,
		);
const isEmpty = (v: unknown) =>
	v === undefined ||
	v === null ||
	v === "" ||
	(Array.isArray(v) && v.length === 0);
const diffs = {
	rows: [] as Array<{
		slug: string;
		file: string;
		differs: Record<string, { ours: unknown; theirs: unknown }>;
		theyLack: string[];
	}>,
	fieldCounts: {} as Record<string, number>,
	lackCounts: {} as Record<string, number>,
};
const reportPath = args.includes("--report")
	? args[args.indexOf("--report") + 1]
	: null;

/** The provenance the feed stamps on a row it updates, or {} for none.
 *
 * sls-024: the inherited label's citable source IS the lumenloop file this
 * row syncs from. Stamp it (plus a dated basis) when the row has no stronger
 * basis: never over human-verified, site-liveness or on-chain evidence, nor
 * over a basis a curation map wrote for a status it owns (2026-11-12: a
 * dated unverified stamp flipped back to source-inherited every morning).
 *
 * statusAsOf DATES THE OBSERVATION, not the sync. It moved to `now` on every
 * run for every weak-basis row, so 850 projects nobody had re-checked since
 * import reported "Live, as of today" each morning: a freshness claim the
 * sync had not earned, and worse than leaving it null. It advances only when
 * the incoming status actually differs from what we hold; an unchanged label
 * keeps the date we first observed it. */
export function feedProvenanceStamp(
	doc: {
		status?: string | null;
		statusBasis?: string | null;
		statusAsOf?: unknown;
	},
	owned: ReadonlySet<string>,
	patch: { status?: string },
	file: string,
	now: Date = new Date(),
): Record<string, unknown> {
	if (!feedStampsProvenance(owned, doc.statusBasis)) return {};
	const statusChanged =
		typeof patch.status === "string" && patch.status !== doc.status;
	return {
		statusBasis: "source-inherited",
		...(statusChanged || !doc.statusAsOf ? { statusAsOf: now } : {}),
		statusSourceUrl: `https://github.com/lumenloop/stellar-ecosystem-db/blob/main/projects/${file}`,
	};
}

async function main() {
	const { getPayload } = await import("payload");
	const configPromise = (await import("../src/payload.config")).default;
	console.log("=== Lumenloop Ecosystem Sync ===");
	console.log(
		`Mode: ${dryRun ? "DRY RUN (no changes)" : "EXECUTE (writing to DB)"}`,
	);
	console.log(`Entities: ${skipEntities ? "SKIPPED" : "ENABLED"}`);
	console.log("");

	// 1. Clone/pull repo
	const repoPath = "/tmp/stellar-ecosystem-db";
	if (existsSync(repoPath)) {
		console.log("Pulling latest from stellar-ecosystem-db...");
		execSync("git pull", { cwd: repoPath, stdio: "pipe" });
	} else {
		console.log("Cloning stellar-ecosystem-db...");
		execSync(
			"git clone --depth 1 https://github.com/lumenloop/stellar-ecosystem-db.git " +
				repoPath,
			{ stdio: "pipe" },
		);
	}

	// 2. Read YAML files
	const projectsDir = join(repoPath, "projects");
	const yamlFiles = readdirSync(projectsDir)
		.filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
		.sort();
	stats.total_files = yamlFiles.length;
	console.log(`Found ${yamlFiles.length} YAML files\n`);

	// 3. Parse all entries
	const entries: Array<{ file: string; entry: LumenloopEntry }> = [];
	for (const file of yamlFiles) {
		try {
			const raw = readFileSync(join(projectsDir, file), "utf-8");
			const entry = yaml.load(raw) as LumenloopEntry;
			if (entry && entry.title) {
				entries.push({ file, entry });
			}
		} catch (e) {
			stats.projects.errors++;
			errors.push(
				`Parse error ${file}: ${e instanceof Error ? e.message : String(e)}`,
			);
		}
	}
	console.log(`Parsed ${entries.length} valid entries\n`);

	// 4. Initialize Payload
	console.log("Connecting to database...");
	const payload = await getPayload({ config: configPromise });
	console.log("Connected.\n");

	// 5. Phase 1: Create entities from parent fields
	const entityMap = new Map<string, string>(); // slug → ID

	if (!skipEntities) {
		const parentNames = new Set<string>();
		for (const { entry } of entries) {
			if (entry.parent) parentNames.add(entry.parent);
		}
		console.log(`Found ${parentNames.size} unique parent entities\n`);

		for (const name of parentNames) {
			const slug = generateSlug(name);
			try {
				const existing = await payload.find({
					collection: "entities",
					where: { slug: { equals: slug } },
					limit: 1,
				});

				if (existing.docs.length > 0) {
					entityMap.set(slug, existing.docs[0].id);
					stats.entities.skipped++;
					console.log(`  ENTITY EXISTS: ${name} (${slug})`);
				} else if (dryRun) {
					entityMap.set(slug, `dry-run-${slug}`);
					stats.entities.created++;
					console.log(`  ENTITY CREATE: ${name} (${slug})`);
				} else {
					const created = await payload.create({
						collection: "entities",
						data: { name, slug },
					});
					entityMap.set(slug, created.id);
					stats.entities.created++;
					console.log(`  ENTITY CREATED: ${name} → ${created.id}`);
				}
			} catch (e) {
				stats.entities.errors++;
				errors.push(
					`Entity "${name}": ${e instanceof Error ? e.message : String(e)}`,
				);
				console.error(
					`  ENTITY ERROR: ${name}: ${e instanceof Error ? e.message : String(e)}`,
				);
			}
		}
		console.log("");
	}

	// 6. Phase 2: Sync projects
	console.log("Syncing projects...\n");

	for (const { file, entry } of entries) {
		try {
			const entryId = extractEntryId(entry);
			const { project: mapped, parentEntity } = mapLumenloopEntry(
				entry,
				entryId,
			);
			const slug = generateSlug(mapped.name!);

			// Check if project exists
			const existing = await payload.find({
				collection: "projects",
				where: { slug: { equals: slug } },
				limit: 1,
			});

			if (existing.docs.length > 0) {
				const doc = existing.docs[0];
				// A row we hold is ours: the feed never writes onto it, whatever
				// its source or basis (owner, 2026-12-16). It overwrote curated
				// categories, statuses and links for months, each fix a new guard
				// on one more field. Now it reports, and a person decides: where
				// the feed says something else, and what it lacks that we hold.
				const theirs = mapped as unknown as Record<string, unknown>;
				const ours = doc as unknown as Record<string, unknown>;
				const differs = changedFields(theirs, ours, FEED_NOISE);
				const lacks = DIFF_FIELDS.filter(
					(f) => !isEmpty(valueAt(ours, f)) && isEmpty(valueAt(theirs, f)),
				);
				for (const f of differs)
					diffs.fieldCounts[f] = (diffs.fieldCounts[f] ?? 0) + 1;
				for (const f of lacks)
					diffs.lackCounts[f] = (diffs.lackCounts[f] ?? 0) + 1;
				if (differs.length || lacks.length) {
					diffs.rows.push({
						slug,
						file,
						differs: Object.fromEntries(
							differs.map((f) => [
								f,
								{ ours: valueAt(ours, f), theirs: valueAt(theirs, f) },
							]),
						),
						theyLack: lacks,
					});
					console.log(
						`  DIFF: ${slug}${differs.length ? ` differs [${differs.join(", ")}]` : ""}${lacks.length ? ` they lack [${lacks.join(", ")}]` : ""}`,
					);
				}
				stats.projects.skipped++;
			} else {
				// Create new project
				if (dryRun) {
					console.log(`  CREATE: ${mapped.name} [${mapped.category}]`);
					stats.projects.inserted++;

					if (parentEntity && !skipEntities) {
						stats.entities.linked++;
					}
				} else {
					const created = await payload.create({
						collection: "projects",
						data: {
							...mapped,
							statusBasis: "source-inherited",
							statusAsOf: new Date(),
							statusSourceUrl: `https://github.com/lumenloop/stellar-ecosystem-db/blob/main/projects/${file}`,
							slug,
							// biome-ignore lint/suspicious/noExplicitAny: payload create shape
						} as any,
					});
					console.log(`  CREATED: ${mapped.name} → ${created.id}`);
					stats.projects.inserted++;

					// Link entity
					if (parentEntity && !skipEntities) {
						await linkEntity(
							payload,
							parentEntity,
							created.id,
							entityMap,
							dryRun,
						);
					}
				}
			}
		} catch (e) {
			stats.projects.errors++;
			const msg = `${file}: ${e instanceof Error ? e.message : String(e)}`;
			errors.push(msg);
			console.error(`  ERROR: ${msg}`);
		}
	}

	// 7. Print summary
	console.log("\n=== SYNC SUMMARY ===");
	console.log(`Mode: ${dryRun ? "DRY RUN" : "EXECUTED"}`);
	console.log(`Files scanned: ${stats.total_files}`);
	console.log("");
	console.log("Projects:");
	console.log(`  New:     ${stats.projects.inserted}`);
	console.log(`  Skipped: ${stats.projects.skipped}`);
	console.log(`  Errors:  ${stats.projects.errors}`);
	console.log(
		`  Rows we hold where the feed differs or lacks data: ${diffs.rows.length}`,
	);
	console.log(`    differs, by field: ${JSON.stringify(diffs.fieldCounts)}`);
	console.log(`    they lack, by field: ${JSON.stringify(diffs.lackCounts)}`);
	if (reportPath) {
		writeFileSync(reportPath, JSON.stringify(diffs, null, 1));
		console.log(`  Differences written to ${reportPath}`);
	}
	console.log("");
	console.log("Entities:");
	console.log(`  Created: ${stats.entities.created}`);
	console.log(`  Linked:  ${stats.entities.linked}`);
	console.log(`  Existing:${stats.entities.skipped}`);
	console.log(`  Errors:  ${stats.entities.errors}`);

	if (errors.length > 0) {
		console.log(`\n=== ERRORS (${errors.length}) ===`);
		for (const e of errors) {
			console.log(`  - ${e}`);
		}
	}

	if (dryRun) {
		console.log("\n*** This was a DRY RUN. No changes were made. ***");
		console.log("*** Run with --execute to apply changes. ***");
	}

	// Zero-work/failed-work runs are FAILURES (2026-08-08 sweep, the
	// green-run-that-did-nothing class): an empty upstream sweep or swallowed
	// per-item errors must not exit green on the nightly cron.
	if (stats.total_files === 0) {
		console.error(
			"\n✗ zero files scanned — upstream empty or unreachable; exiting 1.",
		);
		process.exit(1);
	}
	if (stats.projects.errors > 0 || stats.entities.errors > 0) {
		console.error(
			`\n✗ ${stats.projects.errors + stats.entities.errors} item error(s) — exiting 1 so the run shows red.`,
		);
		process.exit(1);
	}
	exitAfterFlush(0);
}

async function linkEntity(
	payload: any,
	parentName: string,
	projectId: string,
	entityMap: Map<string, string>,
	dryRun: boolean,
) {
	const slug = generateSlug(parentName);
	const entityId = entityMap.get(slug);
	if (!entityId) return;

	if (dryRun) {
		stats.entities.linked++;
		return;
	}

	try {
		const entity = await payload.findByID({
			collection: "entities",
			id: entityId,
		});

		const existingProjects: string[] = Array.isArray(entity.projects)
			? entity.projects.map((p: any) => (typeof p === "string" ? p : p.id))
			: [];

		if (!existingProjects.includes(projectId)) {
			await payload.update({
				collection: "entities",
				id: entityId,
				data: { projects: [...existingProjects, projectId] },
			});
			stats.entities.linked++;
			console.log(`    LINKED: ${parentName} → project ${projectId}`);
		}
	} catch (e) {
		stats.entities.errors++;
		errors.push(
			`Link "${parentName}": ${e instanceof Error ? e.message : String(e)}`,
		);
	}
}

if (process.argv[1]?.includes("sync-lumenloop"))
	main().catch((e) => {
		console.error("Fatal error:", e);
		process.exit(1);
	});
