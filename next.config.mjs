import { withPayload } from "@payloadcms/next/withPayload";

/** @type {import('next').NextConfig} */
const nextConfig = {
	// Disable client-side router cache so filter changes always fetch fresh data
	experimental: {
		staleTimes: {
			dynamic: 0,
			static: 180,
		},
	},
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "cdn.dorahacks.io",
			},
			{
				protocol: "https",
				hostname: "avatars.githubusercontent.com",
			},
			{
				protocol: "https",
				hostname: "demo.stellarpassport.xyz",
			},
			// Cover art for hand-tracked events, each served by its own
			// organizer: Meridian (Stellar's Sanity CDN), Rise In, Luma.
			{
				protocol: "https",
				hostname: "cdn.sanity.io",
			},
			{
				protocol: "https",
				hostname: "files.risein.com",
			},
			{
				protocol: "https",
				hostname: "images.lumacdn.com",
			},
			// Velocity's Webflow site (the University of Waterloo challenge),
			// only its own asset folder on Webflow's shared CDN.
			{
				protocol: "https",
				hostname: "cdn.prod.website-files.com",
				pathname: "/66e096649930d345e692a0af/**",
			},
		],
	},
	// The cohort routes read their encrypted bundle from disk at request time.
	outputFileTracingIncludes: {
		"/api/cohort/*": ["./data/cohort/**"],
	},
	// Exclude problematic packages from server-side bundling
	// This prevents Next.js from trying to bundle these packages
	serverExternalPackages: [
		"thread-stream",
		"pino",
		"pino-pretty",
		// Stellar SDK (awards ballot building/validation) stays unbundled on the
		// server — it carries optional native bindings (sodium-native) that
		// webpack shouldn't try to resolve. Client code never imports it.
		"@stellar/stellar-sdk",
	],
	webpack: (webpackConfig, { isServer, webpack }) => {
		webpackConfig.resolve.extensionAlias = {
			".cjs": [".cts", ".cjs"],
			".js": [".ts", ".tsx", ".js", ".jsx"],
			".mjs": [".mts", ".mjs"],
		};

		// Ignore test files from node_modules
		webpackConfig.plugins = webpackConfig.plugins || [];
		webpackConfig.plugins.push(
			new webpack.IgnorePlugin({
				resourceRegExp: /\.(test|spec)\.(js|ts|mjs|cjs|tsx|jsx)$/,
				contextRegExp: /node_modules/,
			}),
		);

		// Ignore non-JS files that shouldn't be processed
		webpackConfig.plugins.push(
			new webpack.IgnorePlugin({
				resourceRegExp: /\.(md|txt|zip|sh|yml|yaml|LICENSE)$/,
				contextRegExp: /node_modules\/thread-stream/,
			}),
		);

		return webpackConfig;
	},
	// Stellar Wrapped 2026 is a static site in public/wrapped (its <base> is /wrapped/).
	// Without a trailing slash /wrapped is a folder, not a file, so serve its page.
	async rewrites() {
		return [{ source: "/wrapped", destination: "/wrapped/index.html" }];
	},
	async redirects() {
		// One host. www.stellarlight.xyz served the whole site as a second copy
		// (200, no redirect), so every page existed twice for crawlers and for
		// links people shared. Permanent, path and query kept.
		return [
			{
				source: "/:path*",
				has: [{ type: "host", value: "www.stellarlight.xyz" }],
				destination: "https://stellarlight.xyz/:path*",
				permanent: true,
			},
		];
	},
	async headers() {
		// CORS + version header for the PUBLIC Scout API only.
		//
		// We deliberately enumerate the public read endpoints instead of a
		// blanket `/api/:path*` — Payload mounts its own admin REST under
		// /api/* (users, media, auth, collections), and we must NOT open
		// those to cross-origin reads. Add new public endpoints here as they
		// ship (the verify-claims gate + SHIPPING.md track this).
		//
		// X-API-Version lets aggregators detect breaking changes: the value
		// bumps when a response shape changes incompatibly. Today: 1.
		const publicApi = [
			"/api/openapi.json",
			"/api/status",
			"/api/changelog",
			"/api/changes",
			"/api/audits",
			"/api/projects/search",
			"/api/repos/search",
			"/api/repos/explain",
			"/api/hackathons",
			"/api/hackathons/:slug",
			"/api/hackathons/compare",
			"/api/builders",
			"/api/people",
			"/api/partners",
			"/api/stablecoins",
			"/api/partners/:slug",
			"/api/rfps",
			"/api/research",
			"/api/skills",
			"/api/skills/:name",
			"/api/skills/:name/og",
			"/api/clusters",
			"/api/analyze",
			"/api/leaderboard",
			"/api/feedback",
			// Drift guard 2026-08-21: an endpoint missing here silently ships
			// without CORS or X-API-Version (browser agents can't call it).
			"/api/projects/resolve",
			"/api/vet-idea",
			"/api/scf-pitch",
			"/api/hackathon-brief",
			"/api/repos/trust",
			"/api/contracts",
			// Drift guard 2026-08-28: the two Verification ops shipped without
			// CORS or a version header — invisible to browser agents.
			"/api/quality",
			"/api/verify",
			// Drift guard 2026-09-05: /api/rwa shipped 09-04 without the header.
			"/api/rwa",
			"/api/tokens/integrations",
			// Drift guard 2026-10-23: locateSource shipped without either
			// header, and the guard never probed a path with a {param}, so
			// getHackathonSubmission went unseen.
			"/api/sources/locate",
			"/api/hackathons/builds/:id",
			"/api/projects/scf-rounds",
		];
		const corsHeaders = [
			{ key: "Access-Control-Allow-Origin", value: "*" },
			{ key: "Access-Control-Allow-Methods", value: "GET, POST, OPTIONS" },
			{ key: "Access-Control-Allow-Headers", value: "Content-Type" },
			{ key: "Access-Control-Max-Age", value: "86400" },
			{ key: "X-API-Version", value: "1" },
		];
		return publicApi.map((source) => ({ source, headers: corsHeaders }));
	},
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
