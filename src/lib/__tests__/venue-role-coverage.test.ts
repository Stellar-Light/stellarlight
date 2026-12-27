/**
 * The nightly guard behind sls-113 (#1905): a Live DEX row with no venueRole
 * drops out of every venue count without a word, so each one must be
 * classified, re-typed, moved off Live, or excused in VENUE_ROLE_UNRESOLVED
 * with a dated reason. scripts/check-record-completeness.ts (S4) files every
 * row this returns as a nightly failure.
 */
import { describe, expect, it } from "vitest";
import {
	VENUE_ROLE,
	VENUE_ROLE_UNRESOLVED,
} from "../../../scripts/data/curation-maps";
import { unclassifiedLiveDexRows } from "../venue-role-coverage";

const row = (slug: string, over: Record<string, unknown> = {}) => ({
	slug,
	status: "Live",
	types: ["DEX"],
	venueRole: null,
	...over,
});
const slugs = (rows: { slug: string }[]) => rows.map((r) => r.slug);

describe("unclassifiedLiveDexRows", () => {
	it("returns a Live DEX row with no role and no documented reason", () => {
		expect(slugs(unclassifiedLiveDexRows([row("a")], {}))).toEqual(["a"]);
	});
	it("passes a row with a role, a documented reason, another status or no DEX type", () => {
		const rows = [
			row("role", { venueRole: "amm" }),
			row("why"),
			row("retired", { status: "Inactive" }),
			row("wallet", { types: ["Wallet"] }),
			row("untyped", { types: null }),
		];
		expect(
			unclassifiedLiveDexRows(rows, { why: "2026-11-07: reason" }),
		).toEqual([]);
	});
	it("checks status and type itself, so a filter the route dropped cannot pass a row", () => {
		const rows = [row("live"), row("dev", { status: "Development" })];
		expect(slugs(unclassifiedLiveDexRows(rows, {}))).toEqual(["live"]);
	});
	it("a blank reason or an inherited key documents nothing", () => {
		const rows = [row("blank"), row("constructor"), row("toString")];
		expect(slugs(unclassifiedLiveDexRows(rows, { blank: "  " }))).toEqual([
			"blank",
			"constructor",
			"toString",
		]);
	});
});

describe("the rows the nightly sweep filed are classified", () => {
	// Each entry is a Live DEX row the live search API still served with
	// venueRole null, with the types and status it was served with.
	const FILED: { slug: string; types: string[]; seen: string }[] = [
		// nightly-completeness:venuerole-null-lunar-finance, served Live with
		// types ["DEX","Bridge"] and venueRole null on 2026-12-27.
		{ slug: "lunar-finance", types: ["DEX", "Bridge"], seen: "2026-12-27" },
	];
	for (const { slug, types, seen } of FILED)
		it(`${slug} (filed ${seen}) ends in a recorded state`, () => {
			const served = row(slug, { types, venueRole: VENUE_ROLE[slug] ?? null });
			expect(unclassifiedLiveDexRows([served], VENUE_ROLE_UNRESOLVED)).toEqual(
				[],
			);
		});
});

describe("VENUE_ROLE_UNRESOLVED", () => {
	// Empty on 2026-11-07, when every row had a recorded state; this holds the
	// next entry to the same shape.
	it("every reason is dated, and no classified row is also excused", () => {
		for (const [slug, why] of Object.entries(VENUE_ROLE_UNRESOLVED)) {
			expect(why, slug).toMatch(/\b20\d\d-\d\d-\d\d\b/);
			expect(VENUE_ROLE[slug], slug).toBeUndefined();
		}
	});
});
