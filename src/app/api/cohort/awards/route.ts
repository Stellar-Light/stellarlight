/**
 * GET /api/cohort/awards: every SCF award on SCF's own project pages, one row
 * per award, with how far SCF has paid it and the team's planned mainnet date
 * and on-chain metric. Partner-only (COHORT_PARTNERS); see
 * src/lib/sdf-cohort.ts.
 *
 *   ?slug=abroad&round=45&kind=build&mainnetPaid=true&limit=1000&offset=0
 */
import { type NextRequest, NextResponse } from "next/server";
import { methodNotAllowed } from "@/lib/method-not-allowed";
import {
	AWARD_TYPES,
	COHORT_DEFINITIONS,
	COHORT_FORMATS,
	cohortBadRequest,
	cohortCsv,
	cohortMeta,
	cohortPage,
	cohortParamFault,
	cohortRequest,
	cohortSlugs,
	filterAwards,
	TRUE_FALSE_UNKNOWN,
} from "@/lib/sdf-cohort";

export const dynamic = "force-dynamic";

const KNOWN = [
	"slug",
	"round",
	"kind",
	"mainnetPaid",
	"limit",
	"offset",
	"format",
];

export async function GET(req: NextRequest) {
	const gate = cohortRequest(req, "/api/cohort/awards");
	if ("response" in gate) return gate.response;
	const { bundle, headers } = gate;
	const sp = req.nextUrl.searchParams;
	const fault = cohortParamFault(sp, KNOWN);
	if (fault) return fault;
	const read = (k: string) => sp.get(k)?.trim().toLowerCase() || undefined;
	const format = read("format") || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const asked = cohortSlugs(bundle, sp.get("slug"), format === "csv", headers);
	if ("response" in asked) return asked.response;
	const { slugs, unknownSlugs } = asked;
	const kind = read("kind");
	if (kind && !(AWARD_TYPES as readonly string[]).includes(kind))
		return cohortBadRequest(`Invalid kind '${kind}'.`, {
			validValues: AWARD_TYPES,
		});
	const roundText = read("round");
	const span = roundText?.match(/^(\d{1,3})(?:-(\d{1,3}))?$/);
	if (roundText && !span)
		return cohortBadRequest(`Invalid round '${roundText}'.`, {
			hint: "A round number, such as 45, or a range, such as 35-42.",
		});
	const round = span
		? ([Number(span[1]), Number(span[2] ?? span[1])] as [number, number])
		: undefined;
	if (round && round[0] > round[1])
		return cohortBadRequest(`Invalid round '${roundText}'.`, {
			hint: `A range runs from the lower round to the higher: ${round[1]}-${round[0]}.`,
		});
	const paidText = read("mainnetPaid");
	if (paidText && !(TRUE_FALSE_UNKNOWN as readonly string[]).includes(paidText))
		return cohortBadRequest(`Invalid mainnetPaid '${paidText}'.`, {
			validValues: TRUE_FALSE_UNKNOWN,
		});
	// null asks for the awards where it cannot be read
	const mainnetPaid =
		paidText === "unknown" ? null : paidText ? paidText === "true" : undefined;
	const paging = cohortPage(sp, 1000, 2000);
	if ("response" in paging) return paging.response;
	const { limit, offset } = paging;
	const rows = filterAwards(bundle, { slugs, round, kind, mainnetPaid });
	// a round outside the ones held answers empty: say so, never let it read
	// as a round with no awards
	const held = bundle.awards
		.map((a) => a.round)
		.filter((r): r is number => r !== null);
	const [lo, hi] = [Math.min(...held), Math.max(...held)];
	const outside = round && (round[1] < lo || round[0] > hi);
	if (format === "csv") return cohortCsv("awards", bundle, rows, headers);
	const page = rows.slice(offset, offset + limit);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle),
				filters: {
					slug: slugs,
					round: roundText,
					kind,
					mainnetPaid: mainnetPaid === null ? "unknown" : mainnetPaid,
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
					...(typeof mainnetPaid === "boolean" && {
						mainnetPaidUnknown: filterAwards(bundle, {
							slugs,
							round,
							kind,
							mainnetPaid: null,
						}).length,
					}),
				},
				...(outside && {
					hint: `Round ${roundText} is outside the rounds held, ${lo} to ${hi}.`,
				}),
				order:
					"Newest round first, then by project name; awards with no round number last. Order is not a rank.",
				definitions: { awards: COHORT_DEFINITIONS.awards },
			},
			awards: page,
		},
		{ headers },
	);
}

export const POST = methodNotAllowed(["GET"]);
export const PUT = methodNotAllowed(["GET"]);
export const DELETE = methodNotAllowed(["GET"]);
export const PATCH = methodNotAllowed(["GET"]);
