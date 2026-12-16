import { describe, expect, it } from "vitest";
import { OWN_ACCOUNTS } from "../../data/own-accounts";

describe("own accounts", () => {
	it("each is a Stellar account named by a source, on one project only", () => {
		const owner = new Map<string, string>();
		for (const a of OWN_ACCOUNTS) {
			expect(a.address).toMatch(/^G[A-Z2-7]{55}$/);
			expect(a.source).toMatch(/^https?:\/\//);
			const prev = owner.get(a.address);
			expect(prev === undefined || prev === a.slug).toBe(true);
			owner.set(a.address, a.slug);
		}
	});
});
