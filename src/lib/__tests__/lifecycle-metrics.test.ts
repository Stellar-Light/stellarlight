import { describe, expect, it } from "vitest";
import {
	activeEvidence,
	isLaunched,
	isObservedActive,
	issuanceDates,
	lifecycleMetrics,
	type SnapshotRow,
	scfEra,
} from "../lifecycle-metrics";

const row = (over: Partial<SnapshotRow>): SnapshotRow => ({
	slug: "p",
	status: "Live",
	basis: "site-liveness",
	asOf: null,
	wasLive: null,
	lastActivity: null,
	scf: false,
	scfRounds: [],
	network: null,
	networkBasis: null,
	category: null,
	repos: 0,
	listed: null,
	...over,
});

describe("launched and alive definitions", () => {
	it("launched = live now, or inactive that was live; development is not launched", () => {
		expect(isLaunched(row({ status: "Live" }))).toBe(true);
		expect(isLaunched(row({ status: "Inactive", wasLive: true }))).toBe(true);
		expect(isLaunched(row({ status: "Inactive", wasLive: false }))).toBe(false);
		expect(isLaunched(row({ status: "Development" }))).toBe(false);
	});
	it("observed active = a commit within 180 days; a mainnet deployment has no date and never counts alone", () => {
		const d = "2026-10-02";
		expect(isObservedActive(row({ lastActivity: "2026-05-01" }), d)).toBe(true);
		expect(isObservedActive(row({ lastActivity: "2026-01-01" }), d)).toBe(
			false,
		);
		expect(
			isObservedActive(
				row({ network: "mainnet", networkBasis: "onchain-activity" }),
				d,
			),
		).toBe(false);
		expect(isObservedActive(row({}), d)).toBe(false);
	});
	it("observed active also reads the dated on-chain evidence we hold: a contract event, an asset movement, a Live status resting on an on-chain check", () => {
		const d = "2026-12-14";
		const reading = (over: object) => ({
			asOf: "2026-12-08T18:00:00Z",
			contracts: [],
			asset: null,
			...over,
		});
		const event = row({
			onchain: reading({
				contracts: [
					{
						id: "C1",
						lastEventAt: "2026-11-08T22:19:12Z",
						activeLedgers: 16,
						ttl: "live",
					},
					{
						id: "C2",
						lastEventAt: "2025-01-01T00:00:00Z",
						activeLedgers: 3,
						ttl: "archived",
					},
				],
			}),
		});
		expect(activeEvidence(event, d)).toEqual({
			by: ["contractEvent"],
			lastActiveAt: "2026-11-08",
		});
		// A token contract's events are holders moving it (a fund token, a SAC).
		const tokenOnly = row({
			onchain: reading({
				contracts: [
					{
						id: "C3",
						lastEventAt: "2026-12-01T00:00:00Z",
						activeLedgers: 9,
						ttl: "live",
						token: "sep41",
					},
				],
			}),
		});
		expect(activeEvidence(tokenOnly, d)).toBeNull();
		const moved = row({
			onchain: reading({
				asset: {
					code: "X",
					issuer: "G",
					supply: 1,
					trustlines: 1,
					holders: 1,
					lastMovedAt: "2026-12-08T18:06:01Z",
				},
			}),
		});
		// A holder moving a token is not the project acting.
		expect(activeEvidence(moved, d)).toBeNull();
		expect(activeEvidence(row({ lastIssuance: "2026-12-08" }), d)).toEqual({
			by: ["assetIssuance"],
			lastActiveAt: "2026-12-08",
		});
		// Inactive is a judgment: no signal brings the row back.
		expect(
			activeEvidence(
				row({ status: "Inactive", wasLive: true, lastIssuance: "2026-12-08" }),
				d,
			),
		).toBeNull();
		// A new app or package version read from the store's own record.
		expect(activeEvidence(row({ lastRelease: "2026-11-30" }), d)).toEqual({
			by: ["release"],
			lastActiveAt: "2026-11-30",
		});
		expect(isObservedActive(row({ lastRelease: "2026-06-16" }), d)).toBe(false);
		// A company's own page offering its Stellar product (Bitso, Fireblocks).
		expect(activeEvidence(row({ lastOperatingPage: "2026-12-14" }), d)).toEqual(
			{
				by: ["operatingPage"],
				lastActiveAt: "2026-12-14",
			},
		);
		expect(
			activeEvidence(
				row({ lastOperatingPage: "2026-12-14", status: "Inactive" }),
				d,
			),
		).toBeNull();
		// An operation the project's own account sent, dated.
		expect(
			activeEvidence(row({ lastAccountActivity: "2026-12-07" }), d),
		).toEqual({
			by: ["accountActivity"],
			lastActiveAt: "2026-12-07",
		});
		// TVL is a state: money left in an untouched contract still shows, so it
		// backs other evidence and never decides alone.
		expect(
			activeEvidence(row({ tvl: 55_000_000, tvlAsOf: "2026-12-14" }), d),
		).toBeNull();
		expect(
			activeEvidence(
				row({
					tvl: 55_000_000,
					tvlAsOf: "2026-12-14",
					lastContractWrite: "2026-11-13",
				}),
				d,
			),
		).toEqual({ by: ["contractWrite", "tvl"], lastActiveAt: "2026-11-13" });
		expect(isObservedActive(row({ tvl: 999, tvlAsOf: "2026-12-14" }), d)).toBe(
			false,
		);
		expect(
			isObservedActive(row({ tvl: 5_000, tvlAsOf: "2026-01-01" }), d),
		).toBe(false);
		// A status check dates a read, not use: it shows nothing on its own.
		expect(
			isObservedActive(
				row({ basis: "onchain-activity", asOf: "2026-12-01" }),
				d,
			),
		).toBe(false);
		// The window: day 180 counts, day 181 and a future date do not.
		expect(isObservedActive(row({ lastActivity: "2026-06-17" }), d)).toBe(true);
		expect(isObservedActive(row({ lastActivity: "2026-06-16" }), d)).toBe(
			false,
		);
		expect(isObservedActive(row({ lastActivity: "2026-12-20" }), d)).toBe(
			false,
		);
		// Old evidence shows nothing.
		expect(
			isObservedActive(
				row({
					onchain: reading({
						contracts: [
							{
								id: "C",
								lastEventAt: "2026-01-01T00:00:00Z",
								activeLedgers: 1,
								ttl: null,
							},
						],
					}),
				}),
				d,
			),
		).toBe(false);
		expect(
			isObservedActive(
				row({ basis: "onchain-activity", asOf: "2026-01-02" }),
				d,
			),
		).toBe(false);
		expect(
			isObservedActive(
				row({
					status: "Inactive",
					wasLive: true,
					basis: "onchain-activity",
					asOf: "2026-12-01",
				}),
				d,
			),
		).toBe(false);
		// Several kinds: newest dated first, and the undated network record last.
		const all = row({
			lastActivity: "2026-10-01",
			network: "mainnet",
			networkBasis: "onchain-activity",
			onchain: reading({
				contracts: [
					{
						id: "C",
						lastEventAt: "2026-12-01T00:00:00Z",
						activeLedgers: 9,
						ttl: "live",
					},
				],
			}),
		});
		expect(activeEvidence(all, d)).toEqual({
			by: ["contractEvent", "repoCommit", "mainnetDeployment"],
			lastActiveAt: "2026-12-01",
		});
	});
	it("issuance needs a rise between two readings of the same asset, from a supply above zero", () => {
		const snap = (date: string, code: string, supply: number) => ({
			date,
			projects: [
				row({
					onchain: {
						asOf: `${date}T00:00:00Z`,
						contracts: [],
						asset: {
							code,
							issuer: "G",
							supply,
							trustlines: 1,
							holders: 1,
							lastMovedAt: null,
						},
					},
				}),
			],
		});
		const at = (a: number, b: number, codeB = "X") =>
			issuanceDates([
				snap("2026-12-01", "X", a),
				snap("2026-12-08", codeB, b),
			]).get("p");
		expect(at(10, 20)).toBe("2026-12-08");
		expect(at(20, 10)).toBeUndefined();
		expect(at(10, 20, "Y")).toBeUndefined();
		expect(at(0, 20)).toBeUndefined();
		// A rise on an older asset is not a mint of the one the row holds now.
		expect(
			issuanceDates([
				snap("2026-11-24", "X", 100),
				snap("2026-12-01", "X", 200),
				snap("2026-12-08", "Y", 50),
			]).get("p"),
		).toBeUndefined();
	});
	it("scf eras", () => {
		expect(scfEra(3)).toBe("rounds 1-15");
		expect(scfEra(30)).toBe("rounds 16-30");
		expect(scfEra(44)).toBe("rounds 31-45");
		expect(scfEra(undefined)).toBe("round unknown");
	});
});

describe("lifecycleMetrics", () => {
	const day0 = {
		date: "2026-10-02",
		projects: [
			row({
				slug: "a",
				scf: true,
				scfRounds: [20],
				basis: "repo-activity",
				lastActivity: "2026-09-01",
			}),
			row({ slug: "b", scf: true, scfRounds: [40], basis: "site-liveness" }),
			row({
				slug: "c",
				status: "Inactive",
				wasLive: true,
				scf: true,
				scfRounds: [5],
			}),
			row({ slug: "d", status: "Development", listed: "2026-03-01" }),
			row({
				slug: "e",
				network: "mainnet",
				networkBasis: "onchain-activity",
				listed: "2025-06-01",
			}),
			row({ slug: "f", scf: true, status: "Development" }),
		],
	};
	it("building lists projects not launched yet with dated activity, apart from active", () => {
		const date = "2026-12-16";
		const r = lifecycleMetrics([
			{
				date,
				projects: [
					row({
						slug: "dev",
						status: "Development",
						lastActivity: "2026-12-01",
					}),
					row({
						slug: "pre",
						status: "Pre-Release",
						lastRelease: "2026-11-02",
					}),
					row({
						slug: "stalled",
						status: "Development",
						lastActivity: "2025-01-01",
					}),
					row({ slug: "draft", status: "Draft", lastActivity: "2026-12-01" }),
					row({ slug: "live", lastActivity: "2026-12-01" }),
				],
			},
		]);
		expect(r.building?.projects).toEqual([
			{ slug: "dev", by: ["repoCommit"], lastActiveAt: "2026-12-01" },
			{ slug: "pre", by: ["release"], lastActiveAt: "2026-11-02" },
		]);
		expect(r.building?.byEvidence.repoCommit).toBe(1);
		expect(r.active?.projects.map((p) => p.slug)).toEqual(["live"]);
	});

	it("counts groups and cohorts from the latest snapshot", () => {
		const r = lifecycleMetrics([day0]);
		expect(r.groups.all).toEqual({
			listed: 6,
			launched: 4,
			markedLive: 3,
			liveOnStrongEvidence: 1,
			// e: a mainnet deployment with no dated activity is on record, not active.
			observedActive: 1,
			noActivityData: 2,
		});
		expect(r.groups.scf.listed).toBe(4);
		expect(r.groups.nonScf.launched).toBe(1);
		expect(r.cohorts.scfByFirstRound.map((c) => c.cohort)).toEqual([
			"rounds 1-15",
			"rounds 16-30",
			"rounds 31-45",
			"round unknown",
		]);
		expect(r.cohorts.nonScfByListedYear.map((c) => c.cohort)).toEqual([
			"2025",
			"2026",
		]);
		expect(r.survival.availableFrom).toBe("2027-03-31");
		expect(r.survival.readings).toEqual([]);
	});
	it("tracks changes since the first snapshot and survival after the window", () => {
		const day180 = {
			date: "2027-03-31",
			projects: [
				row({
					slug: "a",
					scf: true,
					scfRounds: [20],
					basis: "repo-activity",
					lastActivity: "2027-03-01",
				}),
				row({
					slug: "b",
					status: "Inactive",
					wasLive: true,
					scf: true,
					scfRounds: [40],
				}),
				row({ slug: "c", status: "Live", scf: true, scfRounds: [5] }),
				row({ slug: "d", status: "Live", listed: "2026-03-01" }),
			],
		};
		const r = lifecycleMetrics([day180, day0]);
		expect(r.latestSnapshot).toBe("2027-03-31");
		expect(r.changes.newlyInactive).toEqual(["b"]);
		expect(r.changes.revived).toEqual(["c"]);
		expect(r.changes.newlyLaunched).toEqual(["d"]);
		const live = r.survival.readings.find(
			(x) => x.group === "all" && x.definition === "markedLive",
		);
		// a, b, e live at day 0; a still live; b went inactive; e left the directory
		expect(live).toMatchObject({ aliveAtStart: 3, stillAlive: 1, days: 180 });
	});
});
