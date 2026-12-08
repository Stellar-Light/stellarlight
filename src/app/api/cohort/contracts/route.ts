/**
 * GET /api/cohort/contracts: every mainnet contract, account, asset and
 * deployer tied to a directory project, one row per id, with what ties it and
 * how strongly; plus the verified contracts no listed project holds.
 * Partner-only (COHORT_PARTNERS); see src/lib/sdf-cohort.ts.
 *
 *   ?slug=blend&kind=contract&tier=proved&limit=1000&offset=0
 *   ?id=CABC...,GDEF...   look ids up: meta.notInOurMap lists the unknown ones
 */

import { StrKey } from "@stellar/stellar-sdk";
import { type NextRequest, NextResponse } from "next/server";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortPage,
	cohortParamFault,
	cohortRequest,
	cohortSlugs,
	filterIds,
	ID_KINDS,
	ID_TIERS,
	listParam,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const KNOWN = ["id", "slug", "kind", "tier", "limit", "offset", "format"];

/** An account (G...), a contract (C...) or an asset written CODE-G..., with a
 * checksum that holds: a mistyped id is told apart from one we do not hold. */
const wellFormed = (id: string) => {
	const dash = id.lastIndexOf("-");
	const key = id.slice(dash + 1);
	return dash < 0
		? StrKey.isValidEd25519PublicKey(key) || StrKey.isValidContract(key)
		: /^[A-Za-z0-9]{1,12}$/.test(id.slice(0, dash)) &&
				StrKey.isValidEd25519PublicKey(key);
};

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/contracts");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const fault = cohortParamFault(sp, KNOWN);
	if (fault) return fault;
	const read = (k: string) => sp.get(k)?.trim().toLowerCase() || undefined;
	// CODE:G... is the same asset as CODE-G.... A key matches whatever its
	// case; an asset code only as written (USDC and usdc are two assets).
	const norm = (id: string) => {
		const s = id.replaceAll(":", "-");
		const dash = s.lastIndexOf("-");
		return s.slice(0, dash + 1) + s.slice(dash + 1).toUpperCase();
	};
	const askedIds = listParam(sp.get("id"));
	const ids = askedIds && [...new Set(askedIds.map(norm))];
	if (ids && ids.length > 200)
		return cohortBadRequest("At most 200 ids in one call.", {
			hint: "For more, read the whole list with format=csv and join it yourself.",
		});
	const format = read("format") || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const asked = cohortSlugs(bundle, sp.get("slug"), format === "csv", headers);
	if ("response" in asked) return asked.response;
	const { slugs, unknownSlugs } = asked;
	const filters = { ids, slugs, kind: read("kind"), tier: read("tier") };
	if (filters.kind && !(ID_KINDS as readonly string[]).includes(filters.kind))
		return cohortBadRequest(`Invalid kind '${filters.kind}'.`, {
			validValues: ID_KINDS,
		});
	if (filters.tier && !(ID_TIERS as readonly string[]).includes(filters.tier))
		return cohortBadRequest(`Invalid tier '${filters.tier}'.`, {
			validValues: ID_TIERS,
		});
	const paging = cohortPage(sp, 1000, 5000);
	if ("response" in paging) return paging.response;
	const { limit, offset } = paging;
	const rows = filterIds(bundle, filters);
	// an id is missing when the snapshot holds it nowhere, whatever the filters
	const held = new Set(bundle.ids.map((x) => x.id));
	const missing = (askedIds ?? []).filter((id) => !held.has(norm(id)));
	// a mistyped id is echoed as it was sent; a well-formed one in its plain form
	const notInOurMap = missing.filter((id) => wellFormed(norm(id))).map(norm);
	const malformedIds = missing.filter((id) => !wellFormed(norm(id)));
	if (format === "csv") {
		if (missing.length)
			return NextResponse.json(
				{
					start: "/api/cohort",
					error: `${missing.length} of the ${askedIds?.length} ids asked for cannot be answered.`,
					notInOurMap,
					malformedIds,
					hint: "A CSV answer has no place to name them, so the call stops. Remove them, or ask in JSON, which serves the rest and lists these in meta.notInOurMap and meta.malformedIds.",
				},
				{ status: 404, headers },
			);
		return cohortCsv("ids", bundle, rows, headers);
	}
	const page = rows.slice(offset, offset + limit);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle),
				filters: {
					ids,
					slug: slugs,
					kind: filters.kind,
					tier: filters.tier,
					limit,
					offset,
				},
				...(unknownSlugs && { unknownSlugs }),
				counts: {
					returned: page.length,
					total: rows.length,
					nextOffset:
						offset + page.length < rows.length ? offset + page.length : null,
				},
				...(ids && { notInOurMap }),
				// absent when every id asked for is well formed
				...(malformedIds.length > 0 && { malformedIds }),
				order: "By project slug, then kind, then id. Order is not a rank.",
				definitions: {
					tiers: COHORT_DEFINITIONS.idTiers,
					onchainIds: COHORT_DEFINITIONS.onchainIds,
				},
			},
			ids: page,
		},
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
