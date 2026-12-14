import type { CollectionConfig } from "payload";
import { adminOnly } from "./access";

/**
 * An asset's supply at the end of each UTC day, for a token whose value on
 * Stellar is its supply at a fixed share price (Franklin's BENJI). Horizon
 * serves the supply now and keeps no history, so each close is replayed:
 * scripts/record-asset-supply.ts reads the supply live, walks the issuer's
 * operations back from that reading, and checks the walk against a second
 * reading before it writes. One row per asset per day, keyed
 * `${assetId}:${day}`, the same grain as stablecoin-snapshots.
 */
export const AssetSupplyDays: CollectionConfig = {
	slug: "asset-supply-days",
	admin: {
		useAsTitle: "key",
		group: "Ecosystem",
		defaultColumns: ["assetId", "day", "supply", "measuredAt"],
	},
	access: {
		read: () => true,
		create: adminOnly,
		update: adminOnly,
		delete: adminOnly,
	},
	fields: [
		{
			name: "key",
			type: "text",
			required: true,
			index: true,
			unique: true,
			admin: { description: "assetId:day, one row per asset per UTC day" },
		},
		{
			name: "assetId",
			type: "text",
			required: true,
			index: true,
			admin: { description: "Registry id: CODE-GISSUER" },
		},
		{
			name: "day",
			type: "text",
			required: true,
			index: true,
			admin: { description: "UTC date, YYYY-MM-DD" },
		},
		{
			name: "supply",
			type: "number",
			required: true,
			admin: {
				description:
					"Units at the end of the day: every balance Horizon counts (trustlines in each state, claimable balances, pools, contracts)",
			},
		},
		{
			name: "measuredAt",
			type: "text",
			required: true,
			admin: {
				description: "When the run that replayed this close read Horizon",
			},
		},
	],
};
