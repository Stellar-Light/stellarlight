/**
 * GET /api/cohort/monthly: one row per project and month: commits, releases,
 * package downloads, contract events, outside callers, account operations,
 * TVL, SCF awards and hackathon entries. Partner-only (COHORT_PARTNERS); see
 * src/lib/sdf-cohort.ts.
 *
 *   ?slug=blend,aquarius&from=2025-01&to=2025-12&limit=1000&offset=0
 */
import { type NextRequest, NextResponse } from "next/server";
import { clampLimit, clampOffset } from "@/lib/http-params";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortRequest,
	filterMonths,
	listParam,
	MONTH_FIELDS,
	monthRow,
	unknownSlug,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const KNOWN = ["slug", "from", "to", "limit", "offset", "format"];

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/monthly");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const unknown = [...sp.keys()].find((k) => !KNOWN.includes(k));
	if (unknown)
		return cohortBadRequest(`Unknown query param '${unknown}'.`, {
			validParams: KNOWN,
		});
	const slugs = listParam(sp.get("slug")?.toLowerCase() ?? null);
	const missing = unknownSlug(bundle, slugs);
	if (missing)
		return NextResponse.json(
			{
				error: `Unknown project '${missing}'.`,
				hint: "Pass project slugs from /api/cohort/projects.",
			},
			{ status: 404, headers },
		);
	const from = sp.get("from")?.trim() || undefined;
	const to = sp.get("to")?.trim() || undefined;
	for (const [k, v] of [
		["from", from],
		["to", to],
	])
		if (v && !/^\d{4}-(0[1-9]|1[0-2])$/.test(v))
			return cohortBadRequest(`Invalid ${k} '${v}'.`, {
				hint: "A month, e.g. 2025-01.",
			});
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const rows = filterMonths(bundle, { slugs, from, to });
	if (format === "csv")
		return cohortCsv(
			"months",
			bundle,
			rows.map(monthRow),
			headers,
			MONTH_FIELDS,
		);
	const limit = clampLimit(sp.get("limit"), 1000, 5000);
	const offset = clampOffset(sp.get("offset"));
	const page = rows.slice(offset, offset + limit);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle),
				filters: { slug: slugs, from, to, limit, offset },
				counts: { returned: page.length, total: rows.length },
				order: "By project slug, then month.",
				definitions: { months: COHORT_DEFINITIONS.months },
			},
			months: page.map(monthRow),
		},
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
