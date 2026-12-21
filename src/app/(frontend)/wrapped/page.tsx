import type { Metadata } from "next";
import Link from "next/link";

/**
 * /wrapped, a holding page until Stellar Wrapped 2026 launches here. The
 * launch video and the Spaces deck already point people at this address, so
 * it says what is coming instead of a 404. noindex and absent from sitemap.ts
 * until the real page replaces it.
 */

export const metadata: Metadata = {
	title: "Stellar Wrapped 2026",
	description: "Your year on Stellar, in one place. Coming soon.",
	robots: {
		index: false,
		follow: false,
		googleBot: { index: false, follow: false },
	},
};

export default function WrappedComingSoon() {
	return (
		<div className="max-w-3xl mx-auto px-4 py-24 sm:py-32">
			<p className="text-sm font-medium text-muted-foreground mb-3">
				Stellar Wrapped 2026
			</p>
			<h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-4">
				Coming soon
			</h1>
			<p className="text-muted-foreground mb-10 max-w-prose">
				Your year on Stellar, in one place. We're putting the finishing touches
				on it.
			</p>
			<Link
				href="/directory"
				className="inline-block rounded-xl border border-border/50 bg-card px-4 py-3 font-medium text-foreground hover:border-white/30 transition-colors duration-200"
			>
				Explore the directory
			</Link>
		</div>
	);
}
