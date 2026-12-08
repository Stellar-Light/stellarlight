/**
 * GET /api/cohort/monthly: one row per project and month: commits, releases,
 * package downloads, contract events, outside callers, account operations,
 * TVL, SCF awards and hackathon entries. Partner-only (COHORT_PARTNERS); see
 * src/lib/sdf-cohort.ts.
 *
 *   ?slug=blend,aquarius&from=2025-01&to=2025-12&limit=1000&offset=0
 */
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
	filterMonths,
	MONTH_FIELDS,
	monthRow,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const KNOWN = ["slug", "from", "to", "limit", "offset", "format"];

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/monthly");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const fault = cohortParamFault(sp, KNOWN);
	if (fault) return fault;
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const asked = cohortSlugs(bundle, sp.get("slug"), format === "csv", headers);
	if ("response" in asked) return asked.response;
	const { slugs, unknownSlugs } = asked;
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
	if (from && to && from > to)
		return cohortBadRequest(`Invalid range: from ${from} is after to ${to}.`, {
			hint: `A range runs from the earlier month to the later: from=${to}&to=${from}.`,
		});
	const rows = filterMonths(bundle, { slugs, from, to });
	// a project no monthly source can see has no rows at all: say which of the
	// slugs asked for are of that kind, so silence is not read as a quiet month
	const followed = new Set(bundle.months.map(([slug]) => slug));
	const slugsWithNoMonths = slugs?.filter((s) => !followed.has(s));
	// checked for a CSV too, which then ignores them: a wrong value is never silent
	const paging = cohortPage(sp, 1000, 5000);
	if ("response" in paging) return paging.response;
	if (format === "csv" && slugsWithNoMonths?.length)
		return NextResponse.json(
			{
				start: "/api/cohort",
				error: `No monthly rows for '${slugsWithNoMonths.join("', '")}'.`,
				slugsWithNoMonths,
				hint: "No monthly source can see these projects, which is not the same as quiet, and a CSV answer has no place to say so. Remove them, or ask in JSON, which lists them in meta.slugsWithNoMonths.",
			},
			{ status: 404, headers },
		);
	if (format === "csv")
		return cohortCsv(
			"months",
			bundle,
			rows.map(monthRow),
			headers,
			MONTH_FIELDS,
		);
	const { limit, offset } = paging;
	const page = rows.slice(offset, offset + limit);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle),
				filters: { slug: slugs, from, to, limit, offset },
				...(unknownSlugs && { unknownSlugs }),
				...(slugsWithNoMonths?.length && { slugsWithNoMonths }),
				counts: {
					returned: page.length,
					total: rows.length,
					nextOffset:
						offset + page.length < rows.length ? offset + page.length : null,
				},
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
