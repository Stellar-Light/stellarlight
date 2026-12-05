/**
 * GET /api/cohort/retention: launched, launch known by basis, day-180
 * readings, operating now and SCF-confirmed launch retention, SCF against
 * the rest and by first award year, type and size, each with its
 * denominator; the facts register's own rows for these figures; SCF
 * delivery by round. ?format=csv answers the day-180 breakdown table alone.
 * Partner-only (COHORT_PARTNERS); see src/lib/sdf-cohort.ts.
 */
import { type NextRequest, NextResponse } from "next/server";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortRequest,
	cohortRetention,
	retentionTable,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/retention");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const unknown = [...sp.keys()].find((k) => k !== "format");
	if (unknown)
		return cohortBadRequest(`Unknown query param '${unknown}'.`, {
			validParams: ["format"],
		});
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	if (format === "csv")
		return cohortCsv(
			"retention",
			bundle,
			retentionTable(bundle).map((r) => ({ ...r, slugs: r.slugs.join(" ") })),
			headers,
		);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle, [], true),
				definitions: COHORT_DEFINITIONS,
			},
			...cohortRetention(bundle),
			register: bundle.register,
		},
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
