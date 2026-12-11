import { describe, expect, it } from "vitest";
import {
	type PassportBuilder,
	passportXHandle,
	transformBuilderForPayload,
} from "@/lib/integrations/stellar-passport";

describe("passportXHandle", () => {
	it("stores a bare handle for every shape people type on Passport", () => {
		expect(passportXHandle("somebuilder")).toBe("somebuilder");
		expect(passportXHandle("@somebuilder")).toBe("somebuilder");
		expect(passportXHandle("https://x.com/somebuilder")).toBe("somebuilder");
		expect(passportXHandle("http://x.com/somebuilder/")).toBe("somebuilder");
		expect(passportXHandle("https://x.com/somebuilder?s=11")).toBe(
			"somebuilder",
		);
		expect(passportXHandle("https://twitter.com/SomeBuilder")).toBe(
			"somebuilder",
		);
	});

	it("keeps what is not a profile link as typed, and empty as empty", () => {
		expect(passportXHandle("https://example.com/somebuilder")).toBe(
			"https://example.com/somebuilder",
		);
		expect(passportXHandle(null)).toBe("");
		expect(passportXHandle("  ")).toBe("");
	});

	it("is what the sync writes", () => {
		const row = transformBuilderForPayload({
			github_username: "somebuilder",
			display_name: "Some Builder",
			twitter_handle: "https://x.com/somebuilder?s=11",
			projects: [],
		} as unknown as PassportBuilder);
		expect(row.twitter_handle).toBe("somebuilder");
	});
});
