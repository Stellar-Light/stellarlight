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
	cohortRequest,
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
	const unknown = [...sp.keys()].find((k) => !KNOWN.includes(k));
	if (unknown)
		return cohortBadRequest(`Unknown query param '${unknown}'.`, {
			validParams: KNOWN,
		});
	const read = (k: string) => sp.get(k)?.trim().toLowerCase() || undefined;
	const slug = read("slug");
	if (slug && !bundle.projects.some((p) => p.slug === slug))
		return NextResponse.json(
			{
				error: `Unknown project '${slug}'.`,
				hint: "Pass a project slug from /api/cohort/projects.",
			},
			{ status: 404, headers },
		);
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
	const format = sp.get("format")?.trim().toLowerCase() || "json";
	if (format !== "json" && format !== "csv")
		return cohortBadRequest(`Invalid format '${format}'.`, {
			validValues: COHORT_FORMATS,
		});
	const rows = filterAwards(bundle, { slug, round, kind, mainnetPaid });
	if (format === "csv") return cohortCsv("awards", bundle, rows, headers);
	const page = rows.slice(offset, offset + limit);
	return NextResponse.json(
		{
			meta: {
				...cohortMeta(bundle),
				filters: {
					slug,
					round: roundText,
					kind,
					mainnetPaid: mainnetPaid === null ? "unknown" : mainnetPaid,
					limit,
					offset,
				},
				counts: {
					returned: page.length,
					total: rows.length,
					// a yes-or-no filter leaves these out: say how many
					...(typeof mainnetPaid === "boolean" && {
						mainnetPaidUnknown: filterAwards(bundle, {
							slug,
							round,
							kind,
							mainnetPaid: null,
						}).length,
					}),
				},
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
