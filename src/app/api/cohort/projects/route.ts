/**
 * GET /api/cohort/projects: one row per directory project, the cohort's
 * stage dates, launch, day-180, operating-now and SCF tranche fields.
 * Partner-only (COHORT_PARTNERS); see src/lib/sdf-cohort.ts.
 *
 *   ?scfAwarded=true&firstAwardYear=2024&awardType=build&category=Tooling&status=Live&limit=100&offset=0
 *   ?inCohort=true&launchPeriod=since-soroban&day180=active&fields=slug,launchDate,day180SignalKinds&format=csv
 */
import { type NextRequest, NextResponse } from "next/server";
import { clampLimit, clampOffset, triStateBoolParam } from "@/lib/http-params";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import { PROJECT_STATUSES } from "@/lib/project-status";
import {
	AWARD_TYPES,
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	categoriesOf,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortRequest,
	DAY180_TWO_SIGNAL_READINGS,
	filterProjects,
	LAUNCH_PERIODS,
	listParam,
	PLAN_TYPES,
	unknownSlug,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const KNOWN = [
	"slug",
	"inCohort",
	"planType",
	"launchPeriod",
	"launchedSince",
	"day180",
	"statusDisputed",
	"fields",
	"scfAwarded",
	"firstAwardYear",
	"awardType",
	"category",
	"status",
	"limit",
	"offset",
	"format",
];

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/projects");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const unknown = [...sp.keys()].find((k) => !KNOWN.includes(k));
	if (unknown)
		return cohortBadRequest(`Unknown query param '${unknown}'.`, {
			validParams: KNOWN,
		});
	const scfAwarded = triStateBoolParam(sp.get("scfAwarded"));
	if (scfAwarded === "invalid")
		return cohortBadRequest(`Invalid scfAwarded '${sp.get("scfAwarded")}'.`, {
			validValues: ["true", "false"],
		});
	const inCohort = triStateBoolParam(sp.get("inCohort"));
	if (inCohort === "invalid")
		return cohortBadRequest(`Invalid inCohort '${sp.get("inCohort")}'.`, {
			validValues: ["true", "false"],
		});
	const statusDisputed = triStateBoolParam(sp.get("statusDisputed"));
	if (statusDisputed === "invalid")
		return cohortBadRequest(
			`Invalid statusDisputed '${sp.get("statusDisputed")}'.`,
			{ validValues: ["true", "false"] },
		);
	const slugs = listParam(sp.get("slug")?.toLowerCase() ?? null);
	const missing = unknownSlug(bundle, slugs);
	if (missing)
		return NextResponse.json(
			{
				error: `Unknown project '${missing}'.`,
				hint: "Pass project slugs as this endpoint lists them.",
			},
			{ status: 404, headers },
		);
	const planType = PLAN_TYPES.find((x) => x === sp.get("planType")?.trim());
	if (sp.get("planType") && !planType)
		return cohortBadRequest(`Invalid planType '${sp.get("planType")}'.`, {
			validValues: PLAN_TYPES,
		});
	const launchPeriod = LAUNCH_PERIODS.find(
		(x) => x === sp.get("launchPeriod")?.trim(),
	);
	if (sp.get("launchPeriod") && !launchPeriod)
		return cohortBadRequest(
			`Invalid launchPeriod '${sp.get("launchPeriod")}'.`,
			{ validValues: LAUNCH_PERIODS },
		);
	const day180 = DAY180_TWO_SIGNAL_READINGS.find(
		(x) => x === sp.get("day180")?.trim(),
	);
	if (sp.get("day180") && !day180)
		return cohortBadRequest(`Invalid day180 '${sp.get("day180")}'.`, {
			validValues: DAY180_TWO_SIGNAL_READINGS,
		});
	const launchedSince = sp.get("launchedSince")?.trim() || undefined;
	if (launchedSince && !/^\d{4}-\d{2}-\d{2}$/.test(launchedSince))
		return cohortBadRequest(`Invalid launchedSince '${launchedSince}'.`, {
			hint: "A day, e.g. 2024-02-20.",
		});
	const columns = Object.keys(bundle.projects[0] ?? {});
	const fields = listParam(sp.get("fields"));
	const noField = fields?.find((f) => !columns.includes(f));
	if (noField)
		return cohortBadRequest(`Unknown field '${noField}'.`, {
			validValues: columns,
		});
	const firstAwardYear = sp.get("firstAwardYear")?.trim() || undefined;
	if (firstAwardYear && !/^\d{4}$/.test(firstAwardYear))
		return cohortBadRequest(`Invalid firstAwardYear '${firstAwardYear}'.`, {
			hint: "A four-digit year, e.g. 2024.",
		});
	const awardType = sp.get("awardType")?.trim().toLowerCase() || undefined;
	if (awardType && !(AWARD_TYPES as readonly string[]).includes(awardType))
		return cohortBadRequest(`Invalid awardType '${awardType}'.`, {
			validValues: AWARD_TYPES,
		});
	const category = sp.get("category")?.trim() || undefined;
	const categories = categoriesOf(bundle);
	if (
		category &&
		!categories.some((c) => c.toLowerCase() === category.toLowerCase())
	)
		return cohortBadRequest(`Invalid category '${category}'.`, {
			validValues: categories,
		});
	const statusRaw = sp.get("status")?.trim().toLowerCase();
	const status = PROJECT_STATUSES.find((s) => s.toLowerCase() === statusRaw);
	if (statusRaw && !status)
		return cohortBadRequest(`Invalid status '${sp.get("status")}'.`, {
			validValues: PROJECT_STATUSES,
		});
	// 500 full rows stay well under the platform's response size limit
	const limit = clampLimit(sp.get("limit"), 100, 500);
	const offset = clampOffset(sp.get("offset"));
	const filters = {
		slugs,
		inCohort,
		planType,
		launchPeriod,
		launchedSince,
		day180,
		statusDisputed,
		scfAwarded,
		firstAwardYear,
		awardType: awardType as (typeof AWARD_TYPES)[number] | undefined,
		category,
		status,
	};
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const rows = filterProjects(bundle, filters);
	if (format === "csv")
		return cohortCsv("projects", bundle, rows, headers, fields);
	const page = rows
		.slice(offset, offset + limit)
		.map((p) =>
			fields
				? Object.fromEntries(
						fields.map((f) => [
							f,
							(p as unknown as Record<string, unknown>)[f],
						]),
					)
				: p,
		);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle, [
					"gaps on each row names what is not known about that project; it is never filled in.",
				]),
				filters: { ...filters, fields, limit, offset },
				counts: { returned: page.length, total: rows.length },
				order: "Alphabetical by slug. Order is not a rank.",
				// only what the columns asked for mean; the rest is on the start page
				...(fields && {
					definitions: Object.fromEntries(
						Object.entries(COHORT_DEFINITIONS).filter(([k]) =>
							fields.some((f) => f.startsWith(k)),
						),
					),
				}),
			},
			projects: page,
		},
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
