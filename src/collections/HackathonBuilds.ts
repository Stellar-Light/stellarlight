import type { CollectionConfig } from "payload";
import { heldRepoNames, withholdHeldRepo } from "../lib/held-repos";
import { isAdmin } from "./access";

/**
 * Every Stellar hackathon submission read from DoraHacks, stored so the
 * prior-art layer no longer depends on DoraHacks keeping it listed (its
 * 2026-08 API change emptied every DoraHacks-backed surface for a day).
 *
 * One row per DoraHacks buidl and event it entered (entryKey), upserted by
 * scripts/sync-hackathon-builds.ts and never deleted. A failed read never blanks a stored value. A submission
 * the team deleted or made private stays stored with hiddenUpstream and is
 * not served.
 */
export const HackathonBuilds: CollectionConfig = {
	slug: "hackathon-builds",
	admin: {
		useAsTitle: "name",
		group: "Ecosystem",
		defaultColumns: ["name", "hackathonTitle", "placement", "projectSlug"],
	},
	access: {
		read: ({ req }) =>
			isAdmin(req.user) ? true : { hiddenUpstream: { not_equals: true } },
		create: ({ req }) => isAdmin(req.user),
		update: ({ req }) => isAdmin(req.user),
		delete: ({ req }) => isAdmin(req.user),
	},
	hooks: {
		// A build whose repo is held for malware (src/lib/repo-security.ts)
		// stays served, so hackathon counts do not move, but its GitHub link
		// and repo name are withheld on every read path, with a warning in
		// their place. Reads that need the real link pass
		// context.includeSecurityHeld: the sync lane, which diffs and reads
		// back githubUrl, and the repo-security sweep.
		afterRead: [
			async ({ doc, req }) => {
				if (
					!(doc?.githubUrl || doc?.repoFullName) ||
					isAdmin(req?.user) ||
					req?.context?.includeSecurityHeld === true
				)
					return doc;
				// An unreadable list withholds only the rows marked held; the
				// next read asks again.
				const held = await heldRepoNames(req.payload).catch(
					() => new Set<string>(),
				);
				return withholdHeldRepo(doc, held);
			},
		],
	},
	fields: [
		{
			// Not unique (sls-092): a submission entered in two events is two
			// rows. mongoose never drops an index, so the old unique buildId_1
			// stays until the sync lane replaces it with a plain one; until then
			// the app's attempt to build the plain index fails quietly (its init
			// errors are caught) and the unique one keeps serving lookups.
			name: "buildId",
			type: "text",
			required: true,
			index: true,
			admin: {
				description:
					"dorahacks-buidl-<id>, the id the builds API has always served",
			},
		},
		{
			name: "entryKey",
			type: "text",
			index: true,
			admin: {
				description:
					"<buildId>@<hackathonSlug>: one row per submission and event, the key the sync lane writes by",
			},
		},
		{ name: "name", type: "text", required: true },
		{
			name: "vision",
			type: "textarea",
			admin: {
				description:
					"DoraHacks' one-line summary (about 256 characters at most upstream). Served as `description`.",
			},
		},
		{
			name: "description",
			type: "textarea",
			admin: {
				description:
					"The team's full write-up from the submission page, markdown as published. Empty until the lane has read the page.",
			},
		},
		{
			name: "selfTags",
			type: "text",
			hasMany: true,
			admin: {
				description:
					'What the team tagged itself with on DoraHacks ("layer1:Stellar", "category:..."). Self-reported.',
			},
		},
		{
			name: "hackathonSlug",
			type: "text",
			required: true,
			index: true,
			admin: {
				description:
					"The event's DoraHacks uname: the slug /api/hackathons lists and /api/hackathons/{slug} opens",
			},
		},
		{ name: "hackathonTitle", type: "text", required: true },
		{
			name: "endedAt",
			type: "text",
			admin: { description: "Event end date, YYYY-MM-DD" },
		},
		{ name: "track", type: "text" },
		{
			name: "placement",
			type: "text",
			admin: {
				description:
					"This build's own placement as DoraHacks published it ('1st Place'); empty when not a winner",
			},
		},
		{
			name: "award",
			type: "text",
			admin: {
				description:
					"Award category title, shared by every placement inside it; not this build's payout",
			},
		},
		{ name: "isWinner", type: "checkbox", defaultValue: false, index: true },
		// The five fields below: one writer, scripts/import-curated-builds.ts.
		{
			name: "winnerSource",
			type: "text",
			admin: {
				description:
					"The file or page that names this row's placement when it is not the row's own url (a curated row placed by another list). Empty: the placement, if any, is DoraHacks' own or the url's.",
			},
		},
		{
			name: "entryBasis",
			type: "text",
			admin: {
				description:
					"Why a row from a list kept off the organizer's is stored (ENTRY_BASES in src/lib/hackathon-build-links.ts): repo-names-event, the repo's own text names the event; placement-listed, the list names a placement and the repo's text does not name the event. Never an organizer's record of an entry. Empty on DoraHacks rows and on winners imported from the page that names them.",
			},
		},
		{
			name: "entryEvidence",
			type: "json",
			admin: {
				description:
					"What entryBasis rests on: where the repo's text names the event and the day it was read, the list's own tier and match, and when the repo was created. Provenance, not a verdict.",
			},
		},
		{
			name: "contracts",
			type: "json",
			admin: {
				description:
					"Testnet contracts the repo cites that passed Scout's checks, [{ id, network, createdAt, path, checkedAt }]: the cited file holds the id at HEAD, the instance exists on testnet and stellar.expert dates its creation inside the event. Read only when contractsCheckedAt is set; [] then = none cited passed.",
			},
		},
		{
			name: "contractsCheckedAt",
			type: "text",
			admin: {
				description:
					"When the cited contracts were checked, ISO. Empty = not checked.",
			},
		},
		{ name: "url", type: "text", required: true },
		{ name: "githubUrl", type: "text" },
		{ name: "demoUrl", type: "text" },
		{ name: "videoUrl", type: "text" },
		{
			name: "repoFullName",
			type: "text",
			index: true,
			admin: {
				description:
					"owner/name parsed from githubUrl, lowercased. Empty for an account or org link.",
			},
		},
		{
			// One writer: the sync lane's repo activity read (GitHub's GraphQL
			// answers a renamed or transferred repo under its new owner/name).
			// The project link reads it. Not public: the read hook leaves a doc
			// with no githubUrl or repoFullName alone, so a public select or
			// where on this field would name a held repo's new home. The lanes
			// read it with includeSecurityHeld, as they read the held link.
			name: "repoCurrentFullName",
			type: "text",
			access: {
				read: ({ req }) =>
					isAdmin(req.user) || req.context?.includeSecurityHeld === true,
			},
			admin: {
				description:
					"owner/name GitHub answers repoFullName under now, lowercased, when the repo was renamed or transferred. Empty = not moved when last read (activityCheckedAt), or never read. A read that fails or finds nothing keeps the last value for the same repo.",
			},
		},
		{
			name: "projectSlug",
			type: "text",
			index: true,
			admin: {
				description:
					"The directory project that lists this exact repo as its own. Empty after a check = no project lists it. A shared GitHub owner never counts.",
			},
		},
		{ name: "projectName", type: "text" },
		{
			name: "projectLinkBasis",
			type: "text",
			admin: {
				description:
					"Which rule linked projectSlug: repo (the project lists this exact repo), website (the submission's demo site is the project's website), owner-and-name (the repo sits under the project's GitHub owner and the submission carries the project's name), moved-repo and moved-owner-and-name (the same two repo rules, read on repoCurrentFullName, where the repo was renamed or transferred to), or, for a winner named for exactly one project, scf-page-and-name (the project's SCF page links this submission's DoraHacks page) and submission-links-and-name (the submission's DoraHacks page lists the project's website or X account).",
			},
		},
		{
			name: "linkCheckedAt",
			type: "text",
			admin: {
				description:
					"When projectSlug was last derived, ISO. Empty = never checked.",
			},
		},
		{
			name: "detailReadAt",
			type: "text",
			admin: {
				description: "When the lane last read the submission page, ISO",
			},
		},
		{
			name: "hiddenUpstream",
			type: "checkbox",
			defaultValue: false,
			admin: {
				description:
					"Deleted or made private on DoraHacks: kept here, not served",
			},
		},
		{
			// voyage-3, 1024 dims, over buildEmbeddingText (name, summary, track,
			// start of the write-up). Written by the sync lane, read raw by
			// $vectorSearch on hackathon_build_vector_index. Never served: the
			// field is admin-read and the index read leaves it out.
			name: "embedding",
			type: "json",
			access: { read: ({ req }) => isAdmin(req.user) },
			admin: { hidden: true },
		},
		{
			name: "embeddingTextHash",
			type: "text",
			admin: {
				hidden: true,
				description:
					"sha1 of the embedded text; the lane re-embeds a row only when it changes",
			},
		},
		{
			name: "stack",
			type: "text",
			hasMany: true,
			admin: {
				description:
					"Stellar packages the repo's package.json and Cargo.toml files declare (the src/lib/stellar-deps.ts allowlist). Meaningful only when stackReadAt is set: empty after a read = declares none.",
			},
		},
		{
			name: "stackReadAt",
			type: "text",
			admin: {
				description:
					"When the lane last read the repo's manifests, ISO. Empty = never read: no repo link, not public, or not read yet.",
			},
		},
		{
			name: "repoMissingAt",
			type: "text",
			admin: {
				description:
					"When the repo last answered not found (deleted, renamed away or private), ISO. Cleared by the next successful read.",
			},
		},
		{
			// [{ type, score }], best first: directory project types (the
			// PROJECT_TYPES vocabulary) from the build's nearest directory
			// projects. Written by the sync lane only after the method passes its
			// leave-one-out check on the directory's own hand-set types.
			name: "categories",
			type: "json",
			admin: {
				description:
					"Directory project types this submission was sorted into, best first, each with a 0 to 1 score. Read only when categoriesAt is set.",
			},
		},
		{
			name: "categoriesAt",
			type: "text",
			admin: {
				description:
					"When the lane last categorized this submission, ISO. Empty = not categorized.",
			},
		},
		{
			name: "categoriesMethod",
			type: "text",
			admin: {
				description:
					"How the categories were assigned, with the version and its measured precision.",
			},
		},
		{
			name: "repoLastCommitAt",
			type: "text",
			admin: {
				description:
					"Date of the last commit on the repo's default branch, ISO. Read only when activityCheckedAt is set.",
			},
		},
		{
			name: "repoArchived",
			type: "checkbox",
			admin: { description: "The repo is archived on GitHub." },
		},
		{
			name: "activityCheckedAt",
			type: "text",
			admin: {
				description:
					"When the lane last read the repo's activity, ISO. Empty = never read.",
			},
		},
		{
			// One writer: the sync lane's contributors step. Read by the
			// /api/builders join (src/lib/hackathon-build-contributors.ts).
			name: "contributors",
			type: "text",
			hasMany: true,
			index: true,
			admin: {
				description:
					"Human GitHub accounts with commits on the repo's default branch, lowercased, most commits first (GitHub's contributors API; a fork, the authors of the commits its parent does not hold). Bots and AI agent accounts left out. Meaningful only when contributorsReadAt is set: empty after a read = only bots or no commits. A repo that cannot be read keeps what is stored.",
			},
		},
		{
			name: "contributorsReadAt",
			type: "text",
			admin: {
				description:
					"When the lane last read the repo's contributors, ISO. Empty = never read: no repo link, not found, not public, or not read yet.",
			},
		},
		{
			// One writer: the sync lane's commits step. Read by the
			// /api/builders join, which lists a build for a contributor only
			// with a commit named here (or for the repo's owner).
			name: "commitsByEventEnd",
			type: "json",
			admin: {
				description:
					"For each stored contributor the lane has asked about, the date of their latest commit on the repo's default branch on or before the day the event ended (endedAt as a UTC day; GitHub's committer date), or null for none: { repo, until, readAt, commits: { login: date or null } }. null = they joined the repo after the event; a contributor commits does not name is not asked yet. Each is asked once, and again when the repo link or the end date changes. Empty = not read yet.",
			},
		},
		{
			name: "securityHeld",
			type: "checkbox",
			defaultValue: false,
			index: true,
			admin: {
				position: "sidebar",
				// One writer: the repo-security lane, which marks every build
				// linking a held repo, in the repo index or not.
				readOnly: true,
				description:
					"The repo this build links carried malware when last checked: its link is withheld from every read. Set and cleared by the repo-security lane.",
			},
		},
		{
			name: "securityHold",
			type: "json",
			admin: {
				position: "sidebar",
				readOnly: true,
				description:
					"The indicators found, when the repo was first held and when it was last checked",
			},
		},
		{ name: "firstSeenAt", type: "text", required: true },
		{
			name: "lastSeenAt",
			type: "text",
			required: true,
			admin: {
				description:
					"Last time the event's DoraHacks roster listed this build, ISO",
			},
		},
	],
};
