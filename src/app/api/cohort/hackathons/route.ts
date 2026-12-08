/**
 * GET /api/cohort/hackathons: every Stellar hackathon, contest and reward
 * programme we found, with whether its winners and entries are published
 * (table=events), or every entry we can name with the project it became
 * (table=entries). Partner-only (COHORT_PARTNERS); see src/lib/sdf-cohort.ts.
 *
 *   ?table=entries&slug=blend&event=<id>&matched=true&basis=product&winner=true&limit=1000&offset=0
 */
import { type NextRequest, NextResponse } from "next/server";
import { triStateBoolParam } from "@/lib/http-params";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	COHORT_DEFINITIONS,
	COHORT_ENTRY_BASES,
	COHORT_FORMATS,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortPage,
	cohortParamFault,
	cohortRequest,
	cohortSlugs,
	filterHackathonEntries,
	HACKATHON_TABLES,
	hackathonCoverage,
	TRUE_FALSE_UNKNOWN,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const ENTRY_ONLY = ["slug", "event", "matched", "basis", "winner"];
const KNOWN = ["table", ...ENTRY_ONLY, "limit", "offset", "format"];

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/hackathons");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const fault = cohortParamFault(sp, KNOWN);
	if (fault) return fault;
	const table = sp.get("table")?.trim().toLowerCase() || "events";
	if (!(HACKATHON_TABLES as readonly string[]).includes(table))
		return cohortBadRequest(`Invalid table '${table}'.`, {
			validValues: HACKATHON_TABLES,
		});
	const stray = ENTRY_ONLY.find((k) => table === "events" && sp.has(k));
	if (stray)
		return cohortBadRequest(`'${stray}' filters entries, not events.`, {
			hint: "Add table=entries.",
		});
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const asked = cohortSlugs(bundle, sp.get("slug"), format === "csv", headers);
	if ("response" in asked) return asked.response;
	const { slugs, unknownSlugs } = asked;
	const event = sp.get("event")?.trim().toLowerCase() || undefined;
	if (event && !bundle.hackathonEvents.some((e) => e.id === event))
		return NextResponse.json(
			{
				start: "/api/cohort",
				error: `Unknown event '${event}'.`,
				hint: "Pass an event id from /api/cohort/hackathons.",
			},
			{ status: 404, headers },
		);
	const matched = triStateBoolParam(sp.get("matched"));
	if (matched === "invalid")
		return cohortBadRequest(`Invalid matched '${sp.get("matched")}'.`, {
			validValues: ["true", "false"],
		});
	const basis = sp.get("basis")?.trim().toLowerCase() || undefined;
	if (basis && !(COHORT_ENTRY_BASES as readonly string[]).includes(basis))
		return cohortBadRequest(`Invalid basis '${basis}'.`, {
			validValues: COHORT_ENTRY_BASES,
		});
	const filters = {
		slugs,
		event,
		matched,
		basis: basis as (typeof COHORT_ENTRY_BASES)[number] | undefined,
	};
	// null asks for the entries at events with no published results
	const winner =
		sp.get("winner")?.trim().toLowerCase() === "unknown"
			? null
			: triStateBoolParam(sp.get("winner"));
	if (winner === "invalid")
		return cohortBadRequest(`Invalid winner '${sp.get("winner")}'.`, {
			validValues: TRUE_FALSE_UNKNOWN,
		});
	const paging = cohortPage(sp, 1000, 5000);
	if ("response" in paging) return paging.response;
	const { limit, offset } = paging;
	const rows: object[] =
		table === "events"
			? bundle.hackathonEvents
			: filterHackathonEntries(bundle, { ...filters, winner });
	if (format === "csv")
		return cohortCsv(
			table === "events" ? "hackathon-events" : "hackathon-entries",
			bundle,
			rows,
			headers,
			Object.keys(
				(table === "events"
					? bundle.hackathonEvents
					: bundle.hackathonEntries)[0] ?? {},
			),
		);
	const page = rows.slice(offset, offset + limit);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle, [
					"An event we did not find is not in the list, and entries the organiser never published cannot be named. Entries on platforms that need an account (Stellar Apex) or refuse automated reads are known only through what SDF's posts name.",
				]),
				filters: {
					table,
					slug: slugs,
					event,
					matched,
					basis,
					winner: winner === null ? "unknown" : winner,
					limit,
					offset,
				},
				...(unknownSlugs && { unknownSlugs }),
				counts: {
					returned: page.length,
					total: rows.length,
					nextOffset:
						offset + page.length < rows.length ? offset + page.length : null,
					// a yes-or-no filter leaves these out: say how many
					...(typeof winner === "boolean" && {
						winnerUnknown: filterHackathonEntries(bundle, {
							...filters,
							winner: null,
						}).length,
					}),
				},
				coverage: hackathonCoverage(bundle),
				order:
					"Events and entries newest first by the event's end, then by name. Order is not a rank.",
				definitions: {
					hackathonEvents: COHORT_DEFINITIONS.hackathonEvents,
					hackathonEntries: COHORT_DEFINITIONS.hackathonEntries,
				},
			},
			[table]: page,
		},
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
