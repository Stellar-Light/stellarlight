/**
 * Replays a classic asset's supply backward from a live Horizon reading,
 * through the issuer account's operations, into end-of-day closes.
 *
 * Supply here is what supplyOfAssetRecord counts: every balance in every
 * trustline state, plus claimable balances, pools and contracts. Only the
 * issuer creates or destroys it, so an operation the issuer takes part in
 * moves it by a known amount, or by nothing. Any operation whose effect on
 * supply cannot be read from its own record is "unknown": the replay stops
 * and the caller writes nothing, since a guessed delta would shift every
 * earlier day. Pure: no fetch, no Payload.
 */

export const STROOPS = 10_000_000n;

/** A Horizon amount in stroops; throws on anything else, since a delta read
 * as 0 would hide a mint. */
export function stroops(v: unknown): bigint {
	const m = typeof v === "string" ? /^(\d+)(?:\.(\d{1,7}))?$/.exec(v) : null;
	if (!m) throw new Error(`not a Horizon amount: ${JSON.stringify(v)}`);
	return BigInt(m[1]) * STROOPS + BigInt((m[2] ?? "").padEnd(7, "0"));
}

export const units = (s: bigint): number =>
	Number(s / STROOPS) + Number(s % STROOPS) / 1e7;

/** The parts of a Horizon operation record the replay reads. */
export type Op = {
	id: string;
	type: string;
	created_at: string;
	source_account: string;
	transaction_successful?: boolean;
	from?: string;
	to?: string;
	amount?: string;
	asset_type?: string;
	asset_code?: string;
	asset_issuer?: string;
	/** create_claimable_balance: "CODE:ISSUER" */
	asset?: string;
	/** claim_claimable_balance: what was claimed, from the operation's
	 * claimable_balance_claimed effect (its own record names only the id) */
	claimed?: { asset: string; amount: string };
	source_asset_code?: string;
	source_asset_issuer?: string;
	selling_asset_code?: string;
	selling_asset_issuer?: string;
	buying_asset_code?: string;
	buying_asset_issuer?: string;
	asset_balance_changes?: {
		asset_code?: string;
		asset_issuer?: string;
		type: string;
		from?: string;
		to?: string;
		amount: string;
	}[];
};

/** Types that cannot create or destroy any asset's supply. */
const NEUTRAL = new Set([
	"create_account",
	"change_trust",
	"allow_trust",
	"set_trust_line_flags",
	"set_options",
	"manage_data",
	"bump_sequence",
	"account_merge",
	"inflation",
	"begin_sponsoring_future_reserves",
	"end_sponsoring_future_reserves",
	"revoke_sponsorship",
	"extend_footprint_ttl",
	"restore_footprint",
]);

/**
 * How one operation moved the asset's supply, in stroops, or "unknown" when
 * its record cannot say. An operation on another asset moves it by 0.
 */
export function supplyDelta(
	op: Op,
	code: string,
	issuer: string,
): bigint | "unknown" {
	if (op.transaction_successful === false) return 0n;
	const ours = (c?: string, i?: string) => c === code && i === issuer;
	if (NEUTRAL.has(op.type)) return 0n;
	switch (op.type) {
		case "payment": {
			if (!ours(op.asset_code, op.asset_issuer)) return 0n;
			if (op.from === issuer) return stroops(op.amount);
			if (op.to === issuer) return -stroops(op.amount);
			return 0n;
		}
		case "create_claimable_balance": {
			if (op.asset !== `${code}:${issuer}`) return 0n;
			// a holder parking units in a claimable balance moves none
			return op.source_account === issuer ? stroops(op.amount) : 0n;
		}
		case "claim_claimable_balance": {
			// a holder claiming moves units out of a balance into a trustline
			if (op.source_account !== issuer) return 0n;
			// the issuer taking back its own units destroys them
			if (!op.claimed) return "unknown";
			return op.claimed.asset === `${code}:${issuer}`
				? -stroops(op.claimed.amount)
				: 0n;
		}
		case "clawback":
			return ours(op.asset_code, op.asset_issuer) ? -stroops(op.amount) : 0n;
		case "invoke_host_function": {
			let d = 0n;
			for (const c of op.asset_balance_changes ?? []) {
				if (!ours(c.asset_code, c.asset_issuer)) continue;
				if (c.type === "mint") d += stroops(c.amount);
				else if (c.type === "burn" || c.type === "clawback")
					d -= stroops(c.amount);
				else if (c.type === "transfer") {
					if (c.from === issuer) d += stroops(c.amount);
					if (c.to === issuer) d -= stroops(c.amount);
				} else return "unknown";
			}
			return d;
		}
		case "path_payment_strict_send":
		case "path_payment_strict_receive":
		case "manage_sell_offer":
		case "manage_buy_offer":
		case "create_passive_sell_offer": {
			// the issuer's own offers mint or burn as they fill, in trades this
			// record does not carry
			const touches =
				ours(op.asset_code, op.asset_issuer) ||
				ours(op.source_asset_code, op.source_asset_issuer) ||
				ours(op.selling_asset_code, op.selling_asset_issuer) ||
				ours(op.buying_asset_code, op.buying_asset_issuer);
			return touches ? "unknown" : 0n;
		}
		default:
			// clawback_claimable_balance, pool deposits and withdrawals, and any
			// type added after this was written
			return "unknown";
	}
}

/** A supply reading at one ledger close. */
export type Reading = { supply: bigint; at: string };

export type Replay = {
	/** day (YYYY-MM-DD) to stroops at the end of that UTC day, newest first */
	closes: Map<string, bigint>;
	/** set when the walk passed `check`: whether it landed on its supply */
	checked?: { ok: boolean; replayed: bigint; read: bigint; moves: number };
	/** the first operation whose delta could not be read */
	unknown?: Op;
	/** the oldest operation walked */
	oldest?: string;
};

const dayOf = (iso: string) => iso.slice(0, 10);
const dayBefore = (day: string) =>
	new Date(Date.parse(`${day}T00:00:00Z`) - 86_400_000)
		.toISOString()
		.slice(0, 10);

/**
 * Walks `ops` (newest first, as Horizon pages them with order=desc) back from
 * `anchor`. Operations after the anchor's ledger close are skipped. When the
 * walk passes `check` (an earlier reading), the replayed supply at that close
 * must equal it. Every UTC day that ended inside the walk gets its close; the
 * anchor's own day, still open, gets none. Stops at the first unknown delta.
 */
export async function replay(
	anchor: Reading,
	ops: AsyncIterable<Op> | Iterable<Op>,
	code: string,
	issuer: string,
	check?: Reading,
): Promise<Replay> {
	const closes = new Map<string, bigint>();
	let running = anchor.supply;
	let day = dayOf(anchor.at);
	let checked: Replay["checked"];
	let movesSinceAnchor = 0;
	let oldest: string | undefined;
	for await (const op of ops) {
		if (op.created_at > anchor.at) continue;
		if (check && !checked && op.created_at <= check.at)
			checked = {
				ok: running === check.supply,
				replayed: running,
				read: check.supply,
				moves: movesSinceAnchor,
			};
		const d = dayOf(op.created_at);
		while (d < day) {
			day = dayBefore(day);
			closes.set(day, running);
		}
		const delta = supplyDelta(op, code, issuer);
		if (delta === "unknown") return { closes, checked, unknown: op, oldest };
		if (delta !== 0n) movesSinceAnchor++;
		running -= delta;
		oldest = op.created_at;
	}
	return { closes, checked, oldest };
}
