/**
 * Stores BENJI's supply at the end of each UTC day in asset-supply-days, so
 * its TVL chart has a history. Horizon serves the supply now and keeps no
 * history, so each close is replayed (src/lib/supply-replay.ts): read the
 * supply at a ledger close, then walk the issuer's operations back from it.
 * Any operation whose effect on supply cannot be read stops the run.
 *
 * A walk is written only when it is checked against a reading it did not
 * start from:
 *   - stored closes: the walk re-closes the newest stored day, which an
 *     earlier run closed from its own reading, a day or more before. The two
 *     must agree to the stroop. This is the daily check: it spans a full day
 *     of the issuer's activity, including its nightly dividend burst.
 *   - two readings: with --wait, a reading A is taken first, and the walk
 *     from reading B must land on A. Supply moves in one burst a day (about
 *     23:45 UTC), so a wait that does not span it checks nothing, and the
 *     run says so. This is the first run's check, when nothing is stored.
 * A stored close a new walk disagrees with is never overwritten.
 *
 *   pnpm exec tsx scripts/record-asset-supply.ts               daily, dry run
 *   pnpm exec tsx scripts/record-asset-supply.ts --execute     daily, writes
 *   ... --backfill        walk to the end of Horizon's history (about a year)
 *   ... --wait=<minutes>  take reading A this long before reading B
 *
 * Daily walks back until it has re-closed the newest stored day, so a missed
 * run is filled by the next one. Exit codes: 0 done, 1 a finding (a check
 * missed, a stored close disagrees, a write did not read back), 2 could not
 * look (Horizon, an unreadable delta, nothing to check against).
 */
import "./load-env";
import { getPayload } from "payload";
import { RWA_REGISTRY } from "../src/data/rwa-registry";
import { HORIZON, horizonAssetUrl } from "../src/lib/horizon-supply";
import {
	type Op,
	type Reading,
	replay,
	stroops,
	units,
} from "../src/lib/supply-replay";
import { formatMismatches, verifyWrites } from "../src/lib/utils/read-back";
import { findWholeSet } from "../src/lib/whole-set";
import configPromise from "../src/payload.config";
import { exitAfterFlush } from "./lib/exit-after-flush";

const ASSET_ID =
	"BENJI-GBHNGLLIE3KWGKCHIKMHJ5HVZHYIK7WTBE4QF5PLAKL4CJGSEU7HZIW5";
const COLLECTION = "asset-supply-days";

const args = process.argv.slice(2);
const EXECUTE = args.includes("--execute");
const BACKFILL = args.includes("--backfill");
const WAIT_MIN = Number(
	args.find((a) => a.startsWith("--wait="))?.slice(7) ?? 0,
);

class CouldNotLook extends Error {}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** One Horizon GET, paced under its public limit (3,600 an hour): 429 waits
 * out Retry-After, a 5xx or a dropped connection is tried eight times over
 * about nine minutes, so a year-long walk survives a short outage. */
async function horizon(url: string): Promise<unknown> {
	for (let attempt = 1; ; attempt++) {
		await sleep(1100);
		try {
			const res = await fetch(url, {
				headers: { Accept: "application/json", "User-Agent": "api-check/1.0" },
				signal: AbortSignal.timeout(30_000),
			});
			if (res.status === 429) {
				const wait = Number(res.headers.get("retry-after") ?? 60);
				console.log(`  Horizon asked to wait ${wait}s`);
				await sleep(wait * 1000);
				continue;
			}
			if (res.ok) return await res.json();
			if (res.status < 500 || attempt >= 8)
				throw new CouldNotLook(`Horizon answered ${res.status} for ${url}`);
		} catch (e) {
			if (e instanceof CouldNotLook || attempt >= 8)
				throw new CouldNotLook(String(e));
		}
		await sleep(attempt * 20_000);
	}
}

/** The supply at one ledger close: the ledger is read before and after the
 * asset record, and the reading counts only when it did not move. */
async function read(code: string, issuer: string): Promise<Reading> {
	type Root = {
		history_latest_ledger: number;
		history_latest_ledger_closed_at: string;
	};
	for (let attempt = 1; attempt <= 8; attempt++) {
		const before = (await horizon(`${HORIZON}/`)) as Root;
		const body = (await horizon(horizonAssetUrl(code, issuer))) as {
			_embedded?: { records?: Record<string, unknown>[] };
		};
		const after = (await horizon(`${HORIZON}/`)) as Root;
		if (before.history_latest_ledger !== after.history_latest_ledger) continue;
		const r = body._embedded?.records?.[0] as
			| {
					balances: Record<string, string>;
					claimable_balances_amount: string;
					liquidity_pools_amount: string;
					contracts_amount: string;
			  }
			| undefined;
		if (!r) throw new CouldNotLook(`Horizon holds no ${code} record`);
		// the buckets supplyOfAssetRecord counts, kept in stroops
		const supply = [
			r.balances.authorized,
			r.balances.authorized_to_maintain_liabilities,
			r.balances.unauthorized,
			r.claimable_balances_amount,
			r.liquidity_pools_amount,
			r.contracts_amount,
		]
			.map(stroops)
			.reduce((a, b) => a + b, 0n);
		return { supply, at: after.history_latest_ledger_closed_at };
	}
	throw new CouldNotLook("the ledger moved under every reading");
}

/** The issuer's operations, newest first, until one older than `stopBefore`
 * (an ISO time) has been given, or Horizon's history ends. */
async function* operations(issuer: string, stopBefore: string | null) {
	let url: string | null =
		`${HORIZON}/accounts/${issuer}/operations?order=desc&limit=200`;
	let pages = 0;
	while (url) {
		const body = (await horizon(url)) as {
			_embedded?: { records?: Op[] };
			_links?: { next?: { href?: string } };
		};
		const records = body._embedded?.records ?? [];
		if (++pages % 100 === 0)
			console.log(`  ${pages} pages, at ${records.at(-1)?.created_at}`);
		for (const op of records) {
			// the issuer's own claim names only a balance id: its effects say
			// which asset and how much
			if (
				op.type === "claim_claimable_balance" &&
				op.source_account === issuer
			) {
				const fx = (await horizon(
					`${HORIZON}/operations/${op.id}/effects?limit=50`,
				)) as {
					_embedded?: {
						records?: { type: string; asset?: string; amount?: string }[];
					};
				};
				const c = fx._embedded?.records?.find(
					(e) => e.type === "claimable_balance_claimed",
				);
				if (c?.asset && c.amount)
					op.claimed = { asset: c.asset, amount: c.amount };
			}
			yield op;
			if (stopBefore && op.created_at < stopBefore) return;
		}
		url = records.length ? (body._links?.next?.href ?? null) : null;
	}
}

async function main() {
	const asset = RWA_REGISTRY.find((r) => r.id === ASSET_ID);
	if (!asset?.code || !asset.issuer)
		throw new CouldNotLook(`${ASSET_ID} is not in the RWA registry`);
	const { code, issuer } = asset;
	console.log(
		`${code} supply, ${BACKFILL ? "backfill to the end of Horizon's history" : "daily"}, ${EXECUTE ? "WRITES" : "dry run"}`,
	);

	// What is stored already: the daily walk's depth and its check. A dry run
	// with no database compares with nothing and writes nothing.
	const payload = process.env.DATABASE_URI
		? await getPayload({ config: configPromise })
		: null;
	if (!payload && EXECUTE) throw new CouldNotLook("no DATABASE_URI");
	const have = new Map<string, number>();
	if (payload) {
		const stored = await findWholeSet<{ day: string; supply: number }>(
			payload,
			{
				collection: COLLECTION,
				where: { assetId: { equals: ASSET_ID } },
				limit: 20_000,
				depth: 0,
			},
		);
		if (!stored.complete)
			throw new CouldNotLook(
				`read ${stored.docs.length} of ${stored.totalDocs} stored closes`,
			);
		for (const d of stored.docs) have.set(d.day, d.supply);
	}
	const newest = [...have.keys()].sort().at(-1);
	console.log(
		payload
			? `${have.size} closes stored${newest ? `, newest ${newest}` : ""}`
			: "No DATABASE_URI: comparing with nothing stored",
	);
	if (!BACKFILL && !newest && payload) {
		console.error(
			"✗ nothing stored yet to walk back to: run the backfill first (--backfill --wait=<minutes> spanning the nightly burst)",
		);
		return 2;
	}

	let a: Reading | undefined;
	if (WAIT_MIN > 0) {
		a = await read(code, issuer);
		console.log(
			`reading A: ${units(a.supply)} at ${a.at}; waiting ${WAIT_MIN} min`,
		);
		await sleep(WAIT_MIN * 60_000);
	}
	const b = await read(code, issuer);
	console.log(`reading B: ${units(b.supply)} at ${b.at}`);

	// daily: back past the start of the newest stored day, so it is re-closed
	const stopBefore =
		BACKFILL || !newest
			? null
			: `${newest < b.at.slice(0, 10) ? newest : b.at.slice(0, 10)}T00:00:00Z`;
	const walk = await replay(b, operations(issuer, stopBefore), code, issuer, a);

	if (walk.unknown) {
		console.error(
			`✗ could not read the supply change of operation ${walk.unknown.id} (${walk.unknown.type}, ${walk.unknown.created_at}); nothing written`,
		);
		return 2;
	}

	// check 1: two readings
	let checks = 0;
	if (a) {
		if (!walk.checked) {
			console.error("✗ the walk never passed reading A; nothing written");
			return 2;
		}
		if (!walk.checked.ok) {
			console.error(
				`✗ the walk landed on ${units(walk.checked.replayed)} at reading A, which read ${units(walk.checked.read)}; nothing written`,
			);
			return 1;
		}
		if (walk.checked.moves === 0)
			console.log(
				"  reading A: no supply moved between the readings, so it checks nothing",
			);
		else {
			checks++;
			console.log(
				`✓ reading A: ${walk.checked.moves} supply changes between the readings, and the walk lands on A exactly`,
			);
		}
	}

	// check 2: closes stored by earlier runs
	const toWrite = new Map<string, Record<string, unknown>>();
	const disagree: string[] = [];
	let agree = 0;
	const measuredAt = new Date().toISOString();
	for (const [day, s] of walk.closes) {
		const supply = units(s);
		const old = have.get(day);
		if (old === supply) {
			agree++;
			continue;
		}
		if (old !== undefined) {
			disagree.push(`${day}: stored ${old}, walked ${supply}`);
			continue;
		}
		const key = `${ASSET_ID}:${day}`;
		toWrite.set(key, { key, assetId: ASSET_ID, day, supply, measuredAt });
	}
	if (disagree.length) {
		console.error(
			`✗ ${disagree.length} stored close(s) disagree with this walk; nothing written:`,
		);
		for (const d of disagree.slice(0, 10)) console.error(`  ${d}`);
		return 1;
	}
	if (agree) {
		checks++;
		console.log(
			`✓ stored closes: this walk re-closed ${agree} stored day(s) to the stroop`,
		);
	}

	const days = [...walk.closes.keys()];
	console.log(
		`${days.length} closes, ${days.at(-1)} to ${days[0]} (walked back to ${walk.oldest}); ${toWrite.size} new`,
	);
	if (!EXECUTE) {
		// the whole plan, so a dry run can be read against another source
		for (const d of days)
			console.log(`  ${d}  ${units(walk.closes.get(d) as bigint)}`);
	}
	if (!checks) {
		console.error(
			"✗ nothing checked this walk (no stored close re-closed, no reading A that saw supply move); nothing written",
		);
		return 2;
	}
	if (!EXECUTE || !payload) {
		console.log("Dry run: nothing written. Re-run with --execute to write.");
		return 0;
	}

	let threw = 0;
	for (const data of toWrite.values()) {
		try {
			await payload.create({ collection: COLLECTION, data: data as never });
		} catch (e) {
			threw++;
			console.error(`  ✗ ${data.key}: ${e}`);
		}
	}
	const mismatches = await verifyWrites(
		toWrite,
		async (keys) =>
			new Map(
				(
					await findWholeSet<Record<string, unknown>>(payload, {
						collection: COLLECTION,
						where: { key: { in: keys } },
						limit: keys.length,
						depth: 0,
					})
				).docs.map((d) => [String(d.key), d]),
			),
		["key", "assetId", "day", "supply", "measuredAt"],
	);
	if (mismatches.length)
		console.error(
			`✗ ${mismatches.length} field(s) did not read back as written:\n${formatMismatches(mismatches)}`,
		);
	else
		console.log(`✓ read back: all ${toWrite.size} rows hold what was written`);
	return threw || mismatches.length ? 1 : 0;
}

main().then(
	(code) => exitAfterFlush(code),
	(e) => {
		console.error(`✗ ${e instanceof Error ? e.message : e}`);
		exitAfterFlush(e instanceof CouldNotLook ? 2 : 1);
	},
);
