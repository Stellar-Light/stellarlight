import { ArrowLeft, ExternalLink, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
	type BuilderRowData,
	BuildersDirectory,
} from "@/components/builders-directory";
import { Card, CardContent } from "@/components/ui/card";
import { AMBASSADORS } from "@/data/stellar-ambassadors";
import { builderCodeActivity, type CodeActivity } from "@/lib/builder-code";
import {
	buildsForRepos,
	getHackathonBuildsIndex,
	type IndexedBuild,
} from "@/lib/hackathon-builds";
import {
	fetchAllBuilders,
	isPublicBuilder,
	type PassportBuilder,
	PUBLIC_BUILDERS,
} from "@/lib/integrations/stellar-passport";
import { getPayloadSafe } from "@/lib/payload-client";
import { findWholeSet } from "@/lib/whole-set";

// One source of truth: the Payload `builders` mirror (synced from Stellar
// Passport daily by /api/sync/builders). The list used to hit the live
// Passport demo host while /builders/[username] read the mirror, so a name
// on the list could 404 when clicked. Live Passport is only a fallback for
// an empty mirror. ISR, not force-dynamic: the mirror moves once a day.
export const revalidate = 300;

const PASSPORT_URL = "https://demo.stellarpassport.xyz";

export const metadata: Metadata = {
	title: "Stellar Builders & Developers",
	description:
		"The people building on Stellar, ranked by real code activity across indexed repositories rather than self-reported profiles.",
	alternates: { canonical: "/builders" },
};

export default async function BuildersPage() {
	let builders: PassportBuilder[] = [];
	const activity = new Map<string, CodeActivity>();
	// true once the activity join ran: a failed or cut join leaves every
	// row's counts unknown, never zero
	let activityRead = false;
	let syncedAt: string | null = null;
	// the directory's size as the mirror counts it, even when the read
	// below stops at its ceiling
	let total: number | null = null;

	const payload = await getPayloadSafe();
	if (payload) {
		try {
			const mirror = await findWholeSet<
				PassportBuilder & { last_synced?: string | null }
			>(payload, {
				collection: "builders",
				where: PUBLIC_BUILDERS,
				limit: 1000,
				depth: 0,
				sort: "-createdAt",
			});
			builders = mirror.docs;
			total = mirror.totalDocs;
			for (const d of mirror.docs)
				if (d.last_synced && (!syncedAt || d.last_synced > syncedAt))
					syncedAt = d.last_synced;
		} catch (error) {
			console.error("builders mirror read failed:", error);
		}
	}
	if (builders.length === 0) {
		try {
			builders = (await fetchAllBuilders()).filter(isPublicBuilder);
			total = builders.length;
		} catch (error) {
			console.error("Failed to fetch builders:", error);
		}
	}

	// Filter out builders without a github username
	builders = builders.filter((b) => b.github_username);

	// What each builder has actually shipped in the Stellar repos we index
	// (owned, Passport-declared, contributor pass); see src/lib/builder-code.ts
	if (payload && builders.length) {
		try {
			for (const [k, v] of await builderCodeActivity(payload, builders as any))
				activity.set(k, v);
			activityRead = true;
		} catch (error) {
			console.error("builders repo activity failed:", error);
		}
	}
	// Hackathon builds under their own account (a build whose GitHub link is
	// a repo they own, or their account). The profile page also lists a build
	// they committed to by the day its event ended; the card does not read
	// that, so it can count fewer, never more. Known only once the code read
	// ran: the match rests on the repos it found. null = not read, never
	// "none".
	let hackathonBuilds: IndexedBuild[] | null = null;
	if (activityRead)
		try {
			hackathonBuilds = await getHackathonBuildsIndex();
		} catch (error) {
			console.error("builders hackathon index failed:", error);
		}
	const act = (b: PassportBuilder) =>
		activity.get(String(b.github_username).toLowerCase());
	// free-text locations ("São Paulo, Brazil", "Lagos, Nigeria") -> a country we can flag
	const COUNTRIES: Array<[RegExp, string, string]> = [
		[/brazil|brasil|são paulo|sao paulo|rio de janeiro/i, "BR", "Brazil"],
		[/nigeria|lagos|abuja/i, "NG", "Nigeria"],
		[/chile|santiago/i, "CL", "Chile"],
		[/costa rica/i, "CR", "Costa Rica"],
		[/argentina|buenos aires/i, "AR", "Argentina"],
		[/mexico|méxico|cdmx/i, "MX", "Mexico"],
		[/colombia|bogot/i, "CO", "Colombia"],
		[/peru|lima/i, "PE", "Peru"],
		[/india|bengaluru|bangalore|mumbai|delhi|hyderabad|jaipur/i, "IN", "India"],
		[/indonesia|jakarta/i, "ID", "Indonesia"],
		[/vietnam|hanoi|ho chi minh/i, "VN", "Vietnam"],
		[/philippines|manila/i, "PH", "Philippines"],
		[/t[üu]rkiye|turkey|istanbul|ankara/i, "TR", "Türkiye"],
		[/kenya|nairobi/i, "KE", "Kenya"],
		[/ghana|accra/i, "GH", "Ghana"],
		[/south africa|cape town|johannesburg/i, "ZA", "South Africa"],
		[/portugal|lisbon|lisboa|porto/i, "PT", "Portugal"],
		[/spain|españa|madrid|barcelona/i, "ES", "Spain"],
		[/germany|deutschland|berlin|munich/i, "DE", "Germany"],
		[/france|paris/i, "FR", "France"],
		[/united kingdom|\buk\b|england|london/i, "GB", "United Kingdom"],
		[/canada|toronto|vancouver|montreal/i, "CA", "Canada"],
		[
			/united states|\busa?\b|new york|san francisco|california|texas|austin|miami|seattle|boston|chicago/i,
			"US",
			"United States",
		],
		[/uruguay|montevideo/i, "UY", "Uruguay"],
		[/venezuela|caracas/i, "VE", "Venezuela"],
		[/ecuador|quito/i, "EC", "Ecuador"],
		[/bolivia/i, "BO", "Bolivia"],
		[/pakistan|karachi|lahore/i, "PK", "Pakistan"],
		[/bangladesh|dhaka/i, "BD", "Bangladesh"],
		[/singapore/i, "SG", "Singapore"],
		[/australia|sydney|melbourne/i, "AU", "Australia"],
		[/italy|italia|milan|rome/i, "IT", "Italy"],
		[/netherlands|amsterdam/i, "NL", "Netherlands"],
		[/poland|warsaw/i, "PL", "Poland"],
		[/ukraine|kyiv/i, "UA", "Ukraine"],
		[/japan|tokyo/i, "JP", "Japan"],
		[/korea|seoul/i, "KR", "South Korea"],
		[/uae|dubai|emirates/i, "AE", "United Arab Emirates"],
		[/egypt|cairo/i, "EG", "Egypt"],
	];
	const countryOf = (loc: string | null | undefined) => {
		if (!loc) return null;
		for (const [re, code, name] of COUNTRIES)
			if (re.test(loc)) return { code, name };
		return null;
	};
	// Passport fields are free text: a location of "*" or a role of "." is
	// an empty field somebody had to fill, not a place or a job.
	const words = (v: string | null | undefined) =>
		v && /\p{L}/u.test(v) ? v.trim() : null;
	const rows: BuilderRowData[] = builders.map((b) => {
		const a = act(b);
		const handle = String(b.github_username);
		// ponytail: one pass over the index per builder (419 x 1,460 link
		// parses a render, every 5 minutes); key the builds by repo if either
		// number grows tenfold
		// Owned repos only: a repo they declared or committed to later is
		// not their entry.
		const entered = hackathonBuilds
			? buildsForRepos(
					hackathonBuilds,
					a?.repos.filter((r) => r.via === "owner").map((r) => r.fullName) ??
						[],
					[handle],
				)
			: null;
		return {
			handle,
			name: b.display_name || handle,
			avatar: b.avatar_url ?? null,
			role: words(b.role_title),
			location: words(b.location),
			bio: words(b.bio),
			twitter: b.twitter_handle ?? null,
			website: b.website_url ?? null,
			featured: !!b.is_featured,
			commits30d: b.stats?.totalCommits30d ?? 0,
			passportProjects: b.projects?.length ?? 0,
			// a builder the join ran for and found nothing has a true zero
			repos: activityRead ? (a?.repos.length ?? 0) : null,
			stars: activityRead ? (a?.stars ?? 0) : null,
			commits90d: activityRead ? (a?.commits90d ?? 0) : null,
			lastCommitAt: a?.lastCommitAt ?? null,
			projects: a
				? [...a.projects.entries()].map(([slug, name]) => ({ slug, name }))
				: [],
			contributesTo: a
				? [...a.contributesTo.entries()].map(([slug, name]) => ({ slug, name }))
				: [],
			languages: a?.languages ?? [],
			hackathons: entered
				? {
						builds: entered.length,
						wins: entered.filter((x) => x.isWinner).length,
						events: [...new Set(entered.map((x) => x.hackathon.title))],
					}
				: null,
			country: countryOf(b.location),
			ambassador: AMBASSADORS[handle.toLowerCase()]
				? {
						tier: AMBASSADORS[handle.toLowerCase()].tier,
						region: AMBASSADORS[handle.toLowerCase()].region,
					}
				: null,
		};
	});

	// the directory's size as the mirror counts it, even past the read ceiling
	const count = total ?? builders.length;

	return (
		<div className="min-h-screen relative">
			<main className="max-w-7xl mx-auto px-4 sm:px-6 py-16 pt-28">
				<Link
					href="/"
					className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors duration-150 mb-10 group"
				>
					<ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-150" />
					<span className="text-sm font-medium">Back to Home</span>
				</Link>

				<div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
					<div className="min-w-0 max-w-2xl">
						<p className="text-xs font-medium uppercase tracking-wider text-neutral-500 mb-2">
							Directory
						</p>
						<h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground mb-3">
							Builders
						</h1>
						<p className="text-muted-foreground">
							The people building on Stellar, and what the code shows. Profiles
							come from Stellar Passport; repos, commits and projects come from
							the repositories we index.
						</p>
						<p className="text-xs text-muted-foreground/70 mt-2">
							{total !== null && total > builders.length
								? `Showing the newest ${builders.length.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} profiles.`
								: `${count.toLocaleString("en-US")} ${count === 1 ? "profile" : "profiles"}.`}
							{syncedAt
								? ` Synced ${new Date(syncedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.`
								: ""}
						</p>
						{rows.length > 0 && !activityRead && (
							<p className="text-sm text-muted-foreground mt-2">
								Code activity could not be read just now, so repo and commit
								counts here are unknown, not zero.
							</p>
						)}
					</div>
					<a
						href={PASSPORT_URL}
						target="_blank"
						rel="noopener noreferrer"
						className="h-10 px-4 inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium text-foreground transition-colors"
					>
						Create your profile
						<ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
					</a>
				</div>

				{rows.length > 0 ? (
					<BuildersDirectory rows={rows} total={count} />
				) : (
					<Card className="border border-border/50 bg-card">
						<CardContent className="py-16 text-center">
							<Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
							<p className="text-muted-foreground">
								The builder directory is empty right now. Profiles come from
								Stellar Passport; if you have one, it will appear after the next
								sync.
							</p>
						</CardContent>
					</Card>
				)}

				{/* Get-listed CTA, the partner directory's compact form */}
				<div className="mt-12 rounded-2xl border border-border bg-card p-5 flex items-center justify-between gap-4 flex-wrap">
					<div className="min-w-0">
						<h3 className="text-sm font-semibold text-foreground mb-1">
							Building on Stellar and not here?
						</h3>
						<p className="text-xs text-muted-foreground">
							Create a Stellar Passport profile. It shows up here after the next
							daily sync, with your repos and commits attached.
						</p>
					</div>
					<a
						href={PASSPORT_URL}
						target="_blank"
						rel="noopener noreferrer"
						className="h-10 px-4 inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium text-foreground transition-colors"
					>
						Create your profile
						<ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
					</a>
				</div>
			</main>
		</div>
	);
}
