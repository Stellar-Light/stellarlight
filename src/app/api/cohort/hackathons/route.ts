/**
 * GET /api/cohort/hackathons: every Stellar hackathon, contest and reward
 * programme we found, with whether its winners and entries are published
 * (table=events), or every entry we can name with the project it became
 * (table=entries). Partner-only (COHORT_PARTNERS); see src/lib/sdf-cohort.ts.
 *
 *   ?table=entries&slug=blend&event=<id>&matched=true&winner=true&limit=1000&offset=0
 */
import { type NextRequest, NextResponse } from "next/server";
import { clampLimit, clampOffset, triStateBoolParam } from "@/lib/http-params";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortRequest,
	filterHackathonEntries,
	HACKATHON_TABLES,
	hackathonCoverage,
	listParam,
	unknownSlug,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const ENTRY_ONLY = ["slug", "event", "matched", "winner"];
const KNOWN = ["table", ...ENTRY_ONLY, "limit", "offset", "format"];

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/hackathons");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const unknown = [...sp.keys()].find((k) => !KNOWN.includes(k));
	if (unknown)
		return cohortBadRequest(`Unknown query param '${unknown}'.`, {
			validParams: KNOWN,
		});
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
	const slugs = listParam(sp.get("slug")?.toLowerCase() ?? null);
	const missing = unknownSlug(bundle, slugs);
	const event = sp.get("event")?.trim().toLowerCase() || undefined;
	if (missing || (event && !bundle.hackathonEvents.some((e) => e.id === event)))
		return NextResponse.json(
			missing
				? {
						error: `Unknown project '${missing}'.`,
						hint: "Pass project slugs from /api/cohort/projects.",
					}
				: {
						error: `Unknown event '${event}'.`,
						hint: "Pass an event id from /api/cohort/hackathons.",
					},
			{ status: 404, headers },
		);
	const matched = triStateBoolParam(sp.get("matched"));
	const winner = triStateBoolParam(sp.get("winner"));
	for (const [k, v] of [
		["matched", matched],
		["winner", winner],
	] as const)
		if (v === "invalid")
			return cohortBadRequest(`Invalid ${k} '${sp.get(k)}'.`, {
				validValues: ["true", "false"],
			});
	const rows: object[] =
		table === "events"
			? bundle.hackathonEvents
			: filterHackathonEntries(bundle, {
					slugs,
					event,
					matched: matched as boolean | undefined,
					winner: winner as boolean | undefined,
				});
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
	const limit = clampLimit(sp.get("limit"), 1000, 5000);
	const offset = clampOffset(sp.get("offset"));
	const page = rows.slice(offset, offset + limit);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle, [
					"An event we did not find is not in the list, and entries the organiser never published cannot be named. Entries on platforms that need an account (Stellar Apex) or refuse automated reads are known only through what SDF's posts name.",
				]),
				filters: { table, slug: slugs, event, matched, winner, limit, offset },
				counts: { returned: page.length, total: rows.length },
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
