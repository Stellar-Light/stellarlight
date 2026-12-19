/**
 * Stellar Ambassador Program recaps (stellar.org/blog/.../stellar-ambassador-
 * program-<month>-<year>): read the projects a recap names and check each one
 * against the directory. Pure: no fetch, no store, so the test runs on markup.
 *
 * Only two sections are read, because only they name projects in a fixed
 * shape: "Project and builder spotlights" (a card per project: country,
 * name, description, stage) and "Instawards" (a card per country, one link
 * per project). Highlights and event write-ups name projects in running
 * prose, and "Ambassador spotlights" names people: none of those are read.
 *
 * A recap names a project; it does not make one Live. The intake never
 * creates a row: a missing project is a finding for a person to review.
 */

export type RecapSection = "spotlight" | "instaward";

export interface RecapProject {
	name: string;
	country: string | null;
	sections: RecapSection[];
	description: string | null;
	/** The card's bold line, e.g. "Live on Testnet; Instaward." */
	stage: string | null;
	/** Links the recap gives for the project, as written. */
	links: string[];
}

export interface DirectoryRow {
	slug: string;
	name: string;
	status?: string | null;
	aliases?: string[] | null;
	links?: {
		website?: string | null;
		github?: string | null;
		twitter?: string | null;
	} | null;
}

export type RecapVerdict =
	/** a link the recap gives is one of the row's own links */
	| { kind: "found"; slug: string; by: "link" }
	/** same name, and nothing to compare: the identity is not confirmed */
	| { kind: "unconfirmed"; slug: string }
	/** same name, but the row's link of the same kind is a different one */
	| { kind: "conflict"; slug: string; recapIds: string[]; rowIds: string[] }
	| { kind: "missing" };

const text = (s: string) =>
	s
		.replace(/<[^>]+>/g, "")
		.replace(/&amp;/g, "&")
		.replace(/&quot;/g, '"')
		.replace(/&#x27;|&#39;/g, "'")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&nbsp;/g, " ")
		.replace(/\s+/g, " ")
		.trim();

export const normalizeName = (s: string) =>
	s
		.normalize("NFKD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]/g, "");

/** Split the page at its <h2> headings: title → the markup until the next. */
function sections(html: string): Array<{ title: string; body: string }> {
	const out: Array<{ title: string; body: string }> = [];
	const re = /<h2[^>]*>([\s\S]*?)<\/h2>/g;
	const heads = [...html.matchAll(re)];
	heads.forEach((m, i) => {
		const start = (m.index ?? 0) + m[0].length;
		const end =
			i + 1 < heads.length ? (heads[i + 1].index ?? html.length) : html.length;
		out.push({ title: text(m[1]), body: html.slice(start, end) });
	});
	return out;
}

const cards = (body: string) =>
	body.split(/<div class="NewCard__Card/).slice(1);
const first = (re: RegExp, s: string) => {
	const m = s.match(re);
	return m ? text(m[1]) : null;
};

/**
 * Links in a card that are a project's own: not a citation. A link wrapped in
 * parentheses is a source ("(BitPinas)"), and a link to a post on X is the
 * chapter announcing a batch ("15 projects received $75K"), not a project.
 */
function projectLinks(card: string): Array<{ name: string; href: string }> {
	const out: Array<{ name: string; href: string }> = [];
	const re = /<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
	for (const m of card.matchAll(re)) {
		const href = m[1];
		const before = text(card.slice(0, m.index)).slice(-1);
		const after = text(card.slice((m.index ?? 0) + m[0].length)).slice(0, 1);
		if (before === "(" && after === ")") continue;
		if (/^https?:\/\/(www\.)?(x|twitter)\.com\/[^/]+\/status\//i.test(href))
			continue;
		const name = text(m[2]);
		if (name) out.push({ name, href });
	}
	return out;
}

export function parseRecap(html: string): RecapProject[] {
	const byName = new Map<string, RecapProject>();
	const put = (p: RecapProject) => {
		const k = normalizeName(p.name);
		if (!k) return;
		const had = byName.get(k);
		if (!had) return void byName.set(k, p);
		for (const s of p.sections)
			if (!had.sections.includes(s)) had.sections.push(s);
		for (const l of p.links) if (!had.links.includes(l)) had.links.push(l);
		had.country ??= p.country;
		had.description ??= p.description;
		had.stage ??= p.stage;
	};
	for (const { title, body } of sections(html)) {
		if (/^project(s)? and builder spotlights?$/i.test(title)) {
			for (const c of cards(body)) {
				const name = first(/<h3[^>]*>([\s\S]*?)<\/h3>/, c);
				if (!name) continue;
				const paras = [
					...c.matchAll(/<p[^>]*RichText[^>]*>([\s\S]*?)<\/p>/g),
				].map((m) => m[1]);
				const stageP = paras.find((p) => /<strong/.test(p));
				const descP = paras.find((p) => !/<strong/.test(p));
				put({
					name,
					country: first(
						/<p[^>]*NewCard__StyledEyebrow[^>]*>([\s\S]*?)<\/p>/,
						c,
					),
					sections: ["spotlight"],
					description: descP ? text(descP) : null,
					stage: stageP ? text(stageP) : null,
					links: projectLinks(c).map((l) => l.href),
				});
			}
		} else if (/^instawards?$/i.test(title)) {
			for (const c of cards(body)) {
				const country = first(/<h3[^>]*>([\s\S]*?)<\/h3>/, c);
				for (const l of projectLinks(c))
					put({
						name: l.name,
						country,
						sections: ["instaward"],
						description: null,
						stage: null,
						links: [l.href],
					});
			}
		}
	}
	return [...byName.values()];
}

/** What a link identifies: a website host, an X handle or a GitHub owner. */
export function linkId(url: string | null | undefined): string | null {
	if (!url) return null;
	let u: URL;
	try {
		u = new URL(url.trim());
	} catch {
		return null;
	}
	const host = u.hostname.toLowerCase().replace(/^www\./, "");
	const seg = u.pathname.split("/").filter(Boolean)[0]?.toLowerCase();
	if (host === "x.com" || host === "twitter.com")
		return seg ? `x:${seg}` : null;
	if (host === "github.com") return seg ? `github:${seg}` : null;
	return `web:${host}`;
}

const kindOf = (id: string) => id.split(":")[0];

function rowIds(r: DirectoryRow): string[] {
	const L = r.links ?? {};
	return [L.website, L.twitter, L.github]
		.map(linkId)
		.filter((x): x is string => !!x);
}

export function matchProject(
	p: RecapProject,
	rows: DirectoryRow[],
): RecapVerdict {
	const ids = p.links.map(linkId).filter((x): x is string => !!x);
	for (const r of rows)
		if (rowIds(r).some((id) => ids.includes(id)))
			return { kind: "found", slug: r.slug, by: "link" };
	const k = normalizeName(p.name);
	const named = rows.filter((r) =>
		[r.name, r.slug, ...(r.aliases ?? [])].some(
			(n) => typeof n === "string" && normalizeName(n) === k,
		),
	);
	for (const r of named) {
		const theirs = rowIds(r);
		const clash = ids.some((id) =>
			theirs.some((t) => kindOf(t) === kindOf(id)),
		);
		if (clash)
			return { kind: "conflict", slug: r.slug, recapIds: ids, rowIds: theirs };
	}
	if (named.length) return { kind: "unconfirmed", slug: named[0].slug };
	return { kind: "missing" };
}

/** Recap posts in a sitemap's URL list, the intro post excluded. */
export const recapUrls = (urls: string[]) =>
	[
		...new Set(
			urls.filter((u) =>
				/\/blog\/(?:[a-z0-9-]+\/)*stellar-ambassador-program-[a-z]+(?:-[a-z]+)?-\d{4}\/?$/.test(
					u,
				),
			),
		),
	].sort();
