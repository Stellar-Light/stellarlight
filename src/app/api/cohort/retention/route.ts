/**
 * GET /api/cohort/retention: launched, launch known by basis, day-180
 * readings, operating now and SCF-confirmed launch retention, SCF against
 * the rest and by first award year, type and size, each with its
 * denominator; the facts register's own rows for these figures; SCF
 * delivery by round. ?format=csv answers the day-180 breakdown table alone.
 * Partner-only (COHORT_PARTNERS); see src/lib/sdf-cohort.ts.
 */
import { type NextRequest, NextResponse } from "next/server";
import { triStateBoolParam } from "@/lib/http-params";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortParamFault,
	cohortRequest,
	cohortRetention,
	RETENTION_DEFINITIONS,
	retentionTable,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/retention");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const fault = cohortParamFault(sp, ["format", "slugs"]);
	if (fault) return fault;
	const withSlugs = triStateBoolParam(sp.get("slugs"));
	if (withSlugs === "invalid")
		return cohortBadRequest(`Invalid slugs '${sp.get("slugs")}'.`, {
			validValues: ["true", "false"],
		});
	// the project lists are most of the answer: an agent that only needs the
	// counts can leave them out
	const table = retentionTable(bundle).map((r) =>
		withSlugs === false
			? { ...r, activeSlugs: undefined, slugs: undefined }
			: r,
	);
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	if (format === "csv")
		return cohortCsv(
			"retention",
			bundle,
			table.map((r) => ({
				...r,
				// an empty list is [] in a cell: looked, none (a blank is not known)
				activeSlugs: r.activeSlugs && (r.activeSlugs.join(" ") || "[]"),
				slugs: r.slugs && (r.slugs.join(" ") || "[]"),
			})),
			headers,
			Object.keys(table[0] ?? {}).filter(
				(k) => withSlugs !== false || !k.toLowerCase().endsWith("slugs"),
			),
		);
	const totals = cohortRetention(bundle);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle, [], true),
				// the fields of this answer; every other definition is on the start page
				definitions: Object.fromEntries(
					RETENTION_DEFINITIONS.map((k) => [k, COHORT_DEFINITIONS[k]]),
				),
			},
			...totals,
			sorobanEra: { ...totals.sorobanEra, table },
			register: bundle.register,
		},
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
