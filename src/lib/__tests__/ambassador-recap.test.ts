import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
	type DirectoryRow,
	linkId,
	matchProject,
	parseRecap,
	recapUrls,
} from "../ambassador-recap";

// Real markup, trimmed: two spotlight cards, four Instaward cards
// (Argentina, Colombia, Philippines, Türkiye) and one ambassador card.
const html = readFileSync(
	join(__dirname, "fixtures/ambassador-recap-2026-09-10.html"),
	"utf8",
);
const projects = parseRecap(html);
const byName = (n: string) => projects.find((p) => p.name === n);

describe("parseRecap", () => {
	it("reads spotlight cards with country, description and stage", () => {
		const w = byName("Writz Protocol");
		expect(w?.sections).toEqual(["spotlight", "instaward"]);
		expect(w?.country).toMatch(/^Colombia/);
		expect(w?.stage).toBe("Full flow on Testnet; second Instaward.");
		expect(w?.links).toEqual(["https://x.com/WritzProtocol"]);
	});

	it("reads Instaward links as projects, with the card's country", () => {
		expect(byName("Changuito")?.links).toEqual(["https://x.com/appchanguito"]);
		expect(byName("Velo")?.country).toMatch(/^Philippines/);
		expect(byName("Beaver402")?.links).toEqual([
			"https://github.com/emirykl/Beaver402",
		]);
	});

	it("never reads a person, a citation in parentheses or a post on X as a project", () => {
		const names = projects.map((p) => p.name);
		expect(names).not.toContain("Mariana Raquel Mamani");
		expect(names).not.toContain("BitPinas");
		expect(names.some((n) => /projects received/.test(n))).toBe(false);
	});

	it("finds nothing in a page without the two sections, so the caller can call it unreadable", () => {
		expect(parseRecap("<h2>Highlights</h2><p>PigFi won.</p>")).toEqual([]);
	});
});

describe("matchProject", () => {
	const rows: DirectoryRow[] = [
		{
			slug: "fractachain-row",
			name: "Some Other Name",
			links: { twitter: "https://x.com/fractachain" },
		},
		// Velo Labs: same name as the Philippines Instaward project, another company.
		{
			slug: "velo",
			name: "Velo",
			links: {
				website: "https://velo.org/",
				twitter: "https://x.com/veloprotocol",
			},
		},
		{
			slug: "changuito",
			name: "Changuito",
			links: { website: "https://changuito.app" },
		},
	];
	const p = (n: string) => byName(n) ?? expect.fail(`${n} not parsed`);

	it("a shared link finds the row whatever its name (known good stays green)", () => {
		expect(matchProject(p("Fractachain"), rows)).toEqual({
			kind: "found",
			slug: "fractachain-row",
			by: "link",
		});
	});

	it("the same name with a different link of the same kind is a conflict, never a match", () => {
		expect(matchProject(p("Velo"), rows)).toMatchObject({
			kind: "conflict",
			slug: "velo",
		});
	});

	it("the same name with nothing to compare is unconfirmed, not found", () => {
		expect(matchProject(p("Changuito"), rows)).toEqual({
			kind: "unconfirmed",
			slug: "changuito",
		});
	});

	it("no link and no name is missing", () => {
		expect(matchProject(p("Beaver402"), rows)).toEqual({ kind: "missing" });
	});
});

describe("linkId and recapUrls", () => {
	it("names what a link identifies", () => {
		expect(linkId("https://www.Tinkazo.app/")).toBe("web:tinkazo.app");
		expect(linkId("https://twitter.com/FystacK")).toBe("x:fystack");
		expect(linkId("https://github.com/WritzProtocol/writz")).toBe(
			"github:writzprotocol",
		);
		expect(linkId("not a url")).toBeNull();
	});

	it("keeps recap posts and drops the intro post", () => {
		expect(
			recapUrls([
				"https://stellar.org/blog/ecosystem/introducing-the-stellar-ambassador-program",
				"https://stellar.org/blog/developers/stellar-ambassador-program-november-2026",
				"https://stellar.org/blog/ecosystem/stellar-ambassador-program-september-october-2026",
			]),
		).toEqual([
			"https://stellar.org/blog/developers/stellar-ambassador-program-november-2026",
			"https://stellar.org/blog/ecosystem/stellar-ambassador-program-september-october-2026",
		]);
	});
});
