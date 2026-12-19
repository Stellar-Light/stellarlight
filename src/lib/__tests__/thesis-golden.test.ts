import { describe, expect, it } from "vitest";
import {
	METHOD,
	START_CHECK,
	THESIS,
	THESIS_CASES,
	type ThesisRule,
} from "../../data/thesis-golden";

const RULES = [...Object.keys(THESIS), ...Object.keys(METHOD)] as ThesisRule[];

describe("the core thesis golden set", () => {
	it("every rule names a case that taught it: a rule with no case is a wish", () => {
		for (const rule of RULES)
			expect(
				THESIS_CASES.some((c) => c.rules.includes(rule)),
				rule,
			).toBe(true);
	});

	it("every case cites only rules that exist, a date and somewhere to check it", () => {
		const ids = new Set<string>();
		for (const c of THESIS_CASES) {
			expect(ids.has(c.id), c.id).toBe(false);
			ids.add(c.id);
			expect(c.rules.length, c.id).toBeGreaterThan(0);
			for (const r of c.rules) expect(RULES, c.id).toContain(r);
			expect(c.date, c.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
			expect(Number.isNaN(Date.parse(c.date)), c.id).toBe(false);
			expect(c.decidedBy.trim(), c.id).not.toBe("");
			expect(c.evidence.trim(), c.id).not.toBe("");
		}
	});

	it("thesis and method rules never share a name", () => {
		for (const k of Object.keys(THESIS))
			expect(Object.keys(METHOD)).not.toContain(k);
	});

	it("the start check asks only rules that exist", () => {
		for (const q of START_CHECK) expect(RULES).toContain(q.rule);
	});
});
