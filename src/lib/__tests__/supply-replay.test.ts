import { describe, expect, it } from "vitest";
import {
	type Op,
	replay,
	STROOPS,
	stroops,
	supplyDelta,
	units,
} from "../supply-replay";

const CODE = "BENJI";
const I = "GISSUER";
const H = "GHOLDER";
const ours = {
	asset_type: "credit_alphanum12",
	asset_code: CODE,
	asset_issuer: I,
};
let n = 0;
const op = (o: Partial<Op> & { created_at: string }): Op => ({
	id: String(++n),
	type: "payment",
	source_account: I,
	...o,
});
const mint = (at: string, amount: string) =>
	op({ created_at: at, from: I, to: H, amount, ...ours });
const burn = (at: string, amount: string) =>
	op({ created_at: at, source_account: H, from: H, to: I, amount, ...ours });

describe("supplyDelta", () => {
	it("counts the issuer's payments out as mints and in as burns, in stroops", () => {
		expect(supplyDelta(mint("t", "1.5"), CODE, I)).toBe(15_000_000n);
		expect(supplyDelta(burn("t", "0.0000001"), CODE, I)).toBe(-1n);
	});

	it("moves nothing for another asset, a holder-to-holder payment or a trust change", () => {
		expect(
			supplyDelta(
				op({
					created_at: "t",
					from: I,
					to: H,
					amount: "5",
					asset_type: "native",
				}),
				CODE,
				I,
			),
		).toBe(0n);
		expect(
			supplyDelta(
				op({ created_at: "t", from: H, to: "GOTHER", amount: "5", ...ours }),
				CODE,
				I,
			),
		).toBe(0n);
		expect(
			supplyDelta(op({ created_at: "t", type: "allow_trust" }), CODE, I),
		).toBe(0n);
	});

	it("counts a claimable balance the issuer creates, not one a holder parks", () => {
		const cb = (source: string) =>
			op({
				created_at: "t",
				type: "create_claimable_balance",
				source_account: source,
				asset: `${CODE}:${I}`,
				amount: "2",
			});
		expect(supplyDelta(cb(I), CODE, I)).toBe(2n * STROOPS);
		expect(supplyDelta(cb(H), CODE, I)).toBe(0n);
	});

	it("reads the issuer's claims from what they claimed", () => {
		const claim = (asset: string, source = I) =>
			op({
				created_at: "t",
				type: "claim_claimable_balance",
				source_account: source,
				claimed: { asset, amount: "6900000" },
			});
		expect(supplyDelta(claim(`USDPEND:${I}`), CODE, I)).toBe(0n);
		expect(supplyDelta(claim(`${CODE}:${I}`), CODE, I)).toBe(
			-6_900_000n * STROOPS,
		);
		expect(supplyDelta(claim(`${CODE}:${I}`, H), CODE, I)).toBe(0n);
	});

	it("takes a clawback off", () => {
		expect(
			supplyDelta(
				op({
					created_at: "t",
					type: "clawback",
					from: H,
					amount: "3",
					...ours,
				}),
				CODE,
				I,
			),
		).toBe(-3n * STROOPS);
	});

	it("will not guess: the issuer's offers, its claims and unknown types are unknown", () => {
		expect(
			supplyDelta(
				op({
					created_at: "t",
					type: "manage_sell_offer",
					selling_asset_code: CODE,
					selling_asset_issuer: I,
				}),
				CODE,
				I,
			),
		).toBe("unknown");
		expect(
			supplyDelta(
				op({ created_at: "t", type: "claim_claimable_balance" }),
				CODE,
				I,
			),
		).toBe("unknown");
		expect(
			supplyDelta(
				op({ created_at: "t", type: "liquidity_pool_deposit" }),
				CODE,
				I,
			),
		).toBe("unknown");
	});

	it("throws on an amount it cannot read rather than counting it as 0", () => {
		expect(() =>
			supplyDelta(op({ created_at: "t", from: I, to: H, ...ours }), CODE, I),
		).toThrow();
		expect(() => stroops("1e3")).toThrow();
	});
});

describe("replay", () => {
	// newest first, as Horizon pages with order=desc
	const ops = [
		mint("2026-12-13T09:00:00Z", "999"), // after the anchor: skipped
		mint("2026-12-13T02:00:00Z", "10"),
		burn("2026-12-12T20:00:00Z", "4"),
		mint("2026-12-12T01:00:00Z", "100"),
		mint("2026-12-10T12:00:00Z", "50"),
	];
	const anchor = { supply: stroops("1000"), at: "2026-12-13T08:00:00Z" };

	it("closes every day that ended inside the walk, and not the anchor's open day", async () => {
		const r = await replay(anchor, ops, CODE, I);
		expect(
			Object.fromEntries([...r.closes].map(([d, s]) => [d, units(s)])),
		).toEqual({
			"2026-12-12": 990,
			"2026-12-11": 894,
			"2026-12-10": 894,
		});
		expect(r.oldest).toBe("2026-12-10T12:00:00Z");
	});

	it("lands on an earlier reading when every delta was read", async () => {
		const check = { supply: stroops("990"), at: "2026-12-13T00:30:00Z" };
		const r = await replay(anchor, ops, CODE, I, check);
		expect(r.checked).toMatchObject({ ok: true, moves: 1 });
	});

	it("reports a walk that misses the earlier reading", async () => {
		const check = { supply: stroops("991"), at: "2026-12-13T00:30:00Z" };
		const r = await replay(anchor, ops, CODE, I, check);
		expect(r.checked?.ok).toBe(false);
	});

	it("stops at the first delta it cannot read", async () => {
		const bad = op({
			created_at: "2026-12-12T10:00:00Z",
			type: "liquidity_pool_withdraw",
		});
		const r = await replay(anchor, [ops[1], bad, ops[3]], CODE, I);
		expect(r.unknown).toBe(bad);
	});

	it("walks an async page stream the same way", async () => {
		async function* pages() {
			yield* ops;
		}
		const r = await replay(anchor, pages(), CODE, I);
		expect(units(r.closes.get("2026-12-11") as bigint)).toBe(894);
	});
});
