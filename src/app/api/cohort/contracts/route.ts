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
	cohortRequest,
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
	return (
		StrKey.isValidEd25519PublicKey(key) ||
		(dash < 0 && StrKey.isValidContract(key))
	);
};

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/contracts");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const unknown = [...sp.keys()].find((k) => !KNOWN.includes(k));
	if (unknown)
		return cohortBadRequest(`Unknown query param '${unknown}'.`, {
			validParams: KNOWN,
		});
	const read = (k: string) => sp.get(k)?.trim().toLowerCase() || undefined;
	// CODE:G... is the same asset as CODE-G...; ids match whatever their case
	const ids = listParam(
		sp.get("id")?.toUpperCase().replaceAll(":", "-") ?? null,
	);
	if (ids && ids.length > 200)
		return cohortBadRequest("At most 200 ids in one call.", {
			hint: "For more, read the whole list with format=csv and join it yourself.",
		});
	const filters = {
		ids,
		slug: read("slug"),
		kind: read("kind"),
		tier: read("tier"),
	};
	if (filters.slug && !bundle.projects.some((p) => p.slug === filters.slug))
		return NextResponse.json(
			{
				error: `Unknown project '${filters.slug}'.`,
				hint: "Pass a project slug from /api/cohort/projects.",
			},
			{ status: 404, headers },
		);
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
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const rows = filterIds(bundle, filters);
	if (format === "csv") return cohortCsv("ids", bundle, rows, headers);
	const page = rows.slice(offset, offset + limit);
	const missing = (ids ?? []).filter(
		(id) => !rows.some((x) => x.id.toUpperCase() === id),
	);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle),
				filters: { ...filters, limit, offset },
				counts: { returned: page.length, total: rows.length },
				...(ids && {
					notInOurMap: missing.filter(wellFormed),
				}),
				// absent when every id asked for is well formed
				...(missing.some((id) => !wellFormed(id)) && {
					malformedIds: missing.filter((id) => !wellFormed(id)),
				}),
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
