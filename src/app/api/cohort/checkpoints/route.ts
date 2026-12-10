/**
 * GET /api/cohort/checkpoints: one row per cohort project and checkpoint
 * (day 30, 90, 180 and 365 after a dated launch): the reading, the kinds seen
 * and read, and whether a person has to settle it. The list behind
 * checkpointTable on /api/cohort/retention. Partner-only (COHORT_PARTNERS);
 * see src/lib/sdf-cohort.ts.
 *
 *   ?launchYear=2026&needsReview=true&format=csv
 */
import { type NextRequest, NextResponse } from "next/server";
import { triStateBoolParam } from "@/lib/http-params";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	CHECKPOINT_DAYS,
	CHECKPOINT_FIELDS,
	CHECKPOINT_READINGS,
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	checkpointRows,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortPage,
	cohortParamFault,
	cohortRequest,
	cohortSlugs,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const KNOWN = [
	"slug",
	"launchYear",
	"checkpointYear",
	"day",
	"reading",
	"needsReview",
	"limit",
	"offset",
	"format",
];

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/checkpoints");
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
	// a wrong value is never silent: each filter answers 400 with what it takes
	const year: Record<string, number | undefined> = {};
	for (const k of ["launchYear", "checkpointYear"]) {
		const v = sp.get(k)?.trim();
		if (v && !/^\d{4}$/.test(v))
			return cohortBadRequest(`Invalid ${k} '${v}'.`, {
				hint: "A year, e.g. 2026.",
			});
		year[k] = v ? Number(v) : undefined;
	}
	const dayRaw = sp.get("day")?.trim();
	const day = dayRaw ? Number(dayRaw) : undefined;
	if (
		dayRaw &&
		(!/^\d+$/.test(dayRaw) || !CHECKPOINT_DAYS.some((d) => d === day))
	)
		return cohortBadRequest(`Invalid day '${dayRaw}'.`, {
			validValues: CHECKPOINT_DAYS,
		});
	const reading = sp.get("reading")?.trim() || undefined;
	if (reading && !CHECKPOINT_READINGS.some((r) => r === reading))
		return cohortBadRequest(`Invalid reading '${reading}'.`, {
			validValues: CHECKPOINT_READINGS,
		});
	const needsReview = triStateBoolParam(sp.get("needsReview"));
	if (needsReview === "invalid")
		return cohortBadRequest(`Invalid needsReview '${sp.get("needsReview")}'.`, {
			validValues: ["true", "false"],
		});
	const paging = cohortPage(sp, 1000, 5000);
	if ("response" in paging) return paging.response;
	const rows = checkpointRows(bundle).filter(
		(r) =>
			(!slugs || slugs.includes(r.slug)) &&
			(year.launchYear === undefined || r.launchYear === year.launchYear) &&
			(year.checkpointYear === undefined ||
				r.checkpointYear === year.checkpointYear) &&
			(day === undefined || r.day === day) &&
			(!reading || r.reading === reading) &&
			(needsReview === undefined || r.needsReview === needsReview),
	);
	if (format === "csv")
		return cohortCsv("checkpoints", bundle, rows, headers, CHECKPOINT_FIELDS);
	const { limit, offset } = paging;
	const page = rows.slice(offset, offset + limit);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle),
				filters: {
					slug: slugs,
					launchYear: year.launchYear,
					checkpointYear: year.checkpointYear,
					day,
					reading,
					needsReview,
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
				order: "By project, then checkpoint day.",
				definitions: {
					checkpoints: COHORT_DEFINITIONS.checkpoints,
					checkpointRows: COHORT_DEFINITIONS.checkpointRows,
				},
			},
			checkpoints: page,
		},
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
