/**
 * GET /api/cohort: where a person or an agent with a key starts. What the
 * data is, which call answers which question, the headline counts, every
 * definition and every limit. Partner-only (COHORT_PARTNERS); see
 * src/lib/sdf-cohort.ts.
 */
import { type NextRequest, NextResponse } from "next/server";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	cohortMeta,
	cohortParamFault,
	cohortRequest,
	cohortStart,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const fault = cohortParamFault(req.nextUrl.searchParams, []);
	if (fault) return fault;
	return NextResponse.json(
		{ meta: cohortMeta(bundle, [], true), ...cohortStart(bundle) },
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
