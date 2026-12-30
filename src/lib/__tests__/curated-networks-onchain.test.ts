/**
 * nightly-completeness deployment-provenance residuals (wowmax, 2026-12-19 to
 * 2026-12-30): a curated supportedNetworks list that omits "stellar" while the
 * same row carries a hand-verified mainnet contract or asset.
 *
 * A curated list is served with networksBasis "curated", which the spec reads
 * as complete, so omitting stellar reads as "this project does not run on
 * Stellar" — beside a deployment fact of network mainnet whose sourceUrl is a
 * Stellar explorer link for one of these very contracts. The row answers the
 * same question two ways, and deploymentGaps reports it every night until the
 * curation is corrected.
 *
 * The class, not the row: ONCHAIN_SEEDS entries are hand-verified from each
 * project's own primary source and are the strongest Stellar-presence evidence
 * the repo curates. Any slug that has one and also has a curated network list
 * must have stellar in that list. Entries whose contract is held back from the
 * row by ONCHAIN_NOT_THIS_ROW are not evidence for it and are excluded, and a
 * cleared (empty) curated list is not a claim at all: the API derives that
 * row's list from evidence.
 */
import { describe, expect, it } from "vitest";
import { SUPPORTED_NETWORKS } from "../../../scripts/data/curation-maps";
import {
	ONCHAIN_NOT_THIS_ROW,
	ONCHAIN_SEEDS,
} from "../../data/onchain-contracts";

const heldBack = new Set(
	ONCHAIN_NOT_THIS_ROW.map((r) => `${r.slug}:${r.address}`),
);

/** Slugs whose own primary sources put them on Stellar mainnet. */
function slugsWithMainnetEvidence(): string[] {
	return ONCHAIN_SEEDS.filter((s) => {
		const contracts = (s.contracts ?? []).filter(
			(c) => !heldBack.has(`${s.slug}:${c.address}`),
		);
		return contracts.length > 0 || !!s.asset;
	}).map((s) => s.slug);
}

describe("curated supportedNetworks vs hand-verified mainnet joins", () => {
	it("no curated list omits stellar for a row with a mainnet contract or asset", () => {
		const contradictions = slugsWithMainnetEvidence()
			.filter((slug) => SUPPORTED_NETWORKS[slug]?.length)
			.filter(
				(slug) =>
					!SUPPORTED_NETWORKS[slug].some((n) => n.toLowerCase() === "stellar"),
			)
			.map((slug) => `${slug}: [${SUPPORTED_NETWORKS[slug].join(", ")}]`);
		expect(contradictions).toEqual([]);
	});
});
