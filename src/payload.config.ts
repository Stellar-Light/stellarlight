import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { resendAdapter } from "@payloadcms/email-resend";
import { payloadCloudPlugin } from "@payloadcms/payload-cloud";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";
import { ApiUsage } from "./collections/ApiUsage";
import { AssetSupplyDays } from "./collections/AssetSupplyDays";
import { Audits } from "./collections/Audits";
import { AwardBallots } from "./collections/AwardBallots";
import { AwardNominees } from "./collections/AwardNominees";
import { AwardRounds } from "./collections/AwardRounds";
import { AwardVoters } from "./collections/AwardVoters";
import { isAdmin } from "./collections/access";
import { Blog } from "./collections/Blog";
import Builders from "./collections/Builders";
import { Carousel } from "./collections/Carousel";
import { CommunitySkills } from "./collections/CommunitySkills";
import { Entities } from "./collections/Entities";
import { FundingSnapshots } from "./collections/FundingSnapshots";
import { HackathonBuilds } from "./collections/HackathonBuilds";
import { HackathonEvents } from "./collections/HackathonEvents";
import { Hackathons } from "./collections/Hackathons";
import { IdeaSubmissions } from "./collections/IdeaSubmissions";
import { LinkChecks } from "./collections/LinkChecks";
import { Media } from "./collections/Media";
import { OracleReadings } from "./collections/OracleReadings";
import { PartnerLeads } from "./collections/PartnerLeads";
import { Partners } from "./collections/Partners";
import { Projects } from "./collections/Projects";
import { Repos } from "./collections/Repos";
import { ResearchDocs } from "./collections/ResearchDocs";
import { RSSFeeds } from "./collections/RSSFeeds";
import { RwaAssets } from "./collections/RwaAssets";
import { ScfPaidReads } from "./collections/ScfPaidReads";
import { ScfRoundReads } from "./collections/ScfRoundReads";
import { ScoutFeedback } from "./collections/ScoutFeedback";
import { Signals } from "./collections/Signals";
import {
	SourceLocatorRepos,
	SourceLocators,
} from "./collections/SourceLocators";
import { StablecoinSnapshots } from "./collections/StablecoinSnapshots";
import { Stablecoins } from "./collections/Stablecoins";
import { TokenIntegrations } from "./collections/TokenIntegrations";
import { TransparencyLogs } from "./collections/TransparencyLogs";
import { Users } from "./collections/Users";
import { Banner } from "./globals/Banner";
import { syncRSSFeedTask } from "./jobs/syncRSSFeed";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
	// NO serverURL on purpose. Setting it makes Payload emit ABSOLUTE URLs on
	// every media doc (`url: <serverURL>/api/media/file/x`), and the Vercel env
	// carries a localhost NEXT_PUBLIC_APP_URL — which stamped
	// http://localhost:3000 on all project images in prod (2026-07-02 incident).
	// Unset, media URLs stay relative and work on any host. Email links that
	// need an absolute origin build it themselves via getAppUrl(), which is
	// Vercel-aware and immune to the localhost env value.
	// Outbound email (partner digest, quarterly check-ins, invites, password
	// resets). Resend is REST-based — serverless-safe on Vercel. Without the
	// key, Payload falls back to its console adapter (dev: emails are logged,
	// never sent) and every sendEmail call still resolves.
	...(process.env.RESEND_API_KEY
		? {
				email: resendAdapter({
					apiKey: process.env.RESEND_API_KEY,
					defaultFromAddress:
						process.env.EMAIL_FROM_ADDRESS || "hello@stellarlight.xyz",
					defaultFromName: process.env.EMAIL_FROM_NAME || "Stellar Light",
				}),
			}
		: {}),
	admin: {
		user: Users.slug,
		importMap: {
			baseDir: path.resolve(dirname),
		},
		meta: {
			titleSuffix: "- Stellar Light",
			// favicon and ogImage are handled via Next.js metadata
		} as any, // Payload meta config types may vary by version
		components: {
			graphics: {
				Logo: "./components/payload/Logo#Logo",
				Icon: "./components/payload/Icon#Icon",
			},
			afterNavLinks: ["./components/payload/AfterNavLinks#AfterNavLinks"],
		},
	},
	collections: [
		Users,
		Media,
		Projects,
		Repos,
		Audits,
		Stablecoins,
		StablecoinSnapshots,
		AssetSupplyDays,
		RwaAssets,
		OracleReadings,
		TokenIntegrations,
		HackathonBuilds,
		HackathonEvents,
		AwardRounds,
		AwardNominees,
		AwardVoters,
		AwardBallots,
		Blog,
		Builders,
		RSSFeeds,
		Signals,
		Entities,
		TransparencyLogs,
		Carousel,
		Hackathons,
		LinkChecks,
		IdeaSubmissions,
		ApiUsage,
		ResearchDocs,
		SourceLocators,
		SourceLocatorRepos,
		ScoutFeedback,
		CommunitySkills,
		Partners,
		PartnerLeads,
		FundingSnapshots,
		ScfRoundReads,
		ScfPaidReads,
	],
	globals: [Banner],
	jobs: {
		// Payload's default for these is "any logged-in user", partners
		// included; run gates GET /api/payload-jobs/run. Local API calls
		// (payload.jobs.queue and run in the routes) override access.
		access: {
			run: ({ req }) => isAdmin(req.user),
			queue: ({ req }) => isAdmin(req.user),
			cancel: ({ req }) => isAdmin(req.user),
		},
		tasks: [
			{
				slug: "sync-rss-feed",
				handler: syncRSSFeedTask,
				interfaceName: "SyncRSSFeedTask",
				inputSchema: [
					{
						name: "feedId",
						type: "text",
						label: "Feed ID (optional - leave empty to sync all)",
						required: false,
					},
					{
						name: "syncAll",
						type: "checkbox",
						label: "Sync All Enabled Feeds",
						required: false,
					},
				],
			},
		],
		jobsCollectionOverrides: ({ defaultJobsCollection }) => {
			return {
				...defaultJobsCollection,
				admin: {
					...defaultJobsCollection.admin,
					hidden: false,
					group: "System",
					useAsTitle: "taskSlug",
					defaultColumns: [
						"taskSlug",
						"taskStatus",
						"createdAt",
						"completedAt",
					],
				},
				labels: {
					singular: "Sync Job",
					plural: "Sync Jobs",
				},
				// Admins only: a signed-in partner also sets req.user. The job
				// runner and the cron routes use the local API, which skips
				// these rules.
				access: {
					read: ({ req }) => isAdmin(req.user),
					create: () => false,
					update: () => false,
					delete: ({ req }) => isAdmin(req.user),
				},
			};
		},
	},
	editor: lexicalEditor(),
	secret: process.env.PAYLOAD_SECRET || "",
	typescript: {
		outputFile: path.resolve(dirname, "payload-types.ts"),
	},
	db: mongooseAdapter({
		url: process.env.MONGODB_URI || process.env.DATABASE_URI || "",
		connectOptions: {
			// MongoDB Atlas recommended options
			retryWrites: true,
			w: "majority",
			// A dropped Atlas node used to hold a request for the driver's default
			// 30 s server selection (a partner measured research calls open past
			// 10 s while every other route answered). Fail fast instead: the
			// routes turn it into a 503 with Retry-After, the client retries.
			serverSelectionTimeoutMS: 5_000,
			connectTimeoutMS: 5_000,
			// ...and a node that stops answering mid-query is abandoned too.
			socketTimeoutMS: 10_000,
			// A request that finds no free connection waits here. Unbounded, it
			// waits as long as the socket timeout and every route on the instance
			// stalls together behind one stuck node (the 30 s cross-endpoint stall
			// a partner measured on 2026-09-29). The same timer covers opening a
			// connection on an instance whose idle sockets were closed, so it
			// must leave room for TCP, TLS and SCRAM: 5 s bounds the stall well
			// inside the caller's 10 s deadline without failing a cold path.
			waitQueueTimeoutMS: 5_000,
			// Serverless: every warm Vercel instance is its own client, and the
			// driver's default pool (100) plus one monitor socket per replica-set
			// node means a burst of cold starts can hold hundreds of Atlas
			// connections between them. A shared tier caps the whole cluster at
			// 500 and drops the TLS handshake past it, which is what "tlsv1 alert
			// internal error" and the 503s under a 48-request burst were
			// (2026-09-26). An instance serves a handful of requests at once at
			// most; keep its pool small and let idle sockets go.
			maxPoolSize: 5,
			// One connection stays warm per instance so a request after an idle
			// spell does not pay the handshake inside the checkout timer.
			minPoolSize: 1,
			maxIdleTimeMS: 15_000,
		},
		// Disable file storage in MongoDB - files stored on disk in /media directory
		// On Vercel (read-only filesystem), uploads will fail but admin panel works
		// For persistent storage, use external storage like Cloudflare R2 or AWS S3
		disableIndexHints: false,
	}),
	sharp,
	plugins: [
		payloadCloudPlugin(),
		// Cloudflare R2 storage for media uploads (using S3-compatible adapter)
		// R2 is S3-compatible, so we use the S3 storage adapter
		// Conditionally enabled when credentials are available
		...(process.env.R2_ACCESS_KEY_ID &&
		process.env.R2_SECRET_ACCESS_KEY &&
		process.env.R2_BUCKET &&
		process.env.R2_ENDPOINT
			? [
					s3Storage({
						collections: {
							media: true, // Enable R2 storage for media collection
						},
						bucket: process.env.R2_BUCKET || "",
						config: {
							credentials: {
								accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
								secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
							},
							region: process.env.R2_REGION || "auto",
							endpoint: process.env.R2_ENDPOINT || "",
							forcePathStyle: true, // Required for R2 compatibility
						},
					}),
				]
			: []),
	],
});
