/**
 * Any other path under /api/cohort: a 404 that names the endpoints, so a
 * mistyped path costs one call. Partner-only like the rest (COHORT_PARTNERS);
 * see src/lib/sdf-cohort.ts.
 */
import { type NextRequest, NextResponse } from "next/server";
import { COHORT_ENDPOINTS, cohortRequest } from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/unknown");
	if ("response" in gate) return gate.response;
	return NextResponse.json(
		{
			start: "/api/cohort",
			error: `No cohort endpoint at '${req.nextUrl.pathname}'.`,
			hint: "Paths are lower case. GET /api/cohort says what each endpoint answers.",
			endpoints: Object.keys(COHORT_ENDPOINTS),
		},
		{ status: 404, headers: gate.headers },
	);
}
