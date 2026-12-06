/**
 * GET /api/cohort/openapi.json: the cohort endpoints' own OpenAPI document,
 * for agents and code generators. The public document (/api/openapi.json)
 * never lists them. Partner-only (COHORT_PARTNERS); see src/lib/sdf-cohort.ts.
 */
import { type NextRequest, NextResponse } from "next/server";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import { cohortSpec } from "@/lib/openapi-spec";
import { cohortParamFault, cohortRequest } from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/openapi.json");
	if ("response" in gate) return gate.response;
	const fault = cohortParamFault(req.nextUrl.searchParams, []);
	if (fault) return fault;
	return NextResponse.json(cohortSpec, { headers: gate.headers });
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
