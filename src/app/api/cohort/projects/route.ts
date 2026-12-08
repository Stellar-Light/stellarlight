/**
 * GET /api/cohort/projects: one row per directory project, the cohort's
 * stage dates, launch, day-180, operating-now and SCF tranche fields.
 * Partner-only (COHORT_PARTNERS); see src/lib/sdf-cohort.ts.
 *
 *   ?scfAwarded=true&firstAwardYear=2024&awardType=build&category=Tooling&status=Live&limit=100&offset=0
 *   ?inCohort=true&launchPeriod=since-soroban&day180TwoSignals=active&fields=slug,launchDate,day180SignalKinds&format=csv
 */
import { type NextRequest, NextResponse } from "next/server";
import { triStateBoolParam } from "@/lib/http-params";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import { RESOLVABLE_PROJECT_STATUSES } from "@/lib/project-status";
import {
	AWARD_TYPES,
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	CONFIDENCE_LEVELS,
	categoriesOf,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortPage,
	cohortParamFault,
	cohortRequest,
	cohortSlugs,
	DAY180_TWO_SIGNAL_READINGS,
	filterProjects,
	LAUNCH_PERIODS,
	listParam,
	PLAN_TYPES,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const KNOWN = [
	"slug",
	"inCohort",
	"planType",
	"confidence",
	"launchPeriod",
	"launchedSince",
	"day180TwoSignals",
	"statusDisputed",
	"fields",
	"scfAwarded",
	"firstAwardYear",
	"awardType",
	"awardKind",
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
	const fault = cohortParamFault(sp, KNOWN);
	if (fault) return fault;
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
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const asked = cohortSlugs(bundle, sp.get("slug"), format === "csv", headers);
	if ("response" in asked) return asked.response;
	const { slugs, unknownSlugs } = asked;
	const planType = PLAN_TYPES.find((x) => x === sp.get("planType")?.trim());
	if (sp.get("planType") && !planType)
		return cohortBadRequest(`Invalid planType '${sp.get("planType")}'.`, {
			validValues: PLAN_TYPES,
		});
	const confidence = CONFIDENCE_LEVELS.find(
		(x) => x === sp.get("confidence")?.trim(),
	);
	if (sp.get("confidence") && !confidence)
		return cohortBadRequest(`Invalid confidence '${sp.get("confidence")}'.`, {
			validValues: CONFIDENCE_LEVELS,
		});
	const launchPeriod = LAUNCH_PERIODS.find(
		(x) => x === sp.get("launchPeriod")?.trim(),
	);
	if (sp.get("launchPeriod") && !launchPeriod)
		return cohortBadRequest(
			`Invalid launchPeriod '${sp.get("launchPeriod")}'.`,
			{ validValues: LAUNCH_PERIODS },
		);
	const day180TwoSignals = DAY180_TWO_SIGNAL_READINGS.find(
		(x) => x === sp.get("day180TwoSignals")?.trim(),
	);
	if (sp.get("day180TwoSignals") && !day180TwoSignals)
		return cohortBadRequest(
			`Invalid day180TwoSignals '${sp.get("day180TwoSignals")}'.`,
			{ validValues: DAY180_TWO_SIGNAL_READINGS },
		);
	const launchedSince = sp.get("launchedSince")?.trim() || undefined;
	// a day that exists: 2026-13-45 and 2026-02-30 are not days
	const day = launchedSince ? new Date(launchedSince) : null;
	if (
		launchedSince &&
		(!/^\d{4}-\d{2}-\d{2}$/.test(launchedSince) ||
			!day ||
			Number.isNaN(day.getTime()) ||
			day.toISOString().slice(0, 10) !== launchedSince)
	)
		return cohortBadRequest(`Invalid launchedSince '${launchedSince}'.`, {
			hint: "A day, e.g. 2024-02-20.",
		});
	const columns = Object.keys(bundle.projects[0] ?? {});
	const fieldsAsked = listParam(sp.get("fields"));
	// slug is the key every other table joins on: always served
	const fields = fieldsAsked && [...new Set(["slug", ...fieldsAsked])];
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
	const awardKind = sp.get("awardKind")?.trim().toLowerCase() || undefined;
	if (awardKind && !(AWARD_TYPES as readonly string[]).includes(awardKind))
		return cohortBadRequest(`Invalid awardKind '${awardKind}'.`, {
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
	// drafts are not served, so Draft is not a status to ask for
	const statuses = RESOLVABLE_PROJECT_STATUSES;
	const status = statuses.find((s) => s.toLowerCase() === statusRaw);
	if (statusRaw && !status)
		return cohortBadRequest(`Invalid status '${sp.get("status")}'.`, {
			validValues: statuses,
		});
	// 500 full rows stay well under the platform's response size limit
	const paging = cohortPage(sp, 100, 500);
	if ("response" in paging) return paging.response;
	const { limit, offset } = paging;
	const filters = {
		slugs,
		inCohort,
		planType,
		confidence,
		launchPeriod,
		launchedSince,
		day180TwoSignals,
		statusDisputed,
		scfAwarded,
		firstAwardYear,
		awardType: awardType as (typeof AWARD_TYPES)[number] | undefined,
		awardKind: awardKind as (typeof AWARD_TYPES)[number] | undefined,
		category,
		status,
	};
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
	const { slugs: _asked, ...shown } = filters;
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle, [
					"gaps on each row names what is not known about that project; it is never filled in.",
				]),
				filters: { ...shown, slug: slugs, fields, limit, offset },
				...(unknownSlugs && { unknownSlugs }),
				counts: {
					returned: page.length,
					total: rows.length,
					// every headline total counts the cohort only; a filter does not
					inCohort: rows.filter((p) => p.inCohort).length,
					nextOffset:
						offset + page.length < rows.length ? offset + page.length : null,
				},
				order: "Alphabetical by slug. Order is not a rank.",
				// a full row is long: say how to ask for less
				...(!fields &&
					page.length > 1 && {
						hint: "These are whole rows, every field. For a short answer add fields= with the columns you need (the start page lists a usual set), or format=csv.",
					}),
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
