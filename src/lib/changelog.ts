/**
 * Stellar Scout API changelog — a curated, agent-readable feed of notable
 * changes to the public API, MCP tools, and typed client. Served at
 * `GET /api/changelog` so consuming agents (and their owners) can diff
 * "what changed lately" without trawling git history.
 *
 * Keep it latest-first. Add an entry whenever a change alters the contract
 * an agent depends on: new/removed endpoints or tools, param/enum changes,
 * description/routing rewrites, or response-shape changes. Skip purely
 * internal refactors that don't change observable behavior.
 */

export type ChangelogSurface = "api" | "mcp" | "api-client" | "skill";
export type ChangelogType = "added" | "changed" | "fixed" | "removed";

export interface ChangelogEntry {
	/** ISO date (YYYY-MM-DD) the change went live. */
	date: string;
	/** Which distribution surface(s) the change touched. */
	surfaces: ChangelogSurface[];
	/** Released package/spec version, when applicable (e.g. "scout-mcp@1.1.2"). */
	version?: string;
	/** Kind of change, keep-a-changelog style. */
	type: ChangelogType;
	/** One-line, agent-facing summary. */
	summary: string;
	/** Optional longer detail / migration note. */
	detail?: string;
}

/** Latest-first. */
export const CHANGELOG: ChangelogEntry[] = [
	{
		date: "2026-12-17",
		surfaces: ["api"],
		version: "spec@1.9.186",
		type: "added",
		summary:
			"/api/cohort/projects carries lifecycleActive on every project: the lifecycle report's own answer (active, building or quiet), with the kinds of evidence and the newest date, so the cohort and /api/lifecycle agree on who is active. meta.asOfDates.lifecycleActive names the snapshot it was read from.",
	},
	{
		date: "2026-12-17",
		surfaces: ["api"],
		version: "spec@1.9.185",
		type: "added",
		summary:
			"/api/lifecycle adds a building section: every project not launched yet (Development or Pre-Release) with dated activity within 180 days, by the same evidence as active, with what shows it and the date. Development says how far along a project is; building says someone is still working on it.",
	},
	{
		date: "2026-12-16",
		surfaces: ["api"],
		version: "spec@1.9.184",
		type: "added",
		summary:
			"Two project categories for listed rows that are not projects: Community (education programs, community groups, agencies and investors) and Content (podcasts, channels and news). /api/projects/search accepts both as category filters. /api/lifecycle leaves them out of every count, in every snapshot, so a row moved there neither counts nor reads as a project that ended. 43 rows move there, among them Rise In, EasyA, Encode Club, the Stellar Ambassador Program and the Block by Block podcast.",
	},
	{
		date: "2026-12-15",
		surfaces: ["api"],
		version: "spec@1.9.183",
		type: "fixed",
		summary:
			"/api/lifecycle counts a project as observed active from dated evidence of the project acting within 180 days of the snapshot, measured per kind of project: a commit in any linked repo (read from the repo index, not only the five repos the search page carries inline), an event from its own contract or a write to its contract's instance state (Soroban RPC; use that emits no event still writes state), new supply of its asset between two weekly readings (only the issuer can create it; a transfer between holders does not count, since anyone holding a token can move it), an operation sent by one of its own accounts or its asset's issuer (Horizon; incoming payments do not count), a new version of its app in the App Store, its package on npm, its GitHub release or its own changelog, the company's own page still offering its Stellar product (an exchange, custodian or app with no public code or contracts of its own; re-read daily, so it lapses when the page drops the product), with DefiLlama TVL of at least $1,000 listed beside other evidence but never counted on its own: money left in a contract nobody touches still shows as TVL. A project whose status is Inactive never counts, whatever its signals: that status is a judgment a signal does not override. Each active project is listed with what shows it and its newest dated evidence. Read against 2026-12-15 data, observedActive is 366 of 1,002 launched. Eleven Stellar listings on DefiLlama that no row read now map to their rows (Curve, Huma, NEAR Intents, Untangled, XOXNO, Vaquita, K2 Lend, Peridot, Alula, Balanced). Snapshots before 2026-12-16 carry no release, account, issuance or TVL reading.",
	},
	{
		date: "2026-12-13",
		surfaces: ["api"],
		version: "spec@1.9.182",
		type: "fixed",
		summary:
			"A builder profile whose GitHub login no longer exists is not served. Six of the 584 profiles `/api/builders` listed on 11 Dec 2026 had a `githubUsername` GitHub's users API answers 404 for, so every link on them was dead. They leave the list, the count (584 to 578), search, the profile pages and the home page.",
		detail:
			"The six logins are a checked list in code, each with the day GitHub answered 404. Stellar Passport still holds the profiles and the daily sync rewrites their rows, so nothing is deleted and no row is edited: the one rule every reader applies for a public profile now also leaves these out. Three of the six still own repos in the index; a search for one of those logins returned the profile, and would otherwise return a row built from the repos, so that path is closed for a listed login too. A login comes off the list when GitHub answers for it again. A renamed account answers 404 on its old login just the same, and the new login has to come from Passport.",
	},
	{
		date: "2026-12-13",
		surfaces: ["api", "skill"],
		version: "spec@1.9.182",
		type: "changed",
		summary:
			"A builder row lists a hackathon build only for a person who entered. `hackathonBuilds` held every stored build whose repo listed the login as a contributor; on 11 Dec 2026 that was 359 entries on 137 rows, and for 143 of them every commit by the person came after the event closed. An entry now needs proof, named in `basis`: `repo-owner` (the submission links a repo under the login's own GitHub account) or `commit-by-event-end` (the login has a commit on the build repo's default branch dated on or before the day the event ended). The value `contributor` is no longer served. The builder profile page and the builders list follow the same rule.",
		detail:
			"The hackathon sync lane now reads, once per build row, which of the repo's stored contributors had a commit by the event's end day (GitHub's committer date, UTC day; one REST call per contributor) and stores it on the row. Until a row has been read, only its repo's owner is listed for it, and a login with no proved entry that is a contributor to such a row serves `hackathonBuilds` null (could not check), never []. A re-read of public data on 11 Dec 2026 sorted the 359 entries: 107 where the login owns the linked repo, 107 more with a commit by the event's end day, 143 with none and 2 whose repo is gone from GitHub. So 107 entries on 70 rows are served before the lane's first run and 67 rows serve null; once every row is read, about 214 entries on 111 rows. A contributor who joined the repo after the event is left out. [] = no stored build is the login's entry. `contributorCount` still counts every human contributor, later ones included. Not seen: a teammate who never committed, since DoraHacks team lists are not stored. No parameter or operation description changed.",
	},
	{
		date: "2026-12-13",
		surfaces: ["api"],
		version: "spec@1.9.182",
		type: "fixed",
		summary:
			"The hackathon builds index no longer drops a submission because another one in the same event has the same name: two same-name submissions are one build only when they link the same repo. On 11 Dec 2026 the name alone left out 34 submissions under 27 names, each linking a repo the kept one does not (six different projects are called Veil in one event), and 12 `hackathonBuilds` entries on builder rows named ids that searchHackathonBuilds did not serve.",
		detail:
			"A DoraHacks resubmission (a new id with the same name and the same repo link in the same event) still counts once. So do two same-name submissions with no repo link: team lists are not stored, so nothing tells those apart. A same-name pair where only one links a repo is now two builds. Every count read from the index moves with it (searchHackathonBuilds, analyzeHackathonSubmissions, getHackathon and compareHackathons). Replayed over the 1,528 stored submissions of 11 Dec 2026: the served list goes from 1,487 entries (1,460 submissions) to 1,521 entries (1,493 submissions), and 7 stored rows still count as a resubmission of another. 26 of the 27 names span different GitHub accounts; one is two repos under one account, now two builds. No field, enum or parameter changed.",
	},
	{
		date: "2026-12-13",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.181",
		type: "added",
		summary:
			"Project types gain Identity: decentralized identity, verifiable credentials or reusable KYC. searchProjects and getLeaderboard accept type=Identity, the hackathon build operations accept and can serve it as a category, /directory/identity lists it, and the search_projects MCP tool takes it from its next release.",
		detail:
			"Identity projects sat in Security for want of a type. Once the curation lane runs, ACTA, idOS, Chaincerts, DIDStellar and Mimoto are Identity, Reclaim is Identity and SDK, Stellar Passport is Identity and Wallet, and HumanTech adds Identity to Wallet. searchProjects reads identity, credential and credentials as asking for the Identity type.",
	},
	{
		date: "2026-12-11",
		surfaces: ["api"],
		version: "spec@1.9.180",
		type: "added",
		summary:
			"Partner-only cohort data: every project row now lists the addresses our on-chain readings leave out as the team's, each with its reasons and evidence, says whether we searched for its ids (found, checked and none found, or not yet checked) and how and when, and counts its weaker contracts.",
		detail:
			"teamAddressesToExclude holds every address left out of usage and the day-180 count: deployers, admins a contract's storage names, price-feed and admin-only callers, team wallets and its own accounts. An account that only used a project's open factory, or only runs a pool or vault made there, is an outside operator and is not listed. An address whose tie could not be proved stays listed and says so. deployersToExclude is part of the list. idSearch, idSearchMethods and idSearchNote tell an empty onchainIds that means looked and found none from one that means not looked yet. contractsWeaker counts the contracts GET /api/cohort/contracts?tier=weaker lists for the project, which never count toward its launch.",
	},
	{
		date: "2026-12-09",
		surfaces: ["api"],
		version: "spec@1.9.179",
		type: "added",
		summary:
			"Partner-only cohort data: each dated launch now carries a reading at day 30, 90, 180 and 365 after launch, and every project in the cohort a live-now reading over its last 61 days. A new list serves the checkpoints one row each, with CSV, and the retention answer counts them by launch year and by checkpoint year, and live now by launch year.",
		detail:
			"No public operation changed. A checkpoint is the two-kinds rule read in a window of 30 days either side, with SCF never counted as a kind: an award or a payment is the funder's act, not the project's activity. Used by others is a kind, seen two ways (usedByOthersSource): for a developer tool, a public repository outside the tool's own organisation that listed the tool's package at a commit a person made inside the window; for any project, an account outside the team using it on chain. The second comes from the same transactions as on-chain, so the table also counts activeWithoutOutsideCallers. At day 30, 90 and 365 contract events are counted by exact day from SDF's public ledger files. Each entry says which kinds were seen, which could be read at all, and whether a person has to settle it; its reading follows from those two lists alone, and the build refuses a row where it does not. GET /api/cohort/checkpoints lists every checkpoint as a row and takes needsReview=true for the review list. The table gives a floor and a ceiling for the active share and names the projects it leaves out for want of a dated launch. One existing field moved: day-180 code activity now counts as read only where every repository holding the project's Stellar code could be read, which lowered the confidence of a few records from high to medium. Live now (liveNow on each cohort project, liveNowTable on /api/cohort/retention) reads the same rule over one 61-day window ending on the last day every source holds, for every project in the cohort, launch date or not: the older projects and those whose launch day is not known are read too.",
	},
	{
		date: "2026-12-09",
		surfaces: ["api"],
		version: "spec@1.9.178",
		type: "fixed",
		summary:
			"Partner-only cohort data: a repository holds Stellar code only when its code shows it, so a readme, a path, a logo or a docs site no longer counts as day-180 code activity. The start page now names the one answer to quote, says that Stellar Light is itself SCF-funded, and says how to read a launch upper bound and an SCF paid total above the award.",
		detail:
			"No public operation changed. A repository or package holds Stellar code when a manifest depends on a Stellar library, when its code handles Stellar itself (Soroban, StrKey, XDR, the network passphrase, an account or contract address), or when it is named for Stellar and holds source code. The same test decides which first release or package dates a developer tool's launch, and a package version published before its repository's first commit no longer dates one. The code kind's definition now says this.",
	},
	{
		date: "2026-12-08",
		surfaces: ["api"],
		version: "spec@1.9.177",
		type: "fixed",
		summary:
			"Partner-only cohort data: more day-180 on-chain windows have a verdict, a repository no longer counts as holding Stellar code on a logo, and an on-chain launch links to a page a person can read.",
		detail:
			"No public operation changed. Ledgers SDF's public ledger files lack were read from SDF's raw ledger files, published beside them. Outside senders were looked up where a window's verdict waited on them; a transaction made only of path payments or order-book offers is never outside use, so those were not read. A repository holds Stellar code on its code, manifests or readme, no longer on a logo or other media file named for Stellar. New field launchExplorerUrl: the contract or asset that dated an on-chain launch, on stellar.expert's explorer, beside launchEvidenceUrl (often a ledger file). A mainnet contract tied to no project now says why (a hackathon entry, a course project, a developer's own project, a product not in the directory, example code), and one found to be a project's own, by its deployed functions and the source its code names, is attached to it.",
	},
	{
		date: "2026-12-08",
		surfaces: ["api"],
		version: "spec@1.9.176",
		type: "fixed",
		summary:
			"Partner-only cohort data: rebuilt with corrected launch days, dated outside callers and plain-word notes; every error answer links back to the start page; award rows carry a stable id; scfAwardedKnownUsd and scfAwardsWithoutAmount keep an award with no amount from blanking a project's total.",
		detail:
			"No public operation changed. The day-180 hackathon kind counts an entry of the project itself at an event that ended inside the window, whenever the event started. The day-180 code kind counts only repositories and packages that hold Stellar code (the monthly table still counts every public repository), and day180Signals names what it left out. A launch our own read shows as not launched, at medium or high confidence, is no longer counted from SCF's payment alone, and a first TVL day (DefiLlama's listing day) bounds a launch instead of dating it. A looked-and-none reading is [] rather than null on day180Signals and buildAwards. Spec lines that described a field differently from the data it holds were corrected, and a definition names the fields that quote text written by others.",
	},
	{
		date: "2026-12-07",
		surfaces: ["api"],
		version: "spec@1.9.175",
		type: "fixed",
		summary:
			"Partner-only cohort data: each project row past day 180 says whether an account outside the team called it inside its day-180 window (day180OutsideCaller), and the retention table counts those rows beside the events bar, including the projects under the bar that still had outside callers.",
		detail:
			"No public operation changed. day180OutsideCaller reads in the window, edge month only, none in the window or could not check, from the window's own count and from months that lie wholly inside the window; no transaction is dated, so a call in a month the window only partly covers is not counted as in it. sourcesSeeingIt now counts the distinct sources among the project's served journey events, as its description says. lastSignOfLife is never older than the row's own last activity or a sign of life its evidence notes date. confidenceBasis names a status dispute only where statusDisputed is true, and otherwise says our own data contradicts the record. A day-180 window whose contracts had emitted no event by its end says why it cannot be called quiet, and a chain note that could not be read whole says how it stands beside day180Onchain. The start page answers two more questions (contracts that belong to no listed project, and a project's status history) and its events-bar question asks for every row in one page. cannotSee says SCF milestone updates are not read.",
	},
	{
		date: "2026-12-05",
		surfaces: ["api"],
		version: "spec@1.9.174",
		type: "changed",
		summary:
			"Partner-only cohort data, rebuilt for a partner's own agent. It gets a start page that says what the data is and which call answers which question, a served OpenAPI document, CSV on every list, and answers that name what they left out (unknown slugs, ids we do not hold, facts that cannot be read). New partner lists: one row per SCF award, every on-chain id with how strongly it is tied to its project, monthly activity, status history with stated shutdowns, and hackathon events and entries.",
		detail:
			"No public operation changed: the cohort operations live in the partner document, served only to keys on the cohort allowlist. A launch can be a window (between two dated sources, or no later than one) where no exact day is known, and a launch known only from SCF's paid mainnet tranche carries no day-180 reading. A stop date is the project's own, never the day the directory recorded it. A contract id is proved only by something a reader can check (the project's code, the ledger, a protocol registry); a label, a documentation page or our own directory's record is served as labelled, and an asset's built-in token contract is its own kind, never counted as a project's contract. A hackathon entry counts toward a project only when it became that project, not when the same team entered something else. A month after a source's last read is null, never zero. A limit over a list's maximum is refused with the way to page, and every list says the offset of its next page. At day 180 a rejected SCF submission is not a signal, and contract events sent only by the team's own accounts are not the on-chain kind. A pre-release does not launch a developer tool. A row says when another row's team made it (sameTeamAs), so a partner can count teams rather than rows. An evidence link to a ledger older than Horizon's public history points to SDF's public ledger file for it. The same change corrects public directory records: SCF awards and pages that sat on the wrong project, two new project rows for award recipients the directory did not list, and on-chain accounts that belonged to a parent company or a sister token.",
	},
	{
		date: "2026-12-02",
		surfaces: ["api"],
		version: "spec@1.9.174",
		type: "fixed",
		summary:
			"SCF paid shares read through a 1% top-up and never fall. Between the 24 and 25 Nov 2026 reads SCF added exactly 1% of one Build award's budget to at least 20 project pages' paid totals; the split now reads through it where the rest of the total splits, so `scfPaid` on those rows serves the shares again (fastbuka's SCF #38 award paid in full, not 2/3; lendwise's #45 paid in full, not null).",
		detail:
			"`scfPaid.split` exact may leave over exactly 1% of the budget of one Build award paid in full (on all 20 pages that split only with it, the award carrying it was paid in full; tipper and minah rose by 1% too and split neither way); no share is read for it, and the page does not say what it is. A fit must now land within $1 of SCF's paid total (it was 0.2% of the awarded total, which let fastbuka's 94,700 read as #44 at 0.6 and #38 at 2/3). A `buildAwards[].paidShare` never falls while SCF's paid total for the page does not fall: an award read as paid in full stays at 1 with its dates, and a part-paid share that a later read puts lower, or cannot split, is null; that read's split is then not used for the page's other awards (null, or 1 for one read as paid in full), and a later read is held to what that read served, not to the split it recorded. Earlier reads are re-split by the same rule, so the restored shares are dated to the read that first showed them (24 Nov 2026 for fastbuka and lendwise), not to the run that applies the fix. No field, enum or parameter changed.",
	},
	{
		date: "2026-11-24",
		surfaces: ["mcp"],
		version: "scout-mcp@1.10.1",
		type: "fixed",
		summary:
			"scout-mcp 1.10.1: the README names the GitHub Discussions source and its `category` filter in the search_research row, with a tokenomics example. No tool or parameter changes.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api", "skill"],
		version: "spec@1.9.173",
		type: "added",
		summary:
			"Builder rows show the hackathon builds the person contributed to. `/api/builders` rows gain `hackathonBuilds[]`: each stored hackathon build (one per event entered, every event we store) whose GitHub repo lists the login as a contributor, with the build's id, name, event name and slug, placement, winner flag, page url, `basis: contributor`, the repo's human contributor count and when it was read. The builder profile page lists them too.",
		detail:
			"The hackathon sync lane now reads each build repo's human contributors from GitHub (the contributors API; a fork is read as the commits its parent does not hold, so a fork of a large repo does not list the parent's maintainers; bots and AI agent accounts are left out) and stores them on the build row with the read date, once a month per repo. A contributor is not necessarily a team member who entered: commits after the event count, a teammate who never committed is missed, work under another GitHub account is not seen, and a build whose repo is held for malware credits no one. [] = none of the read lists names the login; null = the read failed. No builder profile is created: only rows the endpoint already serves gain the field. No parameter or operation description changed.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api", "mcp", "skill"],
		version: "spec@1.9.172",
		type: "added",
		summary:
			"searchResearch gains the source `stellar-discussions`: the Stellar org's GitHub Discussions, hosted on stellar/stellar-protocol, in all six categories (Announcements, Core Advancement Proposals, General Discussion, Stellar Ecosystem Proposals, Stellar Limits Proposals, Tokenomics). One document per discussion: its opening post, then every comment and reply in order, each signed with its author and day, since a CAP thread holds most of its argument in the comments. Every row opens with the discussion's number, category, title, who opened it and on what day, the day GitHub last updated it, its comment and reply counts, and the CAP, SEP and SLP numbers its title or opening post names; `publishedAt` is the day it was opened, never the day it was read. A new `category` filter takes a category slug (category=tokenomics, core-advancement-proposals, stellar-ecosystem-proposals, stellar-limits-proposals, general-discussion, announcements), implies source=stellar-discussions and scopes retrieval to that category, as the audit filters scope to source=audit; each row serves its category as `discussionCategory`, null on every other source. An unknown category is a 400 listing validCategories, and so is a category beside another source or an audit filter. The search_research MCP tool takes the source and `category` from its next release.",
		detail:
			"The source holds no documents until the corpus refresh runs the new ingest (scripts/ingest-stellar-discussions.ts, daily at 06:00 UTC); until then source=stellar-discussions answers an empty page with meta.sourceEmpty true. A dry run on 2026-11-24 read 178 discussions, 657 comments and 1,641 replies as 635 chunks: Core Advancement Proposals 77 discussions (279 chunks), Stellar Ecosystem Proposals 63 (261), General Discussion 23 (72), Announcements 8 (8), Tokenomics 4 (11), Stellar Limits Proposals 3 (4); a second read gave the same 635 content hashes. The ingest reads every category, discussion, comment and reply list whole, each checked against GitHub's own totalCount, or writes nothing; deleted comments and comments hidden as spam or abuse are left out with their replies kept, and a comment minimized for another reason (outdated, resolved, off-topic: 4 on 2026-11-24) is kept and says so. A stored discussion the listing no longer holds is deleted only when GitHub answers that its number does not exist, and chunks past a discussion's new end are deleted with it; both count as planned writes in the refresh's Idempotence re-plan. The corpus has no field for related documents, so a discussion is linked to the CAP, SEP or SLP it names only by the header text and the stored tags (90 of 178 name one). With `category`, the vector stage reads the whole source before keeping the category, so a four-discussion category is never crowded out of the pool. Ranking weighs the source at 0.65 authority, below the proposals it discusses, and its age counts as for blog posts; its dated rows can join the recency supplement.",
	},
	{
		date: "2026-11-24",
		surfaces: ["mcp"],
		version: "scout-mcp@1.10.0",
		type: "added",
		summary:
			"scout-mcp 1.10.0: search_research takes `source=stellar-discussions` (the Stellar org's GitHub Discussions) and `category` (announcements, core-advancement-proposals, general-discussion, stellar-ecosystem-proposals, stellar-limits-proposals or tokenomics), forwarded to `/api/research`.",
		detail:
			"Additive: every call 1.9.0 accepted is accepted unchanged, and `category` is forwarded only when set.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api"],
		version: "spec@1.9.171",
		type: "fixed",
		summary:
			"Partner-only cohort data, rebuilt and corrected. A day-180 reading of no activity now needs a source that holds a value for the window (18 rows had read quiet with nothing checked); SCF funding counts every award type SCF's own records list (Build, Public Goods, Liquidity, Legacy), from the live directory; statuses, SCF awards and SCF's paid totals are the live read, so delivery by round equals /api/projects/scf-rounds. Rows gain day-180 by a two-signal definition beside the one-signal reading, a confidence level, the project's on-chain ids and deployers to exclude, distinct non-team callers, and notes where our own data contradicts a recorded status.",
		detail:
			"No public operation changed: the cohort operations live in the partner document, served only to keys on the cohort allowlist, and the public spec changes only in its version. Figures leave rows whose operating state was not read out of their denominators and split launches that predate the first award from later ones; every served field has a definition, and meta.asOfDates states when each kind of reading was made. Two contracts the on-chain map credited to one project are another team's and are left out of it.",
	},
	{
		date: "2026-11-24",
		surfaces: ["skill"],
		type: "added",
		summary:
			"The skill's API reference documents what the API serves and the reference left out: SCF payments on project rows (`scfPaid`: SCF's awarded and paid totals and, per Build award, its schedule, paid share, tranches paid and whether the final tranche, the mainnet launch, is paid), `GET /api/projects/scf-rounds` (per round: listed, carried, why an award is not carried, buildSharesRead and buildFinalTranchePaid), the stablecoin transfer volume (`transferVolume24h`, `transferVolume24hUSD`, what `sort=volume` ranks by, and `volume24hUSD` as SDEX trade volume that is null since 2026-11-06), the `integrations` count on stablecoin and RWA rows, and the getTokenIntegrations parameters it left out (`scfAwarded=true|false`, the 400 on an unknown project or parameter, the `status` default and ended edges).",
		detail:
			"Each addition says what null and [] mean there and what the field cannot see: a paid share that does not split exactly is null, never estimated; finalTranchePaid is SCF's payment record, not a check of the product; a delivery share is buildFinalTranchePaid over buildSharesRead, never over listed or carried; transfer volume is gross and counts DEX trade legs, so it is not payment volume. No endpoint, field or operation description changed, and SKILL.md is unchanged.",
	},
	{
		date: "2026-11-24",
		surfaces: ["mcp"],
		version: "scout-mcp@1.9.0",
		type: "added",
		summary:
			"scout-mcp 1.9.0: search_projects takes `venueRole` (amm, native-orderbook, aggregator-router, trading-ui or wallet-integrated) and `type=Derivatives`, search_research takes `source=slp` (Stellar Limits Proposals), and the tool text changed since 1.8.2 ships: search_hackathon_builds covers the curated events off DoraHacks, explain_repo describes `sourceCheck`, and get_skill returns SKILL.md content wherever its source ships one. 28 tools; no tool or parameter removed.",
		detail:
			"Additive: every call 1.8.2 accepted is accepted unchanged, and the new inputs are forwarded only when set.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api-client"],
		version: "api-client@2.0.0",
		type: "changed",
		summary:
			"BREAKING (types only): api-client 2.0.0 catches up with spec 1.9.169. New methods `getTokenIntegrations` (`GET /api/tokens/integrations`) and `getAwardRoundCoverage` (`GET /api/projects/scf-rounds`), `getStablecoins` takes `assetType`, and the exported `paths` and `components` types are regenerated from the current spec. It is a major version because some of those response types changed in ways that can stop a build that compiled against 1.10.1.",
		detail:
			"Every call form 1.10.1 accepted still compiles; only response types break. Removed, 14 field paths the API stopped serving at spec 1.9.151 when the on-chain readings moved to free sources: `events`, `eventsDelta`, `subinvocations` and `subinvocationsDelta` wherever they were declared on `codeInUse` (`Repo`, listContracts and hackathonBrief rows) and on `usage` (getRepoTrust and hackathonBrief). Retyped to what the API serves: getSkill `installAlt` is an array of {label, command} entries (was a string), getClusters `meta.notes` an object (was an array), getRfps `meta.quarters[]` and `meta.categories[]` objects (were strings), and searchRepos `meta.canonical` an object (was a string). Now nullable, 20 response fields, among them `Project.shortDescription`, `StatusResponse.sources[].count`, `HackathonDetailResponse.submissions`, `Partner.services`, `sectors` and `regions`, listContracts `repo` and analyzeEcosystem `hackathons`. The data was already served this way under 1.10.1; the types now say so. Added fields, among them `scfPaid` on project rows, `integrations` on stablecoin and RWA rows and `transferVolume24h` and `transferVolume24hUSD` on stablecoin rows, are additive. The partner-only cohort operations are not in the client: they left the public spec at 1.9.168.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api"],
		version: "spec@1.9.170",
		type: "fixed",
		summary:
			'searchResearch answers a recency question about the mainnet upgrade (recent mainnet upgrade, latest protocol upgrade) from the mainnet ledger, not from publication dates. Mainnet has run Protocol 30 (Bell) since ledger 65633432, closed 2026-11-23T17:00:06Z, yet on 2026-11-24 no title in the top 8 for "recent mainnet upgrade" named it: newer roundups and posts led on date alone, and on 2026-10-22 the same blend put the Bell posts first a month before the vote. Documents whose title names the protocol mainnet runs now rank first and are fetched when similarity missed them, and meta.mainnetProtocol serves the basis: the protocol, the first mainnet ledger carrying it, that ledger\'s close time and Horizon URL, and the date it was read. A row naming a higher protocol describes an upgrade not yet voted in; a release or a testnet upgrade is not a mainnet upgrade.',
		detail:
			'The upgrades are read from mainnet ledger headers: the first ledger at each of Protocols 25 to 30, found by bisecting Horizon on 2026-11-24. The nightly SDK table check now also fails when mainnet runs a protocol newer than that list. On a read-only local run over the production corpus, the top 5 for "recent mainnet upgrade" lost the SCF Q4 2026 award results and Software Versions (now 6th and 7th) and gained the Bell upgrade guide and the Bell announcement (1st and 2nd); "latest soroban release" and "latest lending protocol" served the same rows as before. Separately, analyzeEcosystem\'s toolchain.deprecatedTotal description now says what it counts: repos carrying a soroban-sdk version whose soroban-sdk major is below 21, or whose JavaScript Stellar dependency is @stellar/stellar-sdk below major 14 or stellar-sdk, @stellar/stellar-base or soroban-client at any version (their npm publishers mark them deprecated). The floors are ours, not the publishers\' support windows. On 2026-11-24 it served 1,291 of 5,872 such repos: 404 on the soroban-sdk line and 1,041 on the JavaScript line. The soroban-sdk table (as of 2026-11-12, stopping at major 29) is refreshed to 2026-11-24: soroban-sdk 30.0.0, published on crates.io that day, targets Protocol 30, and LATEST_PROTOCOL is 30, the protocol the Horizon mainnet root reports. Repo rows on soroban-sdk 30 now serve targetProtocol 30 (null before) and protocolCaps CAP-0084 (muxed contract addresses), CAP-0087 (ML-DSA signature verification) and CAP-0088 (millisecond close times), the three CAPs that the developers.stellar.org software versions page, the stellar-core v30.0.0 release notes and the preamble of each CAP give for Protocol 30. The CAP registry is regenerated from stellar/stellar-protocol (it was as of 2026-08-11): CAP-0081 (TTL-ordered eviction) now declares no protocol version (its authors set it to TBD on 2026-08-31), so rows on soroban-sdk 26 no longer list it; nine CAPs of Protocols 26 to 28 moved from Implemented to Final; CAP-0089 and CAP-0090 are new drafts for Protocol 31. Measured over all 5,872 repos carrying a soroban-sdk version, read from the live index on 2026-11-24, with the 2026-11-12 table and then the new one: on the soroban-sdk line, current 48 before (all on 29) and 0 after (no scanned repo pins 30 yet), supported 5,325 and 5,373, deprecated 404 and 404 (the floor stays at major 21), unknown 95 and 95. The JavaScript line does not move (@stellar/stellar-sdk latest is still 17.4.0, re-read the same day): deprecated 1,041, supported 1,720, current 116, unknown 2,995. Combined: current 43 and 0, supported 4,488 and 4,531, deprecated 1,291 and 1,291, unknown 50 and 50. The before counts equal what the live toolchain block served that day. A re-scan lowers codeDepth a little for repos on soroban-sdk 29, which now reads supported, and the stored versionStatus that raw repo rows serve differs from the table on 46 rows (3 before).',
	},
	{
		date: "2026-11-24",
		surfaces: ["api"],
		version: "spec@1.9.169",
		type: "added",
		summary:
			"getStablecoins rows gain `transferVolume24h` (units of the asset, in its own peg, moved in the 24 hours before updatedAt) and `transferVolume24hUSD` (that times priceUSD). It is the sum of the `transfer` events of the asset's token contract, read from Soroban RPC: payments, each leg of a path payment or crossed offer, liquidity pool deposits, withdrawals and swaps, claimable balances and contract transfers. Issuer mints and burns are excluded, DEX trade legs are included, and it is gross (units moved A to B to C count twice).",
		detail:
			"Every row of one six-hourly run is summed over the same 24 hours, so the rows add up to a total. Null means not measured: an unmeasured or hand-checked row, or a read that did not complete; it is never carried from an earlier run and never 0 for no data. The `volume24hUSD` description is corrected: it was SDEX trade volume from Stellar Expert, not transfer volume, and stays null since that API became paid on 2026-11-06. The Stablecoin schema and getStablecoins now name Soroban RPC in place of Stellar Expert as a source. `sort=volume` now ranks by `transferVolume24hUSD`, rows not measured last; it ranked by the null `volume24hUSD`, so it returned the inventory unranked. The values appear after the refresh's next run.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api"],
		version: "spec@1.9.168",
		type: "removed",
		summary:
			"BREAKING: listCohortRows, getCohortJourney, getCohortFigures. The three partner-only cohort operations (`GET /api/cohort/projects`, `GET /api/cohort/journey` and `GET /api/cohort/retention`, in that order) leave the public contract: they are no longer in /api/openapi.json or specs/openapi.json, and the Partner-only tag and the cohort key schemes go with them.",
		detail:
			"The endpoints are served unchanged to partners whose key is on the cohort allowlist; nothing about their requests or responses changed. A public catalog would list endpoints that answer 401 to everyone else, so their schemas now live in a separate partner document kept with the code, and every cohort response is still tested against it. No public operation changed. Also fixed: `GET /api/status` now lists /api/tokens/integrations in its endpoints list, which it had left out since that endpoint shipped, so the list again names every path in the public spec and nothing else.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api"],
		version: "spec@1.9.167",
		type: "added",
		summary:
			"New, partner-only: three cohort endpoints that serve a dated snapshot of project launch and retention data to partners whose key is on the cohort allowlist. listCohortRows (`GET /api/cohort/projects`) gives one row per directory project: stage dates, launch date and its basis, the day-180 reading, operating-now evidence, SCF tranche payments and the gaps that are not known, filtered by scfAwarded, firstAwardYear, awardType, category and status. getCohortJourney (`GET /api/cohort/journey?slug=`) gives one project's dated events, each with its evidence link, source, strength and basis. getCohortFigures (`GET /api/cohort/retention`) gives the figures with their denominators: launch known by basis, day-180 readings, operating now, retention after a launch SCF confirmed, SCF-funded against the rest and by first award year, type and size, and SCF delivery by round, with the facts register's own rows for them.",
		detail:
			"Without a key, or with a partner key whose name is not on the allowlist, every cohort endpoint answers 401 with a one-line error and serves nothing else. Responses are never cached by a shared cache and are marked noindex; every 200 carries `meta.asOf` and `meta.cannotSee`. The spec marks the three operations with a security requirement (a bearer key or `x-api-key`) and `x-partner-only: true`. Partner keys are now compared in constant time on every endpoint. A dashboard for the same partners reads these endpoints with the partner's key; it is not linked from the site and is not indexed.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api"],
		version: "spec@1.9.166",
		type: "fixed",
		summary:
			"A hackathon submission's `project.basis` gains `curated`: a link a person verified against named evidence (the same repo, the team's own accounts, or the project's own page naming the build), never a name alone, served when no rule finds that project. Two submissions no rule linked gain their project on the sync lane's next run: Comet x Hoops Finance (Stellar Hacks: Blend, 2nd place) to Hoops Finance and Juntta (Stellar Ideaton) to Juntta. getHackathon no longer serves a bare 0 winners for an ended event off DoraHacks: the Waterloo Blockchain Innovation Challenge served `stats.winners` 0 with `winnersNote` null, and now says no page we read names its winners (checked 2026-11-24).",
		detail:
			"Five submission-to-project links are recorded with their evidence, read on 2026-11-24. Three are already linked by a rule and keep that rule's basis (YieldBack.Cash scf-page-and-name, PayZoll submission-links-and-name, clevercon moved-repo); the record keeps each one if its page changes. Comet x Hoops Finance: its repo sits under the Hoops Finance GitHub organisation and is one of the repos the directory indexes for it, its DoraHacks page lists the project's X account, and its demo is on a subdomain of the project's website. Juntta: its DoraHacks page lists the Instagram and LinkedIn accounts the project's own website links. A record overrules a rule that finds another project, and stands aside when its project is not listed. The sync lane's dry run on this code (read-only, 2026-11-24) changed the link on 2 rows, both these, and dropped none; 43 submissions link to a project after it, 2 of them by a curated record. Any ended event off DoraHacks with no winner served and no dated note now says its 0 is not a count, rather than nothing.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.165",
		type: "added",
		summary:
			"Project rows gain `scfPaid`: SCF's own payment record, read off the project's SCF page every week. `totalAwardedUSD` and `totalPaidUSD` are SCF's own totals; each Build award in `buildAwards` carries the share SCF has paid under its tranche schedule (rounds 30 to 40: thirds; 41 and later: 10%, 30%, 60%, 100%), `tranchesPaid` of `tranches`, and `finalTranchePaid`. A Build award is paid in tranches and the last one is the mainnet launch, so `finalTranchePaid: true` is SCF's own record that the team delivered its mainnet launch, or the final deliverable the award allowed in its place. getAwardRoundCoverage adds per round `buildSharesRead` and `buildFinalTranchePaid`, and `meta.scfPaidReadAt`.",
		detail:
			"Limits. Legacy awards (rounds before 30) and Liquidity awards were paid in full when awarded, so they say nothing about a launch and are not in `buildAwards` (`[]` = no Build award on the page). A share is served only where the page's paid total splits one way across its awards; otherwise `paidShare` is null and `split` says why (`no-fit`, e.g. more paid than awarded; `ambiguous`; `budgets-differ`; `no-figures`; `no-schedule`), never an estimate. Dates: the record changes only when a figure changes, so a payment came after `notSeenAt` and by `seenBy` (per award: `paidShareNotSeenAt`, `paidShareSeenBy`). A payment made before the first weekly read has no date here (`notSeenAt` null); web-archive captures of the SCF page can bound it and are not served. `scfPaid` is null until the SCF sync's first write after this release. A read-only dry run of the sync on 2026-11-24 (UTC) read 741 SCF project pages and planned the record on 730 rows, with no other write: 613 split exactly; 383 Build awards on 359 rows, 341 with a share read, 197 of them paid in full (on 186 rows). Liqvid: SCF #37 paid in full, SCF #45 at 30% (2 of 4 tranches). Blend: a Liquidity Award only, `buildAwards: []`.",
	},
	{
		date: "2026-11-24",
		surfaces: ["api"],
		version: "spec@1.9.164",
		type: "fixed",
		summary:
			"The spec now declares every field, null, enum value and JSON type the GET operations served in a read of each on 2026-11-24. Newly declared: getQualityReport's byFailureMode refresh and blocked, knowledgeNotes triaged, triagedMeans and missing, thinnestEvidence source, rowQuality strongBasisSplit and deploymentSplit, and the deployment fields and types on weakestRows; verifyClaim meta.searched.stablecoins; getChanges meta.generatedAt; codeVerified.ciPresent and testsPresent on repo rows (searchRepos and searchProjects codeReferences); the fields of project rows' onchain object, which were described in prose only; meta.hints (searchProjects, searchRepos, searchResearch, getPartners); meta.advisory on getPeople, getPartners and getClusters; explainRepo codeVerified successorRepo, codeDomains and codeInUse; getHackathons meta.counts curated and dorahacks; getPartners meta.counts.filteredOut; listAudits meta.counts.matched and the severity keys of severityCounts; listSkills meta.counts.bySource; and getSkill registry, rawUrl, userInvocable and argumentHint.",
		detail:
			"Response data is unchanged; the contract now says what the API already served. Corrected: getSkill installAlt is an array of {label, command} entries, as on listSkills rows (the spec said a string); getClusters meta.notes is an object keyed by topic (the spec said an array); repo rows' source can be builder-owned (a repo a tracked builder owns, with no directory project); a project row's shortDescription and a lesson write-up's lessonCount can be null. Repo rows' top-level ciPresent and testsPresent were never served at that level (rows serve them inside codeVerified): they stay declared, marked deprecated, so nothing a typed client uses is removed. Measured on 2026-11-24 with 391 reads of all 39 GET operations, one per value of most enum filters: 37 undeclared field paths, 2 undeclared nulls, 1 enum value missing at 2 paths, 4 objects or arrays served where the schema declared no fields or items, and 2 values of a JSON type the schema did not allow. A test now checks one or more recorded production bodies per GET operation against the spec at every depth, and the daily drift guard reads the same requests live and checks each whole body, where it used to compare the top-level keys of eleven row types.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.163",
		type: "added",
		summary:
			"getStablecoins and getRwaAssets rows gain `integrations`: how many directory projects support the row's token per tier (integrated, used, available, unrated), how many of those are SCF-funded per tier, the newest reading (`asOf`) and the getTokenIntegrations URL that serves every edge. It is null when the layer holds no row for the token or could not be read, never zero support. getTokenIntegrations now ties holders through the curated on-chain map as the API serves it: a strong link weighs as much as the protocol registry and a labelled one as much as a public directory label, `attributionBasis` names the tier and the evidence, an address the map's weekly check read absent from mainnet is not attributed, and the map's accounts are read as holders (`venue: account`).",
		detail:
			"A dry run of the refresh on USDC, EURC (Circle), PYUSD and USDe (offline, both runs on the same reads, taken 2026-11-24 from 01:57 UTC) planned the same contract holder edges as before, same projects and tiers, now with the map's tier and evidence in attributionBasis, plus 33 account holder edges. Projects per tier (integrated, used, available, unrated), before and after: USDC 12, 4, 15, 0 and 12, 11, 33, 0 (accounts of Binance, Bitstamp, Coinbase, Kraken, WhiteBIT, Decaf and Astrograph hold USDC worth at least $1,000 with at least 10 operations in 90 days); EURC 9, 1, 2, 1 and 9, 1, 4, 1; PYUSD 7, 1, 0, 0 and 7, 2, 0, 0 (Kraken); USDe 2, 2, 0, 0 both. An account is never integrated by holding a token: it is judged by the market floors on its own holding and operations. XLM is not counted for accounts, since every account must hold it, and a contract token an account holds is not read. holderSweep is now null on account edges. `integrations` stays null on every row until the token integrations lane's first execute writes the layer.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api"],
		version: "spec@1.9.162",
		type: "added",
		summary:
			"New: getTokenIntegrations (`GET /api/tokens/integrations`) answers which projects support a token on Stellar, how, and since when. Each edge is one token, one project or venue, and one kind (DEX pool, lending reserve, vault, bridge, oracle feed, classic AMM pool, anchor toml, SEP-42 list, issuer, or a contract that holds the token), with a tier: integrated (the project chose the token), used (a pool with at least $1,000 of priced depth and at least 10 events in 90 days), available (below a floor that was read), or unrated (a floor could not be read). Edges carry pools, the first date and its basis, 90-day events, balance and USD depth, the evidence URL, and the project's SCF awards read from its project row. `summary` counts projects per tier, SCF-funded projects per tier, network venue pools and unattributed holders, each apart: never one blended number.",
		detail:
			"Filter by `token` (a contract id, CODE:ISSUER, XLM, or a code; a code carried by more than one issuer returns `meta.token.candidates` and no edges, so a decoy issuer is never picked silently), `project` (every token one project supports), `tier`, `kind`, `scfAwarded`, `status` (active, ended, all), `limit` and `offset`. Unknown parameters answer 400. A weekly lane fills it from free sources: Stellar Index's protocol registry and events, Soroban RPC reads, Horizon, Aquarius's rewards config, SEP-42 lists, anchors' stellar.toml files and the directory. An edge whose evidence is gone is kept with status ended and the date, never deleted, and an edge whose source could not be read is never ended. Until the lane's first run the endpoint answers 503, not an empty list. getStablecoins and searchProjects now point questions about which apps support a token here.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api", "api-client", "skill"],
		version: "spec@1.9.161",
		type: "added",
		summary:
			"The curated on-chain map: which mainnet contracts and accounts belong to which directory project, each link with a `tier` (strong or labelled), its `evidence` kinds, the public page it was read from (`sourceUrl`) and, where proved, the ledger it was created in. listContracts (`GET /api/contracts`) rows gain `attribution` (null when the map holds no link for the contract), and a mapped contract no repo row names gets a row of its own with `contractBasis: onchain-map` (`repo` null when no source repo is attested); `meta.attribution` credits Stellar Index and stellar-expert/public-directory. Project rows: `onchain.contracts[]` gains tier, evidence, sourceUrl, createdLedger, dateBasis, sharedWithinFamily and endedAt, and `onchain.accounts[]` is new.",
		detail:
			"Built on 2026-11-23 from a map checked read-only against public sources: 732 links, 345 to 336 contracts across 72 projects (275 strong, 70 labelled) and 387 to 356 accounts across 111 projects (100 strong, 287 labelled). Strong is the directory, a code proof (the deployed code's functions are defined in the project's repo, or its build metadata names the repo), a protocol registry anchor or the project's own account; labelled is a public-directory label under the project's own domain, a third party's label, not a verification. The code test was checked on contracts whose owner was known: it judged 1 of 112 other projects' contracts as own and missed about a quarter of own contracts, so no attribution is not proof a contract is not a project's. Every contract creation and account opening in the map was found in that ledger's own metadata (8 accounts not on Horizon are undated). Left out: 167 weaker links (named on the project's own pages only, or the same deployer only), 4 links of 2 addresses held by two unrelated projects, the 29 foundation accounts the public directory labels, attributed to stellar-development-foundation only, and 2 contracts a curator had named as another product's. An address an issuer and its tokens share (10 families, such as fxdao, usdx, eurx and gbpx) is kept for each member one tier down and served once on /api/contracts, under the issuer. The weekly on-chain lane writes the links and checks each address: a contract with no instance on mainnet, or an account Horizon answers 404 for, gets `endedAt`; an address that could not be checked keeps what it had. The links appear after that lane's next execute; until then `attribution` is null, as before. A labelled contract is not counted as status or deployment evidence.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.160",
		type: "added",
		summary:
			"New operation getAwardRoundCoverage (`GET /api/projects/scf-rounds`, optional `round`): per numbered SCF round, the awards SCF's own round page lists against the awards served project rows carry, page by page, with the round page URL and when it was read. Each listed award no served row carries is named with why (`no-project-page`, `draft-row-only` or `no-row`), an award two served rows carry is named, and a row claiming a round with a page the round page does not list is named. searchProjects' `scfRoundAwards[]` gains `sourceUrl`: the SCF project page each award was read from, so a row that combines two SCF pages and cites one as `scfSourceUrl` can be checked award by award. Typed client: `getAwardRoundCoverage`.",
		detail:
			"SCF's side is the newest whole read the SCF sync stores on an execute (a partial read is never stored); the rows are read at request time, and every Draft row counts as not served. Until the first execute after this release the operation answers `rounds: null` with a reason, and `scfRoundAwards[].sourceUrl` is null, which means the page was not recorded per award (`scfSourceUrl` is then the citation). Measured read-only on 2026-11-23 from SCF's 46 round pages, its 531-row listing and the 216 project pages outside it, against the rows the public API served that day as the SCF sync's dry run (692 rows, the SCF group only) leaves them: SCF lists 934 awards in rounds 1 to 46 and served rows carry 907; in rounds 1 to 44, 893 listed and 866 carried, the same 27 gaps as the 2026-11-12 baseline (5 on Draft rows, 2 with no project page, 20 with no row). With the rows as served before that run, 10 rows that combine two SCF pages read as not carrying their second page's award (for example gatewayfm's SCF #44, which is on the OZ Accounts Policy Builder page); with each award citing its own page, none does. The Peer by HoneyCoin award (SCF #22 and #26) is carried on both peer and honey-coin. The 24 rows whose SCF record a person verified get each award's page from the curation lane, the rest from the SCF sync.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api", "skill"],
		version: "spec@1.9.159",
		type: "changed",
		summary:
			'searchResearch: a CAP, SEP or SLP number written as an id (CAP-0077, cap-77, SEP 10, SLP-0006: a hyphen, or the prefix in capitals and a space) is now an exact key like a finding id, a CVE or GHSA id, or a release tag. Every chunk of that proposal\'s own document lists it in `exactKeys`, in canonical form; a chunk of another document that only cites it carries `[]`, a neighbour. A named proposal the scope does not hold is listed in `meta.exactMiss`. Lowercase prose such as "market cap 100" or "sep 41" is not an id and never makes a miss (it still pins a matching proposal, as before), and "Sep 2026" is a date. If the proposal lookup fails, or a query names more than 5 proposals the pool lacks, the page is `partial` with `failedReads` naming "research proposal lookup", and the miss is unchecked.',
		detail:
			'sls-118 had this as partial: the named proposal was already fetched and pinned first, but the row did not say it was the record. The research corpus also stops storing text that changes between two reads of an unchanged page, which turned the daily refresh\'s re-plan red: render-time ages on lumenloop news headers ("September 24, 20262mo ago" now reads "September 24, 2026"; 221 rows on 2026-11-23) and in the SCF Handbook footer ("Last updated 10 days ago" now reads "Last updated 2026-11-13", the page\'s own date; 40 rows), and the live account balance tables on SDF\'s Mandate pages (current and 2019), which sdf-org rows now replace with one sentence pointing at the page for the current figures (9 rows; the 2019 tables also listed each account\'s original allocation, which leaves with them). stellar.org pages are read past a stale render to the one the server calls fresh.',
	},
	{
		date: "2026-11-23",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Research: the curated YieldBlox incident record leads the query 'yieldblox oracle incident' again. Since SLP-0006 joined the corpus (source slp, authority 1.0) it led that query over the incident record (authority 0.9) on authority alone, both rows sitting at the same lexical relevance floor, and SLP-0006 opens with its creation date, 2026-05-07, not the event date. Source incident now has authority 1.0, so the closer embedding decides between them. The incident source also gains a second record, the Mercado Bitcoin wallet drain of 2026-11-02 that SLP-0008 froze, and the YieldBlox record is restated from primary records only.",
		detail:
			"Both records were checked on 2026-11-23 against the ledger (Horizon), the SLP texts and the live frozen ledger keys entry (Soroban RPC getLedgerEntries, three providers). YieldBlox: drained 2026-02-22, 61,249,278.3064502 XLM and 1,000,196.7040837 USDC, with both transaction hashes; quarantined by Tier 1 validators, then frozen by SLP-0006; the three frozen accounts held 48,069,119.80 XLM on 2026-11-23. The record no longer gives a USD total, the USTRY price levels or where the rest of the funds went: no primary record states them, and the 10.2 million USD estimate it carried does not match the Stellar DEX price that hour (about 10.8 million). Mercado Bitcoin: 6,717,490 XLM, plus USDC and EURC, paid on 2026-11-02 to an account SLP-0008 froze, still holding those funds on 2026-11-23; per SLP-0008 the transfers were signed with the exchange's own keys, not an exploit of Stellar or of a contract. The records reach the corpus on the next refresh-research-corpus run.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api"],
		type: "added",
		summary:
			"getStablecoins carries Ethena's USDe (`USDE-GDJ5BNU5`, code USDE, issuer GDJ5BNU5...CH47, SAC CCNOV6XV...4JJN) from the next six-hourly refresh, with supply and trustlines read from Horizon like every other row. Its class is Crypto-Backed, from Ethena's own documentation. The issuer account sets no home_domain and Ethena publishes no Stellar address, so `issuerOfRecord` stays null with `issuerOfRecordCheck` not-named and a note on what identifies the asset: LayerZero's token metadata maps its contract to Ethena's USDe on Ethereum.",
		detail:
			"Read on 2026-11-23 from Horizon: USDE from this issuer held about 605,090 units, 37 trustlines; 14 other accounts issue a USDE and 26 others a USDe, so match on code and issuer, never the ticker. sUSDe (SUSDE, same issuer) is not added: it is the staked form of USDe, whose value in USDe rises as rewards accrue, a yield wrapper on an asset the list carries. ENA, Ethena's governance token, is not a stablecoin.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api"],
		version: "spec@1.9.158",
		type: "fixed",
		summary:
			"`/api/projects/search` (and the search_projects MCP tool, which calls it) now holds `category` and `scfAwarded` (and its older alias) on rows found by meaning, as it already did for `status` and `type`. When no keyword matched, the semantic fallback served its nearest neighbours whatever those two filters said while `meta.filters` echoed them: read on 2026-11-23, q=ethena&scfAwarded=true served 7 unawarded rows of 10, and q=ethena&category=Anchor served 9 rows of 10 outside Anchor. Every filter is now matched in the vector read itself, which reads a wider pool when a filter is set so a page still fills when matching rows exist, and is held again on every served row, including a canonical that replaces a merged shadow. `meta.counts.semantic` now counts the semantic rows actually served.",
	},
	{
		date: "2026-11-23",
		surfaces: ["skill"],
		type: "fixed",
		summary:
			"Correction to the entry below: naming the current SDF skills was itself a fixed list, and goes stale the same way. The Scout skill, its API reference and its examples now name no SDF skill list and no catalog count: `GET /api/skills?source=sdf` gives the current set and `.meta.counts.bySource` the totals; `smart-contracts` is the slug where an example needs one; an agent installs a skill with the entry's own `install` command, never a skills.stellar.org path built from the slug; and `/api/skills/{name}` is described as full SKILL.md content where the source ships one, metadata only otherwise. The Builders directory has no stated size: the `builders` entry in `GET /api/status` gives the current count (`.meta.counts.total` on `/api/builders` counts matches, not the directory). The skill is now read-only: both feedback operations moved to an opt-in companion, `references/feedback.md`, which says up front that it writes to stellarlight.xyz, and the skill, the API reference and the examples name neither. On `/api/skills`, SDF rows gave `homepage` (and `/api/skills/{name}` gave `url`) as `https://skills.stellar.org/skills/{name}/`, which answers 404; both are now the skill's SKILL.md, the page skills.stellar.org itself links.",
	},
	{
		date: "2026-11-23",
		surfaces: ["skill"],
		type: "fixed",
		summary:
			'The Scout skill names the current SDF skills (smart-contracts, dapp, assets, data, standards, agentic-payments, zk-proofs, cross-chain) instead of seven with a `soroban` slug that answers 404, and says the skills catalog mixes five sources whose live size `.meta.counts` gives. It no longer gives the Builders directory a fixed size ("in the dozens", "about 110"); it has a few hundred profiles and `.meta.counts.total` is the live count. The feedback write is set apart from the read-only guidance, since some hosts expose only reads: the endpoint table lists reads only, and `POST /api/feedback` is described once, as an optional write to skip where a host does not offer it.',
	},
	{
		date: "2026-11-23",
		surfaces: ["api"],
		version: "spec@1.9.157",
		type: "fixed",
		summary:
			"statusBasis `product-integration` no longer counts the test network. A stellar.toml whose NETWORK_PASSPHRASE is a test network's, a page naming horizon-testnet.stellar.org, or an RPC host that does not name Soroban mainnet was read as a product on Stellar; so was an SPA's index.html served at the stellar.toml path, because its markup says \"accounts\". The weekly product lane now re-reads its own stamps and moves a row whose cited stellar.toml it rejects on two reads to `unverified` with no source. That lane writes no status; a withdrawn row is then open to the weak-basis rules like any other row.",
		detail:
			"Read on 2026-11-23: of 820 Live rows, 72 served product-integration and 46 of those cited a stellar.toml. Six tomls declare the test network (slimepay, remi, microvault, sytemap, juntta, hedgepay), and none of the accounts they name exists on the public network. Of 16 citing a toml with no passphrase, 9 were HTML pages; the 7 real tomls stay evidence, because SEP-1 lets a public network toml omit the passphrase and 6 of them name an account that exists on the public network. A toml naming a Stellar service the product runs (a federation, transfer, KYC or web auth server) counts as well; a toml naming none is no evidence, and is not rejected. A read-only dry run of the lane on 2026-11-23 over 65 of its own stamps plans 15 withdrawals (the 6 test network tomls, 7 HTML pages and 2 tomls no longer served), 5 re-citations to the evidence found now, and 39 unchanged; 4 could not be read. A withdrawal needs two reads 30 seconds apart that agree, and a marker merely not found again never withdraws. Once withdrawn, the daily site-liveness lane may stamp `site-liveness` where the website answered, the Lumenloop sync may write its label (Live for every listed project) and stamp `source-inherited`, and the weak-basis liveness check may queue the row for a person. The SDK, address and passphrase markers do not name a network, so an app built only for the test network can still earn this basis.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api"],
		version: "spec@1.9.156",
		type: "fixed",
		summary:
			"Every SCF award a project row serves cites its SCF page and date. Peer served its copy of the Peer by HoneyCoin award (SCF #22 and #26, $145,000) with `scfSourceUrl` and `scfAsOf` null, the only one of 711 awarded rows read on 2026-11-23; after the next SCF sync it cites that page, as honey-coin does. The Round counts step of the SCF sync now fails on any awarded row with no SCF page or date; that step runs only when the sync is dispatched by hand to write (enrich-scf, execute), and no schedule or PR check runs it.",
		detail:
			"The SCF sync wrote only rows an SCF page joins, and that page joins honey-coin, so the reviewed shared claim on peer was never written. Which of the two rows carries the award is still an owner decision. Until then both rows serve it, so served sums of SCF funding (analyzeEcosystem totals and per-round shares, the clusters and analytics totals) include its $145,000 twice; only the round-count check counts it once. The sync writes peer's SCF record only, never the page's logo, description or links, which are honey-coin's. Rounds before SCF #45 are unchanged: on 2026-11-23, 20 of them are short of SCF's own round pages by 27 awards, the same 27 the check's reviewed baseline names (Draft rows, names no link confirms, projects with no row, and two awards with no project page). One of them is the Soroban Contract Source Verification Service page (SCF #44, $73,500), which no row carries.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api"],
		version: "spec@1.9.155",
		type: "changed",
		summary:
			"getStablecoins: `issuerOfRecordCheck` gains a new enum value, `could-not-read` (a client that checks the enum strictly must accept it), so `null` now means only that no read was ever tried. A row whose issuer-of-record read was tried and could not be made, with no named or not-named check stored, now carries `could-not-read` with the date of the latest try in `issuerOfRecordAsOf` and what failed in `issuerOfRecordNote`; it used to stay null in every field. A named or not-named check is still kept as it was when a later read fails. `issuerOfRecord` is documented as the organization the toml names, which is the legal issuer unless the issuer's own terms name another entity; `issuerOfRecordNote` then quotes those terms, and served wording names that entity as the issuer: verifyClaim contradicts a claim that the toml's organization issues the asset, and the asset page says the toml names it.",
		detail:
			"Counted on 2026-11-23 against the 37 live rows: the change reaches two rows, and only when the six-hourly stablecoin refresh next runs. BRLT (Settle Network, issuer GCHQ3F2B...): the account's home_domain, sep.stablex.cloud, did not resolve in DNS on 2026-11-23, so its five issuer-of-record fields were all null. It will carry `could-not-read`, dated, with a note that the stellar.toml at pubnet-sep.latamex.com names Relay Tech Services Ltd and lists the account as the BRLT issuer, while the account's home_domain does not point there, so the link is not confirmed from the account side; `issuerOfRecord` stays null (stellar-raven sls-120). EURC (Circle, issuer GDHU6WRG...): `issuerOfRecord` stays Circle Internet Financial, LLC, the ORG_NAME of Circle's toml, and `issuerOfRecordNote` will quote Circle's EURC terms, read 2026-11-23, which say EURC is issued by Circle Internet Financial Europe SAS and that Circle Internet Financial, LLC acts as a reseller (stellar-raven sls-119). verifyClaim then supports \"EURC is issued by Circle Internet Financial Europe SAS\" from that note and contradicts \"EURC is issued by Circle Internet Financial, LLC\" (it supported it before), and the EURC page says it is issued by Circle Internet Financial Europe SAS per its issuer's own terms, with the toml naming the LLC. USDC and MGUSD wording is unchanged. Circle's USDC terms, read the same day, name Circle Internet Financial, LLC as USDC's issuer, so the USDC row is unchanged. In the same count, 3 other reads failed from one machine (PYUSD answered HTTP 403, and two rows on api.anclap.com could not be fetched); each has a stored named check, which stays as it was.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api", "skill"],
		version: "spec@1.9.154",
		type: "fixed",
		summary:
			"A Live status no longer reads as plainly Live when the row's own `availabilityCheck` found no product after the label was observed (stellar-raven sls-121). `statusChecks` gains a third check, `availability-check`, on every row that serves an `availabilityCheck`: hit when its result is none-found and it is newer than the label's reading of the product, clear when a human-verified or onchain-activity label was observed on the check's day or later, could-not-check when the check could not read a source or carries no date. A hit on a Live row adds `statusCaveat` and halves `statusConfidence`, as the DefiLlama checks do; the status itself never moves. The same caveat now reaches verifyClaim type=live, resolveProject (`evidence.statusCaveat`, new), compact searchProjects rows (`statusCaveat`, new in the compact key list) and the project page.",
		detail:
			"Measured on 2026-11-23 over the 1,012 public rows (status Live 820, Development 58, Pre-Release 16, Inactive 118): 10 rows serve an `availabilityCheck`, all of type Wallet, and each gains an availability-check entry. Six are Live with a hit and gain the caveat: spatium, freelii and bebop (statusBasis source-inherited, statusAsOf 2026-08-19), sentit and elsa (site-liveness, 2026-08-17), each with a none-found check of 2026-11-11, and ben-wallet. Only a human-verified or onchain-activity basis dates a reading of the product itself, so only such a label observed on the check's day or later clears it. Every other basis reads something else: site-liveness that a page answered (sentit.io and elsa.care still answer, and the liveness lane can stamp that basis on a later date), product-integration a page's references, operator-announcement the operator's word, repo-activity and package-release code, source-inherited and unverified nothing. A later date on one of those does not make the label newer than the check: ben-wallet's statusAsOf (2026-11-12) is after its check, but its basis is unverified, and that date records the day a third-party-host basis was withdrawn. Three non-Live rows hit without a caveat (two Development, one Inactive), and one Live row's check could not read a source, which changes nothing. `statusChecks` was present only on DefiLlama-linked rows (20 on 2026-11-23); it is now also present on rows that serve an `availabilityCheck`. No status, statusAsOf or statusBasis is written by this change.",
	},
	{
		date: "2026-11-23",
		surfaces: ["api", "skill"],
		version: "spec@1.9.153",
		type: "added",
		summary:
			"searchResearch source 'sdf-org' gains seven SDF pages: the 2026 strategy (stellar.org/foundation/strategy), the product roadmap (stellar.org/foundation/roadmap, which still shows 2025; its title says so), the north stars, the code of conduct, the next-gen education page, the service-provider directory (stellar.org/ecosystem/service-providers) and the community page with its FAQ (stellar.org/community, e.g. SDF cannot recover funds sent without a memo).",
		detail:
			"The sdf-org page list had been written from the questions of one earlier finding, not from SDF's own /foundation/ section, so the strategy and roadmap pages were never listed. Every /foundation/ page in the stellar.org sitemap of 2026-11-22 is now listed except careers (job listings) and the previous-mandate address (the same document as /foundation/mandate/2017). Each page carries verbatim phrases checked on the live page on 2026-11-22; the daily coverage check reds if a page or phrase goes missing, and the strategy and roadmap phrases pin the year each page shows. These pages state no date, so their rows carry no publishedAt. The community page's list of newest blog posts is left out, so it does not change the page's rows each time SDF posts. The `source` description and the searchResearch use-when line now list these pages. Rows arrive with the next research-corpus refresh after deploy.",
	},
	{
		date: "2026-11-22",
		surfaces: ["api", "mcp", "skill"],
		version: "spec@1.9.152",
		type: "added",
		summary:
			"searchResearch gains the source `slp`: the Stellar Limits Proposals in limits/ of stellar/stellar-protocol, the repository the `cap` and `sep` sources already read. SLPs record the network configuration votes: Soroban resource limit changes, and the two uses of Quorum Freeze (CAP-0077) on Mainnet, SLP-0006 for the YieldBlox exploit accounts and SLP-0008 for the Mercado Bitcoin exploit account. The CAP describes the mechanism; only these say validators used it (stellar-raven sls-118). Every row opens with the proposal's number, title, status and creation date from its preamble, carries the preamble's date as `publishedAt` (Created, or Updated where a proposal states one, as for SEPs), and links the proposal file. A query naming a proposal (SLP-0006, slp 6) pins that proposal's rows above vector order, as CAP and SEP numbers already do; a query naming several ids now reads each one missing from the candidate pool on its own (up to five), so CAP-0077 SLP-0006 serves both. `slp` rows can join the recency supplement, since each is dated. The search_research MCP tool takes `slp` from its next release.",
		detail:
			"The source holds no documents until the corpus refresh runs on the new ingest (scripts/ingest-slps.ts, daily at 06:00 UTC); until then source=slp answers an empty page with meta.sourceEmpty true. A dry run on 2026-11-22 read eight proposals, SLP-0001 to SLP-0008, all Final, created 2024-12-04 to 2026-11-02, as 55 chunks. The refresh re-plans the source after each run like the others, so an ingest that dies mid-run reds its Idempotence step, or is named there as not re-planned when GitHub cannot be read. Ranking weighs `slp` like `cap`: canonical, and not decaying with age.",
	},
	{
		date: "2026-11-22",
		surfaces: ["api"],
		version: "spec@1.9.151",
		type: "changed",
		summary:
			"On-chain readings come from new sources and lose the fields no free source can supply. The explorer they were read from put its API behind a payment on 2026-11-06, and every row had been frozen at its 2026-11-03 reading. Removed from searchProjects `onchain`: `assetPayments`, `assetPaymentsAmount`, `assetPaymentsDelta`, `assetTrades`, and per contract `events`, `eventsDelta`, `subinvocations`, `subinvocationsDelta`, `storageEntries`. Removed from the usage rollup (`codeInUse` on searchRepos, listContracts and hackathonBrief; `usage` on getRepoTrust and hackathonBrief): `events`, `eventsDelta`, `subinvocations`, `subinvocationsDelta`. Added: per contract `lastEventAt`, `activeLedgers`, `ttlState`; per asset `assetLastMovedAt`; in the rollup `activeLedgers` and `lastEventAt`. `assetHolders` now counts accounts that hold a balance and leaves out contracts that hold one.",
		detail:
			"Sources: Horizon's asset record for `assetSupply` and `assetTrustlines`; Stellar Index (api.stellarindex.io) for `assetHolders` and for each contract's newest event, its count of ledgers with an event and its TTL state; the Soroban RPC and GitHub's build attestations for `verifiedRepo`. Checked on 2026-11-22 against the 41 frozen rows (27 assets, 68 contracts): Horizon's supply is the sum of the balances the ledger holds outside the issuer, and it is within 1 percent of the explorer's last figure on 18 of the 27 assets. The larger moves since are real mints and burns (BENJI, GYEN, ZUSD). On VCHF it reads 2,974 where the explorer read 7,292 with no movement in between: the explorer's figure was not a balance sum, so `assetSupply` is not one continuous series there. Trustline counts continue the old series. `assetHolders` steps down where contracts hold the asset, because the explorer counted them and the index counts accounts: KALE read 13,411 and reads 10,118. `assetHoldersDelta` is null on the first reading from the new source, since a difference across two definitions is not a change in holders. What an event can prove: the index's newest event agreed with the explorer's event counter on 63 of 63 comparable contracts, 13 of the 68 were used that week by sub-calls alone with no event (one took 20 million calls), and for 2 contracts the explorer had counted a few events (17 and 4) where the index holds none, so `lastEventAt` proves use on its date and a null or old value does not prove disuse. The lanes that award the onchain-activity status basis take a dated movement or event as evidence and stamp `statusAsOf` with that date; a strong basis is never re-dated backwards. The tvl-zero-onchain-quiet status check now reads `lastEventAt`: it hits on a $0 DefiLlama TVL with no event from any tracked contract for 60 days, says so in those words, answers could-not-check when a tracked contract has no event on record or the on-chain reading is older than 14 days, and no longer waits for 60 days of its own weekly readings. `verifiedRepo` now means the deployed WASM names the repo in its build metadata and GitHub lists a build attestation for it there; nine contracts carry both. Two contracts the explorer had validated (Blend's v1 pool factory and backstop) were built without such metadata, so nothing can re-check them: a hand-verified seed keeps their repo, and says what names it (the repo's v1 release files have the byte length of the deployed code). Where a contract's code cannot be read (one archived on chain may leave the live ledger state), the repo the row already holds is kept. A repo counts in the rollup only where the WASM is attested to it, the code scan proved its own source defines the contract, or a seed names it; a docs or frontend repo that names its team's contract does not. `createdAt` is kept from the reading that first recorded it, because the index's first code version is later than the recorded creation on 6 of 64 contracts; a contract joined after 2026-11-03 has null. Rows keep their 2026-11-03 reading, with `source` naming the explorer and null in the new fields, until the weekly refresh runs on the new sources.",
	},
	{
		date: "2026-11-13",
		surfaces: ["api"],
		version: "spec@1.9.150",
		type: "added",
		summary:
			"searchProjects `availability` rows gain `sourceUrl`: the URL that was read on `checkedAt`. On 2026-11-12 type=Wallet served 12 unavailable platform facts, and 9 of them had `storeUrl` null and no other URL, so the row did not point to what had been checked (stellar-raven sls-033). `storeUrl` stays null for a listing that is gone or not out yet; `sourceUrl` then names the store listing or operator page that was read. A row with a `storeUrl` serves that `storeUrl` as its `sourceUrl` unless a separate page was recorded. Until the curation lane runs, the 9 rows serve `sourceUrl` null. Once it has run, 7 of the 9 will stay unavailable and carry the URL fetched on 2026-11-13, with what it returned in `note`; the other two, Lumexo and Empowch on Android, will be available with a `storeUrl`; and Cypher's three unavailable rows will carry an operator page as `sourceUrl`: its termination notice on the iOS and Android rows, its home page on the web row.",
		detail:
			"What was fetched on 2026-11-13, from one machine, each with its raw HTTP status. xBull: the App Store listing (apps.apple.com/us/app/xbull-wallet/id6705122563) and the Google Play listing (app.xbull.mobile) that xbull.app linked when archived on 2025-06-19 both returned 404. Scopuly: the App Store link on scopuly.com (id1383402218) returned 404. Interstellar: the App Store link (id1437679072) and the Google Play link (cm.fintech.interstellar) on interstellar.exchange as archived on 2026-06-07 both returned 404. The OpenZeppelin privacy wallet: the testnet web app its README links (privacywallet.coderipper.xyz) returned 404 from its host. Lumexo: lumexo.io returned 200 and showed its App Store button as Coming Soon with no link, and its Google Play button linked play.google.com/store/apps/details?id=io.lumexo.wallet, which returned 200 (Lumexo TECH, updated 2026-11-05). Empowch: the Google Play link on empowch.com/fintech (com.app.bankey, listed as Empowch by Bankey LLC when archived on 2025-12-07) returned 404, while that developer account's page (play.google.com/store/apps/developer?id=Bankey+LLC) returned 200 and listed one app, Shaheen money (com.app.bankey.Shaheen, 200, updated 2026-11-11, developer contact at empowch.com). Shaheen money is also the name of the App Store listing that empowch.com's iOS link redirects to, which the Empowch iOS row already counts. Cypher: cypherhq.io/notice-of-termination returned 200 and names the mobile application; cypherhq.io returned 200 and its timeline names the dApp. For the three App Store ids, Apple's lookup returned no result for 26 storefront country codes. The three Google Play ids that returned 404 (app.xbull.mobile, cm.fintech.interstellar, com.app.bankey) also returned 404 with the gl country parameter set to each of 8 countries, which is a request parameter and not a request from those countries. The same requests returned 200 for listings that are up. After the curation run: the 7 rows that stay unavailable (xBull iOS and Android, Scopuly iOS, Lumexo iOS, the OpenZeppelin privacy wallet's web app, Interstellar iOS and Android) will carry the fetched URL as `sourceUrl`, lumexo.io for Lumexo iOS; Lumexo Android will carry its Google Play listing as `storeUrl`; Empowch Android will carry the Shaheen money listing as `storeUrl` and the developer account's page as `sourceUrl`, because empowch.com does not link the new listing; these 9 rows will be dated 2026-11-13 in `checkedAt`; and Cypher's three rows will keep their `storeUrl` and `checkedAt` and gain a `sourceUrl`: the notice on the iOS and Android rows, the home page on the web row. A null `sourceUrl` means the row was recorded with no URL: a gap in our record, never a statement about the product. The nightly completeness sweep reports a row with neither URL, in any state, on every project row it reads, and a test fails on one in the curated data.",
	},
	{
		date: "2026-11-13",
		surfaces: ["api"],
		version: "spec@1.9.149",
		type: "changed",
		summary:
			"A repo's `repoScore` and `repoScoreLabel` can now be recomputed for named repos only. searchRepos ranks by them, and the regrade lane that writes them used to run over every row or none: it now takes a list of owner/repo names and grades just those, with the same code as the full pass, and reads back every write. Its first use is the 38 repos that enrich-repos unlinked on 2026-11-13 from projects that no longer list them: their stored grades still counted the old project's SCF award or prominence. Planned from the public rows on 2026-11-13, a run over them lowers 27 scores by 1 to 12 points (12 of them because the old project no longer counts, 15 by time only, commit and release age, since the last full regrade), and no label changes. The scores change when that run is dispatched, not with this release. No schema change.",
		detail:
			"The full regrade is not run by this release. It would move 6,351 of 13,868 rows, mostly by 1 or 2 points, because nothing grades a row between manual regrades (replayed on the public rows on 2026-11-13; the lane's own dry run printed 6,339 shortly before, while a code scan was still writing). 4,556 moves are time only (commit and release age), about 1,360 are rows whose archive flag, stars, SDK pin or code scan changed after the last full regrade on 2026-09-15 through lanes that do not grade, and 425 are builder-owned repos added since then, which are created with no grade and stored as 0. Replayed on 20 real queries against the live ranking (matching it exactly before), the full regrade changes the top 10 of 13 of them: 12 repos enter, 12 leave, no first or second result changes, and one third result does.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.148",
		type: "fixed",
		summary:
			"The repo pass no longer follows a GitHub redirect into another owner's empty repo and serves it as a project's code. Three claimed paths now redirect to repos in other accounts, created after the projects' work and holding no code: scalemote/flow (Planet Pay) to Moon-Launch/flow, yk-labs-dev/soroban-cli-gui (Sora) to web3-antivirus/soroban-cli-gui and orbit-cdp/hermes (the Hermes row folded into Zenex) to Moon-Launch/hermes. Web3 Antivirus's GitHub link, github.com/web3-antivirus, now reaches a personal account holding none of its code. Once the curation and prune lanes run, the four projects stop linking those paths and the 10 repo rows that came through them (Moon-Launch/flow, orbit-cdp/hermes and the 8 web3-antivirus repos) leave searchRepos, explainRepo, the trust report and searchProjects' `repos`. No schema change.",
		detail:
			"A redirect to a different owner is refused when the repo it lands on has no language GitHub detects and at most 5 commits on its default branch; a transfer or rename keeps a repo's files and history. Measured on 2026-11-12 over 1,731 claimed paths (project claims, stored repo rows and hackathon build links) and the 2,421 repos of that day's repo pass, org fan-out included: 74 redirect to another owner, and the rule refuses the 3 above and follows the other 71, among them a move with no detected language and 26 commits and ten with 5 commits or fewer that hold code. A refused claim writes nothing, is listed at the end of each run until curation removes it, and does not count as a claim on the row it led to, so the unlink pass (spec 1.9.144) lists that row as unclaimed and an opt-in unlink dispatch clears its project link even before the prune. A redirect to another owner whose language or commit count GitHub left out of its answer is not judged: the claim is skipped for that run with nothing written and counted as could-not-check, and the unlink pass abstains for the run. Each run lists its refusals in the run's summary and annotations; each executed full run also records them in improvements/audits/repo-redirects-latest.json, which the improvement ledger reads, carrying forward a refusal whose claim that run could not read so an unread claim never closes a finding. The repo pass also skips a repo on the denied list under its claimed or its new name. No replacement repo is linked for any of the four projects.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.147",
		type: "fixed",
		summary:
			"getQualityReport's `consumerFindings` counts the findings stellar-raven retired. Their improvements folder is an active queue: a record they retire is deleted from it, with a receipt in their improvements/resolved.json, and only the folder was read, so the report listed 4 records where Raven had filed 114 against us. Read on 2026-11-12: 110 retired, 3 reported-upstream, 1 declined-upstream; the report built from that reading ships with this release and is refreshed daily by the quality lane. A new `retired` array lists each retired record compactly (`id`, `retired`: the date on their receipt, `retiredBy`: the PR or commit in their repository that deleted it), `counts.retired` is its length, and `total` includes it. The status comes only from their receipt, never from our side. `records` keeps the active records, and `ourResponse` is scored over those only.",
		detail:
			"The retired list is compact because this report is served whole: with each retired record's title and source URL, `consumerFindings` grew from 3,029 to 74,109 bytes and the response from 128,895 to 199,975; compact, they are 18,501 and 144,370 (measured through the route on 2026-11-12). A report built before this release has no `retired` and no `counts.retired`. The north-star series gains its 2026-11-08 point (2,280 of 2,280), appended by the fixed path: the append now runs in the weekly evidence job right after it commits the run it reads, where it used to run about two hours earlier and read the previous week's run; a date already in the series is never appended again. The SCF coverage row is refreshed weekly instead of monthly, inside its 10-day window. The consumption, scripts types and answer dating rows, last measured by hand on 2026-09-14, are measured on Monday and Thursday: their `cadence` is the new value twice-weekly, which goes stale after 7 days. A run that could not measure commits nothing, so its row ages to stale rather than passing.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.146",
		type: "fixed",
		summary:
			"SCF awards from rounds before #45 reach the rows they belong to, and awards copied from another project's SCF page are removed, once the curation and SCF lanes run. The SCF sync now reads SCF's round pages on every run and the project page of each awardee outside SCF's 531-row listing, and joins each page by a reviewed entry or by a name that a shared site or GitHub owner confirms; a name alone joins nothing. Planned from the live sources on 2026-11-12: 82 rows gain an SCF award (scfAwarded true, scfAwardedRounds, scfRoundAwards, scfTotalAwardedUSD, with scfSourceUrl and scfAsOf; 79 of them served, 3 hidden Draft rows), five gain rounds (Gateway.fm #44, Unstoppable Wallet #42, Obsrvr #35 for Flow, StellarPay #2, OCTO #28), 102 round awards in all across 36 rounds, and 4 are removed, so scfAwarded=true search answers 711 rows where it answered 635. StellarPay no longer serves SCF #30 and $148,400: both came from the Arculus page, which the arculus row carries, and StellarPay's own page awards SCF #2 (amount not published) and marks #30 Not Awarded. No schema change.",
		detail:
			"Removed as copies of another project's page: STBL #22 (Catalyst's page) and Ankr #42 (Ibis's); each now reads scfAwarded false with scfBasis null, which means no SCF read is recorded for it, not that SCF never funded it. OCTO, a hidden row, trades Untangled's #41 for its own #28. Team Finance and TrustSwap are one project (both list team.finance, which TrustSwap Inc. runs, and SCF's page is titled TrustSwap: Team Finance): team-finance folds into trustswap (canonicalSlug, status Draft), which keeps the cited SCF #36 award, and a lookup of Team Finance folds to it. Peer keeps its uncited copy of the Peer by HoneyCoin award (#22, #26) beside honey-coin, the row that page joins, until the owner decides which row carries it. Passkey UI's SCF #44 page ($95,000) joins SoroPass: the page's awarded submission is titled SoroPass: Passkey SDK & UI Components, by the soropass row's GitHub owner. Seven rows that stored their SCF page without citing it now serve scfSourceUrl: Adamik, Solang, Greeppay, the Soroban RPC SDK, MUWP, Attest and Smilepay (SCF retitled its record PaySome.ai, same awards #10 and #37). Unalivio gains #16 ($82,390) and #29 ($49,300) beside its #32, total $150,165, and Comet, SStream, Wagelink and Unalivio, whose awards a person verified, now cite their SCF pages. The stored scf.lastAwardedRound is the highest round the page awards rather than SCF's lagging summary field: 10 already-awarded rows move (lobstr 17 to 22, okashi 20 to 24, solang 23 to 33, and xycloans from none to 13 among them), and reclaim, newly awarded, stores 36 rather than 21. A page total of 0 clears a stored total only when no award on the page carries an amount. Nebula's description is corrected to what its SCF page and repository say, a Soroban contract library, not a price-feed oracle grid, and its Oracle type goes (types [SDK]). StellarPay's lifecycle.note now cites its SCF record (SCF #2 Awarded, SCF #30 Not Awarded) in place of a line about other work. Per SCF's round pages, the rounds before #45 go from 34 short by 119 awards with 5 swapped citations to 20 short by 27 with none; the round-count check after each SCF sync now judges awards outside the listing by their own page. The 27 still uncarried are listed in the check's baseline: 1 SCF #44 page with no row (Soroban Contract Source Verification Service), awards on hidden Draft rows, names with no confirming link, early-round projects with no row, and 2 awards SCF lists with no project page.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.145",
		type: "fixed",
		summary:
			"One strong-basis list everywhere. /api/lifecycle's live-on-strong-evidence count (liveOnStrongEvidence; an internal route, not in the spec) no longer counts operator-announcement as strong evidence: read against the 2026-11-12 snapshot it is 387 of 937 launched, not 401 (SCF 235, not 246; non-SCF 152, not 155), because 14 Live rows rest only on the team's own announcement. The served report changes on the snapshot lane's next run, and its definition text no longer names an operator announcement. /api/quality's `rowQuality.strongBases` now serves all five strong bases; package-release was missing from it.",
		detail:
			"The strong bases are human-verified, onchain-activity, product-integration, repo-activity and package-release, the list `basisStrength` already described. The /quality gap matrix row for strongBasis said an operator announcement closes it; it now names the five strong bases and says an operator announcement does not (the artifact refreshes on the quality lane's next run). Every lane that awards a status basis now reads the same list. basis-from-repo did not protect package-release, so its scheduled run would have replaced kedgeway's package-release basis with repo-activity; basis-from-product did not protect repo-activity or package-release; basis-from-deployment did not protect package-release. basis-from-onchain still replaces repo-activity, package-release and product-integration with onchain-activity, and re-dates its own award, because the statusBasis description ranks onchain-activity above those three; it never touches human-verified. upgrade-basis-onchain now treats operator-announcement as weak, as basis-from-onchain already did, so a Live row resting on an announcement can earn onchain-activity from observed payments or TVL.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.144",
		type: "fixed",
		summary:
			"A repo that no project claims any more can now be unlinked from the project it was served under, by a manually dispatched repo pass. The repo pass only ever set a repo's project link, so a link outlived the claim behind it: stellar/moneygram-access-wallet-mvp, SDF's archived demo wallet, still sat under MoneyGram after MoneyGram stopped linking it. A repo is unlinked when it entered the index through a project link and no listed project names it (by repo, by a renamed or differently cased name, or through a GitHub org the project still links). Claims made only by a Draft project or by a duplicate row folded into another project do not count. An unlinked repo's `project` on searchRepos and in codeReferences becomes null, its `scfAwarded` and `hackathonWinner`, which came from that project, become false, a `kind` of application that rested on the link (`kindBasis` projectSlug) reads code or hackathon instead, and the project's `repos` on searchProjects, getLeaderboard and the project page drop it. Every repo pass lists these repos; scheduled passes only list them until the unlink is promoted to them. Before the first unlink, curation claims 13 repos that would otherwise go: 7 of Normal's own repos that only its folded duplicate normal-finance named, DeFindex's SDK, vault rescue tools and integration tutorial (the SDK is served as defindex-io/defindex-sdk, where GitHub moved it), and three RaumFi DEX repos for raum-network that only the Draft row raumfi named. Predicted for the first unlink from the public repos and projects data on 2026-11-12: 38 repos on 13 projects, 33 of them claimed only by Draft or folded duplicate rows, and 13 of the 38 now serve `scfAwarded` true. No schema change.",
		detail:
			"Kept linked: every repo a project names, the canonical row of a name GitHub resolves through a rename, and a repo in a GitHub org its project still links, whether or not that pass refreshed it (2,181 rows on 2026-11-12). Never touched: repos indexed from Electric Capital's taxonomy or because a tracked builder owns them. A pass unlinks nothing when it is pinned to one repo, when any GitHub read it needed failed (an org listing, or a repo lookup GitHub could not answer), or when it would unlink more than 75 repos, which fails the pass for review, opted in or not. Each unlink records the project, date and reason on the row, drops a knowledge note citing the project's audits if the row carries one, and is read back after the write. A repo GitHub could not be read for (a partial response) no longer counts as a repo GitHub answered not found. The stored repoScore keeps its former project's standing until the regrade lane next runs (manual dispatch).",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.143",
		type: "fixed",
		summary:
			"Once the curation lane runs, 21 Inactive searchProjects rows with no record of a launch stop claiming `lifecycle.wasLive`, and /api/lifecycle counts 916 launched projects, not 937 (SCF 577, not 582; non-SCF 339, not 355; read against the 2026-11-12 snapshot). Each carried the flag only because an entry had retired it from a Live label.",
		detail:
			"All 104 Inactive rows whose flag came from a Live to Inactive retirement were checked against the Wayback Machine across every host of each domain, GitHub by product name across organisations, Horizon, Soroban RPC, DefiLlama, store listings and the operators' own pages. 43 have a launch on record and keep the flag. 21 have none: sites that only ever read coming soon, waitlist or under construction, products whose code runs on testnet only with no other launched product, or footprints that are gone everywhere; their entries now say so. 40 are left as stored: 14 for the owner to decide, mostly products that launched with no Stellar tie found, and 26 whose evidence could not be read. The curation pass also skipped a status stamp already in sync, and a stamp held for a weaker basis, without writing its wasLive verdict; two of the 21 are such stamps, and both paths now write it. Soroban Learn's lifecycle note said its course never shipped a live site; it now says what the Wayback Machine shows, a public learning app captured on 2023-11-28 and 2024-05-23 and a forum served until 2025-04.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.142",
		type: "fixed",
		summary:
			"Rows that shared a site, a repo or a GitHub account are resolved once the curation lane runs, each from the project's own site, repo and SCF page. Eight duplicates fold into their canonical row (`canonicalSlug`, status Draft): safu-protocol into safu, cryptix into stellar-token-launchpad, net-sdk into net-stellar-sdk, ios-mac-stellar-sdk into ios-stellar-sdk, lusty-finance into lusty, autowhale into renesis (Autowhale's new name), stellar-vrf into vrf-soroban and soroban-elk into stellar-command-insights; where only the folded row held the SCF award (safu-protocol, net-sdk, lusty-finance, autowhale) the award record moves with it. vrf-soroban becomes Live: its VRF contract runs on Stellar mainnet. Seven pairs stay two products and lose the link one row took from the other. inferera is renamed soroban-ret, the Soroban decompiler its SCF #41 award funded. kedgeway, a Stellar SDK drift checker (CLI, GitHub Action, MCP server), is added as Live on package-release. No schema change.",
		detail:
			"Kept apart: estrela and allbridge (Estrela is Allbridge's Soroban stablecoin AMM, its link moves from the bridge's SDK to allbridge-io/dex-soroban-contracts), inference and soroban-ret (Inference now links inference-lang.org), octarine and mystic, chaincerts and chaincred (ChainCred links its own repo), catalyst and chef (Catalyst links no repo), rampmedaddy and wellspring (Wellspring stops claiming RampMeDaddy's frontend) and pakananet and stellar-razor-and-blazor-suite (Pakana.Net links no repo: its company's org holds none of its own). MoneyGram no longer links SDF's archived demo wallet; MoneyGram publishes no Stellar repo. Pretium links its own MCP server repo instead of an individual's account. theahaco/attest-contract, now stellar-registry/actions, moves from the-aha-company to stellar-registry on the next repo pass, and Allbridge Core's SDK from estrela to allbridge. vrf-soroban's `statusBasis` is human-verified, dated 2026-11-12: contract CAW6KECQMHRTX2GS3JVHWBMOB5JNNOHNOCE635RQS4SWJ72YF56EUPRX exists on mainnet, deployed 2026-09-24, with its oracle's latest fulfill on 2026-10-18 cited as `statusSourceUrl`. soroban-ret's basis becomes package-release (crates.io 0.0.4, 2026-07-26). stellar-command-insights links the app its SCF page names. Estrela's and Mystic's `statusBasis` become unverified with a null `statusSourceUrl`, statuses unchanged: Estrela's rested on the bridge SDK's commits and Mystic's on Octarine's repo. Counts: the eight folded rows leave search and every listed count (six Live, two Development), kedgeway adds one Live row, and vrf-soroban moves from Development to Live.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api", "skill"],
		version: "spec@1.9.141",
		type: "added",
		summary:
			"analyzeEcosystem's toolchain block serves dated SDK facts, so a drift checker reads them instead of inferring them from the capped deprecatedRepos sample. `toolchain.advisories`: 8 security advisories on 6 Stellar SDK packages, each with GHSA and CVE ids, severity, affected ranges verbatim, first patched version and published date, and `alsoAffects`: the soroban-sdk releases whose dependency tree reaches an affected version of the crate the advisory names, read from the crates.io index up to 4 hops, each with its `path`, `pin` and `appliesTo` (the soroban-sdk-macros, soroban-env-host, stellar-strkey and both stellar-xdr advisories reach soroban-sdk users this way; soroban-sdk 29.0.1 reaches stellar-xdr 28.0.0 through soroban-env-host and soroban-env-common). `toolchain.packages`: 16 packages on crates.io, npm and JSR with status (4 deprecated by npm, soroban-cli and @stellar/freighter-api renamed, the Wallets Kit's npm scope moved to JSR), `statusScope`, replacement, the publisher's words and yanked versions. `toolchain.idioms`: 10 deprecated code patterns with replacement, a per-line regex, the first release they apply from and the source. `toolchain.adoption`: repos per soroban-sdk and @stellar/stellar-sdk major. Every row carries its source URL and `asOf`; the operation description is unchanged.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api", "skill"],
		version: "spec@1.9.140",
		type: "fixed",
		summary:
			"analyzeEcosystem's toolchain block counts each SDK line apart. Its deprecated count is Rust OR JavaScript: on 2026-11-12 it served 1,284 deprecated of 5,865 repos under a basis that called it a soroban-sdk status. Recomputed from the stored versions, 1,285 are deprecated on either line: 404 pin a deprecated soroban-sdk, and 881 pin a soroban-sdk that is not deprecated (824 supported, 25 current, 32 unreadable) and are deprecated only through their JavaScript Stellar dependency. New: bySorobanSdkStatus and byJsSdkStatus, deprecationRule (the floors and package list behind every deprecated status, with the tables' dates), and on each deprecatedRepos row stellarJsDep, sorobanSdkStatus, jsSdkStatus and deprecatedBy (soroban-sdk, js-sdk or both). The capped deprecatedRepos sample now lists rows deprecated on the soroban-sdk line first. byVersionStatus and deprecatedTotal keep their combined meaning, now described as such.",
		detail:
			"The soroban-sdk table (as of 2026-08-11, stopping at major 27) is refreshed to 2026-11-12: soroban-sdk 28 targets Protocol 28 and 29 targets Protocol 29, and LATEST_PROTOCOL is 29, the protocol mainnet runs; repo rows on those majors now serve targetProtocol 28 and 29 (null before), with protocolCaps empty for 29, which introduced no CAPs. Measured over all 5,865 scanned repos read from the live index on 2026-11-12, with the old table and then the new one: on a deprecated soroban-sdk, 404 before and 404 after (the floor stays at major 21, so the refresh moves no repo into or out of deprecated); on the current soroban-sdk, 224 before (27, 28 and 29 all read current, the last two only as newer than the table) and 45 after (29 only). The JavaScript table adds soroban-client, which its npm publisher marks deprecated (8 repos): JS deprecated 1,033 before and 1,041 after, either line 1,285 and 1,291 (the stored count served 1,284; one row's stored status predated its JS read). The block covers repos carrying a soroban-sdk version; scanned repos whose scan found only a JavaScript or other-language dependency are not in it, so byJsSdkStatus is not an ecosystem-wide JavaScript count. These statuses, on this block, on searchRepos codeVerified (and projects/search codeReferences) and on explainRepo codeVerified, are now read at request time from each repo's stored versions through the deployed table, so a table change no longer waits for a backfill; those surfaces also gain sorobanSdkStatus, stellarJsDep and jsSdkStatus, and versionStatus is described as the combined status it always was. The sample order matters to consumers that read versions out of it: in store order 36 of the 50 rows were JS-only, carrying soroban-sdk 21 to 29, so a version list built from it named supported majors (27 among them) as deprecated; with 404 repos deprecated on the soroban-sdk line, the 50 rows now carry majors below 21 only. Build no version list from the sample: apply deprecationRule. explainRepo's scan answer put the combined status beside the soroban-sdk version ('built on soroban-sdk 26 (deprecated)'); it now gives the soroban-sdk's own status and names a deprecated JS dependency apart. stellarJsDep is null when the scanner stored a non-JS marker there (rust-infra:cargo.toml and others, 343 repos). Our floors (soroban-sdk 21, @stellar/stellar-sdk 14) admit more majors than the publishers support (soroban-sdk its two newest majors, 28 and 29; JS v17, and v16 until March 2027), so supported is not a publisher support claim. A re-scan also lowers codeDepth a little for repos on soroban-sdk 27 and 28, because the scanner credits a current soroban-sdk and those majors now read supported. A nightly check now compares the table with crates.io, the Horizon mainnet root and npm and goes red when upstream moves past it; the table's comment had promised such a check since 2026-07-04, and none existed.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.139",
		type: "fixed",
		summary:
			"Evidence read from a page on somebody else's host no longer backs a status, and an RWA registry row lends a `deployment` only when its link to the project holds both ways. Once the curation lane runs, 37 Live or Development rows stop resting on such a page: 35 serve `statusBasis` unverified with a null `statusSourceUrl` and a dated `lifecycle` note, sentora serves operator-announcement (its own launch post) and x402 serves package-release (@x402/stellar 2.30.0 on npm, 2026-11-04). No status changes. Five projects' `deployment` reads unknown and Spiko's rests on its own docs; PYUSD, USDM1 and EURC are re-read and now hold both ways.",
		detail:
			"A page on a host the project does not own (a code host, the SCF project page, a link-in-bio page, a docs, blog or notes host, a social or video profile, a package registry, a hackathon page) yields no evidence about the product: the liveness lane awards no site-liveness for a website there, the product probe reads neither its page nor the toml at its origin, and the operator-toml chain reads no toml there. Hosting platforms such as vercel.app and github.io are not on that list, since a site deployed there is the product, and neither are SDF's own product hosts under stellar.org. Of the 37 rows, 36 sat on a host on that list (GitHub 24, YouTube 5, GitBook 2, and one each on Linktree, Discord, npm, Medium and communityfund.stellar.org, where lumenshade's product-integration was the fund's own sample toml). The 37th, stellar-qt-sdk, cited a thread on galactictalk.org, a forum another directory project runs, and is corrected on its own. A registry row lends a deployment only at verificationLevel toml-bidirectional: the issuer's Horizon home_domain names a domain whose stellar.toml lists the issuer and declares the asset. Read again on 2026-11-12, three rows hold both ways and move to toml-bidirectional, with that toml as their evidence and a new issuer coverage entry: PYUSD (token-metadata.paxos.com, which answered 403 when the row was first verified), USDM1 (usdm1.com; its issuer set no home_domain then) and EURC (circle.com). So pyusd keeps its mainnet `deployment`, now citing the Paxos toml dated 2026-11-12; `productsCoverage` becomes complete for pyusd, usdm1 and circle (Circle's EURC issuer was its unreconciled one); and the registry's `registryAsOf` is 2026-11-12. The rest are not shown to hold: rivool-finance's issuer names lobstr.co, whose toml lists neither the issuer nor its assets; the accounts that deployed centrifuge's and liqvidxyz's tokens set no home_domain; stablecorp's home_domain toml answers 404; and matrixdock's rows are contract-metadata, whose deployer names www.matrixdock.com, a toml that could not be read. Their rows still serve in `products` with their `verificationLevel`, and their `deployment` becomes unknown; `supportedNetworks` becomes null for centrifuge, matrixdock and stablecorp, whose `networksBasis` was deployment. Spiko's deployment rested on its contract-metadata rows; once the deployment pass runs it rests on Spiko's own docs instead (docs.spiko.io lists its nine Stellar token contracts, each a registry row the mainnet ledger holds), as human-verified dated 2026-11-12. /api/rwa's methodology no longer ranks the levels strongest first, and the nightly registry reconcile names any row, tracked issuer or not, that the toml at its issuer's own home_domain now declares below toml-bidirectional. A curated status entry no longer overwrites a different strong basis a lane earned unless a person stands behind it, and the lumenloop sync no longer stamps its own provenance over a basis such an entry wrote; 27 of the 35 unverified rows are in that feed. Swept on 2026-11-12 over the seven categories of /api/projects/search (1,020 rows), every stored project (1,156) and /api/rwa (113 rows).",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.138",
		type: "fixed",
		summary:
			"searchProjects and getLeaderboard rows no longer list a repo marked gone (GitHub answered 404 to the gone-repos probe; scanState `gone`). It leaves searchProjects' `repos`, as it already left searchRepos and codeReferences, and still counts toward `lastActivityAt` and audit drift. getLeaderboard moves it from `repos` to a new `goneRepos` list and keeps it in every number, so `repoCount` equals the two lists' lengths summed; the CSV appends a gone_repos column. A repo going private is not the project stopping, so nothing is down-ranked.",
		detail:
			"Measured 2026-11-12 over the 1,020 listed projects: 2,542 project-linked repos, 82 of them 404 on GitHub across 47 projects, 55 of those cited in a row's top five `repos` on 37 projects. Only 24 of the 82 were marked gone, 12 of them among the 55 cited: those leave on deploy. The other 43 cited ones stay listed until the gone-repos execute marks them, because the probe read only rows at error or gone and 56 of the 82 sat at scanned. The probe's pool now adds every project-linked repo the weekly enrich pass has not refreshed for 8 days (774 rows, holding 79 of the 82; the other 3 were last refreshed 2026-11-07 and 2026-11-09); a stale stamp puts a row in the pool, and the GitHub read is the verdict. Marking a row gone stays an owner-dispatched execute. GitHub answers 404 for a private repo and a deleted one alike, so neither is a verdict on the project. The project page lists repos by the same rule.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.137",
		type: "fixed",
		summary:
			"`lifecycle.wasLive` is true only for a product that once reached Live: operating for users, not on testnet only. Once the curation lane runs, 24 searchProjects rows stop claiming it: 21 Development or Pre-Release rows whose Live label had been corrected, none with a record of a launch (Noether, Laina, AXIS and XCCY run on testnet only), and ICHI, Wombat and Cables, whose own notes say their Stellar products never shipped. A lifecycle note alone now reads as dated context, not a launch.",
		detail:
			"The curation pass took every entry that moved a row off a Live label as proof the product had launched, so correcting a wrong Live label to Development or Pre-Release wrote wasLive true. A sweep of all 1,020 listed rows on 2026-11-12 found 21 such rows. 18 carry a lifecycle note: 17 say the product runs on testnet only or is not on mainnet, sits behind a waitlist, has a network that has not launched, or has no Stellar product, and The Give Hub's says its app serves no campaigns or donations. The other three carry no note and rest on their curation entries' evidence: Helix's site says it is live on Canton Network, WarpDrive's own repository describes its milestone as preparation for bringing WarpDrive to Stellar, and DTCC's announcement expects its Stellar connection in H1 2027. A correction from Live to Development or Pre-Release now clears the flag and retiring a row from Live to Inactive still sets it, each written only while the row sits at the entry's status; any other entry leaves the stored value. An entry can state its own verdict, as the three Inactive entries now do and as a project that really launched and returned to development would. Helix, WarpDrive and DTCC carry no lifecycle note, so their `lifecycle` becomes null. No Live row carries wasLive true, so no status changes. The description of `lifecycle` said to narrate any record carrying it as used to be live, which also covered rows that only carry a note; it now says to narrate that only when wasLive is true.",
	},
	{
		date: "2026-11-12",
		surfaces: ["api"],
		version: "spec@1.9.136",
		type: "changed",
		summary:
			"getRfps serves SCF's two Q4 2026 briefs as open: Web and API Analytics for Stellar Ecosystem Projects, and XDR/CAP-Coverage Audit Tool and Indexer-Hardening Guide, which SCF's RFP Track page published on 2026-11-11. counts.open is 2, and meta.briefRoster gives that page as checked on 2026-11-12.",
		detail:
			"Each brief is restated from SCF's own text and linked to the commit-pinned page version that published it (scf-handbook 4cc1fae3, read 2026-11-12). The page marks each brief's budget section as for internal review only, so no budget is restated. The spec@1.9.122 entry's open brief count of 0 describes the page as read on 2026-11-04, before SCF published these.",
	},
	{
		date: "2026-11-11",
		surfaces: ["api", "skill"],
		version: "spec@1.9.135",
		type: "fixed",
		summary:
			"A contract a repo's README only cites is no longer served as that repo's contract. Every repo surface serves `mainnetContractBasis` beside `mainnetContractId`, with three new values: source-matched (the repo's own #[contractimpl] source defines at least half of the functions the deployed WASM exports, or all of them when it exports fewer than four), sibling-matched (a repo under the same GitHub owner that it points to does) and cited (neither does; usually a contract the repo calls). A cited id leaves /api/contracts, its trust report signals cites-contract-id, and explain no longer calls it the repo's deployment.",
		detail:
			"No row moves on deploy: published, the basis stored before this version, now means not judged yet, and it and a missing basis are served exactly as before, so /api/contracts still serves 135 rows. A rescan (scan-repo-code --with-contract re-judges every row holding an id) moves a row to self-validated, source-matched, sibling-matched or cited where it can decide, and leaves it published where it cannot: a repo it points to is private or gone, a submodule's target cannot be read, or the contract's trait impls take the trait's default functions. A source read that was not whole (an unreadable file, a truncated tree) is a check that did not run and keeps the stored basis. Run read-only over the 135 rows the rescan leaves 115 rows on /api/contracts and judges 109 of 110 owners as theirs, every one of the 18 consumers cited, and 2 copies of an owner's source as owners (precision 0.98, recall 0.99). All 135 were labelled by hand on 2026-11-11: 111 owners, 18 consumers, 3 forks or copies, 3 unclear. Consumers held the SushiSwap V3 factory (reflector-network/reflector-stellar-connector, a config default), Soroswap's factory (lumenmap/lumenmap), two Blend pools (six repos) and the KALE farm contract. A sibling is found only where the repo points: the WASM's SEP-55 source_repo, a git submodule, or a README link, under the same GitHub owner; a fork defines nothing of its own, and an id whose build is attested to another owner's repo is cited. The source read takes a trait impl named by a path, with generics or with attribute arguments, the way a SEP-41 token implements its interface, and leaves out test code, inline test modules and mock contracts; a WASM exporting fewer than four functions matches only when the source defines all of them. A rescan keeps a cited id with its basis instead of dropping it, and judges the id a repo holds wherever its README still names it. The deployment pass counts a repo's contract id as mainnet-contract-join evidence only when it is not judged cited, and retracts to unknown a stored join claim whose source repo's id is judged cited: the evidence stays served as that repo's `mainnetContractBasis` cited on /api/repos/trust, and the run's plan prints the dated reason (the deployment row keeps none).",
	},
	{
		date: "2026-11-11",
		surfaces: ["api"],
		version: "spec@1.9.134",
		type: "added",
		summary:
			"Oracle providers carry one `products` record per contract they publish on each network: 28 records for Band, DIA, Lightecho, Reflector, RedStone, Chainlink and Pyth, each address read where it is published and checked on chain on 2026-11-11. Each record carries Raven's evidence tiers as fields: `addressTier` says who publishes the address (official-address, or directory-only for Band, which publishes none), and `observation` says what the chain showed at checkedAt once the new oracle-feeds lane has run: its `tier` (observed-updating, observed-stale, published-address-absent, not-observable-pull-model), every feed with its state, and `feedList`, where the feed list came from and as of when.",
		detail:
			"On an oracle record, status live means a contract existed at contractId on asOf; retired means the published address held none: Band's and Lightecho's testnet contracts and DIA's only published contract, on testnet, whose ledger history starts after its 2025-12-17 reset. Status never says whether feeds update. observation.tier is observed-updating only when at least one feed read that check had a value written within maxAgeSeconds; a contract that merely exists, or whose contract-wide timestamp is recent while no feed could be read, never reads as updating, and the record tier is no claim about every feed (each feed carries its own state: updating, stale, no-value or could-not-check). A failed RPC call is could-not-check, never stale; a check that could not read most of a contract's feeds stores nothing and keeps the previous reading; a feed that could not be read withholds a stale verdict; and a reading more than 24 hours old when served carries no tier, while the lane exits non-zero for it. Pull-model verifiers (Pyth Pro, Chainlink Data Streams on testnet) store no prices: their tier says freshness is not observable on chain. Feed lists come from the contract's own assets(), the provider's published list read at each check (Chainlink's feed list, RedStone's relayer manifests), or, for Band, symbols seeded from its relay transactions, with the source and seeding date served. Until a reading is stored, observation is null: not observed, never not updating. A reading lands only on its own network and contract: a Data Streams verifier reading never becomes a Data Feeds claim, and no oracle record sets a project's deployment. The stored records for Chainlink's two Data Feeds proxies and Lightecho's record without a contract are replaced by the new records. Rows found by meaning now also serve their stored product records, which they had left out. A read on 2026-11-11 found Lightecho's mainnet contract last written 2026-10-05 with none of its 33 assets returning a price, Reflector's mainnet Beam contract last written 2026-10-22, and two of the 33 feeds in RedStone's mainnet manifest, earnUSDC_FUNDAMENTAL and earnUSDC_FUNDAMENTAL/USD, last written 2026-11-09. Once the curation lane runs, the shortDescription of each of the seven providers says only what that evidence supports: no freshness wording (RedStone's and Pyth's \"real-time price feeds\", Lightecho's \"updating every 10 minutes\"), no deployment beyond the published contracts (DIA's says its only published Stellar contract, on testnet, is gone and no mainnet contract is published; Band's and DIA's no longer say Stellar's page lists three providers, as it lists six), and an integration listed on Stellar's page is called a listing, not verified use (Reflector's no longer says it powers Blend, Laina and Slender). The lifecycle notes of Lightecho, RedStone and Reflector become deployment evidence that points at the observation for freshness; Lightecho's no longer serves the July 2026 reading of its price state.",
	},
	{
		date: "2026-11-11",
		surfaces: ["api"],
		version: "spec@1.9.133",
		type: "fixed",
		summary:
			'A mainnet or testnet `deployment` is written only with its own provenance, apart from status and repository activity (stellar-raven sls-024): `deployment.basis` is an enum of six evidence classes, each defined in the spec, `sourceUrl` is where the value is re-checked, and `asOf` dates the evidence. `networksBasis` gains `deployment`, read last, so a deployment with a source no longer sits beside a null `supportedNetworks`, and `supportedNetworks` is served lowercase, as documented (20 curated rows served "Stellar"). On 2026-11-11, 56 of 105 mainnet or testnet values had no source and 35 had no network list. Those values were written before this release and keep their gaps until the deployment pass runs again; after it, 99 values are mainnet or testnet, each with a source and a network list, and seven read unknown.',
		detail:
			"The deployment pass checks the ledger itself (Soroban RPC getLedgerEntries, Horizon), never stellar.expert's paid API. Of the 56 values without a source: 35 will cite the explorer page of a contract or asset the row holds that the ledger has (Allbridge's main bridge contract among them), and an asset counts only when its issuer's home_domain names the row's own website; 5 will cite the explorer link their status already gives, checked on the network it names (RenderGate and CleverCon stay testnet); 6 will cite their DefiLlama page as basis defillama-tvl, which counts only while DefiLlama holds more than zero on Stellar for them in a reading at most 14 days old; Spiko and Benji will cite their RWA registry product; Stellar 8004 its contract repository; Velo its own stellar.toml; and Band, Lightecho, Excellar, MBRL, VCHF and VEUR curated sources that name their contracts or issuers. Reclaim, Axelar, Stellars Finance, Lumenswap and Xlmeme get live sources for sources that stopped showing the evidence, and Normal cites its own nUSDC savings vault, since its stellar.toml now marks every currency dead. Pyth becomes mainnet from its own contract-addresses page. Seven values become unknown: Lightsail, Stellar Indexer, SimplyTokenized, Estrela, WebSoroban IDE and Soroban Timelock Contract each rested on another project's contract or stellar.toml, and DIA's one documented contract is a testnet contract the current testnet does not hold. The pass never retracts a value by itself, and a check that could not run leaves a value as stored. A nightly sweep reports any served mainnet or testnet value that lacks a source, a known basis, a date, a source on the same network, or stellar in `supportedNetworks`; unknown with null fields is the documented unknown state and is never reported.",
	},
	{
		date: "2026-11-11",
		surfaces: ["api"],
		version: "spec@1.9.132",
		type: "fixed",
		summary:
			"Once the curation lane runs, every Wallet row carries a `productKind` and either dated `availability` rows or a dated `availabilityCheck`. On 2026-11-11 type=Wallet returned 74 rows: 11 had no productKind and 41 had a null availability, which could not say whether anyone had looked. The new `availabilityCheck` says a check of named sources on a date found no app, extension, device, web app or SMS service, or that the operator's domain no longer resolves (none-found, the note says which), or could not read a source (could-not-check); a null availability still means unknown, never unavailable. The productKind description listed five values the field never held; it now names the six it holds, as an enum.",
		detail:
			"Each of the 41 rows was read on 2026-11-11 from the operator's own site, docs or repo and the store listings they link, never from a store search by name, and each listing was read in its store. 31 rows gain 68 availability rows: 60 available and 8 unavailable. Five unavailable rows are listings their operator links that are gone (Interstellar's App Store and Google Play apps, Scopuly's App Store app, Empowch's Google Play app, the OpenZeppelin privacy wallet's testnet web app); three are Cypher's App Store, Google Play and web dApp surfaces, still reachable but shut down on 2026-09-06 by Cypher's own notice, and Cypher's `status` moves from Live to Inactive with `statusBasis` operator-announcement and that notice as `statusSourceUrl`. Availability gains the platform sms, a wallet used by text message with no app: Kotani Pay's SMS Wallet, sourced to its own page. 10 rows gain a check: 9 none-found, three of them because the operator's domain no longer resolves, and 1 could-not-check (Blaze gives its app link only through an email form). Of the 11 rows with no kind, Amulets, Chainless, Haven, Ibis, Piggy Wallet, Zig3v2 and the OpenZeppelin privacy wallet are end-user wallets, Privy and Rehive wallet SDKs, Smart Treasury smart-account tooling, and MXlet a hardware wallet, as its own repository describes it. The Stellar MetaMask Snap moves from integration-kit to end-user-wallet: its maker describes it as a Stellar wallet for MetaMask. Availability rows gain enums for platform and state, and say where an app is offered, not that it supports Stellar there. A nightly check names any Wallet row left with neither state.",
	},
	{
		date: "2026-11-11",
		surfaces: ["api", "skill"],
		version: "spec@1.9.131",
		type: "changed",
		summary:
			"getStablecoins rows always carry a class, and say where it comes from: `assetType` is what backs the unit as its issuer states it, read by hand from the issuer's own page, with that page in `assetTypeSourceUrl`, the day it was read in `assetTypeAsOf` and what it states in `assetTypeNote`. Of 37 rows, 22 are Fiat-Backed (USDC, EURC, PYUSD, MGUSD, AUDD, the eight C1 rows among them), 2 Crypto-Backed (USDT0, CLPX), 2 Multi-Asset-Backed (USDV, EURMTL), 1 Treasury-Backed (USDM1) and 3 Yield Stablecoin (USDY, YLDS, USDM). 7 are Unclassified, each with what was checked: BRLT, ARST, MXNe, MyKobo's EURC, NGNC, APSUSDM and APSEURM. No row serves null, where 38 did. ZUSD, GYEN, VEUR and GBPZ are no longer tracked. Both hold from deploy: until the six-hourly refresh stores a row's class, the row serves the registry's class and source, and a retired asset leaves the list before the refresh stamps it.",
		detail:
			"The classes and their definitions are in the spec. A class is the issuer's claim, not an audit, and is never taken from a stellar.toml's anchor fields: read on 2026-11-11 they disagree with the issuers' own words (the eight C1 rows declare is_asset_anchored false though their whitepaper describes cash reserves, USDZ declares crypto though its toml says it is backed by fiat, YLDS declares fiat). Where an issuer's page refused automated reads (MGUSD, USDZ, ZARZ), the class rests on that issuer's own stellar.toml description, and `assetTypeNote` says so. The assetType filter takes every class; none is an alias of Unclassified, kept for compatibility, and is echoed as Unclassified. Montelibero's USDM is a Yield Stablecoin: its public offer pays part of the income on the reserve to holders monthly, and it is still priced at its peg, since the issuer redeems it 1:1 for USDC. Four rows are retired as BRL and UAH were, each on its issuer's own words: ZUSD and GYEN, whose issuer's toml says issuance has been wound down, with the initial 1:1 redemption period ending on 11 November 2026; VEUR, for which VNX no longer offers exchange services (VNX Commodities AG's notice of 2026-04-22, holders to settle by 22 May 2026) and which VNX no longer lists among its stablecoins; and GBPZ, which its issuer calls a derivative not redeemable for fiat, the kind of synthetic the registry keeps out. A retired row is not served and keeps its history; retired means no longer tracked here. Its page stays, says when and why it was retired, and is kept out of search and the sitemap. The same facts hold on every other surface: getRwaAssets rows for GYEN, ZUSD and VEUR stay (the tokens are still on chain, so their state stays live as an on-chain fact) and carry `discontinued`, the issuer's own dated statement, null on every other row, and meta.counts.discontinued counts them; the gyen project row serves GYEN and ZUSD as retired products with that statement in their note; and, from the next curate-projects and curate-partners runs, the gyen, zusd and veur project rows move from Live to Inactive on a person's reading of those statements, gyen's description is in the past tense, and the GMO-Z.com Trust partner no longer reads as issuing. `note` now keeps a row's standing caveat after a measurement failure instead of dropping it: BRLT's says its issuer account's home_domain, sep.stablex.cloud, did not resolve on 2026-11-11, so neither its issuer of record nor the toml's listing of the account can be checked. USDT0 stays not-named, and once the issuer-of-record write is on, `issuerOfRecordNote` says why in full: usdt0.to's toml names Everdawn Labs Limited and lists the account, but the account sets no home_domain pointing there, so the link is not confirmed from the account side. The issuer-of-record fields stay null until the owner turns their write on; the scheduled read on 2026-11-11 named 35 of the 37 rows still tracked (AUDD: AUDC PTY LTD; the eight C1 rows: Kinesis Money Panama S.A.; MGUSD: MoneyGram Payment Systems, Inc., with the desc naming Bridge as its note). The spec now lists every not-named case. USDM1's note no longer says its issuer publishes no home_domain: the account set it to usdm1.com on 2026-10-22, and that toml lists the account.",
	},
	{
		date: "2026-11-11",
		surfaces: ["api", "skill"],
		version: "spec@1.9.130",
		type: "fixed",
		summary:
			"A project DefiLlama lists with no Stellar figure no longer serves its last figure: searchProjects and getLeaderboard rows serve `tvlUSD` null with `tvlUnavailable`, the reason and the day DefiLlama was read, and the tvl rollup of analyzeEcosystem names those projects in `unavailableProjects` instead of summing them. Once the TVL lane runs, Spiko ($1,653,789,314 read 2026-09-14) and Etherfuse ($2) carry no figure, and Sentora reads the Stellar vaults it curates, which DefiLlama now lists as Stellar DeFi Hub ($80,769,055 on 2026-11-11, where Sentora served $10,393,904 read 2026-08-10).",
		detail:
			"DefiLlama lists spiko and etherfuse with no TVL figure and no chain. The TVL lane read only listings on Stellar, so it could not tell that answer from a missing listing and kept both 2026-09-14 figures for eight weeks. It now reads every mapped slug from DefiLlama's full list: a listed slug with no Stellar figure is written as no figure with a dated reason, never $0; a slug the list does not hold keeps the stored figure, dated by `tvlAsOf` and stale after 14 days, and fails the run until the map follows the rename. Sentora's slug is now a parent page: its curator listing, sentora-curator, lists no Stellar, and the Stellar series the row read before is stellar-defi-hub's. Templar Protocol's slug became one too; its row reads templar-lending ($11,589,629 on 2026-11-11, where it served $11,744,523 read 2026-11-02). Allbridge, linked to allbridge-next and without a figure since 2026-10-26, gains its reason. `staleWarning`, `staleTvlUSD`, `oldestAsOf`, `staleProjects` and `tvlStale` work as before. `tvlUnavailable` is null beside a figure and on rows not linked to DefiLlama; `trackedProjects` counts only the summed figures. This directory's own Stellar DeFi Hub row stays unlinked, so those vaults count once. The project page's TVL card now shows the project's own row, read by its slug: the same figure, date, stale flag and dated reason the API row serves, and for a row that sums several DefiLlama protocols, that sum and the page that shows it. It matched the project name across DefiLlama's Stellar list before, which put Blend Pools V2's $116M on the page of a project named Lend, showed Binance's exchange reserves as its TVL and Allbridge Core on Allbridge's page, and showed nothing for Sentora, Spiko, Etherfuse, Spectra Finance or Templar Protocol. A page whose row is not linked to DefiLlama shows no card. The rollup also stops summing the same deposits twice: a project whose Stellar TVL DefiLlama files as double counted is summed apart, in `doublecountedTvlUSD` and `doublecountedProjects`, as DefiLlama leaves it out of its own Stellar total ($210.4M on 2026-11-11, against $432.1M for every non-CEX Stellar listing summed). On 2026-11-11 DefiLlama filed Upshift, Gami Labs, Stellar DeFi Hub (the Sentora row), DeFindex and Spectra V2 that way, and Upshift's Stellar vaults held both of Gami Labs' vaults and the Sentora USDC vault that Stellar DeFi Hub counts. A flagged project is left out whole, so the total can undercount deposits that no summed protocol holds. Read with DefiLlama's lists of 2026-11-11, the lane's next run leaves `totalTvlUSD` at $187,929,182 over 10 projects (it served $1,980,977,979 over 17 on 2026-11-09), with $213,011,890 double counted over 5 and Spiko, Etherfuse and Allbridge unavailable. The TVL lane writes nothing from a DefiLlama list with fewer than 20 Stellar rows, reads a CEX listing as no protocol's TVL, and keeps a stored figure when DefiLlama publishes a Stellar figure for only some of a project's mapped protocols. getLeaderboard's description and sort text no longer call a TVL null untracked. Known limits: view=compact rows and the leaderboard CSV do not carry the reason.",
	},
	{
		date: "2026-11-11",
		surfaces: ["api", "mcp", "skill"],
		version: "spec@1.9.129",
		type: "fixed",
		summary:
			"explainRepo, searchRepos and verifyClaim check a curated note that pins its value to a commit, file and symbol against StellarLight's own code scan of its repo. For stellar/stellar-horizon, explainRepo answered MaxSupportedProtocolVersion = 29 from a note dated 2026-10-08 while the source at its own `codeVerified.scannedRef` defined 30. Each scan now re-reads every pinned symbol at its `scannedRef`: a different value is a conflict, and explainRepo answers with the scanned value (`answerSource` stellarlight-code-scan); a symbol not read there, or no longer declared there, leaves the current value unknown, and the note answers only as the value on its date. The note stays in `knowledgeNotes` as a dated record.",
		detail:
			"`sourceCheck` carries `state` (verified, conflict, missing or unknown), `symbol`, `path`, `notedValue`, `notedRef`, `notedAsOf`, `scannedValue`, `scannedRef`, `scannedAt` and `reason`; it is null when the note pins no value. explainRepo serves it at the root for the note that names what was asked and on each `knowledgeNotes` entry; searchRepos (and the `codeReferences` of searchProjects) on each `knowledgeNotes` entry of a row, against that row's `codeVerified.scannedRef`; verifyClaim on each `curated-note` evidence row from a repo, which now also names its `repo`. The check uses the reading the scan stored in the same write as `scannedRef`, so nothing is fetched at answer time, and a reading taken at any other commit is never used. The scan also reads each pinned symbol at the note's own commit, and its reading counts only when it finds the note's value there, so a declaration it misreads reads unknown, never conflict; a stored reading always decides, so a note pinned at the scanned commit itself verifies only while the scan holds no reading of it. The reader ignores line and block comments and reads CRLF files as LF. Routine scan waves now also pick, first and at most 25 a wave, a repo holding a pinned note with no usable reading at its `scannedRef` or one older than its last push, once a day at most, so a pin on a quiet repo does not stay unknown. On a conflict, a DeepWiki walkthrough does not displace the scanned value; on an unknown or missing note, the single warning says the note is the value on its date. explainRepo now finds notes for registry keys in any casing: 274 of the 1,233 keys are written in GitHub's casing, and the 253 among them with public notes served none there before. The Horizon ceiling note is the first pinned note: commit 430a28e, internal/ingest/main.go, MaxSupportedProtocolVersion, 29. searchRepos and verifyClaim serve its check once the knowledge-notes backfill has stored the pin with the note. The explain_repo MCP tool description says so from its next release.",
	},
	{
		date: "2026-11-11",
		surfaces: ["api"],
		version: "spec@1.9.128",
		type: "fixed",
		summary:
			'A repo\'s mainnet contract id (`mainnetContractId`, and `contractId` and `contractBasis` on /api/contracts) is confirmed by reading Stellar mainnet directly instead of stellar.expert, whose API answers 402 since 2026-11-06. The scanner read those 402 answers as "no contract" and cleared verified ids: /api/contracts fell from 135 rows on 2026-11-04 to 128. A check that cannot run now keeps the stored id, as does an id whose instance the RPC no longer lists.',
		detail:
			"Existence is an RPC read of the contract instance. A Stellar Asset Contract is excluded. self-validated means the contract's WASM names the repo as its source (SEP-55 source_repo) and the repo holds a GitHub build attestation for that WASM; a build attested to another repo is excluded; anything else is published. The ids cleared since 2026-11-06 come back when their repos are rescanned.",
	},
	{
		date: "2026-11-07",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.127",
		type: "added",
		summary:
			"Project types gain Derivatives: perpetuals, futures, options, or rate or FX swaps, contracts on a price rather than spot exchange. searchProjects and getLeaderboard accept type=Derivatives, the hackathon build operations accept and can serve it as a category, and the search_projects MCP tool takes it from its next release. Once the curation lane runs, every Live DEX row carries a `venueRole`: type=DEX&status=Live returns 15 rows, where on 2026-11-07 it returned 38 with 26 unclassified.",
		detail:
			"Each of the 26 was read against its operator's own material on 2026-11-07. Three trade and gain a role: SwiftEx is wallet-integrated, AIDA and Balanced are trading-ui. Seven are not spot venues and leave DEX: Zenex is Derivatives, EarnBIT Exchange, Chartui Analytics, Reyts Payments and Stablecoin, PeerPesa Payments and Explorer, Prism Bridge and Yield, and Zig3v2 Wallet. Sixteen leave Live with `statusBasis` human-verified, `statusAsOf` 2026-11-07 and the page read as `statusSourceUrl`: TinyAmm, Switchly, XCCY, AXIS and Octarine are Pre-Release (testnet only), Stabble and StarLoom Development, and CLOB, FX Swap, Wombat, Ichi, Grip, Xlmeme, zkCross, Cables and Interstellar Inactive. Balanced's description now says it is a front end for SODAX. XCCY (interest rate swaps) and both Lusty rows (an options yield venue, also Yield) are Derivatives too, and the Live Lusty row moves to Pre-Release: its README says Stellar Testnet, and its vault contract exists on testnet only. searchProjects reads perpetual, perpetuals, perps, futures, derivative and derivatives as asking for the Derivatives type, and `statusChecks` runs tvl-zero-onchain-quiet on Derivatives rows as on DEX, Lending, Bridge and Yield rows. A nightly check names any Live DEX row that has no `venueRole` and no dated reason for it.",
	},
	{
		date: "2026-11-07",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"SCF #30 and $150,000 move from Wellspring to RampMeDaddy on the next enrich-scf run. SCF retitled RampMeDaddy's award record \"Wellspring\", so the sync joined it to the wellspring row by name, and that row served scfAwardedRounds [30, 41] and $250,000; it now serves [41] and $100,000, and rampmedaddy serves its #30. Wellspring's X link becomes x.com/WellspringApp, the account its own site links, on the next curate run.",
		detail:
			"Vaquita's scfSourceUrl moves to the page SCF serves now (vaquita-gamified-finance-pqq); its old slug answers 200 with a not-found page, which the sync now reads as no page, never as a page that awards nothing. Its rounds stay [42] and its total $64,900 (the page's awarded total, not the $79,900 paid). SwiftEx's two SCF pages are confirmed as one project by the site both list.",
	},
	{
		date: "2026-11-07",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Benji's Stellar figure is its supply on Horizon at FOBXX's $1.00 share price, read for Franklin Templeton's verified BENJI issuer and dated at the read. It came from rwa.xyz's asset API, which this deployment never held a key for and which has moved off its public path, so the figure was null. Its method says so: the token supply on Stellar, not the fund's reported shares outstanding. A failed Horizon read answers 503; Horizon keeps no history, so none is served.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api", "skill"],
		version: "spec@1.9.126",
		type: "fixed",
		summary:
			'analyzeHackathonSubmissions counts submissions, as searchHackathonBuilds does: a submission entered in several events counts once in a total and once in each group its entries fall in. "How many RWA builds are there across Stellar hackathons?" read 64 from search and 65 from analyze, because AgroChain LATAM entered two ideathons; over the same rows both now count 64.',
		detail:
			"Over the rows stored on 2026-11-04 the same unit moves six category totals (Lending 31 to 29, Payments 249 to 246, SDK 184 to 180, Gaming 92 to 91, Security 203 to 200, RWA 65 to 64), analyze's meta.counts.indexedBuilds (1,383 entries to 1,356 submissions, as search serves it) and total.field, and reviewSubmission's categoryContext.submissions, which reads the same counts (AgroChain LATAM's RWA: 65 to 64). A submission is a winner when any of its entries placed, in facet=placement, by=placement and winnersVsOthers alike, never also not placed, and its activity is measured from the event of that placed entry, else its latest, so one verdict counts. searchHackathonBuilds lists a submission entered in several of the named hackathon events once, and matches q against every entry of a submission, listing it as its best matching entry (over the 1,383 stored entries, q=abierto now lists the 6 submissions holding a Track Abierto entry, where it listed 4). A submission's types and packages are merged over its rows in search, analyze and getHackathonSubmission alike (Blitz reads SDK everywhere, where its all-event row read none). Search's meta.counts.entries still counts event entries. One difference stays and is stated: beside full listings, analyze leaves out the rows of events whose stored rows are their winners only, and its meta.warnings counts them (winnersOnly=1: search 80, analyze 68 plus 12 left out).",
	},
	{
		date: "2026-11-04",
		surfaces: ["api", "mcp", "skill"],
		version: "spec@1.9.125",
		type: "added",
		summary:
			"HackMeridian 2026's builds are served once the curated import stores them: 97 repos from HackProof's records, its coverage partial (a new coverage value: a list from a source other than the organizer, never the event's field). Each row carries entryBasis: repo-names-event when Scout's own read of the repo's text found the event named (96), placement-listed when HackProof lists a placement and the repo's text does not name it (1). searchHackathonBuilds, getHackathonSubmission and getHackathon serve it with the testnet contracts each repo cites that passed Scout's checks (contracts), and HackProof's six placements with winnerSource, its event file at the pinned commit.",
		detail:
			"On a partial event getHackathon serves totalSubmissions, outcomes and profile.submissions null, the record's declared tracks, a dated coverageNote on where the list comes from, and a winnersNote that says the placements are secondhand: no organizer or SDF page read names the winners (checked 2026-11-04); until the import has run, it says none of them is stored yet, and when the stored copy cannot be read the page says the roster could not be read, never that none is held or stored. Its rows are counted with every share null; analyzeHackathonSubmissions leaves them out of every count and share beside full listings with one meta.warnings line, compareHackathons serves submissionCount null and leaves the event out of facetShifts, and a hackathon filter naming it warns. A contract is kept only when the cited file holds its id at HEAD, getLedgerEntries finds it on testnet (live or archived) and stellar.expert dates its creation inside the event: 328 of the 332 cited ids pass; the other 4 are no longer in the cited file. getHackathonSubmission adds entryEvidence (where the repo names the event, and the day) and contractsCheckedAt (null when not checked). searchHackathonBuilds rows, the prior-art builds of vetIdea, scfPitch and hackathonBrief, reviewSubmission's similar builds and getHackathon's placed submissions rows now also carry winnerSource for a win named off DoraHacks and entryBasis on a row of a partial list. getStatus now lists hackathonBuilds among sources, with indexBytes, the submissions index's serialised size as the answering instance last measured it on a build (Next caches it only up to 2 MB; null before a build there), and every source's count is declared nullable; contracts are read from the store where served, not cached in the index. Stack reads now name five more Stellar packages: @trustless-work/, @stellar-scaffold/, @stellar-broker/client, stellar-registry and soroswap-library.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		version: "spec@1.9.124",
		type: "fixed",
		summary:
			"SCF awards no longer go missing from scfAwarded and scfAwardedRounds in three ways. The sync's name matcher took the first row it tried, and a rejected one (Velo inside \"Rumble Fish Software Development\") stopped it, so Rumble Fish and six other rows never got their awards; it now takes the one row sharing the longest name prefix with the SCF title, and none on a tie. A round whose card was still in a pipeline status was dropped whenever the page listed another award (Liqvid's SCF #45). A row nobody had read was held at scfAwarded false over an award its page pins (Enable, Docking Zone). The rows move on the next enrich-scf run.",
		detail:
			"A round whose submission card still shows a pipeline status (such as Information Collection) counts as awarded only when it is the page's own last awarded round, the page says awarded, the round has exactly one such card, and the page's total less every other award the page lists equals that card's budget to the dollar. Round membership still comes from each submission's verdict, never from the page's buildAwardRounds list, which also names rounds a project entered and lost: Liqvid's rounds are 37 and 45, because its 30 and 44 entries read Not Awarded. The sync no longer changes a curated (human-verified) SCF record or a removal an SCF correction made, and an official-record false yields only to an award in a round after the rounds its page marks lost. SlimePay's submission-named SCF #45 page now joins its row. searchProjects' `scfAwarded` now says what false with `scfBasis` null means: no SCF read is recorded for the row (392 of 1006 rows served on 2026-11-05), so it is not evidence that SCF did not fund the project.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api", "mcp", "skill"],
		version: "spec@1.9.123",
		type: "added",
		summary:
			"searchProjects takes venueRole (amm, native-orderbook, aggregator-router, trading-ui or wallet-integrated): type=DEX&venueRole=amm lists the AMMs, venueRole alone is a search, and an unknown value answers 400 with validVenueRoles. It used to be ignored with a warning. Rows whose venueRole is null, not yet classified, never match, and a venueRole search adds no rows found by meaning. The search_projects MCP tool passes it from its next release.",
		detail:
			"tvlMethodUrl now links the DefiLlama page that shows the whole tvlUSD. Blend's figure sums four DefiLlama rows and linked the V1 pools row; on 2026-11-04 DefiLlama put $43,591 of the four rows' $127.59M on that row. It links https://defillama.com/protocol/blend once the weekly TVL refresh has confirmed that page's children are exactly those four rows, and is null until then or whenever that family changes. A row mapped to one DefiLlama protocol links that protocol's page as before. statusChecks sourceUrl links tvlMethodUrl's page when there is one, else the first linked row's page. Under status or venueRole, meta.counts.total no longer counts a merged duplicate whose current record fails the filter, so it equals the rows the pages can serve. Curated corrections to the Soroswap, Phoenix and Hana rows, venue roles for five more DEX rows, and new Chainlink and MetaMask rows ship through the curation lane after this release.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api", "skill"],
		version: "spec@1.9.122",
		type: "fixed",
		summary:
			"getRfps follows SCF's RFP Track page, which names no open brief now (Q4 2026 RFPs are coming soon): activeQuarter is q4-2026, counts.open is 0 and the two Q3 briefs read closed, and meta.briefRoster gives that page and the day it was read. getHackathon serves HackMeridian 2026's weighted rubric as rules.rubric and says what Scout holds of an event off DoraHacks: submissions is null when no roster is held or none could be read, never [] for a roster no read reached. getHackathons lists the Rise In Stellar Pro Hackathon in Istanbul (19 to 20 September 2026) with its seven winners, and the University of Waterloo's Blockchain Innovation Challenge powered by Stellar (2 to 18 November 2026, active now).",
		detail:
			"RFP rows carry publishedBrief when SCF published one: its title, a commit-pinned copy of the RFP Track page and the day it was read (13 of 16 rows; none was found for concentrated-liquidity-amm, soroban-vrf or ai-webide). technicalRequirements is the idea's own summary. For contract-source-verification it differs from the brief, so publishedBrief restates the brief's functional requirements (the SEP-58 fields bldimg, bldopt, source_repo, source_rev, tarball_url and tarball_sha256, and an SDF-allowlisted trusted build image) and what it rules out (fully deterministic Rust compilation as a research effort). rules.rubric lists seven criteria scored 1 to 5 and weighted 20, 20, 15, 15, 10, 10 and 10 percent, from hackmeridian.com/build; the 20 percent slot, Track Alignment for Genesis and Ecosystem Alignment for Scale, names each in byCategory. reviewSubmission's judging carries the same rubric beside its criteria. An event off DoraHacks: meta.note no longer reports a DoraHacks feed outage; its winners come from its curated roster even before Scout's stored copy holds them (each row's url the page that names the win); rules absent means its record copies no judging sentence. The Istanbul event serves its two tracks, its judging sentence from Rise In's page and its seven winners from Rise In's recap, ranked; its dates are Istanbul's (the page header prints its local-midnight start in UTC, as 18 September). A DoraHacks roster that could not be read now serves submissions null with a note, and a successful read that found none keeps []. getHackathons: a DoraHacks listing read in part is a failed read (partial true, counts.total null); an empty upcoming or active feed says no event of that status is in this feed, names any q, organizer or source filter, and says when part of the feed could not be read, not that the ecosystem is between events. meta.quarters and meta.categories are declared as the {value, label} objects they always were. getRfps q also matches a row's published brief (its title, functional requirements and out-of-scope items): q=bldimg finds contract-source-verification. The skill no longer calls open briefs continuously fundable, nor says that no open match means no SCF round covers the lane: counts.open can be 0, and meta.scfRound says whether SCF takes submissions now. The curated feed's scope is Stellar-presented hackathons and university challenges off DoraHacks, and an empty upcoming or active feed says so. getHackathon rules: a page that publishes no judging criteria now says so in rules.judgingNote, with the page and the day (the 10 listed DoraHacks events whose page has no judging section, Stellar Hacks: Real-World ZK among them, and 5 curated events whose organizer page was checked on 2026-11-04), never a bare null. The page reader, which serves a DoraHacks event's stored page as it reads it now, finds a section under a line of its own or a bold label, in Spanish or Portuguese too; takes the event's own heading over a track's, and serves sections that sit under different tracks each under its track; reads a heading that names both sections by its labelled parts; and no longer reads a list of judges as criteria or Prerequisites as requirements. Over the 20 listed DoraHacks pages, read 2026-11-04: Stellar IdeaThon Mulheres Que Codam serves its criteria (Inovação e Originalidade, Melhor apresentação, Go to market, Qualidade Técnica) and its deliverables; buildonstellarchile, give-hackathon-argentina and stellar-latam gain their submission requirements; give-hackathon-argentina serves its criteria and its requirements apart, where one section served both; ideaton2026's requirements are its event-wide Rules, not one track's. getHackathon answers 503 (could not check) when a DoraHacks listing read failed and the slug was not found, never 404; a roster DoraHacks read as empty says so in stats.winnersNote rather than that it could not be read; a roster read cut short (the page cap, or fewer rows than its own count) is a failed read, never served as whole. Build on Stellar Philippines serves its weighted criteria as rules.rubric (impact 30, technical execution on Stellar 25, UX 20, innovation 15, feasibility 10 percent; no score scale published). reviewSubmission: categoryContext states its denominator (outOf, with uncategorized beside it), and a new eventCategories gives, for each event the submission entered, the event's stored submissions, how many are categorized, its five largest categories and this submission's category among them, counted by analyzeHackathonSubmissions' category facet; it is served even when the submission has no confident category, as dorahacks.io/buidl/42765 has none.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api", "skill"],
		version: "spec@1.9.121",
		type: "fixed",
		summary:
			"getStablecoins rows name the issuer of record beside the brand. `issuerOfRecord` is the ORG_NAME in the stellar.toml at the issuer account's home_domain, with `issuerOfRecordCheck` (named, not-named, or null for never read), `issuerOfRecordSourceUrl`, `issuerOfRecordAsOf` and `issuerOfRecordNote` (that toml's own desc, quoted, where it names another issuing party: MGUSD is issued by Bridge on behalf of MoneyGram). `company` is documented as the brand: AUDD is the Novatti Group brand issued by AUDC PTY LTD, the eight C1 rows the Currency One brand issued by Kinesis Money Panama S.A. A new assetType filter takes Yield Stablecoin, Treasury-Backed or none.",
		detail:
			"The six-hourly refresh fills the issuer of record, never a request, and only once the owner turns its write on; until then the fields are null and never taken from `company`. The ORG_NAME counts only when the toml lists the issuer account in ACCOUNTS or as a currency issuer (an address in a comment does not count), so a home_domain pointed at another org's toml names nobody. A check that reads a stellar.toml and finds no listing or no ORG_NAME, or an account with no home_domain, is stored as a dated not-named check. A read that fails changes nothing, so `issuerOfRecordAsOf` dates the last check that answered: a network failure or a body that fails mid-read, any HTTP error, a not found too (a lapsed or parked domain answers the same), a redirect off the home_domain or to http, a body over 100 KB, and a 200 that is not a stellar.toml (HTML, a Not Found text, a JSON error, an empty body). So does a toml read that cannot answer: an ORG_NAME in a form the parser cannot read, or an account the toml does not list where it holds a listing the parser cannot read (a currency linked to its own toml). A read on 2026-11-04 named 38 of 41 rows. assetType=none returns the rows with no `assetType` recorded; one is recorded only where the unit is not 1:1 with its peg, so null is unclassified, not a verified plain peg as the spec used to say. verifyClaim's issued type compares whole names, accents folded and letters in any script read, against the brand, the issuer of record and the party the toml names: a bare Ltd or a fragment never matches, and two different legal forms (LLC, Inc) are two names. A supported answer quotes the record's spelling; a contradiction needs a named issuer of record on every issuer account, so is AUDD issued by AUDC PTY LTD, which came back contradicted, is unsupported until the row is read and supported after. `paymentsCount24h` counts against the row's own reading from 20 to 28 hours earlier, the one nearest 24 hours (the row keeps two days of its readings; null for about a day after they start), and `supplyChange7d` against our snapshot from 6 to 8 days back; outside those windows both are null, where a gap in the series used to stretch them. The shared stellar.toml reader also reads single-quoted values, as TOML allows, so the partner and on-chain toml enrichment read those too, and an ACCOUNTS array left open no longer hides the table after it. The spec also says what `issuerDomain` is (the curated domain; 12 of 41 differ from the issuer account's home_domain), that `country` is the peg's country, and that getRwaAssets' `issuerEntity` and project products' issuer are rwa.xyz labels; it declares `paymentsCount24h`.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api", "skill"],
		version: "spec@1.9.120",
		type: "fixed",
		summary:
			"searchRepos ranks a developer product first for its own name: q=scaffold stellar leads with stellar-scaffold/cli, which ranked 16th under hackathon copies named for the template; q=stellar lab with stellar/laboratory (17th) and q=smart contract examples with stellar/soroban-examples (5th). The old path theahaco/scaffold-stellar, which the Stellar docs still link and the index holds no row for, now finds stellar-scaffold/cli on searchRepos, explainRepo and /api/repos/trust, and the served repo names the path asked for in `renamedFrom` (explainRepo's `routedVia` is then renamed); an old path with its own row is still served as itself. Each contract interface entry now has its source file in `codeVerified.contractInterfacePaths` (and `codeTruth.contractInterfacePaths` on the trust report). searchRepos says when its candidate window cut the ranking: the browse with no q said total 200 and served nothing at offset 200 against 13,810 indexed repos; `meta.counts.truncated` now says the window was cut and `meta.counts.eligible` gives the rows the filters admit.",
		detail:
			"`canonical` and `meta.canonical` now cover developer products, and `meta.canonical` is declared as the object it is served as (repos and note), not a string. It now lists the query's canonical repos the index holds on every page: a page past the canonical row served null, which reads as a query that is not canonical-routed. A scan now leaves test code out of a repo's contract interfaces, symbols and capability tags (testdata, e2e, __tests__, fuzz and test wasm folders, test helper, suite and contract folders, test files such as pay.test.ts or pay_test.go, and test contracts inside an integration folder), as it already did for tests and fixtures; an integration module of the product stays in. The other code facts (stellarProof, codeDepth, isDeployableContract, stellarDeps) still read every fetched file until a measured follow-up. The six interfaces explainRepo lists for stellar/stellar-horizon are integration-test fixtures and drop out at its next scan; until a repo is rescanned its paths are null. Replayed over 13,810 indexed repos: the 14 product-name queries of the new frozen set rank their product first, the eight infrastructure controls stay first, and all 145 queries of the 2026-10-23 sets answer identically. The float fires on a product's name as the whole query, in any case and with spaces, hyphens or underscores (scaffold_stellar); a longer phrase that contains the name (stellar lab notes, a question) does not. Surface words every repo carries (repo, github, source, code) are ignored, so q=scaffold stellar repo fires too. explainRepo routes a product only on its bare name, not on one named inside a question. A query that is a full owner/name path ranks the repo it names first; a bare name that also fires a canonical entry ranks the canonical repo first and a repo with that exact name next (q=stellar-lab, q=soroban-rpc, q=sep-10); a bare name that fires none ranks its exact name first. Ranking first-party ownership or repoScore above the keyword score instead moved 14 and 17 expected repos down, so neither ships. The window stays (the browse ranks liveness, first-party ownership and Stellar evidence in memory, which a database page cannot sort by), and its count comes from the same read: eligible is exact for a browse whose filters all run in the database (language, and now minScore, with the same rows served), and null for a search or an activity, capability, domain or dependsOn filter that was cut, where only ranking every row could count the matches.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api", "mcp", "skill"],
		version: "spec@1.9.119",
		type: "fixed",
		summary:
			"A stellar.toml read counts only when tomlSourceUrl and tomlFetchedAt are both set: without both, assets and seps are null on getPartners, getPartner and partnerAssistant rows (getPartner and partnerAssistant served [] and curated asset codes). services, sectors and regions are null when none is recorded on getPartners and getPartner rows, and sectors and regions on matchPartners and partnerAssistant rows, where they were []; caseStudies is null when none is recorded. getPartner serves the getPartners row under any experiment flag and gains pilot, tomlConfidence and trust. searchProjects' anchorProfile follows the same rules: assets and seps are null without a recorded read (they were the raw curated values, seps [] beside curated ramps), regions and rampTypes are null when none is recorded, and profileState is profiled only for a recorded read, where any non-empty field counted. matchPartners, partnerAssistant and partnerOnboard classify a failed model call by its status: the provider refusing our request or account (any 4xx but 408, 409 and 429) is the documented 503 unavailable, now with no Retry-After; a provider failure of one call, a 408 or a 409 included, is the documented 502; a fault of our own is the documented 500. matchPartners and partnerOnboard also document their 400 and 422, partnerAssistant its 400. matchPartners answers a failed directory read with a 503 RetryableError, where it answered 200 with no matches, and partnerAssistant's 200 then carries directoryUnavailable true. matchPartners answers a need over 2,000 characters with its documented 400. matchPartners documents the body fields it reads (type, sector, region, limit). submitPartnerListing documents its outage as a 503 RetryableError, where it answered an undocumented 503 with unavailable true. getChanges's toml facet counts a partner only for a recorded read. Partner.trust says its score and label are computed per request, not dated.",
		detail:
			"Found by live checks on 2026-11-02. getPartner kept its own copy of the partner row: for Bitso, Honey Coin, Coins PH and Yellow Card it served seps [], the checkable claim that we read their SEP-1 file and it lists none, where getPartners served null, and it served curated asset codes as if read from stellar.toml. Both routes now use one serializer and the spec declares the row once, as Partner; [] still means a recorded read found none. Partner.rampTypes now says ramps are either confirmed from the transfer server during a stellar.toml read or entered by a curator, and are curator-entered without a recorded read. partnerAssistant's rows came from a third copy that served every partner's assets and SEPs as stellar.toml facts and called curated ramps verified; all three copies now take toml facts only from a recorded read, and one function decides what a recorded read is. A date without its source URL, or the reverse, is no read. The directory cards show an asset chip only for a recorded read, and the skill and API reference say assets and SEPs are null without one. The stellar.toml enrichment now writes seps and assets on every successful read, [] when the file declares none, so a curated value can no longer survive under a fresh read stamp, and it leaves either field as stored when the file sets it in a form the parser cannot read (a linked currency file, a code template, a multi-line value), so a parser miss can no longer erase a real value either. It reads single-quoted values, and its dry run prints each stored value beside the planned one. A first read that could not read seps or assets does not stamp the row, which would have served the unread field as read; a row already read keeps its unread field under refreshed stamps. This takes effect on the next enrichment run. The partner pages show 'stellar.toml verified' and 'Verified from this partner's stellar.toml' only when a read is recorded with its source URL and its date; otherwise the capabilities read 'Curated by Stellar Light', ramp directions are labelled as recorded, and the compliance card reads 'Curated from' where it read 'Verified from'. matchPartners was the one AI partner route without the account branch, so a refused account answered 502. The three routes now share one classifier that reads the error class and HTTP status, never the message: a 400 for no credit, a 401, a 403, a 404 for a retired model and a 400 for a request the provider rejects all fail the same way on every resend, so they answer 503 with unavailable true, which tells a consumer to fall back to GET /api/partners filters and not to retry; the 503 carried Retry-After 2 before, an invitation to the resend that cannot help. A 5xx, an overload, no connection, a timeout, a 408 and a 409 answer 502, one failed call that a later resend can clear, as does model output that could not be read. A throw that is not a provider error answers 500, now documented. matchPartners documents the validTypes its 400 lists for an unknown type. A failed partner directory read answered 200 with matches [] and the note that no partners are listed; matchPartners now answers 503 with retryAfterSeconds 2, and partnerAssistant tells its model the directory could not be read instead of that no published partner matches, and says so in directoryUnavailable, served only when no search that turn read the directory; a fault in its own scoring is its documented 500, never a directory outage. A need over 2,000 characters made the provider refuse the prompt, which read as the AI path being off; it is the caller's 400 now.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"/builders/<login> says which of its reads failed. Code activity, SCF grants and hackathon submissions each read on their own and say unknown when their read fails, where a failed grants or hackathon read showed no grants or said no submissions matched.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"The home page's trending projects and the sitemap read every row. Trending ranked the newest 300 of 905 active projects, and the sitemap stopped each collection at 5,000 rows, which would drop pages from search engines without a word.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"/builders/<login> shows that login's profile or answers not found. The lookup matched part of a login and fell back to its first hit, so /builders/bob showed and titled bobby's profile; a login now matches whole, in any case.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"A read that stops at a ceiling now says so instead of passing a cut set off as all of it. getBuilders' onStellar is null, with the read named in the warnings, when its repo or project read was cut, never a short block; getHackathonBuilds no longer answers that a hackathon value names no event when it could not check every listed event; getLeaderboard reads every eligible project and repo.",
		detail:
			"On the site, /leaderboard and /digest/<month> ranked the newest 300 of 905 active projects (32 of the top 50 by stars on /leaderboard differed from GET /api/leaderboard's) and now rank them all. /builders states the directory's true size and says when code activity could not be read rather than showing no repos, a profile says so rather than 'no public code', and /analytics counts SCF-funded projects in the database and leaves a cut sum unknown.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"/api/status `usage.last24h`, `usage.last7d` and `usage.byEndpoint` count a hit whether its createdAt is stored as a date or as text. They were bounded by a date alone, which never matches a value stored as text; the three now come from one match, so byEndpoint sums to last7d.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"getBuilders, /builders and /builders/<login> serve public profiles only. The filter dropped a visibility value the field never holds, so a profile set to private would have been listed, counted, searched and shown at its own URL. Payload's REST and GraphQL now read public profiles only too, unless an admin asks. All 401 profiles are public today, so no count moves.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"/api/status `usage.byEndpoint` counts every hit of the last 7 days. It grouped a read capped at 10,000 rows, so it summed to 10,000 beside a `last7d` of 25,806 and undercounted every endpoint; the counts now come from the database and sum to `last7d`.",
		detail:
			"The /analytics page's agent and human split had the same cap and is counted the same way.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		version: "spec@1.9.118",
		type: "fixed",
		summary:
			"getBuilders' `codeEvidence` no longer says none for a builder it did not check. With q, the read of the repos the page's builders own stopped at 300, so a builder whose repos fell past the cut read [] beside a real match; owners matched only in their stored case, so a profile stored as Bob read [] beside repos owned by bob; and a failed read served [] on every row, or a code-language row's admitting repos as if the read had run. Every owned repo is now read, owners match as GitHub logins (whole, any case), [] means all were read and none matched, and a failed read leaves null on every row, with the read named in `meta.failedReads`.",
		detail:
			"A login with no Passport profile (match.basis repo-owner) is read in full too: its top five repos by repoScore came from the newest 200 of a substring match, so its best repo could be missing. The same login match now joins onStellar and the profile page's org projects, where a stored case that differed from GitHub's read as no code.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"getBuilders reads every visible profile, not the newest 300: with no q, `counts.total` said 300 under a full set label while 401 profiles were visible, so the oldest were reachable only through a location filter. `counts.total` now counts the set the pages walk (page until offset + returned reaches it), and a q search runs over all of it.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api", "skill"],
		version: "spec@1.9.117",
		type: "fixed",
		summary:
			"analyzeEcosystem no longer dates a TVL total by its newest reading alone, or compares funding against an empty snapshot: `tvl` gains `staleTvlUSD`, `oldestAsOf`, `staleProjects` and `staleWarning` for readings whose date is more than 14 days old or unusable (3 of 17 on 2026-11-04, 84% of `totalTvlUSD`), TVL rows gain `tvlStale`, and `previousSnapshot` skips empty or incomplete stored snapshots.",
		detail:
			"Stale readings stay in `totalTvlUSD`: dropping them would zero the total whenever the weekly refresh stops, and hide figures that are real but dated. `tvlStale` is true when `tvlAsOf` is more than 14 days old, or missing, unparseable or in the future; only the date is checked, not why a figure is old. A future or unparseable date never becomes `asOf` or `oldestAsOf`, and each figure is rounded once, so `totalTvlUSD` minus `staleTvlUSD` is exactly the fresh rows. `tvlStale` rides searchProjects rows and their compact view, getLeaderboard rows (sort=tvl still orders by `tvlUSD` alone) and the rollup's `top10`; the getLeaderboard CSV gains tvl_as_of and tvl_stale columns at the end. Funding: a stored snapshot is a baseline only when its slug list is non-empty and reproduces its `projectSetHash`; 13 stored snapshots hold the empty set (hash e3b0c44298fc1c14), the shape a request whose project read failed wrote, and the live delta against one listed all 582 projects as added. `snapshotAsOf` is now when the current set was first stored (2026-10-03 for b44bd87c48cd5ef9), `deltaUnavailable` says exactly what was read when no baseline is found, a read that finds no awarded project or is truncated is neither stored nor compared, and a new snapshot is stored only once no 503 can follow: after the projects and repos scan reads (a failed DoraHacks read under dimension=all, which serves hackathons null, does not stop it, since the snapshot depends only on the projects read). A failed read is now a 503 (RetryableError, `retryAfterSeconds` 2) where it served zeros or an empty list: analyzeEcosystem's projects read (categories, funding, tvl, gaps, all), its repos scan read (toolchain, all) and its DoraHacks read (hackathons), getLeaderboard (CSV too) and getClusters. Under dimension=all a failed DoraHacks read leaves `hackathons` null with `warnings` in meta, uncached. These 503s change no successful response; a filter that matches nothing after a read that ran is still a 200 with `projects` or `clusters` []. The spec now declares toolchain `basis` and `engineeringPractice`, which were served undeclared. /api/rwa-tvl and /api/defillama/protocol/{slug} no longer serve figures hard-coded in March 2026 (RWA 1,688,000,000 with five issuer values, Benji 625,861,896, WisdomTree 20,000,000) or 0 for a figure they did not read: a failed read is a 503 or the last real reading with its `asOf`, an unread figure, change or history is null, and the homepage TVL cards show Unavailable. A failed source read on /api/defillama/protocol/{slug} (rwa.xyz with a key set, or DefiLlama's protocol list or detail) answers 503 with Retry-After, where it served a 200 of nulls or a 500; with no rwa.xyz key it serves nulls, and the project page's TVL card shows Unavailable for a null figure or change and draws no chart without a history.",
	},
	{
		date: "2026-11-04",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"The quality report's Raven interlock guard no longer counts operations that Raven's own exposure policy excludes as missing from Raven's catalog: the daily drift check reads that policy from Raven's repository and lists those operations apart, so the guard expects the 30 operations Raven means to serve, not 37. When the check cannot run, the guard says so with the reason instead of keeping the previous run's verdict and date.",
	},
	{
		date: "2026-11-01",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"The build sync reads an SCF page's siteUrls record as JSON, its object form first: a record it cannot read is could-not-check, never links-none, so a stored winner link is not dropped on a read it could not make. A DoraHacks link is dorahacks.io or a subdomain of it, never another host's /buidl/ path, and names are compared with their accents folded.",
	},
	{
		date: "2026-11-01",
		surfaces: ["api"],
		version: "spec@1.9.116",
		type: "fixed",
		summary:
			'locateSource reads a stellar-cli command against the commands stellar-cli has: past the first run of words, reversed or plural. "Which stellar-cli file implements the keys generate command?" now ranks keys/generate.rs first, where it ranked 77th, and "Where does the stellar CLI extend a contract\'s TTL?" ranks contract/extend.rs first.',
		detail:
			"The commands tree is read off the index's own paths. Without it, or when no run names a module, q is read as before. Replayed over the six frozen locate sets: the dev set goes from 8, 10, 13 to 10, 12, 14 files found at ranks 1, 3 and 10, and no case in any set moves down. A bare stellar keeps the old in-order reading, since in prose it is the network; only an alias that names the CLI (the stellar CLI, stellar-cli) gets the wider reading.",
	},
	{
		date: "2026-10-31",
		surfaces: ["api"],
		version: "spec@1.9.115",
		type: "fixed",
		summary:
			"searchProjects' statusChecks no longer read a partial reading as a verdict: on rows found by meaning, whose dates arrive as Date objects, the DefiLlama checks said not yet checked; a contract with only one of its two counters read counted as quiet; an unparseable window and a negative TVL fell through to a hit; and $0 over a listing with a mapped slug DefiLlama no longer lists could hit. Each now reads its dates or answers could-not-check.",
		detail:
			"A DefiLlama row with a per-chain breakdown that holds no Stellar figure is no Stellar TVL (its total is other chains'). enrich-tvl's map now names Soroswap's renamed slug (soroswap-amm) and the directory rows phoenix and normal, whose old keys matched no row; the figures move on its next run.",
	},
	{
		date: "2026-10-31",
		surfaces: ["api", "skill"],
		version: "spec@1.9.114",
		type: "fixed",
		summary:
			"reviewSubmission's live read no longer calls a partial read a no: a repo whose tree holds git submodules, or whose listing GitHub cut short, lists tree in review.repo.unread with the reason, and its contract crates, Stellar packages and test files read could-not-check rather than not-found when none are listed.",
		detail:
			"A contract id written only inside an HTML comment, which GitHub does not show, is not read. optionalDependencies and the Rust soroban-client crate count as Stellar packages. A token GitHub rejects is retried after 15 minutes even when the unauthenticated pool runs dry meanwhile, and a read's unused calls are refunded only into the hour it reserved them in. A tree that is partial for good (submodules, a cut listing) keeps the full 5-minute cache. The Rust stellar-rpc-client crate counts as a Stellar package too. The spec now says the test-file count stays a floor over a partial tree, and that the review limit of 20 a minute is per IP address (a partner key has its own tier).",
	},
	{
		date: "2026-10-31",
		surfaces: ["api"],
		version: "spec@1.9.113",
		type: "fixed",
		summary:
			'searchHackathonBuilds searches each word of q without its edge punctuation, as its unused-words line already read it: q=-- no longer lists every build, a -- written as a dash or a trailing hyphen no longer changes what matches, and "escrow, milestones, freelancers" lists the builds that say those words.',
		detail:
			"The same concepts reach vetIdea's and hackathonBrief's prior art and analyze's q. A token with no letter or digit is no concept, and a word whose core is a stopword or a generic word drops as the bare word does. Replayed over 705 frozen queries: 603 byte-identical, and every change follows from the concepts.",
	},
	{
		date: "2026-10-31",
		surfaces: ["skill"],
		type: "changed",
		summary:
			"The Scout skill's integration list names Varial, formerly Freighter (SDF renamed the wallet on 2026-10-29), and its SDK @stellar/varial-sdk, formerly @stellar/freighter-api, which keeps working. It no longer recommends the Allbridge SDK for moving USDC to Stellar: Allbridge Core's Stellar support is unavailable pending an audit after the 2026-07-19 exploit.",
		detail:
			"Repo scans now read @stellar/varial-sdk as a Stellar JS dependency and count it with @stellar/freighter-api as one library. The SDK catalog entry freighter-api (slug kept) now names Varial SDK, installs @stellar/varial-sdk and links varialwallet.com and docs.varialwallet.com.",
	},
	{
		date: "2026-10-31",
		surfaces: ["api", "skill"],
		version: "spec@1.9.112",
		type: "fixed",
		summary:
			"locateSource and getHackathonSubmission now send `Access-Control-Allow-Origin: *` and `X-API-Version: 1` like every other public endpoint, so a browser agent can call them, and the skill's API reference documents locateSource. HackMeridian 2026's `stats.winnersNote` now says its winners are not announced upstream (checked 2026-10-31), so its empty winners list no longer reads as none won.",
		detail:
			"The daily API drift guard had been red since 2026-10-23 on the locate headers and the missing reference section. It skipped every path with a path parameter, which hid getHackathonSubmission; it now probes those paths too, and a unit test fails any GET path in the spec that the header list does not cover. The knowledge notes for the Sodax SDKs repository now reach its row under its current name, gosodax/sodax-sdks (it moved from icon-project).",
	},
	{
		date: "2026-10-24",
		surfaces: ["mcp"],
		version: "scout-mcp@1.8.2",
		type: "changed",
		summary:
			"scout-mcp 1.8.2: the tool titles, descriptions and parameter text carry no em or en dashes (spec 1.9.111). No tool, parameter or behavior changed.",
		detail:
			"The text was rewritten with the API's own descriptions, punctuation only, and is held by the contract gate's no-dashes check. 28 tools.",
	},
	{
		date: "2026-10-24",
		surfaces: ["api-client"],
		version: "api-client@1.10.1",
		type: "changed",
		summary:
			'api-client 1.10.1: ScoutApiError messages read "Scout API <status> on <url>: <error>", with a colon where an em dash separated the error. No method or type changed.',
		detail:
			"Code that matched the old message text should match the new separator; code that reads error.status or error.body is unaffected.",
	},
	{
		date: "2026-10-24",
		surfaces: ["api", "mcp", "skill"],
		version: "spec@1.9.111",
		type: "changed",
		summary:
			"No em or en dashes remain in served text: the operation and field descriptions, this changelog, the skill and its references, and the MCP tool text now use colons, commas, semicolons and parentheses instead. No meaning changed.",
		detail:
			"Every sentence keeps its words; only the punctuation moved (a range such as 1-500 now takes a hyphen). Text quoted verbatim from an upstream README or description is left as it was written. A check in the contract gate (scripts/check-no-dashes.ts) now fails any new dash in served text, so they cannot return. No path, parameter, enum value or response shape changed. Two text formats changed their separator, with their readers: the degraded-read warning in meta.warnings now reads '<prefix>: <op>; results may be incomplete (<class>)', where a dash separated the op from the rest before; and the audit report titles written by the audit ingest read 'Protocol: Auditor', where a dash joined them before, so the next ingest retitles the audit chunks of all 58 reports and re-embeds the first chunk of each.",
	},
	{
		date: "2026-10-24",
		surfaces: ["api-client"],
		version: "api-client@1.10.0",
		type: "added",
		summary:
			"The client catches up with the spec: new methods `getHackathonSubmission`, `analyzeHackathonSubmissions`, `reviewSubmission` (with its `hackathon` parameter), `verifyClaim`, `locateSource`, `getRwaAssets` and `getQualityReport`, and `searchHackathonBuilds`, `getPeople` and `getPartners` accept every query parameter the spec declares.",
		detail:
			"Version 1.9.1 was cut at spec 1.9.52. Three of the seven operations (`getQualityReport`, `verifyClaim`, `getRwaAssets`) were already served then and never got a method; the other four (`getHackathonSubmission`, `analyzeHackathonSubmissions`, `reviewSubmission`, `locateSource`) shipped after it. Either way a consumer of the package had to hand-roll fetch calls for them. `searchHackathonBuilds` now also takes `mode`, `hackathon`, `category`, `package` and `offset`; `getPeople` takes `limit` and `offset`; `getPartners` now lists the spec's parameters. Additive: every call form 1.9.1 accepted still compiles (`searchHackathonBuilds` keeps a boolean `winnersOnly`, `getPartners` keeps accepting an open record), which a repo test checks against the compiler. A repo test now fails when the spec has an operation without a client method or a query parameter a method's type rejects, so the client cannot fall behind silently again.",
	},
	{
		date: "2026-10-24",
		surfaces: ["mcp"],
		version: "scout-mcp@1.8.1",
		type: "added",
		summary:
			"scout-mcp 1.8.1: review_submission takes `hackathon` (spec 1.9.109): each of that event's judging criteria with the evidence a judge would find in the repo, read live, also for a GitHub repo Scout never stored. locate_source takes OpenZeppelin/stellar-contracts in `repo` (spec 1.9.106) and says what the API weighs (a repo named in q, a typed stellar-cli command) and that trait implementations are pointers.",
		detail:
			"review_submission forwards hackathon only when it is set, so a call without it is unchanged. locate_source's repo values match the API's allowlist again (nine repos); OpenZeppelin/stellar-contracts answers with pointers null and a note until its first index fill. Its q text now says a repo named in q strongly lifts its pointers and a typed stellar-cli command lifts the module that implements it, as the API does since 1.9.106. 28 tools.",
	},
	{
		date: "2026-10-24",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"reviewSubmission's live GitHub read no longer fails when GitHub rejects the server's token. On 1.9.109 every repo evidence item with hackathon=hackmeridian-2026 answered could-not-check, \"GitHub answered 401 for the repo.\", because GitHub answers 401 for the token the server reads with. A rejected token is now left out for 15 minutes and the call is made again without it, which GitHub serves for a public repo at its unauthenticated limit.",
		detail:
			"The 401 response is not read as the token's pool: it carries the unauthenticated pool's headers (about 60 calls an hour), which read against the token's floor of 1,500 would have stopped every read until GitHub's reset. Without a token the pool is the server's address, so reads stop only when GitHub reports none left, and the reason says so. After 15 minutes the token is tried again, so a replaced token is used without a deploy. Raw files were always read without a token. Reads through GitHub's GraphQL API, such as a project's GitHub stats, still need a token GitHub accepts.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.110",
		type: "fixed",
		summary:
			"searchHackathonBuilds reads a question by its topic. When q ends with ? or opens with a question word or an auxiliary (which, who, what, has, did, is, can and the like), its question marks and 24 words that ask about an outcome or the past (won, win, wins, winner, winners, winning, prize, prizes, award, awards, awarded, placed, hackathon, hackathons, built, builds, past, ever, previous, previously, anyone, someone, already, before) are not searched, unless they are all q holds. Counted as concepts, they matched games with prize pools and halved the share an on-topic build covered, and the question mark kept the last word from matching. vetIdea, hackathonBrief and analyze read the same words.",
		detail:
			"A query that is not a question is unchanged: in a fantasy game whose winners split the prize pool, winners and prize are the idea. Measured by replaying the real search, prior-art and brief code over 305 frozen queries captured from live 1.9.99 to 1.9.101, the three winners questions of a priority battery and a fresh 20-question set (both captured from live 1.9.108, the fresh set written and labelled blind before its capture), before the reranker, every moved row graded blind or by earlier grades: the 297 frozen queries holding none of the words and no question mark are byte-identical, and so are the 5 that hold a word but are not questions; the battery's required winners in the first 20 rows go from 2 of 6 to 4 of 6 (Comet x Hoops Finance and YieldBack.Cash for Blend, which name Blend but not lending protocol; DeFi Quest for passkeys, through its declared passkey-kit); the fresh set's from 33 to 34 of 37 (keyword mode 5 to 13), and no question loses one; on frozen queries no on-topic build is lost and none off-topic enters a top 5 (on x402!!! paywall??? three paywall builds take the place of two x402 builds and one partly on-topic, all six on-topic or partly); the unused-words claims stay true (0 false of 592). Live, after the reranker, the three battery questions are expected to meet 3 of their 6 required winners, not the replay's 4: the reranker is not replayed, it orders the first 50 rows by a build's name and summary alone, and DeFi Quest's passkey is only a declared package (passkey-kit), which the reranker does not read. The battery's other two winners (a passkey policy-signers build and Wraith, whose bridge is not in its summary) match no word of their questions and are reachable only by meaning. A word of four letters or more still matches inside a longer word, so with blend the only concept a build that writes blending enters the Blend question's top 5 (4 rows; 11 off-topic rows leave), and care in animal care matches GlobalCare. A question whose topic is itself one of these words (a game where players win prizes) searches it only by meaning, and so does one asked without its mark (is prize pool game live searches pool and game). Not read as questions, so their outcome words still count: an imperative (show me, list), a leading any, a quoted question, a q whose only question mark is mid-query, and an opener joined by a hyphen or an apostrophe (how-to, do-it-yourself, who's), which is a topic.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.109",
		type: "added",
		summary:
			"reviewSubmission takes hackathon=<slug> (hackmeridian-2026 today): each of the event's judging criteria, in its record's words, with the evidence a judge would find in the team's GitHub repo, read live, or `checkable` false with the reason. A GitHub repo with no stored submission is now reviewed from that read (`stored` false) instead of answering 404. Evidence, not a verdict: no score, no pass or fail.",
		detail:
			"The criteria are data in the event's curated record, held by a test to one clause of its judging sentence each, no criterion holding a comma or an and: Genesis on problem clarity, MVP quality, Stellar integration and continued development potential; Scale on milestones against goals set at pre-event intake, SCF eligibility, production readiness and ecosystem impact. Mapping: Stellar integration rests on stellarPackages (Stellar packages the manifests declare, Scout's list, with the SDK versions declared), contractCrates (Cargo.toml crates building a deployable Soroban contract) and contractIds (ids the README names, not checked on chain); MVP quality on testFiles, ciConfig, releases, contractIds, website (the repo's website field, whatever it points at, never called a demo) and demoLinks (README links Scout reads as labelled a demo or live app, none inside an HTML comment, not opened); production readiness on the same and contractCrates; continued development potential on lastCommit (commits on the default branch, the last one's date); SCF eligibility on scfRound, the live SCF round state scfPitch reads, with eligibility itself left to SCF's prescreen. Problem clarity, milestones against intake goals and ecosystem impact are `checkable` false: decks, videos, submission answers and intake goals are not read. Each item is {id, state, finding, values, count}; state is found, not-found (only within what the finding says was read) or could-not-check (never a no); count is null whenever the part read was partial. The read: GitHub REST, 4 calls (the repo, its default branch's newest commit and its newest release, then the tree at that commit, never at the ref HEAD), then the README and up to 12 manifests from raw.githubusercontent.com at the same commit, uncompressed and cut at a byte cap (a file that is not UTF-8 text is left unread), off the REST pool, with the scan's own parsers; `repo.commit` names the commit and every finding read from the files cites it; inside 4 seconds; kept 5 minutes per repo (1 minute when a part was not read; each part in `unread` gives its own reason); at most 240 REST calls per server instance per hour, a quarter of them for any one caller, and none while the token's pool is under 1,500, so the scan lane keeps its budget; never past a repo that is not public, which answers 404. A repo held for malware is not read. Requests with hackathon are limited to 20 a minute per caller (429). Without hackathon nothing changes: two live stored bodies replayed through the new handler are byte identical, and an unstored repo still answers 404, whose advisory now names the parameter. Measured on 40 public repos never stored, each set labelled by hand from GitHub before its first run: first runs served 10 false items in 375, each fixed by its class with a failing-first test (a test count follows only named conventions, so it is a floor; no count over a partial read; a demo label comes only from the link's own text and line, never from a passing verb or a link its words call docs; no SDK version is cited for a workspace, file or git reference; the demo sentences speak of what Scout reads, not of every label a README uses). On the final code all 40 were run again: 400 items, 0 false, each change since labelling re-read on GitHub. Every not-checkable criterion carries its reason. Over those 40 cold live reads the read took 478 to 1,542 ms (median 988), inside the 4-second budget, and 0 to 2 ms from the cache. scout-mcp's review_submission takes hackathon from its next release.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.108",
		type: "added",
		summary:
			"A hackathon winner that no other rule links now links to the one directory project whose name or alias it carries (a trailing 'Stellar' aside) when a page says so too: the project's SCF page links the winner's DoraHacks page (`project.basis: scf-page-and-name`), or the winner's DoraHacks page lists the project's website or X account (`submission-links-and-name`). After the sync lane's next run, YieldBack.Cash (3rd place, Stellar Hacks: Blend; later SCF round 38) and PayZoll (first place, Stellar Build Better; later SCF round 36) link to their projects; no other link changes.",
		detail:
			"The sync lane reads both pages for each such winner, reusing the DoraHacks read it already makes, and reads nothing new for anyone else. A name alone never links (a name-only rule was right 3 times in 15 in an earlier check), and neither does a shared account alone. A page it could not read decides nothing: a link these rules stored for the same project is kept. A submission that did not win, or one off DoraHacks, is not considered. Measured read-only on live 1.9.101 (1,356 stored submissions, 1,137 directory rows, every winner's DoraHacks page and every SCF page the directory names): of the 68 DoraHacks winners, 6 are linked today and the lane's next run adds clevercon through 1.9.95's moved-repo rule; of the 61 left, 2 carry the name of exactly one project and both are linked by these rules, each checked by hand against its DoraHacks page, its SCF page and the directory row. The other 59 carry no directory project's name. Without the winner limit the rules would consider 17 more submissions, generic names among them, and link none. This release's linker reproduces what all 1,344 stored DoraHacks submissions serve today (32 linked), and the new rules lose or change none, since they act only where every other rule found nothing. Every operation that serves a build's `project` serves these links (getHackathonSubmission, searchHackathonBuilds, getHackathon winners, reviewSubmission, hackathonBrief), and analyzeHackathonSubmissions counts them in its project, projectStatus and scf facets, whose project label now names every link rule.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.107",
		type: "fixed",
		summary:
			"searchHackathonBuilds reads smart wallet and smart account as one concept: either phrase (spaced, hyphenated, underscored or joined, singular or plural) or a passkey mention (passkey, passkeys, webauthn) satisfies it, and smart or wallet alone no longer does. q=smart wallet matched 167 submissions, 4 of its first 10 off-topic; it matches 21, all of its first 10 on-topic. q=passkey smart wallet with winnersOnly=1 lists two on-topic winners (DeFi Quest and Tukar, both declaring passkey-kit) where it listed one. vetIdea's prior art reads the same concept.",
		detail:
			"A passkey in q is never widened. When a build satisfies another concept of q with its passkey mention, that concept takes it, and in that build the smart concept needs one of the phrases; a q holding both phrases has one concept. vetIdea's one-word evidence rule counts either phrase, and an untaken passkey mention, in the build's own name or description, and its note names what satisfies the concept. Measured by replaying the real search, prior-art and brief code over 305 frozen queries captured from live 1.9.99 to 1.9.101, before the reranker (a live page's order can differ), with every moved row graded by this round's and earlier rounds' blind grades or the labeled set's labels: the 269 queries holding neither phrase nor a hyphen are byte-identical; q=smart account matched 120 and matches 21, its first 10 on-topic 5 to 10 and off-topic 5 to 0; 23 off-topic builds leave a top 5 and none enters; the unused-words claims stay true (0 false of 529); 10 adversarial probes are unchanged. Trade-off: in 37 list rows an on-topic build leaves a top 5, a top 20 or a matched list. 30 are swaps, another on-topic build taking the place. 7 are real losses on 3 query and build pairs: on q=passkey or smart-wallet onboarding, Veil and Passkey-Kit integration fall from 5th to 6th, passed by a build that writes passkey smart accounts and says nothing of onboarding; on one held-out evaluation question, Zelyo leaves the matched list it entered partly on the word smart in smart contracts. vetIdea's prior art for q=smart account policy signers lists 1 build where it listed 4; the three that leave were graded partly on-topic. Not measured: a q holding the phrase and one other word now has two concepts, so, as for any two-word q, a build holding either one matches: q=smart wallet payments matches 290 builds where it matched 71, the builds holding the phrase or a passkey first.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.106",
		type: "changed",
		summary:
			"locateSource reaches the symbol a natural question means. Adjacent words of q also match as one name ('token interface' reaches TokenInterface, 'Stellar Asset Contract' StellarAssetContract), an identifier typed in q (simulateTransaction, __check_auth, secp256k1) counts double, a short synonym map matches crypto and auth words to the names the code uses (passkey and WebAuthn as secp256r1, Ethereum as secp256k1 and keccak256, SEP-41 as TokenInterface, SAC as StellarAssetContract), a repo named in q adds 8 where it added 3, and a typed stellar-cli command (stellar contract invoke, soroban contract build) ranks the module that implements it first. Rust `impl Trait for Type` blocks are now pointers, and OpenZeppelin/stellar-contracts joins the allowlist (not indexed until its first fill: until then meta.warnings names it and its meta.index ref is null).",
		detail:
			"Joined words: runs of adjacent plain words (a stopword, a filler word, a repo name, an identifier or punctuation ends a run) are read as one name; the best span per run adds 8 when it is the whole symbol, heading or file name and 5 when the name holds it, times the square of the share of the run it covers; a symbol counts a held span only when the span is the whole run. A typed identifier (camelCase, PascalCase, snake_case, a::path, a.member, a --flag, kebab-case of three parts, letters run into digits) found whole in a name counts twice its tier; a synonym in identifier form counts the same. The synonym map is source-locator-synonyms.ts, each entry with its reason and a test. A repo named in q by owner/name or alias (openzeppelin names OpenZeppelin/stellar-contracts; 'stellar contracts' in prose names no repo) adds 8 to its pointers, the weight of an exact name; repo= stays the filter. A command is stellar or soroban, or an alias naming stellar-cli ('the stellar CLI'), followed by two or more lowercase words (alias and filler words skipped; punctuation or a stopword other than build or show ends it), and counts only when some pointer's module implements it; every row under cmd/soroban-cli/src/commands/<words> is read and gains 8 per matching command word (matchReason 'implements contract invoke'), the deepest module first. New locators: top-level Rust trait implementations, written impl Trait for Type with generic arguments dropped, with a per-file cap of their own so no existing pointer moves. factors gains join, ident and cmd; score's maximum counts each word at its strongest form, so a single synonym no longer pins every top pointer at 100; meta.note describes the ranking. The index gains 872 impl pointers in the eight repos (creates only, no existing row changes: the builder's dry run over the indexed commits plans create 872, update 0, delete 0) and 3,591 pointers for OpenZeppelin/stellar-contracts once filled. Measured offline over the indexed commits (improvements/audits/2026-10-23-locate-ranking): a 24-question dev set at symbol level, top 10 from 12 to 20 (16 tuned: 8 to 14; 8 held out: 4 to 6); the two frozen batteries keep every top-10 hit, no case below its earlier file rank (top 1/3/10 by file 16/20/20 to 18/20/20 and 10/12/15 to 11/14/17); six priority builder questions 0 to 3 strict passes.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api", "skill"],
		version: "spec@1.9.105",
		type: "fixed",
		summary:
			"A Live project whose DefiLlama protocol is dead no longer reads as plainly Live. searchProjects rows with a DefiLlama link (llamaSlugs) now carry statusChecks and statusCaveat: when DefiLlama marks every linked slug dead (a deadFrom date, or deprecated with nothing locked and no live listing in its family), or when a DEX, Lending, Bridge or Yield row has a DefiLlama TVL of 0 read in the last 14 days and no tracked contract moved for 60 or more days of observed time, a Live row serves a one-sentence caveat and its statusConfidence is halved; the status itself does not move. verifyClaim type=live applies the same checks: the verdict stays supported, the statement carries the caveat, a status-check evidence row names the fact and confidence is halved. Rows without a DefiLlama link are unchanged. Allbridge served Live at 0.9 high while DefiLlama marked allbridge-core deprecated (deadFrom 2026-08-31) after the July 2026 Core exploit.",
		detail:
			"Each check is hit, clear or could-not-check, and a failed or missing read is never a hit: a listing not read yet, a slug missing from DefiLlama's list (a rename or removal, as soroswap's mapped slug on 2026-10-23), a dead slug beside a missing one, a deprecated slug that looks superseded (no deadFrom while value is still locked or a family listing is live; 66 of DefiLlama's 909 deprecated rows on 2026-10-23, including all 63 that still hold value), a null TVL, a TVL reading older than 14 days, a row with no tracked contract, contracts never measured, and silence observed for under 60 days are each could-not-check. statusChecks is present only on rows with a DefiLlama link and statusCaveat only beside it; null means no check hit or the row is not Live. The facts are stored by the enrich lanes: enrich-tvl records DefiLlama's verdict on the mapped slugs (llamaListing, read from the full /protocols list), no longer writes 0 for a retired protocol whose TVL DefiLlama serves as null, and keeps the last good figure when a live row comes back without one; enrich-onchain records when its contracts last moved (onchain.quietSince) and reads it back, so the TVL rule can speak only after 60 days of readings. Until the lanes run, every listing check reads could-not-check. Allbridge's mapping moves from allbridge-core to allbridge-next (Allbridge Next, no TVL figure upstream), so its tvlUSD becomes null with llamaSlugs [allbridge-next]: with llamaSlugs set, tvlUSD null now means the linked protocol publishes no Stellar TVL figure. Its description (curate lane) now says what the operator's pages say: Allbridge Core was exploited on 2026-07-19, its pools were discontinued in July 2026, the relaunched Core's Stellar support is unavailable pending audit, and Allbridge Next is a newer bridge. The Core pool routes and the curated Core network matrix on allbridge and estrela are cleared, so routes serve null and networks serve their derived basis. The skill's API reference says how to relay the caveat. Measured on 1,005 public rows (live 1.9.102, DefiLlama /protocols read 2026-10-23 21:51Z): 18 rows have a DefiLlama link; with the listing the lane would write, the guard caveats 1 row (Allbridge), and the TVL rule hits none (the only Live TVL-0 row, Allbridge, has 6 days of observed contract silence on record). None of the 20 highest-prominence Live rows is caveated. A replay of the real search handler over 30 captured query pages, base and this change on the same rows: all 467 served rows without a DefiLlama link and all 10 pages with none are byte-identical.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api", "skill"],
		version: "spec@1.9.104",
		type: "changed",
		summary:
			'An award several placements of one event share is served as `awardCategory`, never as a winner\'s `award`. All five Stellar Hacks: Real-World ZK winners were served award "$10,000 XLM Prize", the title of the award their placements sit in, beside their own prizes of $5,000 to $750, so an agent could report each as having won $10,000. On 34 winners of 7 events (Real-World ZK, Agents, Scaffold Stellar, Blend, KALE x Reflector, PaltaLabs and Build Better) `award` is now null and the title is in the new `awardCategory`: searchHackathonBuilds rows, getHackathon winners, submissions and hidden winners, and getHackathonSubmission and reviewSubmission, top level and entries.',
		detail:
			"The rule: within one event, the same award text on winners of different placements names their category, and so does a title that states more money than a winner's own placement ('$10,000 XLM Prize' on '1st Place - $5,000 in XLM'). DoraHacks nests placements under one award, and the sync stores the award's title on each winner. The same text on winners of one placement stays each one's own `award` (Build on Stellar Chile's featured video pitch prizes, given to 10 and 5 winners; Stellar LATAM's two Track 2 co-winners), as does an award per winner (ZK Gaming's '1st Place - $5,000'). getHackathon, getHackathonSubmission and reviewSubmission also count the placements of winners hidden upstream; search reads served winners only. Every row that serves `award` now also serves `awardCategory`, null when nothing on record marks the award as shared. What a winner won is still `placement` (`hackathonPlacement` on getHackathon) and `prizeUsd`. Search still matches the title's words: matchedTerms reads the award or award category. getHackathonSubmission and reviewSubmission read the winners of a submission's events when it carries award text, and answer 503 when that read fails rather than serve an award they could not check. Migration: spec 1.9.26 to 1.9.101 documented `award` as the award category title, so a client that shows it as the category label now gets null on 34 of the 66 served winners with award text; read `awardCategory ?? award` for the old value. Checked: a replay of the real handlers over a live capture of 10 events (37 requests) differs from the base only by the new key and by these 34 winners' award moving to awardCategory; 10 winners hand-checked against DoraHacks' own winner assignments.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.103",
		type: "fixed",
		summary:
			"searchRepos no longer lets a weak match lead because its contract is used on mainnet: verified usage (codeInUse) now breaks ties at equal match score instead of ranking above the score. blend-capital/blend-contracts (Blend v1, score 16) led a question about scaffolding a Soroban dapp over rows scoring 46 and a question about smart account spending limits over rows scoring 41.8, and reflector-network/reflector-contract (score 3) led q=smart account; Heliobond/frontend, Gloriachinedu/lumenflow-contracts and stellar/smart-account-kit lead them now. A repo whose successor is also in the results gives the successor its place and sits directly below it: q=Blend now leads with blend-capital/blend-contracts-v2.",
		detail:
			"Usage is an authority signal: two rows in the index carry it today (blend-capital/blend-contracts and reflector-network/reflector-contract, both linked to directory projects), and above the match score either one led any page where it matched one word and tied on Stellar evidence and identity. Every tier above the score is unchanged, so canonical repos, exact names and curated flagships keep their places (reflector-contract still leads q=oracle as the first oracle flagship). The successor of a repo is its successorRepo, else the curated supersededBy; a q that names the old repo itself keeps it first, and a successor not in the results changes nothing. Measured by replaying this tree's searchRepos over the whole repos index (13,698 rows, read from the collection's public REST read on live 1.9.101); the base replay matched live on 145 of 145 first pages. 60 exact-name lookups (30 repos by owner/name and by bare name) keep every rank 1, and q=Reflector keeps a Reflector repo first. Every keyword query whose results hold no used row and no repo with its successor (17 of 52) answers byte for byte as before; 11 first rows change across the 145 replayed queries, each from a used row or a successor. Six HackMeridian tools questions: no expected repo ranks lower (OpenZeppelin/stellar-contracts 71 to 70, stellar-scaffold/cli 111 to 110, the other four unchanged). A dev set of 25 builder questions keeps 9 with an expected repo in the top 5. Not shipped: dropping punctuation and question filler from q, measured in the same round, which made two of those questions rank their repo lower.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.102",
		type: "fixed",
		summary:
			"searchHackathonBuilds: a hyphenated phrase in q now matches its other number too, spaced or joined. q=smart-accounts missed Stelakey, which writes smart account, and q=pay-per-calls missed the one submission that writes pay per call spaced. The unused-words line reads the same forms. The number varies on the phrase's last part only, so q=stellar-ens does not turn into stellar en.",
		detail:
			"A hyphenated phrase is one concept, matched spaced (smart account) or joined (smartaccount); it matched only the number typed. It now matches both, the same way single words already did. Replayed over every frozen builds query that holds a hyphen (23 runs): 21 are byte-identical, one changes one score and one changes order only (no build enters or leaves any list, and no warning changes).",
	},
	{
		date: "2026-10-23",
		surfaces: ["mcp"],
		version: "scout-mcp@1.8.0",
		type: "added",
		summary:
			"scout-mcp 1.8.0 adds locate_source, the MCP tool for locateSource: where in Stellar's own code a CLI flag, config option default, SDK or host function, or contract interface is defined, as scored pointers with a pinned GitHub URL (filters repo, kind, page). search_projects and search_repos take `view` (full or compact rows, for clients that cut long tool outputs). Two declared filters now reach the API: search_repos `activity` (which also takes maintained) and get_leaderboard `type`; before, each call returned the unfiltered list. search_hackathon_builds says that an event named in q becomes the hackathon filter (spec 1.9.100) and forwards hackathon with no value, which searches the words as text in every event. search_projects takes `type` (the 25 project types) and drops `hackathon`, and get_leaderboard drops `include`: the API ignored both. 28 tools.",
		detail:
			"locate_source keeps the API's semantics: pointers [] with total 0 means the indexed repos were searched and nothing matched; pointers null means nothing could be searched (a repo not indexed yet, said in meta.note, or an HTTP 503 to retry). Its repo values and page range (1 to 2000) are checked before the call; an API 400 comes back as a tool error. A compact page comes back as unindented JSON and all other output stays indented: through the tool on 2026-10-23, search_projects q=lending was 120,796 characters full and 23,091 compact (29,514 when compact was indented). search_repos activity and get_leaderboard type were declared in the tool schemas but never sent. search_projects hackathon and get_leaderboard include were sent, and the API answered each with an unknown-parameter warning and an unfiltered list; search_projects status no longer lists Pre-Development, which the API refuses. The smoke test now sends every declared parameter of every tool to a local stub and fails on any parameter that leaves the request unchanged or that the schema refuses. Its publish run is read-only and leaves the checks that ride on live-data margins to SMOKE_STRICT=1.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		type: "fixed",
		summary:
			'getLeaderboard no longer reports `type` as ignored. It applied the filter, but its list of known parameters left type out, so every filtered response also carried the meta.warnings line "Unknown parameter(s) ignored: type. Results are NOT filtered by them."',
		detail:
			"Found in review of scout-mcp 1.8.0, whose get_leaderboard sends type on every filtered call. The warning still names any parameter the route does not read (include, for one) and now lists type as supported. No spec change: getLeaderboard already declared type.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.101",
		type: "fixed",
		summary:
			"Winners-only and partial rows no longer distort a served number. HackMeridian 2025, Build on Stellar Philippines 2026 and APAC Stellar Hackathon 2026 hold only the winners a curated import stored (6, 5 and 1): compareHackathons served submissionCount 6, 5 and 1 and getHackathon served hackmeridian-2025 totalSubmissions 6 with tracks of 3 and 3, where its record gives 110+ submissions. Their field counts are now null, with a declared `coverage: winners-only` and a note, winner counts and the declared hackersCount kept. No ratio is computed over incomplete rows: APAC's prizePerWinnerUSD, its 60,000 pool over the 1 winner it publishes, is null with the reason in the row's notes, and analyzeHackathonSubmissions across every event leaves the 12 curated winners out of its counts and shares (winners 68 of 1,371, was 80 of 1,383), saying so in one meta line. getHackathon serves null, never [], for tracks and prizeTiers it cannot know, and serves HackMeridian 2026's two categories, two thematic tracks and judging sentence from its record.",
		detail:
			"Coverage is decided from an event's stored rows, by one rule every reader shares: winners-only when every stored row is a curated winner (a curated-<event>-<name> id), full when the daily DoraHacks sync stored the rows. `coverage` is present only on a winners-only event; absent means full, or nothing stored. compareHackathons: submissionCount and profile.submissions null; coverage on the row and its profile; deltas.notes names the events and drops the submission-count spread for them; they are left out of facetShifts and of the note for events with nothing stored. getHackathon: hackathon.coverage and profile.coverage; stats.totalSubmissions, stats.outcomes and every tracks[].submissionCount null, per-track winnerCount kept; stats.coverageNote says only the winners are on record; meta.note no longer calls such an event a DoraHacks event. One rule for every ratio served over stored rows: its denominator never comes from incomplete rows, meaning only the winners are stored (coverage winners-only) or the winners are published only in part, which a curated event's dated winners note records (apac-stellar-hackathon-2026 is both). compareHackathons serves prizePerWinnerUSD and activeRatePct null there, never a computed number, with one line per withheld ratio in a new row `notes`; a winners-only profile serves every share null, its counts kept; reviewSubmission's share of a category across every stored submission leaves winners-only rows out. analyzeHackathonSubmissions: when the counted set also holds full listings (every request across all events), winners-only rows are left out of every count and share and meta.warnings names the events and the rows left out ('left out of every count and share: 12 rows of hackmeridian-2025 (6), ...'); when they are all the set holds (a hackathon value naming only such events, or a filter such as track=open innovation), their counts stay, every share is null and a line names them. searchHackathonBuilds and analyze warn when a hackathon value names such an event. compareHackathons now declares the deltas it already served (prizePoolUSD, submissionCount, prizePerWinnerUSD, hackersCount, activeRatePct). getHackathon tracks and prizeTiers: an empty list says none, so a list not known is null, with hackathon.notes (present only then) saying why. With a roster held, tracks come from it as before; with none, from the tracks and categories the event's record declares (kind category or track, a one-line description, counts null), else null; a winners-only event whose winners name no track (the Philippines hackathon) serves null. A curated record may now declare tracks and a judging sentence copied verbatim from its description; a test holds both to the description, so they make no new claim. HackMeridian 2026 declares Genesis and Scale (categories) and Stellar Unlocked and Stellar Composed (tracks), and its judging sentence is served as rules.judgingCriteria with source (hackmeridian.com) and checkedOn (2026-10-20); Stellar Journey to Mastery declares its builder and startup tracks; the Jaipur camp and the Builder Summit serve tracks null. On an event off DoraHacks prizeTiers is null when its record itemizes no prize by place (all seven today), while a DoraHacks page with no itemized split keeps []. Measured by replaying the real handlers over the index captured from live 1.9.97 (1,383 event entries, 27 listed events: 20 full, 3 winners-only, 4 with nothing stored, none mixing curated and synced rows); the replay reproduced all 27 live event pages. Of 458 requests, the 270 naming only full events are byte identical (190 compare pairs, 20 event pages, 40 analyze requests with a hackathon filter in one and two dimensions, 20 builds searches); the 86 compare pairs naming an event with nothing stored are identical; the 4 pages of those events change only in tracks, prizeTiers, notes and rules; all 98 requests naming a winners-only event change. Across every event: facet=placement field 1,383 to 1,371 and winners 80 to 68 (share 0.058 to 0.05); facet=event leaves out the 3 events and 5 shares move by 0.001 to 0.002; by=event keeps its 20 full groups identical; winnersOnly=1 counts 68 winners, was 80. A sweep of 1,582 field checks over those bodies passes and fails 726 on the base. A value only left-out rows carry (facet=event&value=hackmeridian-2025, facet=track&value=Open Innovation) serves its 0 with every share null, winnersVsOthers included, and a line saying so, where it served a share of 0. getHackathon's submissions and winners rows on a winners-only event carry source curated, not dorahacks. searchHackathonBuilds' counts.entries and analyze's total.builds now differ, as both texts say, where a declared package matched q or analyze left out winners-only rows. Not changed: DoraHacks events whose winners are hidden by their teams or named off DoraHacks keep their prize per winner (they are full events); getHackathons serves no submission counts or tracks.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.100",
		type: "fixed",
		summary:
			"searchHackathonBuilds reads an event named in full in q as the hackathon filter: q=HackMeridian 2025 serves that event's six winners, each with its track, where it served 5 builds from three other events. meta.inferredFilter {hackathon, matched} and a meta.warnings line say what was inferred; send hackathon= with no value to search the words as text in every event, as before.",
		detail:
			"With no hackathon parameter, an event's title (in any case, accents and punctuation aside) or its slug (hyphens included, in any case), on whole words, becomes the filter and leaves q; the longest name wins. The rest of q is searched inside the event. A rest made only of words the search skips (stopwords and generic words such as app, token, crypto, money, stellar, github) and words that ask for the event's entries (winners, builds, projects, submissions, hackathon, places, first to third, awards, rankings, leaderboard, participants, demos) leaves nothing to search, and the event is listed as hackathon=<slug> alone lists it, winners first: q=HackMeridian 2025 winners and q=HackMeridian 2025 first place list the six winners. When the rest matches none of the event's rows, none of them holds a description and no other filter narrowed the search, a meta.warnings line says so and that hackathon=<slug> alone lists them: q=HackMeridian 2025 top three matches none of its six winners, whose rows hold a name and a track, so that 0 says the rows hold nothing to search, not that nothing was built. Words that start the titles of two or more events and hold a word other than a stopword infer nothing, and one meta.warnings line names the events (HackMeridian: hackmeridian-2025 and hackmeridian-2026; Stellar Hacks: 6 events); so do the full names of two events. A run inside a title is not read (ZK Gaming, real world), and a slug counts only with its hyphens, so 'build on Stellar' or 'Stellar LATAM' in a topic query never becomes the build-on-stellar or stellar-latam filter. Any hackathon parameter turns this off, and one that does not select the event q names adds a warning. The events are found with no read: those the cached index holds plus the curated events off DoraHacks, all 27 getHackathons lists today. Inferring an event with no stored submissions reads the event listing, as an explicit hackathon=<that slug> does. Measured by replaying the real handler over all 1,356 stored submissions captured live on 1.9.99, with each query's live meaning scores: 30 of 30 probes behave as specified, 6 of them aimed at false positives, and all 724 requests of the frozen builds-search queries in improvements/audits (180 queries: the 140 labeled ideas, two nonsense batteries and their probe, the passkey checks, one-word, short and test ideas and size probes; default, limit 100, keyword and meaning) answer byte for byte as before; none of the 180 holds an event name or slug. Of 1,331 distinct stored build names sent as q, none infers an event, and one, whose name ends '(Stellar Hacks)', gets the partial-name line. analyzeHackathonSubmissions, vetIdea and compareHackathons are unchanged. scout-mcp's search_hackathon_builds describes this and passes an empty hackathon through, from its next release.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.99",
		type: "added",
		summary:
			"New locateSource (GET /api/sources/locate?q=): scored pointers to where a CLI flag, config option default, SDK or host function, contract interface or doc section is defined in eight Stellar repos (stellar-core, rs-soroban-sdk, rs-soroban-env, js-stellar-sdk, stellar-rpc, quickstart, stellar-cli, soroban-examples). Each pointer names the repo, the commit read, the path, the symbol or heading, the line, the git blob sha, why it matched and a pinned GitHub URL; never file content.",
		detail:
			"Filters: repo (owner/name, e.g. stellar/quickstart), kind (file, symbol, heading), page (10 a page, 1 to 2000). pointers [] with total 0 means the indexed repos hold no match; pointers null means nothing could be searched: a 503 when the index cannot be read, a 200 with meta.note when the repo is not indexed yet, and meta.warnings names allowlisted repos not indexed yet. Unknown parameters and values answer 400 with the valid set. The index holds names, lines and hashes only (21,440 pointers at the 2026-10-23 HEAD commits) and is rebuilt daily from public tarballs by a lane that writes only new, gone or changed-blob pointers; until its first run every answer is pointers null with a note, never []. Ranking is lexical: an exact symbol or file name first, then an identifier held in a name, words in a symbol or heading, path words; naming a repo in q lifts it. Measured before shipping on a held-out battery of 20 locator questions written by a separate agent: 15 found in the top 10 (a pointer at a full-answer file), 12 in the top 3, 10 at rank 1. Not covered: JSON and other file types without a locator rule (soroban-env-common env.json, for one), content words that appear only in comments or help text, and repos outside the eight.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.98",
		type: "changed",
		summary:
			"Hackathon prior art is reranked. In hybrid mode, searchHackathonBuilds reorders its first 50 builds with a reranker that reads q with each build's name and summary (new meta.reranked). vetIdea lists the builds of the reranked top five that the reranker scores at least 0.45 (new priorArt.buildsReranked), and hackathonBrief lists its winner slots and then vetIdea's builds. When the reranker fails, takes longer than 2 s, or would follow a search by meaning that already took over 3 s, today's order and rule serve, and the answer says so.",
		detail:
			"The reranker is a cross-encoder model (rerank-2). It reads the idea and each candidate together, where the hybrid order blends word coverage with meaning scores computed apart. It does not read placement, so within the first 50 a winner keeps no edge; rows past 50 keep the hybrid order. Measured on 140 labeled ideas, replayed over all 1,344 stored submissions with each idea's live meaning scores (1.9.91), with blind grades for every build that moved (two passes, the stricter grade). On 13 held-out ideas, vetIdea's five went from 11 same-idea and 16 wrong builds to 14 and 10, the builds route's top 5 from 11 and 21 to 15 and 17, and hackathonBrief's builds from 11 and 16 to 13 and 11. On 30 fresh ideas vetIdea's wrong builds went from 24 to 21; on 36 short ideas its same-idea builds from 59 to 79, and on 34 test ideas from 15 to 19. The floor of 0.45 is the highest step that kept every same-idea build of the working ideas' reranked top five. Not shipped: listing the reranked top five without a floor (vetIdea's held-out wrong builds 16 to 17), and the reranked top five under the old word and meaning rule (same-idea builds on the test ideas 15 to 9). analyzeHackathonSubmissions counts and is unchanged. meta.reranked is present only with q when hybrid served and a build matched; false means every row is in hybrid order and meta.warnings says why: the reranker failed or took longer than 2 s, or it was skipped because search by meaning had already taken longer than 3 s (live, meaning adds 0.10 to 0.26 s and a whole vetIdea request takes 1.4 to 2.8 s, so a healthy request never skips). Each page is ranked by its own request, so a caller paging reads the flag on every page. priorArt.buildsReranked is false in keyword mode, when nothing matched, or when the reranker failed, was slow or was skipped, and null with builds. hackathonBrief resolves vetIdea's builds in its own ranking and then the index, so it lists one vetIdea found by meaning when its own search served keyword; one the index no longer holds is named in whatNotToClaim.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.97",
		type: "changed",
		summary:
			"searchHackathonBuilds no longer lists a build by its name alone when most of the words searched in q occur as a whole word in no submission: q=quantum llama sandwich lists 0 builds, was 2. meta.warnings now names any word of q that no submission uses and says what the rows are: a build listed by its words matches only q's other words (q=zero knowledge pogo stick lists zero-knowledge builds and names pogo and stick), a build found by meaning is close to q as a whole. It names a related form submissions do use (cash for cashing), and says when a build that matched by name was held back: q=church tithe donations app lists 0 and says 1 build matched by name for donations is not listed, counted in meta.counts.withheldByName. When nothing is listed it says a word may be misspelled, naming a used word one edit away only when that is clear (q=remitance app: remittance). vetIdea, hackathonBrief and analyzeHackathonSubmissions' q use the same name rule.",
		detail:
			"This rule was measured before 1.9.94 and held back because it missed a bar fixed before the run: on a fresh battery of 24 nonsense queries it had to halve the builds returned, and it cut them by 19% in keyword mode (538 to 436) and 14% in hybrid (683 to 584). The owner chose to ship it past that bar; every other bar held. Replayed over all 1,344 stored submissions: on 140 labeled ideas no build graded the same idea or related left the matched list, the top 20 or the top 5, in keyword or hybrid mode; vetIdea's five and hackathonBrief's picks are identical; one build leaves one idea's list (Stellar Health Point for 'loyalty points issued as tokens', graded not the idea). On the battery, queries returning nothing go from 9 to 17 of 24 in keyword mode and from 9 to 15 in hybrid; on an earlier 15-query battery the builds returned go from 20 to 9. What remains matches half of q's words, or one word of a two-word q, and the warning names the missing words. A word counts as used when any form of it (plural or singular, a synonym, a hyphenated phrase spaced or joined) occurs as a whole word, in any script with edge punctuation ignored, in a submission's name, summary, track, award or declared packages, every package counted. The warning never changes rows. On the 140 ideas it fires for 32 in keyword mode and 32 in hybrid; on the battery for all 24 in both modes; on 34 adversarial probes for 16. A separate check read back every claim in those lines: each named word occurs in no stored submission, each related form named is used (12 of the ideas name one, such as mint and minting for minted, hedge and hedged for hedging, shopping for shops), and the one spelling named, remittance for remitance, is used and one edit away; every withheld count matches the builds the rule removed. The rule withholds real name matches too, a class a labeled set does not show: q=church tithe donations app held back Donation Management and q=Sorobix IDE plugin held back Stellar-IDE, because church and tithe, or sorobix and plugin, are in no submission. The warning names each such case, never as no match, saying when a word was found only inside a longer word of a name (llama in MellaMate), and meta.counts.withheldByName counts the builds held back (1 for each of those); meaning mode lists no build by its name, so it holds none back. A related form is a stem of four letters or more with an ending grown back. The word itself takes back only inflections, so port is not portal and mill not million; a stem from dropping er or or takes back no bare stem, so center is not cent and wither not with; es is dropped only after ss, x, z, ch or sh, so themes is not them; a stem found by dropping s, ing, ed or est takes back inflections only, so ports is not portal, forming not formal and planning not planes (rent is still named for renting, rental no longer). A word with a used related form gets no spelling. A spelling is named only for a word of five letters or more, when the used word is one edit away (a letter added, dropped or changed, or two adjacent letters swapped), starts with the same letter, is not a prefix of the word nor the word of it, and is the only such word or used five times as often as any other. The line says if one of them is misspelled, correct it, never that a word is misspelled: a sweep of 2,410 dictionary words found the rule naming a used word for 70 words spelled right (games for gamer, routing for routine, discord for discard). A hyphenated phrase counts as one word, so q=zero-knowledge pogo stick (2 of 3 words in no submission) lists no build by name, while q=zero knowledge pogo stick (2 of 4) lists 156 with the warning.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.96",
		type: "added",
		summary:
			"searchProjects and searchRepos take view=compact: rows rebuilt from a fixed key list with left-out lists as counts, so a default page fits a 24,000-character tool output (projects q=lending 87,157 to 23,091 characters, repos q=soroban 77,322 to 13,096). Without view, or with view=full, responses are unchanged.",
		detail:
			"For callers whose tool output is cut at about 24,000 characters: on 2026-10-23 every default projects/search and repos/search page measured (13 requests) was over it, 25,868 to 94,602 characters, and limit=5 still was. view=compact keeps identity, rank and score, and the fields that answer the usual question; the key lists are in the CompactView schema. Project rows add reposCount and onchainContractsCount, repo rows (repos and codeReferences) add knowledgeNotesCount; deployment keeps only network and confidence only score and label. Every compact row carries the same keys, null where there is no value; a field missing from a compact row was left out, not found empty. meta.view, first in meta, says the page is compact and where the left-out detail is read (the request without view, or with fields=<names>; codeReferences rows from repos search). view=compact with fields, or any view value other than full or compact, answers 400 with validValues. Compact project rows keep via, so a semantic-fallback guess stays tagged. Both operations now declare their 400 (error plus validValues, and on searchProjects validStatuses, validTypes, validCategories or acceptedValues for the filter at fault), which they already answered undeclared. Project.via now names the value it serves, semantic, where it said vector. Measured compact at the default limit: 17,646 to 23,091 characters over 7 projects requests, 12,803 to 13,096 over 4 repos requests. Proof the default is unchanged: the real handlers replayed over live-shaped fixtures give byte-identical bodies (sha256) before and after the change, on 10 requests including fields=, an unknown parameter and the content-less call. Not changed: searchResearch (9,238 to 21,225 at its default of 8) and searchHackathonBuilds (17,444 to 19,935 at 20) already fit, and their size is the passage text and build descriptions an answer quotes, so they take no view parameter.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.95",
		type: "fixed",
		summary:
			"A hackathon submission whose GitHub repo was renamed or transferred now links to the directory project that lists the repo it moved to (`project.basis: moved-repo`), or by owner and name read on that repo (`moved-owner-and-name`). clevercon (2nd place, Stellar Hacks: Agents) links to CleverCon once the sync lane next runs; no other link changes.",
		detail:
			"The sync lane now reads, with each repo's activity, the owner/name GitHub answers the repo under, and stores it when the repo moved. The two repo rules read it only when the stored repo finds nothing: a link the stored repo, the demo site or the stored owner makes is unchanged, a repo two projects list stays unlinked, and a repo GitHub could not find (private and deleted look the same) is never taken as moved. Measured read-only on live 1.9.94: of 1,344 stored submissions, 1,185 carry a repo link (1,173 repos). Following github.com's redirects, 62 repos (63 submissions) moved, 930 did not, and 181 could not be resolved (177 answered 404). This release's linker over the 1,137 directory rows the lane reads reproduces all 1,344 links served today without the moves; with them it gains 1 link (clevercon, by the exact repo it moved to) and loses or changes none. 60 of the 63 moved submissions stay unlinked because no directory project lists their new repo or sits under their new owner; 1 has a project under its new owner with another name, and owner alone never links.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.94",
		type: "fixed",
		summary:
			"searchHackathonBuilds says when its rows match only part of q: when most of the words searched in q occur as a whole word in no submission and a build is listed by its words alone, meta.warnings names those words and says such a build is not evidence that the idea was built. q=quantum llama sandwich still lists its 2 builds, now with that line. No row changes. compareHackathons serves a count it could not read as null on every row, where it left the key out.",
		detail:
			"A build whose name holds one word of a longer q is listed, and a word of four letters or more also matches inside a longer word, so q=quantum llama sandwich lists a build named for quantum and one with llama inside its name. The new line reads '<n> of the <m> words searched in q (<words>) occur as a whole word in no submission in the index ...', or, when every word does, 'the word searched in q (<word>) ...' or 'none of the <m> words searched in q (<words>) ...'. A word counts as used when any of its forms (plural or singular, a synonym, a hyphenated phrase spaced or joined) occurs as a whole word, in any script and with edge punctuation ignored ('agents,' is agents, 'café' is a word), in a submission's name, summary, track, award or declared packages (the five common libraries left out). A build found by meaning (with similarity) is not covered by the line. Measured by replaying all 1,344 stored submissions with this release's code: every row of every ranking is identical with and without the change, on 140 labeled ideas (the builds route in keyword and hybrid mode, vetIdea's five, hackathonBrief's picks, and every row and field of the rankings prior art reads) and on a fresh battery of 24 nonsense queries captured live on 1.9.93. The line fires on 9 of the 15 battery queries that list builds, in keyword and in hybrid mode, and on 1 of the 140 labeled ideas ('loyalty points issued as tokens': loyalty and issued occur in no submission, and its only build listed by words alone is graded not the idea; the build graded the same idea is found by meaning). Not changed: dropping name matches when most of q's words are in no submission emptied q=quantum llama sandwich and lost no labeled same-idea build, but cut the battery's builds by only 19% in keyword mode (538 to 436) and 14% in hybrid (683 to 584), short of the half it was held to. Most of the rest match half of q's words (q=zero knowledge pogo stick lists 156 builds on zero and knowledge) or one word of a two-word q (q=pay per yodel lists 132 on pay). compareHackathons: on 1.9.93, slugs=stellar-hacks-zk,hackmeridian-2025 served stellar-hacks-zk submissionCount 319 and no submissionCount or winnerCount key at all on hackmeridian-2025, a listed event with no stored submissions, while deltas.notes called the counts absent, not zero. Every row now carries submissionCount, winnerCount, prizePoolUSD and hackersCount, null when no source gave the value (could not check, never zero). prizePoolUSD and hackersCount were left out for the same reason: the event listing publishes none (a 0 counts as none), or the row comes from a curated event record, which carries neither. stillActiveCount, liveCount and activeRatePct stay curated-only and prizePerWinnerUSD stays derived: left out where they do not apply, as before.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.93",
		type: "fixed",
		summary:
			"searchHackathonBuilds matches the packages a build's repo declares: q=passkey&winnersOnly=1 lists Tukar and DeFi Quest, whose repos declare passkey-kit, where it listed none. Packages of the five libraries more than a tenth of read repos declare (Stellar JS SDK, Soroban Rust SDK, Freighter API, Stellar Wallets Kit, x402) do not count.",
		detail:
			"On searchHackathonBuilds only, a query word now also matches a package in a build's `stack` (read repos only); matchedTerms names the word, and `stack` shows the package. meta.counts.entries uses the same matching, so where q matches a package it can exceed analyze's total for the same filters. Of the 1,013 repos read on 2026-10-23, 77% declare the Stellar JS SDK, 66% the Soroban Rust SDK, 36% the Freighter API, 27% Stellar Wallets Kit and 12% x402; the next, @stellar/design-system, 5%. q=passkey matches 15 builds, was 4. A word inside a package name counts, so wallet matches stellar-hd-wallet, sdk matches @defindex/sdk, and tooling packages answer plain words too (design and system match @stellar/design-system, xdr the XDR packages, utils stellar-contract-utils). Measured by replaying all 1,344 stored submissions with each idea's live meaning scores (1.9.91): on 140 labeled ideas no build graded the same idea left the matched list or the top 20, in keyword or hybrid mode. Prior art (vetIdea, and the vet blocks of hackathonBrief, scfPitch and reviewSubmission), hackathonBrief's builds and analyzeHackathonSubmissions' q do not match packages and are unchanged: on the 140 ideas their rankings are identical, row for row. Matched there too, packages changed vetIdea's five for 3 of the 140 ideas, adding 3 builds a blind labeler graded not prior art and moving a same-idea build to sixth. Unchanged: a build named for one word of a longer query is still listed (q=quantum llama sandwich lists 2); holding name matches to the half-of-words rule removed 8 same-idea builds from labeled ideas' keyword matches, so it did not ship.",
	},
	{
		date: "2026-10-23",
		surfaces: ["api"],
		version: "spec@1.9.92",
		type: "fixed",
		summary:
			"Eight hackathon and directory answers that read a gap as a zero or gave no way forward now say what they hold: a package name counts under its library in analyze, ramp providers typed anchor answer type=on-off-ramp, compare labels curated events and names missing counts, an unknown event slug points to getHackathons, builds counts both units, and review says why a submission has no category context.",
		detail:
			"Found by a 55-question hackathon battery (kept outside the repo) that scored 44 of 55 on 1.9.91. analyzeHackathonSubmissions: facet=library&value=soroban-sdk counted 0 with no warning while value=Soroban Rust SDK counted 682; a package name asked of the library facet now counts as its library, and a value no stored submission carries, on any facet, adds a meta.warnings line naming the values seen (the category facet already warned and now names its types too). Its description names projectStatus and grant funding among the facets, so after-the-event questions reach it, and states its unit, event entries. getPartners: type=on-off-ramp returned 0 because the ramp providers are typed anchor; it now also takes anchors whose rampTypes record a ramp, warns that an anchor with no ramp recorded is left out, and its empty answer points to type=anchor. compareHackathons: curated events were labelled source dorahacks and a failed curated read was swallowed; the source now comes from the event row, an event with no stored submissions is named in deltas.notes (its counts are absent, not zero), and a failed read is said there instead of being read as not found. getHackathon: an unknown slug answered a bare 404; the error text itself now points to GET /api/hackathons?q= and names up to three closest known slugs, also served as hint and closestSlugs, since some clients keep only error. searchHackathonBuilds: meta.counts.entries counts matching event entries beside matched (unique submissions), so it equals analyze's total for the same filters and mode (category=RWA was 64 against 65 with neither saying why); both descriptions name their unit. reviewSubmission: categoryNote says why categoryContext is null, a submission with no confident category (uncertain, not missing) or one not categorized yet. getStatus: sdfSkills.lastUpdatedAt is the skills registry's Last-Modified, where it was always null. getHackathon rules: the spec now says what a null judgingCriteria or requirements means, a read page with no such section. SEP passages in searchResearch served observedAt null when unchanged since before the stamp existed; the SEP ingester now re-stamps every chunk it reads, which takes effect on its next run.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.91",
		type: "fixed",
		summary:
			"A DoraHacks winner list that cannot be read no longer unplaces an event's winners: the daily sync skips that event for the run and keeps its stored rows, where a rate limit or an error status used to store every winner of the event as unplaced until the next run.",
		detail:
			"The read of DoraHacks' winner assignments answered an empty list on any error status, and on a network error or a page that was not JSON, so a 429 read as an event with no winners and the sync wrote placement, award and isWinner off for every one of its submissions. Any failed read now throws: the sync names the event in its log and writes none of its rows that run (more than half of the events failing still stops the run, as before). The same read behind getHackathon's live roster serves no roster, and the live fallback that builds the submissions index when the store cannot be read leaves that event out and serves the rest, rather than serving its winners as unplaced for an hour; a timeout there now leaves its event out the same way, where it used to fail the whole read. The winners highlight on the hackathons page tries the next event. An answer that lists no prizes is still read as none.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.91",
		type: "fixed",
		summary:
			"getHackathon says why an ended event serves no winner instead of a bare 0: on a DoraHacks event, stats.winnersNote reports DoraHacks' winner_announced flag ('Not announced upstream: ...'), and an event off DoraHacks with winners missing carries a dated note. Neither claims that no one won.",
		detail:
			"Nine past events served stats.winners 0 with winnersNote null, stellarhack beside a 15,000 USD prize pool among them. The seven on DoraHacks (stellarhack, give-hackathon-argentina, telluscoop-ideaton, codigoraiz2025, buildonstellarhack, mqcstellar, stellar-pulso-hackathon) report winner_announced false, and their note now says so, from DoraHacks' event listing, refreshed hourly. An ended DoraHacks event marked announced whose served submissions carry no prize says its winners are not recorded here. The note is null when the listing does not carry the flag: a missing flag is now read as unknown, not as false. stellar-journey-to-mastery-2026 and stellar-builders-camp-jaipur-2026 say no page we could read names their winners (checked 2026-10-22); apac-stellar-hackathon-2026 says winners are published for one track only, Olio 1st in Payment & Consumer Application, and not for the other tracks. When no submission of an event can be read (the stored copy holds none and DoraHacks' live roster fails), the note says its winners could not be checked instead of calling them not recorded, and such a failed live read no longer answers 500. A winning submission hidden upstream is still the first thing winnersNote reports.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.91",
		type: "added",
		summary:
			"Winners named off DoraHacks are served on their stored submissions with winnerSource, the page that names them: Hack+ Alebrije's Mañana Seguro and Gibbor, named by BAF's newsletter, are winners in search, analyze, prior art, briefs, the event page and submission detail.",
		detail:
			"DoraHacks assigned Hack+ Alebrije (alebrije2026) no winners, so its 28 submissions served 0. BAF's newsletter (2026-05-04) names three winning projects without places: Mañana Seguro, Seyf and Gibbor. The first two were matched by hand to their stored submissions, dorahacks-buidl-41505 and dorahacks-buidl-41502, and are served with isWinner true and placement 'Winner'; none of the 28 stored submissions is Seyf, so it is not served, and stats.winnersNote says so (a SEYF entry stored for stellar-pulso-hackathon is another event's and does not carry the win). winnerSource is on getHackathon's winner rows and on getHackathonSubmission's build and entries (reviewSubmission's submission too); search rows carry isWinner and placement without it. The win is applied when submissions are read, never written to the store, and a placement DoraHacks assigns always replaces it. winnersOnly finds them in every mode: search by meaning lets the rows of an event the overlay names through its winners filter and keeps only the named winners.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.91",
		type: "added",
		summary:
			"The winners of Build on Stellar Philippines (AbotPera, Champion; PinkRaft, 1st Runner-Up; Axial, 2nd Runner-Up; Sobre and TyFi, Best Use of Stellar) and the APAC Stellar Hackathon's Payment & Consumer Application track (Olio, 1st) are added to the curated submissions. They are served once the curated-builds lane stores them; until then both events serve 0 winners.",
		detail:
			"Each row carries the page it was verified against (BitPinas, 2026-06-08; Rise In's builder spotlight, 2026-09-01) and what the project does as that page says; no repo is linked, since neither page links one. getHackathon now ranks a '1st Runner-Up' second and a '2nd Runner-Up' third, behind a 'Champion' ranked first: the ordinal was read as the place, which put the runners-up ahead of the champion.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.90",
		type: "fixed",
		summary:
			"vetIdea lists prior-art builds for short ideas: a build whose own name or description uses every word of the idea the search reads now counts as evidence, so 'remittance app' lists remittance builds instead of an empty priorArt.builds. A synonym or the track or award text does not count, and the note says when the idea reads as one word. The same holds in the vet block of scfPitch, hackathonBrief and reviewSubmission, and in hackathonBrief's builds, whose winner slots still need two matched words or a meaning score of 0.7.",
		detail:
			"The search reads 'remittance app' as one word (app is generic), and a build had to match two words or score 0.7 by meaning, which so few words rarely reach, so vetIdea served [] while searchHackathonBuilds matched 16. On 36 short ideas written down before any result was read, the 23 used while building the fix went from 47 builds listed with 10 ideas empty to 70 listed with 3 empty, and the 13 held out from 22 listed with 5 empty to 39 with 1 empty. Blind labels on the 40 added builds: 25 the same idea, 10 related, 5 sharing only the word. Counting a synonym as the word would have added 5 more, 4 of them sharing only the word (builds that settle in USDC, read as stablecoin). On a one-word idea every match ties and the search breaks ties for winners, so 2 of the 5 are winners that only mention the word (oracle). On the 15 longer ideas in vetIdea's own tests nothing was added or lost. hackathonBrief's winner slots read past the top five, so they keep the two-word or 0.7 rule: with the one-word path, 13 winners on 15 one-word ideas qualified by mention alone.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.90",
		type: "added",
		summary:
			"vetIdea's priorArt.buildsBelowEvidenceRule counts the five nearest submissions left out of builds for falling short of the evidence rule: builds [] with a count above 0 means submissions came close but none met the rule, not that nobody built the idea, and the note then says so. null when the index could not be read.",
		detail:
			"An empty builds list read as checked and none even when the nearest submissions matched part of the idea; every empty list left on the 36 short ideas carries a count above 0. The vet block that scfPitch, hackathonBrief and reviewSubmission embed now declares priorArt.builds, buildsMode and buildsBelowEvidenceRule, which it serves.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.89",
		type: "fixed",
		summary:
			"The spec now declares the fields and nulls getHackathon, scfPitch, hackathonBrief, reviewSubmission and vetIdea served without a declaration: winners[].voteCount is nullable (it is null on every row), getHackathon declares stats.winners and stats.outcomes, the vet block declares priorArt.builds, priorArt.buildsMode and competitors.projects[].via, and vetIdea declares competitors.projects[].via.",
		detail:
			"Response data is unchanged; the contract now says what the API already served. Checked against 54 live responses on 1.9.87 (all 27 events, 8 ideas each on scfPitch, hackathonBrief and vetIdea, 3 review links) and against the route code; getHackathon's hackathon object and its submissions and tracks rows stay open maps, which allow any field. getHackathon: voteCount was typed a non-nullable integer, described as always 0, while every row serves null because DoraHacks no longer exposes votes. stats.winners is the number of winners rows. stats.outcomes counts submissions by status after the event and is null with no submission list; DoraHacks submissions are not classified, so on a DoraHacks event built, inProgress and abandoned are 0 and every submission counts as unknown. Winner rows also declare security (served when the repo is held for malware, as on submissions) and the curated roster's shortDescription, category, hackathonStatus, hackathonPrizeTrack and builder. The vet block in scfPitch's report, hackathonBrief's report and reviewSubmission's review.pitch now declares priorArt.builds and buildsMode as vetIdea does, and competitors.projects[].via: vertical or scored, absent when the idea maps to no vertical. vetIdea, whose computation the vet block is, served via undeclared too (6 of 8 live responses) and now declares it.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.89",
		type: "changed",
		summary:
			"matchPartners declares x-side-effecting false: it ranks published partners and writes nothing. Every non-GET operation now says whether a call does more than answer.",
		detail:
			"matchPartners carried no flag, which a consumer had to read as safe. The contract check now fails a spec in which a non-GET operation leaves the flag out, or in which an operationId on the base branch is gone, removed or renamed, unless a changelog entry at the new spec version announces that operationId as a breaking change.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.88",
		type: "changed",
		summary:
			"Every 429 states the wait and the next step in hint ('Wait 37 seconds, then resend the same request.') and carries retryAfterSeconds and Retry-After; the 13 operations that answer 429 declare it.",
		detail:
			"A consumer that keeps only error and hint from a failed call lost the wait: 12 of the 25 routes that answer 429 carried it only in retryAfterSeconds, and the rest in no body field. Every 429 now carries hint with the wait in seconds, advisory, retryAfterSeconds, the Retry-After header and Server-Timing. When the language model behind partnerAssistant, matchPartners or partnerOnboard is at its own rate limit, the 429 passes on the model's Retry-After, rounded up and at most 3600 seconds, or 60 seconds when it sent no usable number; its error says so, and it carries the X-RateLimit headers like every other 429. The error text of a spent window is 'rate limit exceeded' everywhere except submitPartnerListing, whose forms show its own line; submitFeedback's was 'rate-limited'. RetryableError gains hint. listAudits, getChanges, listContracts, getRepoTrust, scfPitch and vetIdea declare their 429 for the first time; submitFeedback's 429 is now RetryableError. 5xx bodies are unchanged.",
	},
	{
		date: "2026-10-22",
		surfaces: ["api"],
		version: "spec@1.9.88",
		type: "fixed",
		summary:
			"searchHackathonBuilds and analyzeHackathonSubmissions no longer answer a hackathon value they cannot match with a silent empty 200: an event getHackathons lists whose submissions are not stored gets a meta.warnings line, a value that names no event answers 400 with validHackathons, and an event's exact title, any case, now works as its slug.",
		detail:
			"hackathon=Stellar Hacks: Agents matched no slug and answered 200 with 0 matched and no warning, while its slug, stellar-agents-x402-stripe-mpp, matches 249. Each comma-separated value is now an event's slug or its exact title (a title that holds commas is still one value), and meta.filters.hackathon echoes the slugs the values resolved to (a value that could not be checked is echoed as sent, lowercased). An event getHackathons lists whose submissions are not stored (hackmeridian-2025 today) stays in the filter, matches nothing, and adds 'no submissions are stored for <slug>; 0 matched from it is not evidence that nothing was built' to meta.warnings, as compareHackathons already treats such an event. A value that names no event getHackathons lists answers 400 with error naming it, a hint, and validHackathons: the slug of every event with stored submissions, alphabetical. When the event listing cannot be read, such a value is not refused: it stays in the filter, matches nothing, and meta.warnings says it could not be checked. The cap of 10 counts events, not commas. Both operations declare the 400, and searchHackathonBuilds now declares its 503.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.87",
		type: "changed",
		summary:
			"scfPitch, hackathonBrief and reviewSubmission's pitch block serve fundedPeers and fundingBar as null, not an empty list and $0, when the idea maps to no vertical; the brief's dead prior art caution counts only dormant or archived repos.",
		detail:
			"Without a vertical the funded-peer count never ran, yet the pitch showed 0 funded projects and $0 (17 of 40 labeled ideas). The brief's caution fired on any prior-art repo not marked active, so a maintained repo (a commit within 180 days) and an unread one counted as dead; it now uses the pitch's own rule, dormant or archived. A client that reads fundedPeers.length or fundingBar.fundedProjects must handle null.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.86",
		type: "fixed",
		summary:
			"vetIdea serves only competitors that match a minimum share of the idea's word weight, rarer words weighing more, instead of always filling 8 slots: fewer than 8 can be served, and an emptied list reads weak. The vetIdea matchMode enum now lists vertical+scored, which it already served.",
		detail:
			"Every row matching one idea word qualified and editorial prominence filled all 8 slots: 'fans fund artists' served Tipper plus seven rows that share only 'fund' (Friendbot funds testnet accounts). Each idea word now weighs by its rarity across the active directory, and a row must match a minimum share of that weight; matchMode and its label are set from the rows served. On 40 blind-labeled ideas, rows that are not competitors fell from 78 to 32 of 160 on the 20 used for tuning and from 70 to 44 on the 20 held out, with direct competitors served unchanged in total (three lost and three gained on the tuning half, one swapped on the held-out half).",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.85",
		type: "added",
		summary:
			"searchHackathonBuilds rows and getHackathon winners say what happened after the event: afterEvent and lastCommitAt. Winners also carry prizeUsd and the directory project they became.",
		detail:
			"afterEvent takes analyzeHackathonSubmissions' activity values (commits 90+ days after, no commits 90+ days after, archived, repo not found) and is absent when that cannot be told yet. The store held repo activity for most submissions but served it only as counts, so 'did anyone keep building this' took one review call per build. It describes the submitted repo, not the project: read project.status before calling a build dead. Winner rows only, so the submissions list keeps its size; prizeUsd was documented on winners and never served, which left award (the category pool) to read as each winner's prize.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.85",
		type: "fixed",
		summary:
			"The Stellar Builder Summit 2026 roster read every winner as not SCF funded; scfAwarded now comes from the linked directory project, slug names that project, and each winner has its own id.",
		detail:
			"scfAwarded was a constant false on all twelve curated winners while Trustless Work, linked twice, holds a $150,000 award on record. It is read from scf.awarded and is null when a winner links no project on record. Ids were built from the place within a track, so the twelve rows carried two ids; they are now built from each winner's name, and the old -1 and -2 ids are no longer served. Roster rows also carry prizeUsd.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		type: "changed",
		summary:
			'searchResearch removes a trailing "?" after the question\'s text before embedding it, so a question retrieves the same pool asked with or without one, and serves one submission per SCF project unless the request is scoped to source=scf-proposal.',
		detail:
			'The query was embedded as typed. Measured before this change, a trailing "?" moved chunk vector scores by 0.005 on average, and on 20 questions asked with and without it the top 5 changed for 11 (mean overlap 0.81), while three repeats of each form were identical. Only a trailing question mark after other text is now removed before the query is embedded and before the keyword fallback splits it; a "?" or "!" inside the query can be code (the ? operator, vec!, !=) and stays. Several submissions of one SCF project used to share a page: one 8-row page for a lending question carried two projects twice each, one for a payroll question up to three. A submission that names a project page repeats an earlier one only when that page was already served, and one without a page line repeats an earlier one with the same title; a later submission of a project already on the page now refills it only after every other document. Confidence scores are unchanged.',
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"vetIdea, scfPitch and hackathonBrief read an idea that uses stablecoins as its rail by its other vertical (an issuer, mint, peg, backing or redemption stays Stablecoin) and know payroll, microloans, donations and charities; the brief no longer serves x402 contracts for payments ideas that are not x402.",
		detail:
			"On 40 labeled ideas: stablecoin payroll and subscription billing moved from Stablecoin to Payments, donations to charities now map to Social Impact and microloans to Lending (both mapped to none), a remittance idea cashing out through anchors gets anchor-ramp contracts instead of x402, and merchant QR, bill payments, streaming salary and tipping no longer get x402 contracts, which they received as the Payments vertical's closest domain. Microloans now take the Lending vertical's closest domain, defi-lending, with that basis stated.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.84",
		type: "changed",
		summary:
			"Six example questions, one routing keyword and one description no longer pull other services' questions to Scout, so the spec passes Raven's routing gates.",
		detail:
			"Raven has held our spec at 1.9.61: 1.9.83 scored 220/295/325 at top 1/3/5 and 111 operation hits on its 338 routing questions, against accepted 219/298/326 and 112. Each of the five lost questions traced to routing text added since 1.9.61: an example that shares two words with another service's question lifts Raven's notFor rejection, and its words join the routing keywords. The examples now use other words: x402 on searchHackathonBuilds, lending on Stellar on getClusters, Real-World ZK on getHackathon, building on Stellar and a payroll app on vetIdea, payments on scfPitch. getHackathonSubmission's description drops team's and a, one-letter tokens that matched any word starting with s or a. Measured with scripts/eval/raven-gate-replica.ts, whose self-check reproduces Raven's accepted totals exactly: this spec scores 220/298/326 and 112 against the accepted 219/298/326 and 112, skills and holdout equal the accepted values, no question in Raven's 544 routing rows (338 legacy, 23 skills, 49 holdout, 122 extended, 12 protocol) moves from hit to miss, and the two questions gained since 1.9.61 stay gained. The trade: with 'x402' gone from searchHackathonBuilds, an x402 build question that does not also say prizes, built or hackathon builds can rank that operation third instead of first on our own replica (2 of 5 phrasings checked); any x402 token there pushes one of Raven's Docs questions past its margin.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.83",
		type: "changed",
		summary:
			"getHackathon's routing now carries HackMeridian, Meridian, prize pool and deadline, so questions about the event reach it.",
		detail:
			'Raven\'s tokenizer splits "HackMeridian" into "hack" and "meridian", and no hackathon operation\'s indexed text held "meridian" or a year, so short questions ("When and where is HackMeridian 2026?") failed Raven\'s 60% coverage gate and reached no Scout tool. Measured with the Raven scorer replica: 32 HackMeridian questions put an expected operation in Scout\'s top two 23 times, up from 15; 12 held-out HackMeridian questions in other words, never used for tuning, 8 times, up from 2; the 65 standing routing questions are unchanged (57 in the top three, no first pick moved). One conference question ("Where is the Meridian conference venue?") now reaches getHackathon, whose HackMeridian 2026 text names the conference venue, Convento do Beato.',
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.83",
		type: "fixed",
		summary:
			"hackathonBrief's `builds` uses the same hybrid search and evidence rule as vetIdea's `priorArt.builds`, and is null, not [], when the submissions index cannot be read.",
		detail:
			"The brief embeds vetIdea (`vet`) and also listed its own `builds` by keyword search, so one response could carry two prior-art lists made two ways. Winners matching half the idea's words still come first, then the builds vetIdea lists from the same top five; every build listed, winners included, has a meaning score of at least 0.7 or two matched words. An unreadable index used to read as [], which says no team tried the idea.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.83",
		type: "changed",
		summary:
			"searchHackathonBuilds searches in hybrid mode by default (words plus meaning); analyzeHackathonSubmissions still counts with keyword. Pass mode=keyword for the old behavior.",
		detail:
			"On a 40-idea labeled set (top 5 per idea, every returned build graded), keyword filled 40% of the slots with builds that were not the idea and found 36 of 118 same-idea builds; hybrid 22% and 56. Exact-name lookups held (27 of 30 first against keyword's 26, all 30 in the top three either way) for about 150 ms more at the median. When search by meaning cannot run, keyword results are served and meta.warnings says so.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.83",
		type: "fixed",
		summary:
			"getHackathon's `stats.totalPrizeUSD` is null, not 0, when no USD prize figure is known, and the spec now declares it.",
		detail:
			"An event whose prizes are not cash (Stellar PULSO's trips and Instawards) or whose prize pool is not yet announced was served a total of 0, which reads as no prize. The value is the event's prize pool, else the sum of its winners' recorded prizes, else null.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.83",
		type: "fixed",
		summary:
			"vetIdea's prior art is about the idea: `priorArt.builds` lists the stored hackathon submissions that match it by hybrid search, with the words each matched and the meaning score, and `priorArt.repos` keeps only judged repos that match two of its words.",
		detail:
			"Prior art took judged repos where any one of the idea's words appeared as a substring and sorted them by most recent commit, so the same few recently pushed repos answered remittance, insurance, QR payments and subscription ideas alike. `priorArt.builds` is now searchHackathonBuilds in hybrid mode, across events on DoraHacks and off it: on a 40-idea labeled set (top 5 per idea), keyword search filled 40% of the slots with builds that were not the idea and found 36 of 118 same-idea builds, hybrid 22% and 56; a build is listed only with a meaning score of at least 0.7 or two matched words, which kept all 56 and cut the wrong slots to 18%; `buildsMode` says keyword when search by meaning could not run; `priorArt.repos` weighs each word by its rarity across the whole judged set and needs two matched words covering half the weight of the idea's words the set uses, one of them found in no more than a tenth of the set, so a repo sharing one word, or only common words, is not prior art. `priorArt.builds` is null, not [], when the submissions index cannot be read.",
	},
	{
		date: "2026-10-20",
		surfaces: ["api"],
		version: "spec@1.9.83",
		type: "added",
		summary:
			"HackMeridian, which runs off DoraHacks, is served like any other event: HackMeridian 2025 with its six winners as submissions, and HackMeridian 2026 with its paths, dates and prize pool.",
		detail:
			"Submissions from events off DoraHacks are stored as hackathon builds with `curated-<event>-<name>` ids, which getHackathonSubmission now accepts, so search, prior art, briefs and event pages find them. HackMeridian 2025 (Rio, September 2025): Open Innovation, The Simple Fund, 4Bridge and Stellar Forge; Composability, Lance, Star Lends and Panorama Block, per SDF's recap, with no repo linked until one is verified. HackMeridian 2026 (Warehouse ONE16, Lisbon, 25 to 26 October), from the organizer's site: hacking from 09:00 Sunday to the 12:00 Monday deadline (27 hours; the organizer says 28), Genesis and Scale categories with the Stellar Unlocked and Stellar Composed tracks, up to $30,000 across 6 winners paid in XLM, and the judging criteria for each category.",
	},
	{
		date: "2026-10-19",
		surfaces: ["api"],
		version: "spec@1.9.82",
		type: "added",
		summary:
			"A hackathon build whose repo is held for malware is still served, with its GitHub link and repo name withheld and a `security` note in their place.",
		detail:
			"The repo-security sweep now also checks the repos hackathon builds link, about 4 in 10 of which are not in the repo index, and records a hold on the build rows. searchHackathonBuilds, getHackathonSubmission, reviewSubmission, hackathonBrief and getHackathon withhold the link on every held build; counts and placements do not change. Project links are not checked yet.",
	},
	{
		date: "2026-10-18",
		surfaces: ["api"],
		version: "spec@1.9.81",
		type: "added",
		summary:
			"A repo whose default branch carries a known malware payload is now held: it drops out of every read of the repo index, and explainRepo and getRepoTrust serve it with a `security` warning.",
		detail:
			"A campaign planted a VS Code task that runs when the folder opens, an install hook that runs a hidden script, and a font file that is really JavaScript in several Stellar Wave repos. A repo is held on that payload: a task or script that runs a font file, or a fake font beside a folder-open task or install hook. Either of those alone is common in honest repos and never holds one. Files are read as text and bytes, never run. A check every six hours holds and releases, and a read that fails never releases a hold. `security: null` means no hold on record, which is not a claim that the repo is safe. Hackathon builds and project links are not checked yet.",
	},
	{
		date: "2026-10-16",
		surfaces: ["api"],
		version: "spec@1.9.80",
		type: "added",
		summary:
			"A hackathon submission now also links to a directory project when its repo sits under the project's GitHub owner and it carries the project's name (`project.basis: owner-and-name`).",
		detail:
			"Until now a submission linked only when the project listed its exact repo or its demo site was the project's website, which left the same product unlinked across events (Neko Protocol entered three). Owner alone still never counts: a builder's other product and the official examples repo carry other names, and a submission named for its team (\"x402 Wallet by Sorobanhooks\") does not start with the team's project name.",
	},
	{
		date: "2026-10-16",
		surfaces: ["api"],
		version: "spec@1.9.79",
		type: "fixed",
		summary:
			"searchProjects labels a typo-distance name recovery `corrected`, not `strict`: when `meta.didYouMean` is present, no row carries the query token.",
		detail:
			'sls-094: q=frieghter served Freighter at `strict`, "all keywords matched", while meta.didYouMean said no project has that spelling. The page now reads `corrected` with a label naming the recovered project, the same mode a known spelling correction already gets. q=freighter stays `strict`.',
	},
	{
		date: "2026-10-15",
		surfaces: ["api"],
		version: "spec@1.9.78",
		type: "added",
		summary:
			"searchResearch rows carry `exactKeys` when the query names an exact key, and getHackathon stats name the placements of winners their teams hid on DoraHacks (`hiddenWinners`, `winnersNote`).",
		detail:
			"sls-090: each row lists the named keys (finding, CVE or GHSA ids, repo-qualified release tags) it carries verbatim; [] marks a semantic neighbour, not the record. sls-092: Build on Stellar Chile served 14 of DoraHacks' 15 winners with no word why; the record now names each hidden winner's placement and award (never the hidden submission) and says why it is not served; its placementRank is parsed as served winners' is, so a missing ranked tier joins to it. [] = none hidden; null = the read failed or no stored DoraHacks roster backs the event.",
	},
	{
		date: "2026-10-15",
		surfaces: ["api"],
		version: "spec@1.9.77",
		type: "added",
		summary:
			"getHackathon stats serve DoraHacks' own submission count (`upstreamSubmissions`) beside the count served here, with a `coverageNote` when they differ.",
		detail:
			"sls-092 asked that a stored count differing from the organizer's be said, not left for the reader to discover. On 2026-10-15, 10 of 20 Stellar events on DoraHacks differed, by 1 to 26 (Real-World ZK serves 319 of DoraHacks' 345): submissions their teams hid or deleted are not served, and a same-name resubmission counts once. The count is read daily with the stored event page; curated events have no DoraHacks roster and serve null.",
	},
	{
		date: "2026-10-15",
		surfaces: ["mcp"],
		version: "scout-mcp@1.7.0",
		type: "added",
		summary:
			"scout-mcp 1.7.0: search_hackathon_builds takes `offset`, so an MCP client can read every match past the first 100 rows (page until offset + meta.counts.returned reaches meta.counts.matched). 27 tools.",
	},
	{
		date: "2026-10-15",
		surfaces: ["api"],
		version: "spec@1.9.76",
		type: "fixed",
		summary:
			"A hackathon submission entered in several events is stored once per event, with that event's own placement. getHackathonSubmission adds `entries`; event pages, builds, compare and analyze count each event's own submissions and winners.",
		detail:
			"sls-092: DoraHacks lets one submission enter more than one event, and the store kept only the first event that listed it. 26 of 1,400 submissions entered more than one event, and three lost a placement that way. One was Blend Pool Creator, the Stellar Hacks: Blend first place: it was filed under PaltaLabs, unplaced, so Blend served 2 winners and 35 of its 39 submissions. Rows are now keyed by submission and event. Under a `hackathon` filter each row is that event's own. Across events, searchHackathonBuilds shows a submission once, as its best entry (a placed one first, then the latest event), the same entry getHackathonSubmission puts at its top level; its counts.indexedBuilds counts submissions. analyzeHackathonSubmissions counts a submission once in each event it entered, and its counts.indexedBuilds counts event entries.",
	},
	{
		date: "2026-10-15",
		surfaces: ["api"],
		version: "spec@1.9.75",
		type: "fixed",
		summary:
			"Search honesty: repo search reports matchMode `corrected` for a spelling-corrected match; research recovers CVE ids, GHSA ids and repo-qualified release tags exactly and says `exactMiss` only for what the corpus lacks; a partial page serves counts.total null when a read that feeds the count failed. The searchProjects matchMode enum now lists `corrected`, which it has served since sls-076.",
		detail:
			"sls-093: q=strupey on repo search served the Stroopy rows at `strict`, \"every query term matched\", though no row carries the token; the strupey \u2192 stroopy correction now labels the page `corrected`, and strict says it describes the best row on the page. sls-090: CVE-2026-24889, GHSA-96xm-fv9w-pf3f and rs-soroban-sdk v25.0.2 returned adjacent documents with no exactMiss. The corpus never held the v25.0.2 patch release or any advisory record: the release ingest now also keeps every release in a repo's newest 100 that links an advisory, and adds each repo's published GitHub security advisories. A query naming a finding id, an advisory id or a repo-qualified tag looks it up across the source scope and pins the document carrying it, matching ids as whole tokens (CVE-2026-2488 is not CVE-2026-24889). A key the scope holds but the page leaves out (a limit or an audit filter) is named in meta.warnings, never called absent; a failed lookup is a failed read, so its miss is unchecked; a release-tag miss says only that no release document carries it. sls-089: counts.total is null with totalBasis `partial-read` when a read that feeds the count failed; a failed read that only decorates rows leaves a known total, and getHackathons' curated and dorahacks counts and listSkills' bySource counts are null when their own read failed. searchProjects, searchRepos and getBuilders declare their 503. Research pages a failed read thinned are no longer edge-cached, a source's failed read counts toward `partial` on a multi-source call, and a multi-source call with `fields` no longer answers 500. Both search matchMode enums are now spread from the code's lists; searchProjects' drops loose-2 and loose-3, which no code path serves.",
	},
	{
		date: "2026-10-15",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.74",
		type: "added",
		summary:
			"searchHackathonBuilds takes `offset`, so every match can be read through the API: page with limit and offset until offset + meta.counts.returned reaches meta.counts.matched. The filters echo includes it. The MCP tool search_hackathon_builds takes `offset` from its next release.",
		detail:
			"The operation capped a page at 100 rows with no way past it, so the two largest events (319 and 248 submissions) could not be listed through it. Pages share one ranking.",
	},
	{
		date: "2026-10-15",
		surfaces: ["api"],
		version: "spec@1.9.73",
		type: "fixed",
		summary:
			"Hackathon event pages include the organizer's custom DoraHacks tabs, so judging criteria and submission requirements published only in a tab are found. Each tab is read as one whole section.",
		detail:
			"Build on Stellar, Stellar Hacks: Blend and Stellar Hacks: PaltaLabs publish their judging criteria only in a tab, which the description-only page reported as not published. Each tab now follows the description under its name as a heading, with its own headings one level down, so a section ends where its tab ends: Build on Stellar's requirements tab is read whole, through its English-only rule, and a description's judging section no longer runs into the next tab. 9 of 20 Stellar events on DoraHacks now publish judging criteria and 9 publish requirements.",
	},
	{
		date: "2026-10-08",
		surfaces: ["api"],
		version: "spec@1.9.72",
		type: "fixed",
		summary:
			"Repo `kind` gains `platform` (kindBasis `knownPlatform`) for Stellar platform software from the curated registry: protocol, network services such as Horizon and RPC, SDKs and the CLI. `codeVerified.isDeployableContract` no longer counts contract crates under fixture, test, example, integration or template folders.",
		detail:
			"sls-088: stellar/stellar-horizon read `isDeployableContract: true` and `kind: contract` because its integration-test fixture contracts declare cdylib crates, and the registry that pins platform repos still listed stellar/go but not the repos Horizon, Galexie, Friendbot and the Go SDK split into. Fixing the flag alone would have relabelled Horizon `application`, which is wrong too, so platform repos get their own kind, decided before the name heuristic (stellar/quickstart no longer reads as a template).",
	},
	{
		date: "2026-10-05",
		surfaces: ["api"],
		version: "spec@1.9.71",
		type: "changed",
		summary:
			"getHackathon serves DoraHacks events from the stored copy: the event page as the organizer published it, `rules` (whether a repo and a video are required, the submission form's questions, and the page's own requirements and judging sections) and a `profile` of the submissions (categories, libraries, activity after the event, what they became). compareHackathons' profile gains library, project, projectStatus and scf.",
		detail:
			"Before, the event description was always null for DoraHacks events (the event list carries none) and every request re-read the roster live. A stored submission roster is now served in the same submission shape; a live read remains the fallback. A null judgingCriteria means the organizer published none: on 2026-10-05, 6 of 20 Stellar event pages had a judging section and 5 a requirements section.",
	},
	{
		date: "2026-10-05",
		surfaces: ["mcp"],
		version: "scout-mcp@1.6.0",
		type: "added",
		summary:
			"scout-mcp adds review_submission: feedback on one hackathon submission from its GitHub or DoraHacks link (27 tools).",
	},
	{
		date: "2026-10-05",
		surfaces: ["api"],
		version: "spec@1.9.70",
		type: "added",
		summary:
			"reviewSubmission (GET /api/hackathons/review?link=) reviews one Stellar hackathon submission from its GitHub repo or DoraHacks link, with no sign-in: its stored facts, `checks` that each state a fact (ok null = could not be checked), the submissions closest in meaning, how crowded its category is, and the SCF pitch view over its summary.",
		detail:
			"A composite over what already exists: the submission store, the analytics engine, search by meaning over the submission's own embedding, and scfPitch. A repo submitted more than once resolves to its placed entry, then the newest. Also fixed: the vet block's competitors.matchMode enum now lists vertical+scored, a value vet-idea already served; and competitor tier and status say they are read live with the response.",
	},
	{
		date: "2026-10-05",
		surfaces: ["mcp"],
		version: "scout-mcp@1.5.0",
		type: "added",
		summary:
			"scout-mcp adds analyze_hackathon_submissions (counts, trends and winner comparisons over hackathon submissions; 26 tools), and search_hackathon_builds takes mode, hackathon, category and package.",
	},
	{
		date: "2026-10-05",
		surfaces: ["api"],
		version: "spec@1.9.69",
		type: "added",
		summary:
			"analyzeHackathonSubmissions (GET /api/hackathons/analyze) counts any facet of the stored hackathon submissions: category, library, package, activity, project, projectStatus, scf, placement, track, event or year. `by=event` or `by=year` makes it a trend, and every answer adds winnersVsOthers with lift. searchHackathonBuilds takes the same filters plus `hackathon` and `category`, and its rows carry `categories`. compareHackathons gives every event with stored submissions its submission and winner counts and a `profile`, and `deltas.facetShifts` names the category and package shares that moved most.",
		detail:
			"One engine now backs search's meta.stack and analyze, so a new question is a facet, not new arithmetic. Shares are over builds whose value is known; unknown builds are counted apart, never as none. Categories are the directory's own project types, taken from each submission's nearest directory projects. The method is calibrated leave-one-out on the hand-typed directory: each type gets its own cut, the best balance of precision and recall among the cuts where it is right 70% of the time (15+ examples), a type that never gets there is never assigned, and nothing is written unless the overall precision clears 0.7. Each category assignment carries its type's measured precision and recall, and a category count lists them in meta.facet.measured, so an undercounting type is visible. Counting by meaning reads up to the 300 nearest submissions above the similarity floor and says so. Activity is the last commit on the submitted repo's default branch, so work that moved to another repo counts as none. getHackathonSubmission adds categories (with scores and method), categoriesAt, activity and activityCheckedAt. A `project` link now says how it was made (`basis`: the project lists the exact repo, or the submission's demo site is the project's website) and carries the project's status today and whether SCF funded it, read fresh; absent means unknown.",
	},
	{
		date: "2026-10-05",
		surfaces: ["api"],
		version: "spec@1.9.68",
		type: "added",
		summary:
			"Hackathon submissions carry `stack`: the Stellar packages their repo declares in its package.json and Cargo.toml files. searchHackathonBuilds adds meta.stack, package counts over every matched build (winnersOnly=1 with no q = which SDKs winners use), and a `package` filter (builds whose repo declares it); getHackathonSubmission adds stackReadAt and repoMissingAt.",
		detail:
			"Read by the daily sync lane, once a month per repo, winners and the newest events first, at most 400 repos a run, so the backfill completes over a few days. Absent `stack` means unknown (no repo link, a repo that is not public, or not read yet), never 'uses none'; meta.stack counts only builds whose repo was read and says how many that is.",
	},
	{
		date: "2026-10-05",
		surfaces: ["api"],
		version: "spec@1.9.67",
		type: "added",
		summary:
			"searchHackathonBuilds takes `mode`: keyword (the default, unchanged), meaning (vector similarity over each submission's name, summary and write-up) or hybrid (both, blended, winners keep their edge). Rows found or ranked by meaning carry `similarity`; meta.mode says which mode served, and meta.matchMode adds vector and hybrid.",
		detail:
			"Embeddings are voyage-3 over all 1,400 stored submissions, refreshed by the sync lane when a row's text changes. If search by meaning cannot run (no key, index or store unavailable, timeout), keyword results are served with meta.mode.served = keyword and a warning, never an empty answer that reads as 'nothing close'. The default stays keyword until the modes are measured against each other on a fixed question set.",
	},
	{
		date: "2026-10-05",
		surfaces: ["api"],
		version: "spec@1.9.66",
		type: "added",
		summary:
			"getHackathonSubmission (GET /api/hackathons/builds/{id}) serves one stored Stellar hackathon submission in full: the team's write-up, self-reported tags, event, placement and prize, links, `project` and when we read it. searchHackathonBuilds and hackathonBrief rows carry the `id` that opens it.",
		detail:
			"Search rows carry DoraHacks' one-line summary; the team's full write-up (often 1 to 8 KB) was only on the submission page. The id accepts dorahacks-buidl-<n>, the bare number or a dorahacks.io/buidl link. 404 means not in Scout's store, never that the submission does not exist; submissions their teams deleted or made private are not served.",
	},
	{
		date: "2026-10-05",
		surfaces: ["mcp"],
		version: "scout-mcp@1.4.0",
		type: "added",
		summary:
			"scout-mcp adds get_hackathon_submission, one stored hackathon submission in full (25 tools).",
	},
	{
		date: "2026-10-05",
		surfaces: ["mcp"],
		version: "scout-mcp@1.3.0",
		type: "added",
		summary:
			"scout-mcp adds vet_idea, hackathon_brief and scf_pitch, the one-call idea composites Raven already reaches through the API spec. 24 tools; the README's counts (19 and 20) and its stale project, repo and skill numbers are corrected.",
	},
	{
		date: "2026-10-05",
		surfaces: ["api"],
		version: "spec@1.9.65",
		type: "fixed",
		summary:
			"The idea composites state their counts honestly and show winners first. scfPitch's fundingBar.fundedProjects and totalAwardedUSD now cover every funded project in the vertical (they covered the 8 listed peers, and an angle reported that display cap as the funded count). vetIdea's gap.hackathonWinners counts winners (it read 0 in every vertical). hackathonBrief's builds start with up to two prize winners that cover the idea. vetIdea, hackathonBrief, scfPitch, getRepoTrust and listContracts gain example questions.",
		detail:
			"Measured on 2026-10-05: on a payments idea the pitch said SCF had funded 8 projects in a vertical where its own vet block counted 192; an angle counted a maintained repo as a prior attempt that went inactive (only dormant or archived count now). Build search weighs each query word by how rare it is across all submissions and treats a hyphenated phrase as one concept, so common words no longer outrank the specific ones. On an x402 pay-per-call idea the brief now opens with the 3rd- and 2nd-place winners that built close variants. Routing measured with the local scorer replica on this spec: the right operation ranks first for 18 of 23 intent prompts (14 on 1.9.64), and the 65-probe bank holds at 45 with none lost.",
	},
	{
		date: "2026-10-05",
		surfaces: ["api"],
		version: "spec@1.9.64",
		type: "changed",
		summary:
			"searchHackathonBuilds serves our own stored copy of every Stellar submission on DoraHacks and adds `project`: the directory project that lists a build's exact repo (absent = not checked, null = none). Results are ordered by how many of the query's concepts a build covers, then prize winners first, and hackathonSlug now opens the event in getHackathon. hackathonBrief's builds carry `project` too.",
		detail:
			"Before, the index was read live from DoraHacks and named each event with a slug made from its title, so 10 of the 12 events with recorded winners answered 404 in getHackathon when followed from a submission. Ranking by score alone let titles stuffed with the query's words outrank the winner that built the idea: on an agent-payments query, five unplaced builds came before the prize winner that pitched the same thing. Query filler and 'stellar' no longer count as concepts, and terms of three letters or fewer ('ai', 'zk') match whole words only. prizeUsd, always returned, is now in the schema. A shared GitHub owner never links a build to a project.",
	},
	{
		date: "2026-10-05",
		surfaces: ["mcp"],
		version: "scout-mcp@1.2.2",
		type: "fixed",
		summary:
			"get_hackathons forwards q. The tool declared it but dropped it, so a named event lookup returned the whole catalog.",
	},
	{
		date: "2026-10-03",
		surfaces: ["api"],
		version: "spec@1.9.63",
		type: "changed",
		summary:
			"A several-source research call now returns its rows in one ranking across sources (identifier-named documents first, then confidence, the rule each source uses for its own rows) instead of grouped in request order. The row set is unchanged; only the order moves, so a reader that keeps the first rows gets the best passages of every source.",
		detail:
			"Measured on the 386 golden cards of a public agent's own eval corpus that name a gold document our corpus can hold: grouped in request order, the gold document came first for 8% of cards, reached the top 5 for 14% and the top 10 for 24%; ranked across sources by this rule, 45%, 71% and 75%. meta.bySource still reports each source in request order.",
	},
	{
		date: "2026-10-03",
		surfaces: ["api"],
		version: "spec@1.9.62",
		type: "changed",
		summary:
			"Failed reads fail early and say so as fields. Every response that can come back incomplete (searchProjects, searchRepos, getBuilders, searchResearch, listSkills, getHackathons) now carries meta.partial and meta.failedReads. A read that stalls is cut at 4 s instead of 8 s, the reads in one request share a 6 s budget, and the contracts registry read is bounded too, so a stalled database answers as a partial page or a 503 early enough to retry inside a 10 s client deadline.",
		detail:
			"Measured by a partner at six questions a minute: a 503 arrived 8.0 s into a 10 s deadline, a builders page took 9.6 s, and a contracts read never answered. partial is true only when a backend read failed; a limit or filter never sets it. failedReads names each failed read and its failure class, never the raw error.",
	},
	{
		date: "2026-10-02",
		surfaces: ["api"],
		version: "spec@1.9.61",
		type: "fixed",
		summary:
			"Correction to 1.9.60: a multi-source call returns each source's single-source rows, but its bySource resultsHash matches the single call's only when both reuse one query embedding. Scores can differ in the fourth decimal between calls that embed the query separately (two single-source calls on different instances do too), which can swap near-tied rows; compare row ids.",
		detail:
			"Measured live: per source, multi vs scoped call, same row set 26 of 26 and same order 25 of 26; two scoped calls on different instances matched resultsHash 22 of 26 and the row set 25 of 26. Description-only change.",
	},
	{
		date: "2026-10-02",
		surfaces: ["api"],
		version: "spec@1.9.60",
		type: "added",
		summary:
			"searchResearch takes several sources in one call: sources=cap,sep,dev-docs (or a comma in source) with perSource rows from each (default 8, max 25). Each source is searched exactly as its single-source call would be, so its rows match; meta.bySource reports each source's status, returned, matchMode, sourceDocCount and resultsHash.",
		detail:
			"For a consumer that routes one question to a dozen sources and takes up to N rows from each, one call replaces the fan-out: one rate-limit token, one embedding of the query, one instance, four sources at a time. Parity is by construction (the single-source pipeline runs once per source) and checkable: bySource[i].resultsHash equals meta.resultsHash of source=<that>&limit=<perSource>. A source that cannot be read is named in meta.warnings and in bySource with its status while the rest answer (no source readable is a 503); a malformed request (no q, an unknown source, an audit filter with a non-audit source) is a 400. sourceAdvisory is single-source only. The source enum is now spread from the code's RESEARCH_SOURCES.",
	},
	{
		date: "2026-10-02",
		surfaces: ["api"],
		version: "spec@1.9.59",
		type: "fixed",
		summary:
			"Correction to 1.9.58: six of the eight routes it called silent (getBuilders, listContracts, searchHackathonBuilds, getPeople, resolveProject, getRepoTrust) had rejected an unknown query parameter with 400 and a supported list all along; the unreachable warning code added to them is removed. The policy as it stands: search operations ignore and name an unknown parameter in meta.warnings; registry and lookup operations reject it with 400; both name the supported set.",
		detail:
			"The 1.9.58 survey classified routes by grepping for one phrasing of the rejection and missed three others ('Unsupported query parameter(s)', 'Unknown query param(s)', 'Unknown query param'), so it reported six strict routes as silent and documented a warning they can never send. A live probe after the deploy showed the 400s. Only getRfps and getChangelog were silent; they warn since 1.9.58 and keep doing so. The shared Meta.warnings description now names both groups by operationId; the warnings property added to listContracts, searchHackathonBuilds, resolveProject and getRepoTrust in 1.9.58 is withdrawn. The four registries' hint from 1.9.58 stays. No field, parameter or enum changed.",
	},
	{
		date: "2026-10-02",
		surfaces: ["api"],
		version: "spec@1.9.58",
		type: "changed",
		summary:
			"One policy for an unknown query parameter: every list and search operation names it in meta.warnings and answers (now also getBuilders, listContracts, searchHackathonBuilds, getPeople, getRfps, getChangelog, resolveProject, getRepoTrust, which ignored it in silence); the four registries that reject it with 400 (listAudits, getChanges, getRwaAssets, getStablecoins) name the supported set in hint.",
		detail:
			"An agent reads a 400 as its own mistake and a warning as advice, and until today a third of the read routes gave neither: eight routes dropped an unknown parameter without a word, so a request with a misspelled filter returned the unfiltered set as if filtered. Those eight now carry the shared warning (the unknown names, the statement that results are NOT filtered by them, the supported list). The four registries keep their documented 400 (a registry list that looks filtered is worse than a 400) and the 400 body now names the supported set in hint, so both policies teach the same thing. The shared Meta.warnings description states the policy and names the four exceptions. No field, parameter or enum changed.",
	},
	{
		date: "2026-10-02",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.57",
		type: "fixed",
		summary:
			"listSkills labels the skills.stellar.org registry by section: SDF-authored entries stay source=sdf, Community Built entries are source=community (listed, not reviewed, by SDF); every registry entry carries registry: 'skills.stellar.org'; ten more registry entries resolve; the install command is the registry's own; duplicate Lumen Loop listings are merged; meta.registry reports listed, served, merged and unreachable.",
		detail:
			"Before: the catalog served 15 community-built skills as source=sdf (SDF authorship they do not have), parsed only entries whose URL had a /skills/<name>/SKILL.md shape (root-level and nested SKILL.md repositories were invisible, ten of the registry's 35 lines), printed 'npx skills add stellar/<name>' as the install command (a repository that does not exist; the registry's command is 'npx skills add https://github.com/stellar/stellar-dev-skill'), listed seven Lumen Loop skills twice under two slugs and two sources, and named entries after a generic path segment ('Mcp', 'Discover'). After: the section decides the label, the registry's title and one-line summary are the entry's name and tagline, a root-level SKILL.md resolves to its repository, a curated entry that names its registry copy replaces it (registry: 'skills.stellar.org' on the curated row), community-built entries carry no claimed compatibility list, and meta.registry names what could not be fetched instead of dropping it. getSkill resolves community-built registry entries too (their /skills/<slug> pages 404'd), and accepts the registry's display title. /api/status sdfSkills counts the SDF-authored section only.",
	},
	{
		date: "2026-10-02",
		surfaces: ["api"],
		version: "spec@1.9.56",
		type: "added",
		summary:
			"searchResearch source=scf-proposal is filled: one document per SCF submission on communityfund.stellar.org (every status, not only awarded), carrying the proposal's own sections and the facts the page states (round, status, award type, requested budget); re-ingested weekly.",
		detail:
			"Until today the source was declared in the enum but held no documents, so every scoped call answered an empty vector page with sourceEmpty true. The corpus now holds the public submission pages (about 950 submissions across 531 projects) chunked per section, tagged by project slug, round, status and category, with the facts header on every document. Use it for what a project proposed and asked for; use source=scf-handbook for program rules and /api/projects/search?scfAwarded=true for the awarded roster with round numbers. The ingest lane runs every Monday and re-plans after each write, so a status change on a submission (for example Information Collection to Awarded) lands within a week. Description-only change to the source parameter; no field, parameter or enum changed.",
	},
	{
		date: "2026-10-02",
		surfaces: ["api"],
		version: "spec@1.9.55",
		type: "changed",
		summary:
			"Failure contract on every route an agent reads: 429 and 503 bodies carry error, advisory and retryAfterSeconds with Retry-After and Server-Timing; a failed read behind an empty page is a 503, never a 200; research documents its 400, 429 and 503, carries sourceEmpty, sourceDocCount and resultsHash, and an empty declared source answers an empty vector page; rate-limit headers say X-RateLimit-Scope: instance.",
		detail:
			"From a consumer-side audit of the API as that consumer's detectors measure it, after their incident file for the 2026-09-29 stall. What changed: (1) every 429 and 503 on the routes an agent reads has one body shape, error plus advisory plus retryAfterSeconds, with Retry-After in seconds and Server-Timing on the failure too; Retry-After is 2 on database reads, 60 or 300 on the skills registry. (2) repos/search, projects/search and builders no longer answer a degraded EMPTY page as a warned 200; an empty page behind a failed read is a 503 with Retry-After 2, a partial page keeps the warned 200. hackathons and the skills list add a meta.warnings line and skip the cache when a listing read fails. (3) research documents its 400, 429 and 503; a declared source with no documents answers an empty vector page (X-Scout-Match-Mode vector, no keyword pass, no sourceAdvisory) with meta.sourceEmpty true; every source-scoped call carries meta.sourceDocCount; meta.resultsHash is the sha256 of results so two reads can be compared without generatedAt; a limit above 25 is reported in meta.warnings instead of silently clamped. (4) Rate-limit counters are per serverless instance: every limited response carries X-RateLimit-Scope: instance. (5) Server-Timing on listings carries cold;dur on the first request an instance serves. Timeouts behind the contract, since 2026-10-02: embedding 5 s, database socket 10 s, wait for a pooled connection 5 s, function cap 30 s on research and 20 s on the other routes an agent reads. Headers and fields are additive; no parameter or enum changed.",
	},
	{
		date: "2026-09-25",
		surfaces: ["api"],
		version: "spec@1.9.54",
		type: "changed",
		summary:
			"searchResearch: a 503 carries Retry-After; responses carry X-Scout-Match-Mode and Server-Timing headers; a keyword fallback says why in meta.warnings; small sources no longer fall back to keyword by construction.",
		detail:
			"A partner running about 39,000 requests over two days reported three things. Stalls: research calls held open past 10 s while other routes answered; the embedding call had no timeout and the database driver waited its default 30 s for a server during a provider blip, so both now fail fast (8 s and 5 s, plus a 20 s socket bound) into the keyword fallback or a 503. Error bodies: every rate-limited 503 now carries Retry-After (seconds). Fallback: six sources (scf-handbook, paper, scf-proposal, lumenloop, incident, ec-developer-report) answered keyword on every query at zero load, because a source-scoped vector query kept only that source's rows out of a generic top-1,200 pool and small sources never reached it; the vector index now carries source as a filter field, so a source-scoped query is filtered inside the index, and when a fallback still happens the reason is stated in meta.warnings instead of a blanket vector unavailable. Query embeddings are memoised per instance, so one question fanned out across sources is embedded once. Headers are additive; no field, parameter or enum changed.",
	},
	{
		date: "2026-09-24",
		surfaces: ["api-client"],
		version: "api-client@1.9.1",
		type: "changed",
		summary:
			"Published types catch up with the spec: codeTruth.scanState includes `gone` (repositories that no longer exist on GitHub, spec 1.9.52). No runtime behaviour changed.",
		detail:
			"The generated schema in the repo gained the `gone` scan state on 2026-09-14 but the npm package was last published on 2026-08-24, so a consumer typing against 1.9.0 saw a value the API can serve but the union did not name. Additive: every existing value stays, and the client's methods and options are unchanged. The partner-key tier added in spec 1.9.53 needs no client change; pass the key through the client's existing headers option.",
	},
	{
		date: "2026-09-24",
		surfaces: ["api"],
		version: "spec@1.9.53",
		type: "changed",
		summary:
			"Rate limits are now documented as enforced, and a partner key lifts a caller onto a per-key tier of 1,200 requests a minute and 200,000 a day. No response shape, parameter or enum changed.",
		detail:
			"The description's rate-limit section said none were enforced; per-IP, per-endpoint, per-minute floors have been live on the cost-bearing routes for a while (60 a minute on /api/research and most routes), advertised on every response through X-RateLimit-Limit, X-RateLimit-Remaining and X-RateLimit-Reset and on a 429 through Retry-After. That stopped an agent platform cold: every one of its users leaves through one egress IP, so the platform counted as a single caller. A partner key, sent as Authorization: Bearer <key> or x-api-key, is now metered per key instead of per IP at 1,200 a minute and 200,000 a day; an unknown key changes nothing, and keys are issued by hand on request to support@stellarlight.xyz. Documentation and metering only: no field, parameter or status code changed.",
	},
	{
		date: "2026-09-14",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.52",
		type: "fixed",
		summary:
			"Repositories that no longer exist on GitHub are no longer returned by searchRepos or counted as builder code evidence; codeTruth.scanState gains the value `gone` and is now an enum in the spec.",
		detail:
			"Live on 2026-09-14, searchRepos answered `safetrust-ZK` with PatrickKish1/safetrust-ZK at rank 1, `FundBlock` with kingfavourjudah/FundBlock at rank 1 and the query stellarsight with Dione-b/stellarsight at rank 2; all three are 404 on GitHub. They sat at codeScanState `error` with a no-tree/unfetchable scan error, which reads as 'our scanner failed' and is indistinguishable from 'the repository is deleted'. `gone` is now a scan state of its own, written only when GitHub answers 404 to a direct read of the repository (scripts/check-gone-repos.ts, daily): rate limits, 5xx and a missing token classify as unchecked and can never produce it. Rows in that state are excluded from searchRepos (every candidate source, including the canonical/flagship injection and the identity supplements), from the repos injected as codeReferences into searchProjects, and from /api/builders code evidence and language admission. They are NOT hidden from the collection REST, resolveRepo/explainRepo or getRepoTrust: asked about one repo by name the honest answer is the row saying scanState `gone`, not silence. No count changed: /api/status and /api/analytics count rows held, which is still what they count.",
	},
	{
		date: "2026-09-13",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.51",
		type: "changed",
		summary:
			"Routing vocabulary: resolveProject carries the bare name `reflector`; searchProjects carries `soroban wallet`. No response shape, parameter or enum changed.",
		detail:
			"x-routing is the text Raven's lexical scorer ranks operations on, and two live routing probes were failing on vocabulary we control. `reflector oracle on Stellar` routed to searchResearch's incident cluster although the directory holds Reflector at confidence 0.97; the bare keyword was removed from searchResearch on 2026-08-31 (C7), but no operation carried the name, so the router had nothing to route to; per the findings queue's C10 decision the name now sits on resolveProject, the operation whose purpose is turning a name into identity, rather than growing searchProjects' name list. `which Stellar wallets support Soroban contracts` lost to listContracts on its id noun; the phrase `soroban wallet` on searchProjects lifts it into the top three. Both edits were measured with the scorer replica over the full 65-probe bank before shipping: 55 → 57 passes, no probe lost. Also recorded in docs/QUALITY-FINDINGS-QUEUE.md: Raven's catalog builder does not read `notFor`, so earlier notFor-only routing fixes changed no rank.",
	},
	{
		date: "2026-09-09",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.50",
		type: "fixed",
		summary:
			"getStablecoins prices a unit that is not 1:1 with its peg from the market instead of at par: USDY's market cap was understated by ~$65M (14%), and every row now carries priceBasis.",
		detail:
			"priceUSD was the peg's live FX rate for every row. That is right for a par-redeemable stablecoin and wrong for a unit whose value is not 1 peg unit: Ondo's USDY is a claim on a Treasury portfolio whose NAV accrues, and it traded at $1.14 while we valued its 467.5M supply at $1.00; $467.5M served for a ~$533M asset, on the row that ranks first by market cap. The Republic of the Marshall Islands' USDM1 has the same shape (a bond issued at par, $1.016). Rows whose unit is not a plain peg now declare a market price source in the registry and are priced from it, marked priceBasis=measured-market; every other row keeps the peg and is marked assumed-peg, which still means peg deviation is NOT measured. priceBasis is null exactly when priceUSD is null, so a basis never describes a price that was not obtained; when the market read fails the row falls back to the peg, says so in its note, and is not presented as a market valuation. A unit test requires every registry row carrying an assetType (the qualifier that says 'not a plain peg') to declare a market price source, so the next USDY cannot be added at par by omission.",
	},
	{
		date: "2026-09-09",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.49",
		type: "fixed",
		summary:
			"searchProjects ?status no longer lists Pre-Development, a status no row can hold; the status and types vocabularies are now one list each, shared by the collection, both validators and the spec.",
		detail:
			"Found by the same sweep that closed sls-082 and sls-084: every OpenAPI enum literal was compared against the code's exported vocabularies. One more had drifted. The searchProjects status parameter (spec and handler alike) accepted Pre-Development, which is not a project status: the collection's list is Draft, Development, Pre-Release, Live, Inactive, so a request for it passed validation and returned an empty page with the filter echoed as applied, the silent-empty defect that validator exists to prevent; it now accepts exactly the statuses a public reader can see (Development, Pre-Release, Live, Inactive), spread from the code's list, and Pre-Development is removed from the enum. The types vocabulary was NOT drifted: its five copies (the Payload collection, the searchProjects and getLeaderboard validators, the two spec enums) all held the same 25 values, but five hand-typed copies is how the other three findings happened, so they now spread one exported list and a unit test pins them to it; the served types enum is unchanged.",
	},
	{
		date: "2026-09-09",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.49",
		type: "fixed",
		summary:
			"getRwaAssets: the state enums now carry issued-single-holder, and every RWA enum is built from the registry's own value set (stellar-raven sls-082).",
		detail:
			"The state query parameter's enum and the response row's state enum both read live | deployed-no-supply | not-found while the parameter description, the handler and the 400 error all named issued-single-holder; a generated client rejected a valid request and a valid response. The cause was three hand-maintained copies of one list. The registry module now exports RWA_STATES, RWA_VERIFICATION_LEVELS, RWA_KINDS and RWA_PRODUCT_KINDS; the route validates against them and the spec enums are spread from them, so the copies cannot drift apart; a unit test pins the request enum, the response enum and the validator to the same set, and the daily drift guard checks that every state the live endpoint serves is in the live spec's enum.",
	},
	{
		date: "2026-09-09",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.49",
		type: "fixed",
		summary:
			"Project.statusBasis enum gains package-release, the value nine live rows already served (stellar-raven sls-084).",
		detail:
			"package-release joined the status vocabulary on 2026-09-08 (a versioned artifact shipped to npm or jsr.io whose registry metadata names the project's own repository as its source, with a recent publish) and was written to nine rows: ACTA, AXIS, Blockaid, Cypher, DeFarm, Drips, Fundable, Smart Treasury, Unstoppable Wallet, but the OpenAPI enum was a hand-typed copy that did not get it. The enum is now spread from STATUS_BASES, the one list in src/lib/project-status.ts that the collection, the quality board and the writers already share; the description defines the value; a unit test pins the spec enum and the collection's option list to that list; and the daily drift guard checks that every statusBasis value in the corpus-wide census /api/quality serves (statusBasisMix), plus a sample of live search rows, is in the live spec's enum.",
	},
	{
		date: "2026-09-09",
		surfaces: ["api", "api-client"],
		version: "spec@1.9.49",
		type: "fixed",
		summary:
			"RWA registry: a tracked issuer is now covered completely: six issuer-declared assets added (Etherfuse MEX, CETESZ, GILTS, MEXe; Franklin FOCGX; Rivool SBRL), and project rows carry productsCoverage (stellar-raven sls-083).",
		detail:
			"Etherfuse's project row served five products while its own stellar.toml declared nine, and nothing on the row said the list was partial. The registry's inclusion rule was rwa.xyz's listing; the four missing Etherfuse assets are not listed there for Stellar (GILTS is listed on Solana, Base, Polygon and Monad only), so this was a scope gap, not a lookup miss. The rule now also admits every asset a TRACKED issuer's own toml declares under a tracked issuer account, and the same reconcile was run across every tracked classic issuer whose toml could be read: 34 issuer accounts behind 16 tomls, all read; 6 more classic issuer accounts are on-chain-only (their home domain serves no readable toml, or they have none; the reconcile script re-tries them daily) and are counted as unreconciled rather than assumed complete: six declared-but-untracked classic assets in total, all now rows, verified from the toml outward and read on Horizon on 2026-09-09, plus eight zero-supply Spiko contracts from the deployer basis below. Two of them are deployed-no-supply: CETESZ has 16 trustlines and nothing minted, FOCGX is deprecated by its issuer in favour of BENJI, so they are tracked but not served as products; the state's definition now covers a classic asset with trustlines and no supply. Rows carry rwaxyzListed (false on the six; rwa.xyz figures null, not zero), meta.counts splits rwaxyzListed / issuerDeclared, and registryAsOf is the latest verifiedAt rather than a single date every row must share. Project rows gain productsCoverage: declared / tracked / served against the issuer accounts' own toml, complete only when every declared pair is tracked AND every joined issuer account was reconciled (Circle is false: the EURC issuer's home domain serves no toml), and NULL when there is nothing to reconcile against, because null is an admission and 'complete' would be a claim. Soroban issuers have no toml, so their basis is the deployer's own create-contract history on Horizon: Spiko's deployer created 19 contracts: 2 non-token, 9 already rows, and 8 fund-share tokens with zero supply (eurUSTBL, eurUKTBL, and six SAFO share classes deployed 2026-07-29) that rwa.xyz does not list; those 8 are rows now, state deployed-no-supply, so Spiko is complete on the same rule as Etherfuse. The same read across Centrifuge, Liqvid and Matrixdock found a deployer can be a platform: Centrifuge's account created 14 SEP-41 tokens: its two deRWA wrappers, Anemoy's two fund tokens (already rows), a zero-supply pair deployed 2026-08-24 for the NYLIM US High Yield Bond Fund (HYB and its wrapper deHYB, rows now), and eight test or superseded zero-supply predecessors that are excluded with the reason recorded; Liqvid's two dead duplicate deployments and Matrixdock's unlisted MAUM are excluded the same way. Every SEP-41 contract those deployers created is a row or an excluded entry, and the daily guard re-derives the created set and fails on one that is neither. The registry's issuer coverage table is held to the registry by a unit test, and scripts/data/reconcile-rwa-issuers.ts re-reads every toml in the coverage table daily, re-tries the on-chain-only issuers' home domains, and fails when a covered issuer declares something new, the table is stale, a toml could not be read, or an issuer outside the table has started serving one.",
	},
	{
		date: "2026-09-06",
		surfaces: ["api"],
		version: "spec@1.9.48",
		type: "fixed",
		summary:
			"getQuality: the findings partition now reports every part it claims to sum.",
		detail:
			"The response carried open, cleared, verifiedClosed and total with a note saying the parts are disjoint and sum to total, but two members were missing from the payload, so 2 + 518 + 7 did not reach 650. refreshQueue (open rows that are a refresh rather than a defect: a note upstream has moved past, an archived repo with no recorded successor, a URL a probe proved dead) and blockedUpstream (open rows a consumer we do not control decides) are now served alongside the others, and the note and openDefinition state the five-way partition. The artifact behind the page already tracked both; only the public response omitted them.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.47",
		type: "changed",
		summary:
			"getLeaderboard: activity volume counts only Stellar-evidenced repos, and this service's own row is never ranked.",
		detail:
			"The first volume board (1.9.45) was led by Gateway.fm and Rumble Fish on company-wide commits and carried this directory's own row: neither is what 'most active Stellar projects' means. `github.commits90d` now sums only linked repos whose scanned code proves Stellar use (stellarProof other than none), and the stellar-light row is excluded from every sort; the directory is the instrument, not a subject. metricDefinitions.activity says both.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.46",
		type: "fixed",
		summary:
			"getPartner serves an unconfirmed `rampTypes` as null like getPartners (was []); searchHackathonBuilds documents `award` as the category title and `placement` as the build's own rank; getLeaderboard's activity metric states that volume counts every linked repo.",
		detail:
			"Through-Raven battery 2026-09-05: MYKOBO's detail row served rampTypes [] while the list row served null for the same partner; the anchor implements SEP-24 but its transfer-server /info is unreachable from outside, so nothing was confirmed; an empty array asserted 'no ramps'. Both routes now serve null (#1360 shipped the route; this entry documents it), and the schema says null = no ramp confirmed (unreadable /info or none enabled), never inferred from SEP presence. The builds surface gains the award-category wording the hackathon winners already carried (a '10K Prize Pool' string is the category, not the payout; use prizeUsd/placement). metricDefinitions.activity now says the 90-day sum counts every indexed repo linked to the project, non-Stellar work included, and points at github.repos.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.45",
		type: "changed",
		summary:
			"getLeaderboard sort=activity ranks by commit VOLUME (`github.commits90d`, dated by `github.commits90dAsOf`), recency breaking ties; getPartners names a valid-type miss as a coverage statement.",
		detail:
			"A through-Raven battery on 2026-09-05 asked for the most active projects by GitHub activity and got this service's own row at #1: sort=activity was last-commit recency alone, so any row with a commit that day outranked Blend. The enrich pass already stamps activitySignals.commits90d on 2,268 of 2,321 project-linked repos, so the leaderboard now sums it per project (github.commits90d, with the newest activitySignals.asOf as github.commits90dAsOf), sorts by it (null = index gap, sorts last, never zero), and breaks ties by recency; `range` still filters membership by recency. metricDefinitions.activity says so. Also: getPartners with a valid `type` and no rows used to answer with the cross-chain scope advisory; it now says no partner of that type is listed and names the type vocabulary and the match endpoint.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.44",
		type: "added",
		summary:
			"listContracts: rows admitted on usage alone are filled from the project's on-chain attribution (`contractBasis: onchain-attributed`), and every row carries `verifiedContracts`.",
		detail:
			"A through-Raven battery on 2026-09-05 asked 'which lending contracts are deployed on mainnet' and got Blend with contractId null: the repo row was admitted on codeInUse alone, while the project row already held the pool factory and backstop addresses that on-chain enrichment attributed to that same repo (stellar.expert names it as the source). The registry now joins project onchain.contracts by verifiedRepo: the first attributed address fills contractId with the new basis value onchain-attributed, and verifiedContracts lists them all with their labels. Rows with a repo-published id are unchanged.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.43",
		type: "fixed",
		summary:
			"getBuilders: the owned-repo language match is exact (not a substring; 'java' no longer fills the page with JavaScript repos), and a capped roster is disclosed in `meta.warnings`; a mixed prose+code hit keeps its code-language basis and says so.",
		detail:
			"From the second cross-vendor audit of 2026-09-05. The 1.9.41 admission fetched owned repos with a substring match on primaryLanguage under a silent 500-row cap; the match is now exact with GitHub's own casing (typescript → TypeScript, c# → C#) and the cap, when hit, is a warning on the response. The spec's description of match.basis for a mixed hit was corrected: matchedFields includes codeEvidence rather than being only codeEvidence. Same PR, not on the contract: the routing detector reports a zero-denominator run as vacuous (never 100%), classifies catalog lag before id-noun exclusion, and fails closed on a resolver error; /api/changes byFacet counts only rows also written since `since`.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.42",
		type: "fixed",
		summary:
			"getPartners `region` normalises labels and case before the vocabulary check and the parameter carries its enum; searchProjects with a `type` filter no longer lets `q` gate the typed set at the query.",
		detail:
			"Two fixes from the 2026-09-05 audits. (1) The 1.9.38 region check compared exact values, so 'North America' and 'Africa', spellings a consumer carries from another surface, returned 400 alongside genuinely unknown values; labels and case now normalise to the stored value and the OpenAPI parameter lists the eight values. (2) searchProjects with type=<T>&q=<terms> promised that q only RANKS within the closed typed set (matchMode 'all') but the text clauses still ran at the query: type=Exchange&q=exchange served 15 of 18 Exchange rows. With a type filter the whole typed set is fetched and ranked in memory; the truth battery's G slice is green for every type.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.41",
		type: "added",
		summary:
			'getBuilders: a language in `q`/`skill` also admits builders who OWN an indexed repo in that language, with `match.basis: "code-language"` and the proving repos in `codeEvidence`.',
		detail:
			"Measured 2026-09-05: `?q=rust` returned 8 builders while 40 of the 170 served profiles carry Rust in onStellar.languages; a builder whose Passport bio never says Rust but who owns Rust repos on Stellar was invisible to 'who are experienced Rust Soroban devs'. Admission by code language is candidate discovery, never verified experience: such rows carry match.basis 'code-language', matchedFields INCLUDING 'codeEvidence' (a mixed row: one token by code, another by prose, also lists the prose fields and keeps the code-language basis), matchedTerms with the language as indexed, and sort below every prose hit. Only OWNED repos admit (onStellar's contributor join is computed after filtering); AND semantics across tokens hold, so 'rust nigeria' still needs the location to hit. The language match is EXACT and case-insensitive against GitHub's own casing (a substring net made `java` match every JavaScript repo), and a truncated owned-repo pass is disclosed in meta.warnings rather than silently dropping owners.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.40",
		type: "changed",
		summary:
			"x-routing vocabulary widened on getClusters, getPartners, getRfps and searchRepos from a builder-persona routing battery scored on the INTENDED operation.",
		detail:
			"The through-Raven routing detector (scripts/raven-routing.ts) now grades every question on the operation that should answer it (not on whether some scout operation appeared) with a persona tag (brand-new / knows-a-little / experienced / SDF-level), the intended op's rank, the top hits across services, and an evidence-classed miss (catalog-lag, outscored, id-noun-exclusion, no-scout-op, named-entity, vocabulary). Live 2026-09-05: 48 of 65 graded questions route to the intended op; persona bank 16 of 28. Nine misses are catalog lag: Raven's deployed catalog manifest is dated 2026-09-03T17:09Z and still carries pre-08-31 descriptions for getRfps, explainRepo and getPartners, so routing words added since then have not been read by the consumer yet. Vocabulary added here uses the askers' own words: 'verticals / least competition' (getClusters), 'implement SEP-24' (getPartners), 'who gives out grants' (getRfps), 'copy or fork' (searchRepos), and cannot move the live number until Raven re-baselines.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.39",
		type: "added",
		summary:
			"getChanges: `meta.byFacet` counts rows whose DATED fact moved past `since` per surface: the material-change number next to `counts`, which is every write.",
		detail:
			"Asked 'what changed this week' on 2026-09-05, the feed answered 943 project rows, 10,476 repo rows and 9 partners; every row an enrichment lane had touched, because updatedAt moves on every write. byFacet.projects {status, scf-awards, deployment}, byFacet.repos {code-facts} and byFacet.partners {toml} are counted over the whole surface with the row's own dated fields; facets overlap; a `note` on every response says how to read the two numbers. Rows also gain a `deployment` facet (deployment.asOf). Limitation stated in the note: a lane that stamps an evidence date older than `since` (statusAsOf is the observation day, never the write day) shows as `row`, not as a facet.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api", "mcp"],
		version: "spec@1.9.38",
		type: "fixed",
		summary:
			"getPartners: an unknown `region` value now returns 400 with `validRegions` instead of a silent 0; a country is not a region, use q.",
		detail:
			"region is a hasMany select with a closed vocabulary (global, north-america, latam, europe, africa, mena, asia, oceania). Payload's contains operator is a substring test on hasMany, so region=Nigeria matched nothing and served counts 0/0 with an advisory that read as 'no partners here', while q=nigeria found an anchor. Found by a through-Raven hand battery on 2026-09-05. Same pattern as the ramps filter: unknown values 400 with the vocabulary and a hint that countries and currencies live in q (coverage.countries is matched from query text).",
	},
	{
		date: "2026-09-05",
		surfaces: ["api"],
		version: "spec@1.9.37",
		type: "added",
		summary:
			"getRwaAssets rows gain `measured`: supply, holders and activity read by a six-hour lane and dated, the second bounded lane (P3).",
		detail:
			"P3 said one lane is not a system. The RWA registry was a one-off: 97 assets verified by hand on 2026-09-04, with a verifiedAt that would only age. It is now the identity source for a bounded lane that MEASURES each row every six hours into its own collection (rwa-assets): classic assets via stellar.expert (supply, trustlines, lifetime payments), Soroban tokens via the contract record (lifetime events, supply where exposed). Every reading is dated; a failed fetch never blanks a good number (measureBasis unmeasured, previous values kept, note says why); a row is never deleted; and a run that could not measure most of the set exits 2 rather than passing as clean. On the row, `measured` is null until the lane has read that asset (an admission, never zero) and counts.measured says how many served rows carry one. If the store is unreachable, the registry still serves and meta.warnings says the readings are missing this request. Not a human stamp: the lane writes only measurement fields and never touches identity, verification level or state.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api"],
		version: "spec@1.9.36",
		type: "added",
		summary:
			"Repo rows gain `supersededBy`, `deprecatedAt` and `supersessionKind`: supersession as fields a consumer can join on, from a curated dated map (P5).",
		detail:
			"P5's remaining item said it plainly: supersededBy / deprecatedAt existed nowhere as fields; the facts lived in knowledgeNotes prose, which a consumer had to read rather than join on. 50 of 254 curated notes carried that prose (GitHub archive banners, 'this repository has moved', npm deprecation notices). Each was read by eye and 34 became entries in a curated map keyed by the SUPERSEDED repo: kind (archived | renamed | deprecated | superseded), supersededBy as GitHub spells it, deprecatedAt as the repo's OWN date (GitHub's archive banner or a release notice) and the repo's statement quoted as source. Deliberately left out: repos whose older packages are deprecated in their favour (js-stellar-sdk, typescript-wallet-sdk, js-xdr are successors, not superseded); case-only path changes; and read dates; kotlin-wallet-sdk's banner gives no date, so its deprecatedAt is null rather than the day we looked. The existing successorRepo (weekly-stamped by enrich) is now derived from the same map, so there is one truth; on the row, supersededBy prefers the stored value and never overrides it. A test holds prose and fields together: every public note that says ARCHIVED, RENAMED, REPOSITORY DEPRECATED or 'has moved' must have a map entry, and no successor may.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api"],
		version: "spec@1.9.35",
		type: "added",
		summary:
			"RWA rows and product records gain `controls`; the issuer's on-chain whitelist / freeze / clawback flags read from Horizon (sls-023 GT-18).",
		detail:
			"GT-18 in sls-023 asked how a live regulated fund share differs from a stablecoin: eligibility, whitelisting and clawback controls. For a classic Stellar asset those are not prose; they are the issuer's flags on the ledger, and Horizon serves them. Every classic registry row (65) now carries controls {authRequired, authRevocable, authImmutable, clawbackEnabled} with `controlsBasis` horizon-issuer-flags, and the product record on a project row carries the same object. Read live on 2026-09-05: 23 rows require issuer approval to hold (a whitelist) and are revocable with clawback: the BENJI family and YLDS among them; 25 are revocable with clawback but open to any holder (USDY, the WisdomTree funds); 4 are revocable only; 13 carry no flags and are freely transferable. Soroban tokens carry null: their controls live in contract logic and are not uniformly readable, and null says so rather than guessing. Not carried: legal class beyond rwa.xyz's assetClass, and transfer-agent record priority: prospectus facts, not ledger facts.",
	},
	{
		date: "2026-09-05",
		surfaces: ["api"],
		version: "spec@1.9.34",
		type: "changed",
		summary:
			"RWA registry corrected after a cross-vendor audit: new state `issued-single-holder` (34 rows were served as live with one holder), duplicate tranches linked via `pairedWith`, product records gain issuer / assetId / verificationLevel / `registryState` / launchedAt, and the #494 close-out is reframed.",
		detail:
			"A second auditor (Grok, hard-scoped to the shipped diffs and the registry) found what the first pass had not: 34 rows served as live had exactly one holder (the issuer or its custodian) which the spec's own definition ('issued with supply and activity') did not cover; six real-estate tranches were deployed twice (same wasm, same deployer, minutes apart, identical supply) and rwa.xyz lists both, so a project could be double-counted; grBENJI carried gBENJI's name; USDY, USDM1 and YLDS were classed stablecoin by a ticker list while rwa.xyz classes them US Treasury Debt; USDGLO was joined to Brale, its issuing platform, rather than its own row; the contract-metadata level promised a total_supply three rows do not have; and the product record served on project rows carried none of the identity, issuer, verification level or launch date the finding asked for, only a hard-coded status. Each is corrected: the new state is served and lends mainnet-deployment evidence (it is minted) but is never a live market; a pair yields one product; productKind follows rwa.xyz's asset class; the product record carries the fields; the level's definition says where total_supply is absent. Not changed: ZUSD stays joined to the gyen row, which itself names ZUSD as GMO's sister token. Also reframed on #494: the product model is served for issuers with a project row, and the finding's own probe remains majority-null because most of its 61 rows are not issuers; that is coverage, not a fix of every row, and the earlier comments said 'fixed' too broadly.",
	},
	{
		date: "2026-09-04",
		surfaces: ["api"],
		version: "spec@1.9.33",
		type: "changed",
		summary:
			"`deployment` on project rows is now filled from the verified RWA registry (new basis `rwa-registry`) where it was unknown, the last open item in sls-023.",
		detail:
			"sls-023's 2026-09-04 re-check measured the RWA rows: deployment present on 61, but 47 with network unknown, basis null and sourceUrl null. A project whose live product is in the registry has proven mainnet deployment: the issuer's own stellar.toml plus Horizon, or the Soroban contract itself, which is exactly the evidence `deployment` is documented to require. Where the stored fact was unknown and the registry holds a live row for the project, the row now serves network=mainnet, basis=rwa-registry, sourceUrl = the strongest-verified product's own evidence URL, and asOf = the registry's verification date. A stored mainnet or testnet fact is never overwritten: it is a stronger, deliberately placed claim. A project with no live registry row stays unknown; unknown is an admission, and this must not turn it into a claim.",
	},
	{
		date: "2026-09-04",
		surfaces: ["api"],
		version: "spec@1.9.32",
		type: "fixed",
		summary:
			"getRwaAssets meta.counts.issuers no longer counts a missing issuer entity as an issuer; the 1.9.31 entry overstated deployed-no-supply rows as four; it is one.",
		detail:
			"Live read after the 1.9.31 deploy: meta.counts.byState served deployed-no-supply=1 (chfSAFO) while the changelog said four. The other three zero-supply contracts (eurUSTBL, eurUKTBL, FOCGX) were read on-chain during verification but are not rwa.xyz-listed, so they were never registry rows; the number was written from the verification notes rather than from the served registry. The entry text is corrected. Separately, meta.counts.issuers used the set of issuerEntity values including null: 16 Brazilian receivables tokens carry no issuer entity, so it reported 53 where 52 named issuers exist; null is excluded now. The lesson is the same one this project keeps relearning: read the served number before publishing it.",
	},
	{
		date: "2026-09-04",
		surfaces: ["api"],
		version: "spec@1.9.31",
		type: "added",
		summary:
			"New `getRwaAssets` (/api/rwa): 97 tokenized real-world assets on Stellar, each re-verified on-chain, and the `products` array on project rows is now fed by it (sls-023).",
		detail:
			"sls-023 (filed 2026-07-10, recurred six times) asked for product-level deployment records distinct from entity status; a Live project row never established that a product is issued on Stellar today, and `products` was populated on 1 of 61 RWA rows. The registry holds every RWA token rwa.xyz lists on Stellar (97 tokens, 52 issuers) with the six facts asked for: product name and issuer, network, state, dated evidence, evidence URL, verification level. Each row was verified from the entity OUTWARD: the issuer's own stellar.toml naming the (code, issuer) and the issuer's home_domain pointing back, never from the asset code inward, because BENJI alone has 22 issuers on mainnet and five embed the brand in a scam subdomain. Soroban tokens (35 rows, including all nine of Spiko's, the largest RWA issuer on Stellar at $1.56B) were read from the contract itself via RPC: Horizon's /assets never lists them, which is how a code-inward check reports the network's biggest RWA issuer as absent. state=deployed-no-supply marks a contract that exists with zero supply and zero events (chfSAFO today); it is served on /api/rwa but never as a live product on a project row. Three more zero-supply contracts were read on-chain (eurUSTBL, eurUKTBL, FOCGX) but are not rwa.xyz-listed and so are not registry rows. rwa.xyz's USD value is carried as its own field beside supply and holders, so a $500M row with one holder and eight events reads as a valuation, not activity. Coverage is a curated registry: absence means untracked, never not-on-Stellar.",
	},
	{
		date: "2026-09-04",
		surfaces: ["api"],
		version: "spec@1.9.30",
		type: "added",
		summary:
			"New statusBasis tier `repo-activity`: the project's own indexed repository committed inside a dated window, which is what liveness means for a library or SDK.",
		detail:
			"A website probe is the wrong instrument for a library: driving a page says nothing about whether an SDK is alive. What answers that is whether the source moved, and those commit dates are already indexed. repo-activity records the newest commit in the project's own repositories, joined on the exact projectSlug, and cites that repository. It is deliberately NOT awarded to deployed products; there a commit shows the team is working, not that the service is running, and conflating the two is how a dead product with a tidy repo would read as Live. The window is 365 days, generous because a stable SDK legitimately goes quiet for months; the award records the real commit date either way, so a consumer can apply a stricter bar than ours. A repository quiet for longer is reported and left exactly as it was, never demoted: quiet is not dead, and only a human-verified list may say otherwise.",
	},
	{
		date: "2026-09-04",
		surfaces: ["api"],
		version: "spec@1.9.29",
		type: "added",
		summary:
			"New statusBasis tier `product-integration`: the live product itself was found to reference Stellar infrastructure, which is stronger than a page merely answering and weaker than a person confirming it.",
		detail:
			"site-liveness only records that a page answered: a parked domain, a coming-soon splash and a dead product's marketing site all pass it, and 518 of the 601 app-only rows rested on exactly that. product-integration records what the deployed surface actually contains: a SEP-1 stellar.toml, a Horizon or Soroban RPC endpoint, an on-chain address, or a Stellar SDK in the product's own JS bundle. It is deliberately NOT called verification: it observes an integration, never exercises a user flow, and is never evidence the product works. human-verified stays a separate, higher tier because a person looked, and relabelling machine work as a human attestation would be a lie about provenance. The probe skips SDK/RPC/indexer/analytics rows entirely; a website check says nothing about whether a package is alive, and pointing it at libraries would manufacture false negatives. Precision was checked against controls before it was trusted: three known Stellar products resolved via their stellar.toml, while example.com and the Wikipedia article about Stellar (which is full of the word) correctly returned nothing, because the marker list carries endpoints, SDK names, the network passphrase and address formats but never the bare word `stellar`.",
	},
	{
		date: "2026-09-03",
		surfaces: ["api"],
		version: "spec@1.9.28",
		type: "changed",
		summary:
			"analyze?dimension=toolchain reported a 5,616-repo headline over buckets computed from only 2,000. It now measures the whole corpus and states its own denominator (`measuredRepos`, `measurementComplete`, `deprecatedListTruncated`).",
		detail:
			"The toolchain query capped at 2000 rows while `scannedRepos` reported totalDocs, so byVersionStatus summed to exactly the cap (1826 supported + 43 current + 107 deprecated + 24 unknown = 2000) beneath a headline of 5616. Anyone computing the deprecated rate the obvious way got 107/5616 = 1.9% when the measured rate was 107/2000 = 5.4%, a 2.8x understatement of precisely the question this rollup exists to answer (who is on an unsupported toolchain). The scan now covers the corpus, and the response states the denominator it actually used: measuredRepos is what the buckets were computed over, measurementComplete says whether that is the whole population, and deprecatedListTruncated says whether deprecatedRepos (capped at 50) is shorter than deprecatedTotal so the roster length is never mistaken for the count. A future overflow now states itself instead of quietly deflating every rate.",
	},
	{
		date: "2026-09-03",
		surfaces: ["api"],
		version: "spec@1.9.27",
		type: "changed",
		summary:
			"SCF awards that carry no round number are no longer dropped. `scfRoundAwards` entries can now have `round: null` plus the award's own `awardName`, so an empty `scfAwardedRounds` beside real award money is explainable.",
		detail:
			"SCF grants awards outside the numbered rounds. Blend's $50,000 is a \"Liquidity Award - '24 Q1\", status Awarded on SCF's own project page, and it carries no SCF #N, so it mapped onto no numeric round, was dropped by the parser, rejected by the schema (roundAwards.round was required) and filtered out again on read (pickScfRoundAwards demanded a numeric round). The project surfaced $50,000 of award money beside scfAwardedRounds: [] with nothing to explain it, and an empty array reads as 'none'. Three projects in the first hundred SCF-awarded rows were in this shape (Blend $50k, Orally $48k, Zenex $150k). Awards now flow through with round null and awardName, verified against the live pages: Blend yields round=null / \"Liquidity Award - '24 Q1\" / $50,000, while Aquarius still yields 17+23+27 = $291,000 and Beans 10+15+21+29 = $490,160, both matching their stored totals exactly. Aquarius's Liquidity Award stays out because SCF marks it Pending, not Awarded. The numeric round SETS are deliberately unchanged; the never-accuse and no-resurrect guards read them, so this adds award records and changes no verdict.",
	},
	{
		date: "2026-09-03",
		surfaces: ["api"],
		version: "spec@1.9.26",
		type: "changed",
		summary:
			"Hackathon build rows gain `prizeUsd` (what a project actually won), `award` is documented as the shared category pool it really is, and `votes` is null instead of a fabricated 0.",
		detail:
			"DoraHacks nests placements under an award category, and we assigned the category title to every winner's `award`. All five winners of Stellar Hacks: Real-World ZK carried award \"$10,000 XLM Prize\" while placing 1st ($5,000) through 5th ($750); the five placements sum to exactly that pool. An agent asked what Umbra Wallet won read `award` and answered $10,000; the truth is $1,250, an 8x overstatement, and summing `award` across winners returns 5x the pot. The field is now documented as the category title it has always been, and `prizeUsd` carries what the project itself won, parsed from its own placement string ('3rd Place - $1,250 in XLM' -> 1250) and null (never 0) when the placement is tier-labelled and names no amount. Separately, `votes` was hardcoded 0 on every submission because the v1 hub API stopped serving vote counts; 0 asserts that nobody voted rather than that we cannot see votes, so it is null now, and an unknown count contributes nothing to build ranking rather than being scored as a zero.",
	},
	{
		date: "2026-09-03",
		surfaces: ["api"],
		version: "spec@1.9.25",
		type: "changed",
		summary:
			"Routing vocabulary now covers how builders actually phrase questions, not just how we do: `Stellar Community Fund` alongside `SCF`, `total value locked` alongside `TVL`, `smart contract audit` alongside `security audit`.",
		detail:
			'Ran the catalog through Raven as four different askers: someone brand new to Stellar, someone who has shipped a toy app, a working protocol dev, and an SDF-level analyst. Our operations were the top hit for 12 of 32 questions, and the gradient tracked expertise exactly: 1/8 for the newcomer, 2/8 for the near-beginner, 5/8 and 4/8 for the two experts. The cause is vocabulary, not capability: we write the routing surface in our own words, and under a coverage gate a word we never say is a question we never see. listAudits covered 0.25 of "which projects had a smart contract audit published in the last year" (we say `security audit`, never `smart contract audit`) so a registry of 58 real audit reports lost that question to a how-to-write-contracts skill. analyzeEcosystem covered 0.57 of "how much has the Stellar Community Fund awarded in total" because we only ever write the acronym. Both now cover 1.00 and win their probe. The additions are narrow and intent-scoped rather than broad, since over-broad keywords get an operation excluded outright. Seven builder-phrased win-probes are now asserted in routing-surface-check, along with a neighbour guard: the audit-corpus question and the hire-an-auditor question share nearly every token, so widening the first must never outrank getPartners on the second. Probes another of our own operations answers just as well are deliberately not asserted; a guard that forces one of two correct answers measures nothing. Takes effect for agents only once Raven re-crawls the catalog.',
	},
	{
		date: "2026-09-03",
		surfaces: ["api"],
		version: "spec@1.9.24",
		type: "changed",
		summary:
			"Contract rows gain `contractBasis`, and the `verified-contract-id` trust signal now fires only when a contract is provably the repo's own. A weaker `publishes-contract-id` signal covers the rest. Some `contractId` values are removed outright.",
		detail:
			"`mainnetContractId` was set from any address in a repo's README that stellar.expert could resolve, which proves the contract exists and nothing about whose it is. A README naming the USDC SAC as a config value, or the Reflector oracle it reads prices from, had that address stamped in as the repo's own deployment and published under a signal called `verified-contract-id`. Audited over all 137 live rows on 2026-09-03: 19 were shared token contracts (XLM/USDC/BLND) and 8 were contracts stellar.expert independently attributes to a different repo (reflector-network, blend-capital, consulting-manao): 27 provably wrong against 4 provably right; 50 more could not be checked in that pass (rate-limited) and were left untouched. Two provable exclusions now apply at scan time and to the stored rows: an address carrying an `asset` is a Stellar Asset Contract, shared by everyone who mentions it; an address whose stellar.expert source validation names a different repository is not this repo's. What survives carries `contractBasis`: `self-validated` (stellar.expert's validation names THIS repo) or `published` (the repo publishes it and neither exclusion applies, but nothing proves ownership). Only `self-validated` earns `verified-contract-id`; `published` now reports `publishes-contract-id`, which is a true claim about the same fact. A rate-limited lookup is treated as could-not-check throughout and never as a negative.",
	},
	{
		date: "2026-09-02",
		surfaces: ["api"],
		version: "spec@1.9.23",
		type: "added",
		summary:
			"New partner type `asset-issuer`: a company that mints/issues an asset on Stellar but runs no fiat ramp of its own, distinct from `anchor` (which takes fiat in and pays fiat out, typically via SEP-6/24). `?type=asset-issuer` on /api/partners.",
		detail:
			"`anchor` had become a catch-all: 27 of 44 partners carried it, including tokenized-fund issuers with no deposit/withdrawal capability (e.g. a global asset manager issuing a tokenized money-market fund, shown as an on/off-ramp on its own public profile). An audit of all 27 reclassified the ones whose own words, tagline, description, or published stellar.toml (SEPs/rampTypes), show pure issuance with no ramp: franklin-templeton, gmo-zcom-trust, audd → `asset-issuer`; anchor-coca-wallet → `wallet` (the type already existed); anchor-blox-global → `infrastructure` (its own site disclaims taking deposits or converting fiat). Rows with a real, evidenced ramp stayed `anchor` even where genuinely also an issuer (etherfuse, clpx, finclusive, zeam-money, aps-money, and the existing MoneyGram/Bitso/Yellow Card cohort): SEP-6/24 or a curator-verified proprietary ramp API outweighs a mint-sounding tagline.",
	},
	{
		date: "2026-09-02",
		surfaces: ["api"],
		version: "spec@1.9.22",
		type: "added",
		summary:
			"getStablecoins rows gain `logoUrl` and `logoSource`: the issuer's mark, when one resolves, and where it came from (toml, toml-org, fallback, country-flag, none).",
		detail:
			"The pipeline has resolved these since launch; the public shape just never carried them (storeRowToApi renamed measuredAt to updatedAt but dropped logoUrl/logoSource outright), so every row read as logo-less to anything reading /api/stablecoins directly, even though the site's own listing page (which reads the stored doc rather than the public shape) rendered real logos the whole time. Also new: `toml-org`, a `logoSource` for a toml's org-level mark used when no per-currency image exists, stored only after a HEAD check confirms it actually serves an image (APS Money's own ORG_LOGO 404s, so its rows correctly stay on the country-flag fallback rather than a broken link).",
	},
	{
		date: "2026-09-02",
		surfaces: ["api"],
		version: "spec@1.9.21",
		type: "changed",
		summary:
			"Routing metadata only: getLeaderboard, getRfps, explainRepo and searchProjects gain distinctive multi-word keywords for ranking-by-activity, contributor jobs/bounties, code-mechanism and oracle-product questions; two product-named keywords leave searchResearch.",
		detail:
			"Four of the five open through-Raven routing cases misrouted on our own card: ties resolved by operation order (searchProjects/getLeaderboard, getBuilders/getRfps), a research keyword carrying a product name ('reflector oracle manipulation incident') hijacking a name query, and explainRepo lacking 'how does it calculate / in the code' vocabulary. Scored locally after: getLeaderboard 1.000, searchProjects 0.667 (top), getRfps 1.000, explainRepo 0.429. Descriptions and schemas unchanged.",
	},
	{
		date: "2026-09-02",
		surfaces: ["api"],
		version: "spec@1.9.20",
		type: "added",
		summary:
			"Every repo row (searchRepos, and the Repo shape searchProjects inlines) and explainRepo.repoMeta carry `kind` (archived | fork | hackathon | template-or-tutorial | contract | application | code), plus `kindBasis`, the signal that decided it.",
		detail:
			"Consumers treated every repo row alike: a hackathon demo, a fork of a template and a shipped product all read as 'a repo', because the telling signals (isArchived, isFork, judgedHackathon, a template-looking name, codeVerified.isDeployableContract, the project link) were scattered across the row. kind is DERIVED at read time from those stored signals; first match wins in that order; nothing new is stored or researched, and kindBasis names the deciding signal so the label can be weighed (nameLooksTemplate is the one heuristic, the rest are facts). No kind filter param yet.",
	},
	{
		date: "2026-09-01",
		surfaces: ["api"],
		version: "spec@1.9.19",
		type: "fixed",
		summary:
			"explainRepo: a bare owner/name in q routes explicitly (routedVia 'explicit'), outranking the concept map: 'stellar/stellar-etl' had wordy-split into 'etl' and routed to stellar-ledger-data-indexer, so the named repo's own knowledge notes never surfaced.",
		detail:
			"Same behaviour as passing ?repo=. Only a query that is exactly one owner/name token qualifies; a sentence that mentions a repo still routes by trigger phrase, concept map, then index. canonicalFor treats a bare owner/name like a code identifier (maps to nothing). Description-only change to routedVia in the spec.",
	},
	{
		date: "2026-09-01",
		surfaces: ["api"],
		version: "spec@1.9.18",
		type: "added",
		summary:
			"explainRepo returns knowledgeNotes (every public dated fact held for the routed repo) alongside any answer, and routes plain-English questions by curated trigger phrase (routedVia 'knowledge-trigger') before the lexical index votes.",
		detail:
			"P5 batch 3 brought the registry to 54 repos of dated facts (deprecations, renames, registry names, advisories), but an identifier question ('stellar/stellar-cli') returned only the DeepWiki walkthrough: notes were dropped unless one directly answered, and 'soroban cli renamed' routed to tupui/soroban-cli-python by name while the rename note lived on stellar/stellar-cli. Notes now ride every answer as knowledgeNotes (internal notes never leave; trigger phrases are not exposed), and a trigger that names exactly one repo routes there; ambiguous triggers fall through to search.",
	},
	{
		date: "2026-09-01",
		surfaces: ["api"],
		version: "spec@1.9.17",
		type: "changed",
		summary:
			"Routing metadata only, no schema change: searchResearch's x-routing now carries protocol-history and incident vocabulary (upgrade history P19→latest, why a version shipped, the Protocol 24 state-archival bug), and getChanges / getChangelog / getPartner / matchPartners gain x-routing blocks; they had none.",
		detail:
			"The upstream card change Raven's research-lane routing trigger (T1) asks for: their lexical index flattens x-routing into keywords, and protocol-history questions never reached searchResearch because none of that vocabulary was on the card. Descriptions are untouched (routing-surface ≤600 holds); keywords are multi-word phrases, never a bare 'protocol'.",
	},
	{
		date: "2026-09-01",
		surfaces: ["api"],
		version: "spec@1.9.16",
		type: "fixed",
		summary:
			"explainRepo knowledge notes now answer plain-English phrasings via hand-authored trigger phrases (sls-080 round 2: the upstream monitor asks 'highest supported protocol version' with no identifier, so the identifier-only matcher fell through to DeepWiki's stale 25).",
		detail:
			"A trigger fires only when every one of its words appears as a whole word in the question; phrases are curated in-repo per note, never derived from input, so the hijack surface closed in 1.9.15 stays closed. First covered note: stellar/stellar-horizon MaxSupportedProtocolVersion = 28.",
	},
	{
		date: "2026-09-01",
		surfaces: ["api"],
		version: "spec@1.9.15",
		type: "fixed",
		summary:
			"explainRepo knowledge-note hardening: citation URLs and bare domains can no longer route a note onto an unrelated question (exact identifier-set matching, never substring), and answerAsOf serializes the note's day-granular date as RFC3339.",
		detail:
			"Independent audit reproduced three hijacks of the day-old knowledge-note precedence: a question quoting github.com led with a security-advisory note because the note's citation URL was matchable; bare registrable domains passed the dotted-identifier shape; and canon-squashing the whole note let infix fragments (internal_ingest) match file paths (internal/ingest/main.go). Matching is now exact equality between identifier token sets extracted from both sides with the same regex: URLs stripped, bare lowercase domains dropped, substring containment gone, with the three reproduced hijacks pinned as tests. answerAsOf for note answers previously emitted a bare YYYY-MM-DD where the contract declares date-time; it now serializes as that day's 00:00:00Z with the day granularity stated in the spec.",
	},
	{
		date: "2026-09-01",
		surfaces: ["api"],
		version: "spec@1.9.14",
		type: "fixed",
		summary:
			"explainRepo: curated dated facts now LEAD answers that name the exact identifier asked about (answerSource 'knowledge-note', dated by answerAsOf), and horizon questions route to stellar/stellar-horizon, the split repo where the living code moves.",
		detail:
			"Closes the value half of the consumer's sls-080/#1134 (the dating half shipped in 1.9.8): DeepWiki's undated index answered MaxSupportedProtocolVersion = 22-25 for a constant the source defines as 28 at our own scanned ref. Two root causes fixed. (1) Routing: Horizon split out of the stellar/go monorepo; the canonical map still sent horizon questions to the monorepo, whose frozen copy answers with pre-split values; stellar/stellar-horizon now leads the canonical entry. (2) Precedence: when a curated knowledge note directly names the identifier asked about (tight camelCase/snake/dotted match, ≥8 chars, public notes only), the note leads the answer with its verification date as answerAsOf, and any DeepWiki walkthrough is appended underneath labeled as possibly lagging: a dated, source-cited fact we verified beats an undated index we didn't. The stellar/stellar-horizon note carries the constant verified 2026-09-01 from source at master AND the scanned ref.",
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.13",
		type: "added",
		summary:
			"New project type `Yield`: yield/asset-management products (vaults, strategy allocators, structured yield). `?type=Yield` on projects/search and leaderboard; 'yield'/'vault(s)' route to the type in search intents.",
		detail:
			"The P4 untyped census found the vertical had no enum member: five rows (arka-fund, cushion, meria + class) stayed honestly untyped rather than be force-fitted into Lending, and vault products that DID get typed were approximated (defindex, backyard, normal-finance as Lending/Stablecoin). Same class gap as Oracle (2026-08-27) and Card Issuing (2026-08-21): a vertical without an enum member is invisible to type browse regardless of how many rows exist. Rows are typed in the follow-up curation pass; until it lands, ?type=Yield returning few rows is the tagging lag, not the vertical's size.",
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.12",
		type: "changed",
		summary:
			"getPartners `accepting` is a two-valued filter: 1 = only accepting partners, 0 = only NOT-accepting (today the honest empty set). `meta.filters.accepting` echoes the applied value, null when omitted.",
		detail:
			"Closes the oldest open contract finding (engine E, ambiguous-contract, open since 07-22): `accepting` was a single-value enum whose only value returned pages byte-identical to the bare call: every published partner currently accepts clients, so a caller could not tell a live filter from an inert parameter. The filter was live all along; the contract was undecidable from outside. accepting=0 selects the complement, making the parameter self-proving (the two values return different pages the moment either subset is non-empty), and the meta echo distinguishes explicit 0 from omitted (previously both read `false`). Rows with no acceptingClients verdict match neither filter; unknown is not claimable either way.",
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.11",
		type: "changed",
		summary:
			"Routing vocabulary restored to five operation DESCRIPTIONS (getPartners, getLeaderboard, getRfps, searchProjects, explainRepo), the text consumers actually index. No parameter, shape, or behavior changes.",
		detail:
			"Live interrogation of the #1 consumer's discovery index showed it embeds ONLY summary+description: the x-routing keyword blocks (split out in sls-051) never reach it, so a month of routing vocabulary was invisible to the consumer it was written for. Measured misses this fixes the vocabulary for: 'on and off ramps' (getPartners now spells the phrase out beside on/off-ramp, and says Stellar, which the description never contained), 'top Stellar projects by GitHub activity' (getLeaderboard now leads with top/most-active phrasing), 'jobs bounties and freelance work' (getRfps carries the worker-side words; the spec had an inline comment DOCUMENTING this exact gap without applying it), bare 'oracle/wallet/anchor' vocabulary (searchProjects enumerates sample type values), and ecosystem-repo mechanism questions (explainRepo says it also routes any indexed ecosystem repo; true since the graded-index fallback landed). Descriptions stay within the routing-surface budget; x-routing blocks remain for consumers that do read them.",
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.10",
		type: "added",
		summary:
			"searchRepos rows serve `tierReason` and `tierChangedAt` beside `tier`: the tier's basis and its date. Null until the code-tier lane has judged the row: a bare tier means the schema default, not a verdict.",
		detail:
			"tierReason, tierPrev, tierChangedAt and tierRunId have existed in the Repos schema since the CTL design and were never written; tierReason spent a month on /quality as the canonical dead field of the consumption guard. The backfill lane now writes the full provenance suite (reasons array, previous tier, change timestamp, run id) with per-write read-back, and the search row serves the two consumer-facing halves. This is class 33 applied to our own machinery: a verdict without its basis beside it invites a reader to infer one from the nearest other field, and tierChangedAt is the date that covers tier; not scannedAt, not lastCommitAt, which describe the scan and the repo.",
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.9",
		type: "fixed",
		summary:
			"explainRepo answer-dating residuals: repoMeta's description no longer instructs consumers to attach lastCommitAt as the answer's as-of date; unroutable responses carry explicit `answerSource: null` / `answerAsOf: null` instead of omitting the keys; and the operation's meta.warnings is declared as the answer-dating disclaimer.",
		detail:
			"Adversarial-audit residuals of #1134 (a value wearing provenance that does not cover it). (1) The spec's repoMeta description still said 'attach lastCommitAt as the as-of date when citing the answer'; the exact wrong inference #1134 reported; it now says repoMeta dates the INDEX's view of the repo, not the answer, and points at answerAsOf. (2) The unroutable-200 envelope emitted answered: false but omitted answerSource/answerAsOf entirely, so a client checking `answerAsOf === null` (the documented 'age unknown' signal) read undefined and never took that branch; both keys are now explicit nulls. (3) explainRepo's meta.warnings carries the deepwiki answer-dating disclaimer, but the shared Meta.warnings is documented as ignored-query-param disclosure; the operation now declares its own warnings schema so a generated consumer cannot misread the disclaimer as 'you sent a bad param'.",
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.8",
		type: "added",
		summary:
			"explainRepo serves `answerAsOf` beside `answerSource`. It is NULL for every DeepWiki answer: DeepWiki exposes no index date, so the age of that answer is unknown and we will not infer one from the code scan.",
		detail:
			"Raven reported (issue #1134, three independent reproductions) that explainRepo answered `MaxSupportedProtocolVersion = 25` for stellar/stellar-horizon while the source at our own codeVerified.scannedRef (82660510) defines 28; re-verified here against raw.githubusercontent at that ref and at 2abda012, both 28. The stale number is DeepWiki's index. OUR defect was that the response carried three timestamps: meta.generatedAt, codeVerified.scannedAt, repoMeta.lastCommitAt, every one describing the source scan and none dating the answer, so a consumer reading scannedAt beside answerSource 'deepwiki' would reasonably conclude the answer was as fresh as the scan. `answerAsOf` is now explicit: null on the deepwiki path (an admission, since DeepWikiAnswer carries only {repo, answer, searchUrl} and the MCP envelope exposes no index date; inventing a timestamp would make an unknown look measured), and populated from scannedAt on the stellarlight-code-scan path, where the answer IS the scan. A meta.warnings entry names the three fields that do NOT date the answer, because an absent field is easy to skim past. The spec says the same and tells readers not to substitute the scan dates. Not done, and deliberately: verifying numeric constants in an answer against scannedRef content would need per-request source fetches, which is a different and much larger change than making the dating honest.",
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.7",
		type: "fixed",
		summary:
			"getPartners and searchProjects both declared ramp vocabulary with no tiebreaker; the split is now stated on both sides; rampTypes (direction, corridor) is a partner fact, the larger anchor roster is a directory fact.",
		detail:
			'"on and off ramps for Stellar payments" was contested by construction: getPartners keywords carried on-ramp/off-ramp/ramps/anchors, searchProjects carried anchors and on/off-ramps, and neither notFor named the other. The un-brokered overlap was the defect, not the route taken. The split follows the data: 29 anchor-typed partners of which 9 have rampTypes populated, against 42 type=Anchor projects, so getPartners useWhen now claims the case it uniquely serves (which anchors on-ramp vs off-ramp, in which corridor) and searchProjects notFor points ramp direction and corridor questions at it. Routing metadata only.',
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.6",
		type: "fixed",
		summary:
			"Three routing-vocabulary fixes: project names no longer sit bare on operations that do not serve them, getRfps gains worker-side terms (jobs, freelance, paid work) that appeared nowhere in the spec, and searchProjects defers GitHub-activity ranking to getLeaderboard.",
		detail:
			"(1) A bare project name on another operation makes that operation the router's answer for the project itself: 'reflector oracle on Stellar' ranked searchResearch 97 above searchProjects 81, for a project the directory holds at confidence 0.97. `reflector` and `yieldblox` sat bare in searchResearch's oracle-manipulation security cluster and are now the phrases that cluster meant: 'reflector oracle manipulation incident'. A sweep of all 287 single-token routing keywords against the live directory found 17 that are project names; the other 15 sit on the operation that SERVES them (audit firms on listAudits, stablecoins on getStablecoins, Soroswap and Stellarchain on searchProjects) and are correct. One more was qualified: `dune` on getLeaderboard meant Dune-style analytics export, and now says so. (2) getRfps described itself entirely in the funder's vocabulary (rfp, brief, grant, round) and the words 'jobs', 'freelance' and 'paid work' appeared nowhere in the 9,000-line spec, so 'jobs bounties and freelance work for Stellar contributors' routed to getBuilders and returned a list of people TO the person looking for work. getRfps gains the worker-side terms and getBuilders gains the directional notFor. (3) searchProjects now defers activity ranking to getLeaderboard, which declares that question shape in its own exampleQuestions and was losing it at rank 3. Routing metadata only; no schema or response change.",
	},
	{
		date: "2026-08-31",
		surfaces: ["api"],
		version: "spec@1.9.5",
		type: "fixed",
		summary:
			"listContracts stops capturing how-to questions: its x-routing.notFor now names searchResearch/searchRepos for 'how do I write/deploy/test a contract', explainRepo for 'how does X work in the code', and getPartners for 'who should audit my contract'.",
		detail:
			"All eight of listContracts' routing keywords contain the token 'contract', so a short blob with total term concentration outscored longer, more diffuse blobs on any query carrying that word, whatever the intent. Measured against the field-weighted scorer, listContracts won 'how do I write a Soroban smart contract in Rust' (204, vs searchRepos 163 at rank 3), 'how do I deploy a contract' (192), 'how to test a Soroban contract' (188), 'audit my smart contract' (91) and 'who can audit my contract' (95); the last beating getPartners at 65 despite getPartners carrying that exact phrase in its own keywords. It correctly won only the two entity-shaped probes. The keywords stay entity-shaped, which is what they are for; the notFor entries name where the how-to families belong, in the spec's documented '<question shape> -> <operationId>' form. No schema or response change: routing metadata only.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api"],
		version: "spec@1.9.4",
		type: "added",
		summary:
			"searchProjects rows carry `deployment` (mainnet | testnet | unknown, evidence-backed) as a separate fact from lifecycle status; `status: Live` is now explicitly defined as NOT a mainnet-deployment claim (sls-079).",
		detail:
			"sls-079 showed one label carrying two facts: Stellars Finance returned status Live (basis site-liveness) while the operator's own bundle held an empty mainnet config beside populated testnet contracts. The new `deployment` group is populated only from evidence (verified mainnet contract joins, on-chain activity readings, or human-verified operator artifacts) and serves network 'unknown' explicitly everywhere else; absence of evidence is never read as 'not deployed'. The status field's spec text now defines Live as 'operating for users somewhere' and points deployment questions at the sibling field. Stellars Finance itself is corrected to Pre-Release (human-verified, receipt committed).",
	},
	{
		date: "2026-08-28",
		surfaces: ["api"],
		version: "spec@1.9.3",
		type: "fixed",
		summary:
			"Opacity ratchet paid off: all 47 grandfathered open maps (additionalProperties:true) in operation schemas replaced with real property declarations observed from live responses; ratchet baseline lowered 47 → 0. Also fixes partnerOnboard's extract response key: the spec said `profile`, the route serves `fields`.",
		detail:
			"Every response object whose shape the contract previously refused to declare is now typed from live observation plus the serializer's own TS interface: the one-shot report metas (scf-pitch, hackathon-brief, vet-idea, repos/trust: {source, generatedAt, note}), the full vet block (competitors incl. matchMode, maturity, priorArt, gap) shared by vetIdea/scfPitch/hackathonBrief, SCF round/fundedPeers/fundingBar, hackathonBrief startFrom trust summaries and liveContracts rows, repos/trust usage + audits, contracts meta/codeInUse/audits, every analyze dimension block (categories, developers, gaps, hackathons, tvl, funding.byRound), changelog meta (incl. the deprecated flat returned/total), filter/count echoes on hackathons/builds, hackathons/compare, rfps and leaderboard (leaderboard filters.type is string[]|null, not string), repos/explain protocolCaps rows, partner caseStudies rows, partners/match + /assistant public-partner rows, partnerOnboard extract fields, submitPartnerListing accepted fields, and the feedback GET self-description. One key correction surfaced by the pass: partnerOnboard mode=extract returns `fields`; the spec's `profile` property never existed in a live response. analyze funding.postHackathonStatusFunnel stays a map by design (keys are recorded post-hackathon status names) but now declares scope + a typed integer value schema instead of additionalProperties:true. specs/opacity-baseline.json openMaps: 47 → 0; the ratchet now fails the build if ANY operation schema reintroduces an untyped open map.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api"],
		version: "spec@1.9.2",
		type: "fixed",
		summary:
			"verifyClaim response enum gains issued (sls-077); getQualityReport routing narrowed to source-calibration questions (sls-078); six served-but-undocumented fields documented; contract probe re-baselined at 0 violations.",
		detail:
			"sls-077: the verify request accepted type=issued while the 200 response claim.type enum still read audited/live/maintained; both now project ONE shared enum and a unit test pins them equal, so the drift class cannot reopen. sls-078: getQualityReport carried standalone routing words (trust, coverage, health, limitations) and Raven measured it hijacking 56 of 338 unrelated top-5 routings; every keyword is now anchored to Scout/Stellar Light itself and notFor carries explicit negative controls for technical questions that merely contain those words. Also: the fresh Engine E sweep (37 ops, 783 fields) confirmed all five 2026-07-11 violations fixed live and surfaced six response fields served but missing from the spec (getSkill tagline/source/targetUser/tags, analyzeEcosystem toolchain, compareHackathons prizePoolUSD); all documented, and the probe artifact stamps generatedAt + opsReached so a clean bill is distinguishable from never having probed.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api"],
		version: "spec@1.9.1",
		type: "fixed",
		summary:
			"getQualityReport repoQuality.coverage: rates against the population each metric targets; mainnet join read the wrong field (2 -> 76).",
		detail:
			"The census denominators divided every repo metric by all 12,938 rows including the ~10k ec-taxonomy tail that is scanned opportunistically by design, making the rates meaningless; repoQuality.coverage now reports curatedIndex (project-link + builder-owned), tail (no target attached), knowledgeNotes against the actual curation pool (curated rows with repoScore >= 60), and mainnetJoin against deployable-contract rows only. Also fixed: the mainnet join was read via the search API's serialized field name (codeInUse.contracts) against raw collection rows, undercounting 76 joined repos as 2. Whole-census withCodeDepth/withNotes/withMainnet remain for continuity.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api"],
		version: "spec@1.9.0",
		type: "changed",
		summary:
			"getQualityReport rebuilt after a three-lane adversarial eval: verdict block first, per-operation contract state, honest guard staleness.",
		detail:
			"New top-level fields: verdict (guards holding/breached/stale + safeToRelyOn/doNotRelyOn, derived not authored), northStar (with ageDays and a non-null warning when stale/below target), perOperation (contractProbe per operationId: clean/violations/skipped/unmeasured; unmeasured is NOT clean), consumerFindings (their answer key fenced from our issue states). Guards now carry measure/state/severity/ageDays/cadence/freshnessDays; a guard whose evidence is older than its own window reads stale, never green. Entity counts moved from a search-mediated sample to a CENSUS (rowQuality/repoQuality gain read/population/frame; repoQuality publishes duplicateRows). Row scores are five BINARY facts (multiples of 20; the old fractional weighting made published scores unreachable under the published definition). findings gains total + the disjoint-states rule; missFunnel.population names the probes it cannot replay (coveragePct); gapMatrix rows carry share/exampleSource/examplePoolSize/exampleTruncated; flow.links carry sourceId/targetId; trend gains batteryErrors and population; meta gains cachePolicy. No fields were removed except repoQuality.topGraded label/evidence (renamed to the raw collection's language/projectSlug).",
	},
	{
		date: "2026-08-24",
		surfaces: ["api-client"],
		version: "api-client@1.9.0",
		type: "added",
		summary:
			"api-client reaches full spec coverage: 17 missing operations added (was 18 of 35).",
		detail:
			"New wrappers: getStablecoins, vetIdea, scfPitch, hackathonBrief, searchHackathonBuilds, listAudits, listContracts, getRepoTrust, resolveProject, getPeople, getPartner(slug), getChanges, getFeedbackSchema, matchPartners, partnerAssistant, partnerOnboard, submitPartnerListing. getChanges takes a REQUIRED `since`. All GET operations live-verified against production; README method table now lists all 35 ops.",
	},
	{
		date: "2026-08-29",
		surfaces: ["api", "mcp"],
		type: "changed",
		summary:
			"The open-findings count is now real: 185 findings that no longer reproduced were re-probed live and cleared, taking open from 263 to 78 (openapi@1.8.110). /api/quality also serves phase progress read from QUALITY.md and the written library; lesson write-ups, correction receipts, audit reports.",
		detail:
			"A detector only clears its own findings when it next runs, so fixes landing mid-week left their findings sitting open and the count read as debt. The sweep replays every open recall finding against live search and clears only on a pass observed right now, writing clearedAt and clearedBy so the reason is auditable; it runs daily before the artifacts are rebuilt. With the staleness gone the miss funnel became readable and actionable: 21 real findings, 9 ranking (returned but below top-3) and 12 admission (not returned for that phrasing), zero corpus and zero identity gaps. Phase progress is derived from QUALITY.md's own status markers (a phase cannot show done on the dashboard without being done in the plan) and P3 states plainly what is missing: no agent yet ACTS on the gap matrix.",
	},
	{
		date: "2026-08-29",
		surfaces: ["api", "mcp"],
		type: "added",
		summary:
			"Miss funnel on /api/quality and /quality (openapi@1.8.109): every open recall finding replayed live and classified at the FIRST failing stage: passing / ranking / admission / identity / corpus, each naming its owning area. First run: 70 of 80 sampled misses NO LONGER REPRODUCE, so the open finding count was carrying the previous week's fixes as if they were debt.",
		detail:
			"'200 recall misses' hides four problems with four owners: a corpus gap no retrieval change can fix, an identity gap where a row's own name misses it, an admission gap where the tier ladder never let it in, and a ranking gap where the row is returned just below the cut. Classifying at the first failing stage makes them mutually exclusive and each independently actionable, with real example slugs per stage. The finding that matters most is the staleness: the open count is now labelled on the page as an upper bound on real debt, with the replay share stated inline rather than left for a reader to discover. The daily pipeline rebuilds both artifacts so neither goes stale itself.",
	},
	{
		date: "2026-08-29",
		surfaces: ["api", "mcp", "skill"],
		type: "added",
		summary:
			"The quality report gains a GAP MATRIX (openapi@1.8.108): one row per entity-x-missing-field with real identifiers, so an agent can work or check a gap instead of only being warned about it. Served on /api/quality and rendered on /quality, alongside the curation queue and repo work queue as full lists.",
		detail:
			"Today's matrix: 257/259 repos have no verified mainnet contract join, 550/588 rows rest on a weak status basis, 236/259 repos have no curated knowledge notes, 40 rows are untyped, 24 Live rows have no source URL, 3 repos were never scanned for depth. Each row states why it matters to a caller, what closes it, and example slugs. Readability pass on the page: every figure now declares its direction (higher/lower is better) and carries an info affordance defining what it measures (a bare percentage is unreadable) and the entity lists grew from 8 rows to 25-30 with the same data available in full via the API.",
	},
	{
		date: "2026-08-29",
		surfaces: ["api", "mcp", "skill"],
		type: "added",
		summary:
			"GET /api/quality (openapi@1.8.107): this service's quality report, machine-readable, so an agent can calibrate trust without reading a webpage. Leads with knownLimitations: DERIVED from our own measurements, each carrying the number behind it and what to do instead.",
		detail:
			"Today's four, all computed: most statuses rest on site-liveness or source-inherited (544/588 sampled); weigh statusBasis, verify a Live claim against statusSourceUrl; 40 rows untyped; an empty ?type= result is a statement about our tagging, not the ecosystem; knowledgeNotes exist on 23 of 259 sampled repos; absence is absence of curation, never evidence about the repo; 214 open recall-miss findings; for a known name prefer an exact slug or the resolver over natural language. Also serves per-surface open-finding counts in consumer terms, the row-quality score definition, statusBasisMix with its strength ordering, repo coverage, every guard with promise+holding, and the trend history. The /quality page gains the same limitations at the top with a link to the endpoint. Sample counts always carry their denominator.",
	},
	{
		date: "2026-08-29",
		surfaces: ["api", "mcp"],
		type: "fixed",
		summary:
			'Two wave-5 eval finds closed (openapi@1.8.106): the typo-correction registry was a 1000-row window on a 1000+ collection (soroswapp and aquarious silently fell to vector neighbours while blendd recovered, which side of the cutoff a project landed on decided whether its misspelling was correctable), and a capitalized mid-query proper noun matching a record\'s name or alias now promotes to an exact identity hit ("what happened to Hermes exchange" finds zenex via its new Hermes alias).',
		detail:
			"The registry truncation is the vet-idea 400-of-500 class in the rung that exists to rescue misspellings; now a full fetch (name+slug only, cheap). The proper-noun promotion fires only on words the USER capitalized mid-query (never the first word; sentence case is not a signal; and never network names, which cap in nearly every query), so lowercase category queries keep their ranking; five tests pin the boundaries. The Hermes alias itself ships as ALIAS_ADD in the curation pass; rename continuity as data (sls-050), never as an invisible synonym patch.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api", "mcp"],
		type: "added",
		summary:
			"Stablecoin issuer relations become conflation-proof (openapi@1.8.105): getStablecoins meta gains multiIssuerTickers (EURC is issued by BOTH Circle and MyKobo; attribute by issuer account, never by ticker alone), and /api/verify gains the issued claim family ('is EURC issued by Circle') answered from the hand-verified registry, with the multi-issuer warning attached to every supported verdict.",
		detail:
			"The sls-066-class miss this closes: an agent read 'Circle issues USDC and EURC' (true) and attributed MyKobo's EURC to Circle. The registry already held both issuers with distinct accounts, verified on-chain today (home_domain circle.com and mykobo.co on the respective issuer accounts), but nothing made the multi-issuer axis salient to a caller projecting {ticker}, and nothing let an agent CHECK an attribution. Now the disambiguation lives where the numbers are (computed over the whole inventory, so a peg filter or limit boundary cannot hide it), and the attribution is checkable: supported carries the other issuers as a warning, contradicted fires only when the registry records the ticker under other issuers, and an unknown ticker is honestly 'not in our registry', never 'does not exist'.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api", "mcp"],
		type: "fixed",
		summary:
			"type=DEX no longer counts Indexers (openapi@1.8.104). Payload contains on the hasMany types field is case-insensitive SUBSTRING per element; 'DEX' matched In-DEX-er, so the DEX enumeration reported total 61 for a 46-row set, with the 15 Indexers stripped page-side into ghost pages. The candidate filter and the intent-type clauses now use `in` (exact element membership).",
		detail:
			"Found by the build-audit sweep the user asked for: a closed-set check across every enum type flagged DEX (46 of 61); the one enum pair where one value is a substring of another. The route's own comment claimed contains was exact array membership while the memory bank recorded the substring trap; the operator contradicted both. Battery slice G now pins Wallet AND DEX (the collision witness) into every run with a third type rotating daily, and it ran RED against prod on DEX before this deploy.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api", "mcp"],
		type: "fixed",
		summary:
			"Typed enumerations exclude lineage shadows from membership (openapi@1.8.103); the residual half of the sls-033 ghost. The q path keeps shadows as candidates so their NAMES stay findable, but in a type enumeration a shadow duplicates a row already in the set; the page-side fold swapped lone shadows back to their canonicals on later pages, re-serving three rows and inflating total to 65 for a 63-row set.",
		detail:
			"Battery slice G caught the residual on the previous deploy's verification run (pagination walked 64, stellar-passport twice); the guard doing its job against its own fix. With shadows excluded, the q+type pool is byte-identical to the no-q enumeration at any limit/offset: 63 rows, total 63, offset past the end serves zero.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api", "mcp"],
		type: "fixed",
		summary:
			"Exact-type enumerations are limit-independent sets (openapi@1.8.102, sls-033's count instability closed at root): with ?type= present, type defines membership and q only ranks within it. One enumeration used to serve 58 uniques at limit=10 and 63 at limit=100, report total 65, and serve three rows twice across pages.",
		detail:
			"Root cause: with q+type, the keyword tier ladder gated MEMBERSHIP and the identity-underfill bypass re-admitted rows gated on `limit`, so what the set contained depended on how many rows you asked for, the exact rule the route already enforces for shadow-folds one layer down. Now the typed candidate set IS the result set (identical to the no-q pool), q orders it, the semantic pad is skipped (padding a closed set with vector neighbours recreated the ghost pages), and matchMode reports `all` with an explicit label; a tier would falsely claim q gated the set. Battery slice G (enumeration integrity) pins it daily: closed-set, q-ranks-only, pagination walks the set exactly once, no duplicate normalized names. Slice G ran RED against prod before this deploy (stellar-passport served twice on a limit-17 walk); the guard predates its own fix.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api"],
		type: "changed",
		summary:
			"getChanges speaks the standard provenance dialect (openapi@1.8.101): meta.generatedAt joins the existing asOf, and counts gains a total alongside the per-surface keys. Raven's host captures an exact-path allowlist (generatedAt, counts.total, matchMode) from responses into its judge-visible evidence block; a dialect difference silently dropped this op's provenance from an agent's evidence chain even when the data was retrieved.",
		detail:
			"Found by a census of every operation's meta against the sidecar allowlist their product lane shipped on 2026-08-26. Additive only: asOf and the per-surface counts keys are unchanged. analyze and vet-idea still lack a counts.total deliberately: neither has a single honest 'total' semantic, and a forced number that misleads is worse than absence; both are tracked in QUALITY.md §5.",
	},
	{
		date: "2026-08-28",
		surfaces: ["api", "mcp"],
		type: "changed",
		summary:
			"Every q-taking operation now labels HOW it matched (openapi@1.8.100); the honesty-layer debt paid with ONE shared vocabulary. audits/contracts/skills/people/hackathons/builds report all|filtered; builders reports expanded (its matching is synonym/stem expansion, and the label now says so); research reports vector|keyword (it already knew which mechanism served you; now the response does too).",
		detail:
			"Pays all 8 grandfathered entries in the honesty ratchet (specs/honesty-baseline.json now holds only the 4 exempt ops, which are honest through different declared mechanisms). The shared vocabulary lives in src/lib/match-mode.ts: all = no text query; filtered = rows contain the query terms literally; expanded = synonym/stem expansion (verify relevance for niche terms); keyword = vector search unavailable, coarse fallback; vector = similarity ranking, not literal keyword truth. Labels state the MECHANISM actually used; sls-076's lesson: the lie is the label, not the match. The conformance checker also became $ref-aware (getHackathons declares through a component schema), and /quality gains a build-enforced contract-honesty row showing both ratchets.",
	},
	{
		date: "2026-08-27",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Verify grows to the full claim surface (openapi@1.8.99): audited + live + maintained, a contradicted verdict, and the complete subject card (links, types, status with provenance, prominence) on every answer. The verdicts are joins over data we already label; the status record, indexed code activity with repo quality labels, and each repo's curated knowledgeNotes ride along as evidence.",
		detail:
			"'is X live' is now answered from the status record and its provenance tier; a Pre-Release row CONTRADICTS a live claim with the dated source attached (the laina/noether class becomes a first-class verifiable answer instead of a search interpretation). 'is X maintained/abandoned' is answered from indexed code activity: newest commit within 180 days on a non-archived repo supports it; every repo archived or a year-plus of silence contradicts it; between the two the caller gets the dates and no adjective. Evidence rows are typed (audit-report | status-record | code-activity | curated-note) so an agent can discriminate on kind. Nothing is recomputed: factConfidence scores the basis and age, repoScoreLabel is quoted, knowledgeNotes are quoted with their sources.",
	},
	{
		date: "2026-08-27",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Zero silent opacity in the contract (openapi@1.8.98): every object schema now declares its shape or an explicit additionalProperties open map. A new CI lock makes a bare object schema unshippable, and the 47 explicit open maps are baselined with a ratchet; the count may only decrease.",
		detail:
			"The first closure-rule invariant from QUALITY.md. The hand sweeps (#1035, #1040) typed every fully-opaque top-level response; the lock's first run found 37 MORE nested bare objects (meta envelopes, filter echoes, embedded report objects); the thesis proven on contact: sampling misses what invariants catch. Each is now either properly typed or an explicit additionalProperties:true open map, which is machine-readable as 'deliberately open' rather than silent. Additive only: no field changed shape; consumers see strictly more declared structure.",
	},
	{
		date: "2026-08-27",
		surfaces: ["api"],
		type: "added",
		summary:
			"Verify v1 (openapi@1.8.97): GET /api/verify: claim in, verdict + evidence + confidence out. Slice 1 verifies audit claims ('is X audited', by=firm, since=date) with three verdicts: supported (reports on record, dated evidence attached), unsupported (nothing in OUR corpus; the statement carries the denominator and never claims the world), unresolved (unknown subject, resolver note served).",
		detail:
			"PLAN §5's first slice. Subject resolution shares resolveProject's machinery so renames and aliases work; the auditor filter names who DID audit on a miss; supported verdicts cross the newest report date against the subject's latest code activity and carry a currencyNote when the audit predates the code by >90 days; an audit is a statement about the code as it was. 'contradicted' is deliberately absent from v1: for audit claims we can rarely prove the negative, and a verdict we cannot stand behind is what this API exists to not emit. Free text is a closed grammar; anything else 400s with the supported forms. The skeleton (parse → resolve → evidence → verdict) is the deliverable; contract-liveness and canonical-repo claims drop into the same frame next.",
	},
	{
		date: "2026-08-27",
		surfaces: ["api", "mcp", "skill"],
		type: "fixed",
		summary:
			"A spelling-corrected match no longer calls itself a keyword match (openapi@1.8.96). q=Strupey returned Stroopy.AI at matchMode=strict / 'all keywords matched' / 0.92 although neither name nor slug contains the token; the admission came from our own curated correction synonym. New matchMode 'corrected' names what happened (sls-076, stellar-raven #1055).",
		detail:
			"The correction expansion itself is deliberate and stays; strupey is a real misspelling of the former mascot with 17 asks in 30 days, and routing it to the right row is the point. What was broken is the label: an agent reading strict + 'all keywords matched' treated a spelling neighbour as identity evidence for an unverified name, and two independent Raven runs promoted Stroopy.AI's SCF history onto 'Strupey'. Rows admitted ONLY through a SPELLING_CORRECTIONS entry now report matchMode='corrected' with a label telling the caller the query token does not occur in the rows. Domain synonyms (cex → centralized exchange) are not corrections and keep their tiers. Documented in the spec prose and the pinned reference, which also gains the previously-missing 'semantic' bullet in its matchMode ladder.",
	},
	{
		date: "2026-08-27",
		surfaces: ["api", "mcp"],
		type: "changed",
		summary:
			"vetIdea's competitors block now says HOW it matched (openapi@1.8.95): matchMode vertical | scored | weak. An absurd idea used to return prominent SDK rows as 'competitors' with nothing marking them as neighbours; a caller could read filler as a competitive landscape.",
		detail:
			"Found by the hacker-journey battery (round 3): 'quantum teleportation of physical goods on Stellar' returned python-stellar-sdk, stellar-php-sdk and wisdomtree as competitors. The no-vertical fallback scores RAW tokens, so the word 'stellar' alone matches most of the directory. The directory search already serves matchMode for exactly this reason; vet-idea dropped it. Now: vertical = typed membership, scored = a non-generic anchor token contributed, weak = only generic words matched; labelled 'nearest rows, not evidence a competitor exists'. Additive; existing consumers unaffected.",
	},
	{
		date: "2026-08-27",
		surfaces: ["api"],
		type: "added",
		summary:
			"Oracle joins the types enum (openapi@1.8.94); the vertical had NO enum member, so reflector, dia, band, redstone-finance, lightecho and pyth all carried types:[] and the whole category was invisible to type browse. Ten rows gain the type via the curation pass; laina corrected Live → Pre-Release (its app pins Networks.TESTNET; no mainnet path exists).",
		detail:
			"Found by truth-battery guard D's row-quality slice: three oracle providers flagged 'no types' in one sample. The fix is the full vertical, done once: enum member in the collection and both contract enum sites, ?type=Oracle accepted by search and leaderboard, oracle/oracles mapped in INTENT_TYPE so category questions admit typed rows, and searchProjects x-routing carries the browse vocabulary. Data lands additively via TYPE_ADD in the curation pass: reflector, dia, band, lightecho, redstone-finance, pyth, quasar, nebula, orally, soroban-optimistic-oracle, each row's evidence being its own already-sourced description; type is identity, not liveness, so statuses and provenance are untouched. Deliberately excluded on mention-vs-identity grounds: stellar-oracle-shield (oracle monitoring), mpcvault (a wallet whose prose mentions oracles). The laina correction is the noether class again: Live rested on a 200 from a landing page while src/lib/horizon.ts hardcodes horizon-testnet and Networks.TESTNET.",
	},
	{
		date: "2026-08-26",
		surfaces: ["api"],
		type: "changed",
		summary:
			"getPartner now declares its full 31-field profile (openapi@1.8.93); the earlier declaration covered 9. All 12 operations Raven's drift check flagged were tested against their own declarations: zero declared-but-absent fields anywhere.",
		detail:
			"Raven's drift detector (their #67) picked up the schema-declaration wave, so every flagged operation was verified live against its own contract, both directions: nothing we declare is missing from responses, and served-but-undeclared gaps were closed; the partner profile's contact/coverage/verification fields (contactEmail, seps, rampTypes, verified.*, freshness.*) are exactly what a partner-matching agent needs and were invisible in the contract; builds meta now declares upstream/filters/counts and per-row matchedTerms (the evidence behind inclusion); compare meta declares counts. POST paths verified too: matchPartners returns scored matches with reasons and an honest candidatesConsidered denominator; onboard/assistant/submit-listing return precise 400s naming what is required rather than accepting garbage.",
	},
	{
		date: "2026-08-26",
		surfaces: ["api", "mcp"],
		type: "fixed",
		summary:
			'Asking about a project in a normal sentence no longer costs it its own identity. "tell me about Bridge" returned allbridge, axelar and spacewalk; the record literally named Bridge was absent. Together with the liveness fix, natural-language recall went from 78.3% to 93.9% and total eval failures from 262 to 67.',
		detail:
			'Two bugs of the same shape: the machinery was right, its INPUT was wrong. (1) Liveness words were treated as identity anchors; "live" was not in the generic vocabulary, nearly every project\'s prose says it, so "is X live" admitted every row at matchMode=majority with HIGH confidence while the named project was often absent. (2) The exact-name signal is the FIRST key in the result sort, but it was computed against the RAW query string, so ordinary phrasing destroyed it: q=Bridge scored an exact hit and ranked correctly, q="tell me about Bridge" scored zero. It now also considers the query\'s SUBJECT (its anchor tokens), compared both as written and slug-shaped so "Blue Orion" matches blue-orion. The token path promotes only to an exact hit; it never manufactures a weaker prefix match, which is what made prefix/word affinity a late tiebreaker rather than a primary key. Both matter beyond ranking: every honesty guard is gated on matchMode==="semantic", so a query landing in a keyword tier believes it succeeded and bypasses the confidence cap and the neighbours-not-matches advisory; returning a confidently-wrong answer instead of an honest refusal.',
	},
	{
		date: "2026-08-25",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Every remaining opaque response schema now declares its shape (openapi@1.8.91). Zero operations left where the contract says only 'object'.",
		detail:
			"Completes the sweep started in 1.8.89. listAudits and getSkill were the two that mattered most; both are exposed to agents and both returned an unprojectable blob: listAudits now declares the whole registry row (20 fields, matching live exactly) including findingsTotal's honest null (extraction failed, NOT zero findings) and counts.matched as the denominator behind a narrow query. getSkill declares content's null (the source ships no SKILL.md, which is not absence of the skill). The partner POST paths declare their success shapes and a shared 503 unavailable contract, and getFeedbackSchema declares the self-describing body it hands callers. Shapes captured from live responses or each route's own documented contract, then diffed against live: no undeclared field, no declared-but-absent field.",
	},
	{
		date: "2026-08-25",
		surfaces: ["api"],
		type: "changed",
		summary:
			"listSkills now honours its q parameter instead of ignoring it (openapi@1.8.90). ?q=oracle used to return all 43 skills, so an agent read an unfiltered catalog as a filtered answer.",
		detail:
			"q was in Raven's tool signature but never applied server-side; the silent-filter trap the partners route already guards against. It now matches over name/tagline/description/tags (all terms), is advertised in unknownParamWarning, and is echoed in meta.filters; an unmatched query returns an honest empty list rather than the whole catalog. Found by sweeping every list endpoint for honest-absence, not by a report.",
	},
	{
		date: "2026-08-25",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Four agent-facing operations declared their full response shape (openapi@1.8.89). compareHackathons, searchHackathonBuilds, getPartner and matchPartners each declared only `type: object`; an agent could call them and could not project a single field, the same class as the resolver in #1030.",
		detail:
			"A sweep of the live spec found 13 fully-opaque response schemas; these four are the ones agents actually reach through Raven, so they are the active harm. Each now declares its real properties (captured from live responses) with what the values mean: build submissions carry name/placement/isWinner/votes and an honest note that a non-win is not a quality judgement; partner matches carry score/reason and candidatesConsidered as the denominator behind a miss. Additive only. The remaining opaque schemas are on operations Raven does not yet expose; typing them is the path to exposure and is tracked separately.",
	},
	{
		date: "2026-08-25",
		surfaces: ["api"],
		type: "changed",
		summary:
			"resolveProject's nested objects are typed, so a model can project them (openapi@1.8.88). subject, current and evidence declared only `type: object` with no properties, and the live `meta` envelope was not declared at all. Raven kept the operation UNEXPOSED because the model-facing contract never named the fields a caller must read.",
		detail:
			"An operation nobody can safely project is an operation nobody can use. subject (slug/name/status), current (slug/name/status/url) and evidence (statusAsOf/statusBasis/statusSourceUrl/unsourced) now declare their properties, each carrying what the value MEANS rather than just its type; statusAsOf is when the status was observed, statusBasis says how it was established, and unsourced: true marks a claim with no citable source that must not be reported as established fact. The meta envelope (source, generatedAt, searched, methodology) is declared too; `searched` is the denominator behind a miss. The API reference also gains `repo` in the matchedOn vocabulary, which OpenAPI already allowed but the pinned reference omitted. Additive only: no field removed, no behaviour changed.",
	},
	{
		date: "2026-08-25",
		surfaces: ["api"],
		type: "changed",
		summary:
			"searchRepos and getPartners now say when their rows did NOT match your query (openapi@1.8.87). Both used to answer a query that matched nothing with plausible near-matches and no marker, so an agent reported ranked neighbours as findings; searchProjects already solved this with matchMode, and these now follow it.",
		detail:
			'Measured through the live Raven gateway: the query "zzqqxx nonexistent protocol 9999" returned a real repo from searchRepos and five partners from getPartners, with nothing in either response indicating the rows were filler. searchRepos gains meta.matchMode (strict | partial | weak | all | none) + matchModeLabel, derived from how many query terms actually hit the page being served; `weak` states in words that the rows are ranked neighbours and NOT matches, and `none` (search failed) is now distinguishable from a genuine empty result, so a failure can never read as proof of absence. getPartners gains meta.matchMode (scored | weak); scorePartners deliberately falls back to fresh/accepting partners when a query yields no signal, which is a fine ranking choice and a misleading answer unless labelled. Additive only: no field is removed and no existing caller breaks. A new eval (raven-honest-absence) asks four surfaces an unmatched query through Raven and fails any that returns rows without admitting it.',
	},
	{
		date: "2026-08-23",
		surfaces: ["api"],
		type: "changed",
		summary:
			"listPaidEndpoints is withdrawn from the public API (openapi@1.8.86). The agent-payments index it served is real and still being built, but it stays unadvertised until the lane is less new; the endpoint existed for under two hours and is removed at the cheapest possible moment for downstream catalogs.",
		detail:
			"Removing an operation is expensive drift for a consumer's catalog, so the honest thing is to do it immediately rather than let it settle. Nothing else changes: no other operation, field or behaviour is touched, and no data an existing caller depends on is affected. The work itself continues against the same store, so if it returns it returns with history rather than as a fresh list.",
	},
	{
		date: "2026-08-21",
		surfaces: ["api"],
		type: "added",
		summary:
			"Exchange is a project type, and 14 centralized exchanges that trade XLM today join the directory with CoinGecko market evidence (openapi@1.8.84). 'Which exchanges list XLM?' returned DEXes and a trading bot, because the directory held no Exchange type and 23 of the Stellar Playbook's 30 CEXes were absent.",
		detail:
			"Every imported row had to earn it with evidence dated 2026-08-21: a live XLM market on CoinGecko's stellar tickers (last trade under 24h): Binance, Coinbase, Kraken, Upbit, Bithumb, Bybit, KuCoin, Gate, Bitstamp, HTX, WhiteBIT, Crypto.com, Coinone, CEX.IO. Eight Playbook CEXes show no XLM market (Liquid wound down in 2023; Coincheck, CoinMENA, PDAX, Newton, Bitmama, Busha, Buenbit) and were NOT imported; a directory row is a claim. The same gate was applied to the Playbook's 20 missing ramps: 19 publish no stellar.toml and mention Stellar on no docs or assets page, so only MoonPay (a dedicated moonpay.com/stellar page) was added. Listed-in-the-Playbook is a reason to check, never a reason to import; the Playbook repo's last commit is 2026-02-06.",
	},
	{
		date: "2026-08-21",
		surfaces: ["api", "skill"],
		type: "added",
		summary:
			"Card Issuing is a project type (openapi@1.8.83, stellar-raven #39). 'What card services can I integrate on Stellar?' returned a defunct issuer first, missed Bridge entirely, and padded the list with anchors, wallets and a card GAME, because 'card' was only ever a word to match, never a category to ask for. It is a category now: searchProjects?type=Card Issuing, and card/debit-card queries resolve to it.",
		detail:
			"The answer an SDF reviewer checked against the Stellar Playbook debit-cards page (Bridge, Kulipa, Rain, Wirex) failed on every axis, and each failure was ours. Kulipa led the list: it shut down on 2026-07-29 (insolvency; ~20 wallet partners, 120,000 cards disabled; six independent reports) while our row said Live on a site-liveness basis because its domain still serves a 'changing home' placeholder. Bridge was absent: its row never mentioned cards, so no card query fetched it, although bridge.xyz leads with stablecoin-backed cards integrated with Stripe Issuing. Rain's website pointed at rain.com, a Bahrain crypto exchange, instead of rain.xyz, the card company. Wirex's row still carried its 2023 SCF pitch ('would like to support Stellar too') eight months after Wirex and Stellar went live with dual-stablecoin Visa settlement in USDC and EURC (Nov 2025). GetBlockCard (Ternio's BlockCard, later Unbanked, wound down 2023) showed Live because its lapsed domain now serves a lottery-spam site that answers HTTP 200; the lesson that a 200 is not liveness. And with no type to anchor on, 'card' ranked Yellow Card (name homonym) and CyberBrawl (a card game) above every issuer. The type plus intent mapping fix the retrieval class; the row corrections are curated with a citation each and a protected NAME_FIXES registry so the nightly feed sync cannot revert the Wirex rename. Then the same question was asked of the real Raven gateway for 16 categories, which found the class: plural category words (DEXes, AMMs, bridges, wallets, indexers) mapped to no intent at all, so every such question lost its category; a Scout directory op reached Raven's routing top-8 for only 3 of 16; the searchProjects/getPartners routing text now carries that vocabulary; and a liveness sweep of all 856 Live sites found 23 parked/placeholder/spam pages and 45 off-site redirects behind site-liveness, so the weekly link check now records what a 2xx SERVED (page verdict) and the basis upgrader refuses, and downgrades, anything that is not a product. Status is never changed by a machine; humans decide death.",
	},
	{
		date: "2026-08-21",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Contract hygiene from a red guard nobody was reading (openapi@1.8.82): six composites (/api/projects/resolve, /api/vet-idea, /api/scf-pitch, /api/hackathon-brief, /api/repos/trust, /api/contracts) now emit CORS + X-API-Version and appear in /api/status.endpoints; resolveProject gets its api-reference section; ResearchResult documents the live docKind and docVersionStatus fields.",
		detail:
			"The daily API drift guard had been failing since 2026-08-13 (eight consecutive reds) and because the failure was chronic it had become background noise. Every item it flagged was real. The headers one is the most consequential: an endpoint not enumerated in next.config.mjs publicApi[] ships without Access-Control-Allow-Origin, so a browser-side agent calling /api/scf-pitch got a CORS failure while curl worked fine. docKind and docVersionStatus were being served on every research row with no schema entry, so a consumer reading the spec could not know that an old doc with docKind=spec is still authoritative while an old guide is not.",
	},
	{
		date: "2026-08-21",
		surfaces: ["api"],
		type: "added",
		summary:
			"supportedNetworks coverage 9.3% \u2192 52.7% by deriving Stellar membership from evidence already on the row, plus a new networksBasis saying which evidence and therefore whether the list is exhaustive (openapi@1.8.81, stellar-raven sls-017). Curation had reached 94 of 1,010 projects in a year; the honest null we started serving for the rest was still an answer nobody could use.",
		detail:
			"Four signals are PROOF that a project operates on Stellar rather than inference, and all four already sit on the row: onchain.contracts (contract records observed on Stellar), tvlUSD (DefiLlama tracks its Stellar TVL), coverage (SEP/corridor rails are Stellar rails), and scf.awarded; the Stellar Community Fund funds only Stellar work, which alone accounts for 409 of the 438 newly covered rows. networksBasis reports which one, strongest first, so a caller can weigh a deployed contract differently from a grant. The basis field is load-bearing, not decorative: a derived list is exactly ['stellar'] and is NOT exhaustive, because evidence of Stellar is not evidence about XRPL; without it this would have traded one false negative (null everywhere) for a worse one (every derived row implying Stellar-only). Only networksBasis 'curated' means the list is complete and a missing chain is informative. The DTCC case that motivated the caution is the proof the rule is safe: it sits at Development announcing Stellar availability for H1 2027 and derives to null, because announcing a future deployment leaves no evidence behind. Status is deliberately not a factor: an SCF award proves the project targets Stellar whether or not it runs today, and whether it runs is what status is for. 478 projects still derive to null, honestly.",
	},
	{
		date: "2026-08-21",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Partner rows stop claiming emptiness they never checked (openapi@1.8.80). assets and seps are now NULL until we have actually fetched the partner's stellar.toml, and [] only when we fetched it and it declared none, so [] becomes a checkable claim instead of a shrug. rampTypes and caseStudies go null when never curated. 31 of 44 partners were telling callers they support no SEPs and issue no assets.",
		detail:
			"Found by sweeping every list endpoint for array fields that are empty on nearly every row; a field that is [] 100% of the time is not carrying information, it is asserting emptiness. assets was the clearest signal: empty on 0 of 13 partners whose toml we had fetched, and on 29 of 31 we had not. So emptiness tracked our own fetching, not the partner. This also repairs a documented inference that the old encoding quietly broke: the spec says empty seps alongside non-empty rampTypes means the ramp is proprietary rather than SEP-based, which is only sound if empty means we looked. It now is, and the spec says the inference holds against [] and never against null. caseStudies was empty for all 44 partners, i.e. never curated for anyone. Deliberately NOT changed: builders.projects, which ships beside an explicit projectCount that disambiguates it, and repo knowledgeNotes, where [] is a true statement about our own annotations rather than about the repo. The rule applies where empty misrepresents the subject, not mechanically everywhere.",
	},
	{
		date: "2026-08-21",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"products now serves NULL when no product-level records are modelled, instead of [] (openapi@1.8.79, stellar-raven sls-023 / sls-029 / #742). 1,008 of 1,010 projects, including every wallet in the directory, were asserting that they ship no products on Stellar. The field exists precisely because a project-level Live label cannot say which product is live on which network, and [] answered that question with a confident, wrong 'none'.",
		detail:
			"sls-023 and sls-029 both report this as 'products remain null'. They are not null, which is the problem: they are [], and an empty array is an assertion where null is an admission. The distinction matters most for exactly the cases those findings name: DTCC, whose entity is Live while its Stellar availability is expected H1 2027, and the oracle providers, where a published mainnet contract that relays and a published testnet mapping that returns Contract not found are different facts a provider-level label flattens. Both of those rows ARE modelled (dtcc, lightecho); the other 1,008 now say so honestly instead of claiming emptiness. The spec already carried the right intent in prose: 'Empty = no product-level records yet (never no products)', but prose in a description cannot be acted on by a machine reading the array; null can. This is the same rule now applied consistently across supportedNetworks, routes, coverage and llamaSlugs. No curation was invented: coverage is still 2 projects, and raising it is evidence work, not a serializer change.",
	},
	{
		date: "2026-08-21",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"supportedNetworks now serves NULL when we have no curated chain evidence, instead of [] (openapi@1.8.78, stellar-raven sls-017). An empty array is not the absence of a claim; it is a claim of emptiness, and 916 of 1,010 projects were telling every caller they support no blockchain at all, Stellar included. In a directory of Stellar projects that inverted the exact rule the field exists to enforce: omission must not read as negation.",
		detail:
			"The field was added so a multichain wallet's silence about a chain could not be mistaken for a denial (LOBSTR = [stellar, xrpl]). But the serializer mapped any missing value to [], and the spec text said \"Empty when unknown\", so the contract itself documented the false negative. `routes` and `coverage`, added later for the same shape of problem, already got this right: null means UNKNOWN, never 'none exist'. supportedNetworks now matches them. Search behaviour is unchanged: it reads the stored document, and chainCorridorHit already treated an unenriched field as unknown and fell back to a prose match rather than using empty as proof of absence, so no ranking moves. Coverage itself is untouched at ~9%: only 23 further projects carry evidence we could derive from (on-chain contracts, curated routes, anchor SEP coverage), and asserting 'stellar' across the directory was rejected because a Development-status record is not a live deployment; the same error we corrected on DTCC. Raising coverage needs real evidence collection (stellar.toml probes, chain probes), which is separate work; what shipped here is that the absence is now honest, which is the half that was actively misleading.",
	},
	{
		date: "2026-08-20",
		surfaces: ["api"],
		type: "added",
		summary:
			"resolveProject (GET /api/projects/resolve?q=): turn a project name found in an old post, changelog or repo into what it is now: the record it names, where to look if that record was superseded, and the evidence behind any inactive status (openapi@1.8.77).",
		detail:
			"We already answered this for people: a dead slug 307s to its survivor in a browser, and not for machines, which is backwards for a question only agents ask. Matching runs strongest-first (slug, then alias, then normalized name) and reports which via `matchedOn`, so an exact slug can be weighted differently from a name collision; a name matching two projects returns a MISS naming both rather than picking one and attributing a history to the wrong company. Three refusals are load-bearing: `found: false` means NOT TRACKED HERE, never that a name never existed or is defunct; `superseded: false` on an inactive row means no successor is RECORDED, never that nothing succeeded it; and `evidence.unsourced: true` marks a status we assert with no citable source. That last one is honest rather than flattering; of ~80 inactive rows only 10 carry a source URL, so most resolutions say out loud that they are our unverified record. 14 unit tests, including a dangling successor pointer and a supersession cycle, both of which degrade to what we hold instead of throwing.",
	},
	{
		date: "2026-08-20",
		surfaces: ["api"],
		type: "fixed",
		summary:
			'statusAsOf now dates the OBSERVATION instead of the last sync (openapi@1.8.76, stellar-raven sls-024). The nightly lumenloop sync re-stamped statusAsOf on every weak-basis row on every run, so 850 projects nobody had re-checked since import reported "Live, as of today" each morning. It advances only when the incoming status actually differs now; an unchanged label keeps the date we first observed it. statusBasis is also documented for what it is: source-inherited and unverified are ADMISSIONS that nobody checked, not evidence.',
		detail:
			'Measured before changing anything: of 1,010 projects, 850 (84%) carry statusBasis source-inherited, statusAsOf was 96% populated but meaningless on those rows, statusSourceUrl 68%, supportedNetworks 9%. (An earlier version of this note also said "statusConfidence 0%"; that was a miscount: statusConfidence is not a stored column but a per-request computation from basis \u00d7 freshness, and it was already served on every row. Censusing the collection instead of the API produced the wrong number.) The vocabulary already distinguishes operator-announcement / site-liveness / onchain-activity / human-verified; it is simply barely applied, and only 18 of the 850 inherited rows carry on-chain or TVL evidence that would let us upgrade them honestly. So this ships the two things that are true rather than inventing provenance we do not have: a date that means something, and a description that stops a Live label on an inherited basis from reading as verification. Populating a real basis for the remaining rows needs evidence collection (site probes, chain probes, curation), which is separate work and does not belong behind a schema edit.',
	},
	{
		date: "2026-08-19",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Remediation history is out of the model-facing schema descriptions (openapi@1.8.75, stellar-raven sls-069). 33 served descriptions named an internal finding id a caller cannot resolve from the OpenAPI document; those ids are gone, along with specced-on dates, prior field shapes, and past-incident anecdotes. Every rule the descriptions carried is unchanged; only the release history moved out, to here.",
		detail:
			"A schema description is a contract for the caller: current meaning, scope, provenance rules. An internal finding id is none of those, it costs prompt budget on an endpoint already over the consumer truncation cap, and it created a second, staler owner of change records alongside this changelog. Removed: the ids themselves; `it was the whole-set count until 2026-08-18` from stablecoin counts.total; the Circle USDC incident from stablecoin coverage; the BREAKING date and prior string shape from supplyChange7d; `retained for response-shape compatibility` from verified; `served since / specced on` from the two RFP round fields and from scfRound.source. Code comments in openapi-spec.ts keep their finding ids; they are not served. Two of the offending descriptions were added by us the same day while closing sls-071 and sls-072, which is why the fix also had to cover new writing, not just old.",
	},
	{
		date: "2026-08-19",
		surfaces: ["api"],
		type: "added",
		summary:
			"Two stellar-raven findings closed (openapi@1.8.74). sls-071: an exact audit-finding identifier the corpus does not hold now returns `meta.exactMiss` naming it, instead of the report's section boilerplate, which on 2026-08-19 came back at HIGHER confidence (0.85) for an identifier that does not exist than a real one scored (0.73). sls-072: `meta.scfRound.source` (live | unavailable) is declared in the response schema; it was served but undeclared, and it is the field that separates a failed round-feed fetch from a genuine 'no round open'.",
		detail:
			"An identifier is present verbatim or it is a miss; there is no nearest-neighbour version of a finding id, so vector fallback for one is never an answer. Detection requires two hyphen-separated groups (V-SOR-VUL-002, V-SOR-APP-VUL-003) so CAP-0038 and SEP-0010, which are pinned by document URL, never route through it. The rows are still returned, because the neighbours may be useful, but meta.exactMiss says in words that their scores rank similarity rather than a match and that the identifier must not be reported as found. On sls-072: `unavailable` means the fetch failed, so an empty roundsInProgress means we could not look, never that nothing is open; undeclared, a consumer could not tell an outage from a negative claim.",
	},
	{
		date: "2026-08-19",
		surfaces: ["api"],
		type: "changed",
		summary:
			"/api/stablecoins now serves OUR OWN measurements instead of proxying a third-party-hosted snapshot service (openapi@1.8.73). Every row gains `basis` (live | curated-static | unmeasured) so an as-of estimate can never be read as a live measurement, plus `assetId` (`CODE-<issuer[0:8]>`, the safe join key when a ticker is ambiguous), `assetType`, `note`, and the FULL issuer account instead of a truncated display form. `meta.counts.byBasis` breaks the returned rows down by provenance. BREAKING: `supplyChange7d` is a number (percent): it was a display string ('-5.80%'); it is null across the board until the series is seven days deep. `meta.upstream` is gone.",
		detail:
			"We now measure the registry ourselves every 6h (Horizon for existence, Stellar Expert for supply/holders/volume, live peg FX for USD conversion) into two collections: current state, plus one dated snapshot per asset per UTC day that the 7-day change is computed from. The motivation is sls-066: the previous upstream silently dropped Circle USDC for hours while the asset was live on-chain, and a missing row reads to an agent as 'this asset does not exist on Stellar'. The writer therefore emits an `unmeasured` row rather than no row, and a null metric never overwrites a good previous value in current state (the snapshot still records the null; current state answers 'what is it', the series answers 'what did we see when'). A datastore outage now returns 503 with an explicit advisory rather than an empty 200, because an empty 200 is exactly the shape that reads as 'Stellar has no stablecoins'. Coverage basis changes from `single-upstream-snapshot` to `curated-registry`: 23 hand-verified (code, issuer) pairs; absence still means 'not tracked here', never 'not issued on Stellar'.",
	},
	{
		date: "2026-08-18",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Two stellar-raven findings closed (openapi@1.8.72). sls-067: /api/rfps no longer claims an open brief is 'fundable in the current round'; `status=open` means the sponsor brief is still soliciting; whether SCF accepts a submission TODAY is answered only by meta.scfRound (submissionWindow, currentPhase, roundsInProgress), dated by asOf. Five model-visible descriptions rewritten; `currentPhase` and `roundsInProgress` (served since the round feed shipped) are now in the response schema. sls-066: /api/stablecoins meta.counts.total is now the FILTERED count (peg=USD returned 7 rows under total 22; it was the whole-set count); `counts.tracked` keeps the whole inventory; new `meta.coverage` names the inventory as one upstream snapshot's tracked set, never a census; Circle USDC was absent for hours on 2026-08-18 while live on-chain.",
		detail:
			"No breaking shape changes: `total` changes MEANING to match every other endpoint (a consumer summing filtered rows against total now gets a true statement); `tracked` and `coverage` are additive. The hourly live canary gains a known-asset check: Circle's official USDC and EURC issuers must be present, and an absence is reported as an UPSTREAM COVERAGE GAP, never as proof of absence; it also asserts counts.total == returned under peg=USD. The phase-vs-official-page disagreement in sls-067 was the 6-hour revalidate window catching a transition (both read 'Panel Review' at 22:30 UTC); the contract overclaim was the durable defect.",
	},
	{
		date: "2026-08-18",
		surfaces: ["api"],
		type: "removed",
		summary:
			"`searchHackathonBuilds` (GET /api/hackathons/builds): removed three advertised-but-unimplemented filter parameters; capability, domain and dependsOn. The handler accepted only `q`, `winnersOnly`, `track` and `limit`, rejecting the other three with 400, so an agent that trusted the spec wrote a valid-looking call and burned a recovery turn (stellar-raven sls-065). The scanned repo signals those filters describe still power the same filtering on searchRepos and listContracts; they were simply never wired into the builds route (openapi@1.8.71).",
		detail:
			"Contract-honesty fix, not a capability loss: the params named real scanned repo data (SDK-capability tags, code domains, manifest dependencies) but the builds handler only ever whitelisted q/winnersOnly/track/limit and 400-ed anything else as an unsupported parameter; the spec had run ahead of the implementation. Dropped from the spec rather than left as a lie; wiring the build→repo join to actually serve them is a separate additive change if demand warrants. A guard shipped in the same commit closes the whole class: `engine-e-contract` now flags any advertised param whose every valid value returns non-200 against a 200 baseline (a REJECTED PARAMS finding that fails the run), so 'spec advertises, handler rejects' can never ship silently again.",
	},
	{
		date: "2026-08-18",
		surfaces: ["api", "skill"],
		type: "added",
		summary:
			"Hackathon-brief composite: GET /api/hackathon-brief?q=<idea>: the one-call version of the skill's Hackathon Build Brief workflow. `vet` (same computation as vet-idea), `builds` (prototype-layer prior art from every DoraHacks submission), `startFrom` (top non-archived competitor repos with a trust SUMMARY each; full contractInterface at `fullReport`), `liveContracts` (verified mainnet contracts for the idea's closest code domain), `funding` (live round + funded peers), and `whatNotToClaim`; deterministic cautions derived from the brief's own facts (openapi@1.8.70). Rails and open RFPs deliberately not bundled.",
		detail:
			"Fourth spine composite. Composed from the existing builders: scf-pitch (which already contains the vet-idea view), trust-report, contracts-registry, and the builds index; no new data. The builds search moved out of the /api/hackathons/builds route into src/lib/hackathon-builds.ts (searchHackathonBuilds) so the composite calls it in-process; the route delegates to the same function and cannot drift. Trimmed on purpose: consumers sit behind a ~6k-token result cap and a full trust report's contractInterface alone can exceed it. Idea text picks the contracts domain before the vertical does (an oracle for RWA prices is oracle, not RWA→null); a vertical with no code-domain axis says so instead of guessing.",
	},
	{
		date: "2026-08-18",
		surfaces: ["api", "skill"],
		type: "added",
		summary:
			"/api/builders: every row now carries `onStellar`: what the person has actually shipped from the repos we index (`repoCount`, `stars`, `commits90d` on OWN repos only, `contributedCommits12m` their own share of others' repos, `lastCommitAt`, `languages`, `builds`, `contributesTo`, `topRepos`), query-independent, on the unfiltered listing too. Before this the unfiltered call (the one agents make hundreds of times a week) read projectCount 0 / codeEvidence null on every row: an empty ecosystem. `projects` stays Passport-declared and `codeEvidence` stays query-scoped, unchanged (openapi@1.8.69, additive).",
		detail:
			"Same join the /builders/[username] page renders (owned repos + Passport-declared repos + the contributor pass + a project whose GitHub org IS the person), so the API says what the page says. Attribution rule enforced in the block and its ordering: `builds` ≠ `contributesTo`; a repo's total is never credited to a contributor; `topRepos` ranks ownership > the person's own commits > the repo's 90d activity, lexicographically; an additive weight let a repo's total outrank a repo the person actually committed to, caught by the unit test. `null` = the join could not run; an all-zero block = it ran and found no indexed code.",
	},
	{
		date: "2026-08-18",
		surfaces: ["skill"],
		type: "added",
		summary:
			"Scout skill: a fourth specialized workflow, Hackathon Build Brief: five calls in order (vet-idea → repos/search + repos/trust → contracts → stablecoins + partners → rfps + scf-pitch) with the honesty rules inline (gap = supply-side coverage; signals ≠ safety score; registry absence ≠ nonexistence; round never asserted closed on fetch failure) and a mandatory 'what not to claim in the demo' section. The four composites also gain trigger phrases and quick-reference rows; they had appeared nowhere in SKILL.md itself, only in references/api-reference.md (sk-018 one level up). No API change.",
		detail:
			"Written for the HackMeridian 2026 cohort (Lisbon, Oct 25-26): a two-day team's first-hour questions are 'is this built', 'is this repo safe to fork', 'what is live to build against', 'which rails', 'is there money after'; each now a single composite call instead of 4-6 lower-level searches, which on a ~6k-token result cap is also the difference between an answer and a truncation.",
	},
	{
		date: "2026-08-18",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Audit relation metadata for the three remaining duplicate (protocol, auditor) pairs (stellar-raven sls-064 recurrence): Blend V2 / Certora reports 40+51 share engagementId certora-blend-v2-2025q1 (each document cites the other as its 'separate report'; both state work from February 03, 2025); OpenZeppelin Stellar Contracts Library reports 2 (0.1.0, Feb 3-7 2025) and 35 (v0.3.0-rc.2, Jun 4-18 2025) get distinct engagementIds; Allbridge Estrela / Quarkslab reports 15 (2024) and 16 (2025) get distinct engagementIds; report 16 itself states Quarkslab 'had already performed an audit of an earlier version'. reportVersion is what each title/document states; engagementStart/End only where the report states a window (Quarkslab states none; stays null). No supersession claimed anywhere: no document states one.",
		detail:
			"Values are read from the report texts (stellarsecurityportal.com/api/v1/reports/{id} mdFile), not inferred from titles or portal dates. Rows land on the next audit ingest; the API shape is unchanged (fields existed since the Veridise fix), only nulls become values.",
	},
	{
		date: "2026-08-18",
		surfaces: ["skill", "api"],
		type: "fixed",
		summary:
			"Scout skill api-reference now documents every read-only operation (stellar-raven sk-018): the four composites (vetIdea, scfPitch, getRepoTrust, listContracts) plus getChanges, searchHackathonBuilds, getStablecoins, getPartner, matchPartners and getFeedbackSchema were live in the spec and Raven's catalog but absent from the skill agents actually read. Two codeVerified names (codeConfidence, scannedRef) added to the repos/search entry (sk-009 class). partnerOnboard is now flagged x-side-effecting like its siblings (openapi@1.8.68; metadata only, no shape change).",
		detail:
			"check-skill-reference.ts gains an operation-coverage check: every non-side-effecting operation in the live spec must have a `## `METHOD /path`` heading in the reference, so a new endpoint goes red the day it ships instead of sitting undocumented for a release. Side-effecting ops (partner onboarding, listing submission, feedback POST, concierge) are portal flows outside the read-only reference's scope.",
	},
	{
		date: "2026-08-16",
		surfaces: ["api"],
		type: "added",
		summary:
			"SCF-pitch composite: GET /api/scf-pitch?q=<idea>: live round state, the vertical's funded peers with recorded award totals, the vet-idea view, and deterministic evidence-named pitch angles in one call (openapi@1.8.67). find-partner intentionally NOT added: /api/partners/match already IS that composite (natural-language need in, toml-verified scored partners out); its routing keywords gained the find-a-partner phrasing instead.",
		detail:
			"Third spine composite. round never asserts a negative on fetch failure (source: 'unavailable' says verify yourself). fundedPeers reads the structured scf.awarded truth (the legacy scfAwarded checkbox is null on awarded projects; also fixed in vet-idea's funding count). angles are deterministic derivations that each name the fact they stand on: an open round's deadline, a coverage gap's count, funded peers to differentiate against, dead prior art to explain, the working-code bar when competitors run live on mainnet.",
	},
	{
		date: "2026-08-15",
		surfaces: ["api"],
		type: "added",
		summary:
			"Vet-idea composite: GET /api/vet-idea?q=<idea>: competitors (repos + active projects), maturity from verified evidence, hackathon prior art with alive/dead state, the vertical's supply-side gap verdict, and SCF funding presence, in one call (openapi@1.8.66).",
		detail:
			"Second spine composite. Vertical detection is a closed deterministic token map onto the gaps axis (real types enum values only; EVM porter vocabulary included; erc-3643 maps to RWA). Every block carries its basis: gap is SUPPLY-side coverage (not demand); maturity absence means no evidence on record; priorArt covers judged-hackathon repos in our index and says so. No verdict synthesis.",
	},
	{
		date: "2026-08-15",
		surfaces: ["api"],
		type: "added",
		summary:
			"Trust report composite: GET /api/repos/trust?repo=owner/name: one evidence-grounded answer to 'should I depend on this repo?' joining code truth, live usage, audits with drift, succession, and activity, with a closed deterministic signals vocabulary (openapi@1.8.65).",
		detail:
			"First spine composite: the join a consumer previously made across five calls (search + explain + audits + contracts + changes), served as one shape. No synthetic scores: `signals` names facts that hold (scanned, deep-code, live-on-mainnet, verified-contract-id, audited, multi-audited, code-changed-since-audit, actively-maintained, archived, superseded); absence of a signal means the evidence doesn't hold, not that the opposite is proven. codeTruth.contractInterface carries the full scanned fn signatures (≤60) as a codegen guard: verify generated calls against the real interface before invoking. auditDrift is present when commits landed after the latest audit report. 404 for unindexed repos; absence of evidence, not a verdict.",
	},
	{
		date: "2026-08-15",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Structured filters (domain/dependsOn/capability) on /api/repos/search now drive candidate inclusion DB-side, so filter-only browsing sees the whole corpus; /api/repos/explain codeVerified now serves contractInterface, stellarDeps, and codeInUse (openapi@1.8.64).",
		detail:
			"Two serve-path defects found by the new code-truth probe pack: (1) filter-only browse (no q) drew candidates from the top-200-by-repoScore pool BEFORE filtering, so domain=oracle served [] while the corpus held 590 domain-tagged rows and dependsOn=soroban-sdk served 9 of 299 true dependents; filters now push per-element predicates into the candidate query. (2) The explain route's codeVerified assembly predated three scan-derived fields: contract interfaces, dependency crates, and live on-chain usage are now in the block. scripts/eval/code-truth-probes.ts freezes these answers as a standing gate.",
	},
	{
		date: "2026-08-14",
		surfaces: ["api"],
		type: "added",
		summary:
			"Contracts as first-class entities: GET /api/contracts: the evidence-gated mainnet contract registry. One row per contract the scanner verified live on-chain (or on-chain enrichment attributed real activity to), joining code truth (proof, depth, interface, domains), live usage stats, per-project audit records, and succession (openapi@1.8.63).",
		detail:
			"Membership is evidence-gated by construction: no self-declared registries: a README-claimed contract id must echo-check live on mainnet at scan time, or weekly on-chain enrichment must attribute activity. Absence is NOT a claim a contract doesn't exist; coverage grows exactly as fast as scans reach repos (the EC corpus is being scanned prominence-first now). Filters: q (repo/project/contract-id substring), domain (code-evidenced, closed set). Most-evidenced first: live usage > verified id > depth. This is the Soroban 'verified contract set' in registry form; the spine's contract-entity extension, v1.",
	},
	{
		date: "2026-08-14",
		surfaces: ["api"],
		type: "added",
		summary:
			"Dependency-graph reverse read: `dependsOn` filter on /api/repos/search: 'who builds on passkey-kit / @blend-capital/blend-sdk / soroban-sdk' as a structural query over scanned manifest dependencies (openapi@1.8.62).",
		detail:
			"stellarDeps has been extracted from Cargo.toml/package.json manifests on every scan since 2026-08; this makes the reverse edge first-class: exact case-insensitive package name, open set (unknown packages return 0 rows honestly), scan-derived (unscanned repos never match; absence of a scan is not absence of the dependency). Adoption evidence no README can fake. Pair with q for keyword+dependency precision; meta.counts.total is the dependents count.",
	},
	{
		date: "2026-08-14",
		surfaces: ["api"],
		type: "added",
		summary:
			"Code-domain classification: every scanned repo now carries `codeDomains` (defi-lending | defi-amm | defi-yield | oracle | payments-x402 | wallet-infra | anchor-ramp | indexer) inside `codeVerified`, derived ONLY from code evidence: ecosystem dependencies, SDK capability tags, and contract-interface traits, never from topics or README self-description. New `domain` filter on /api/repos/search (closed set, unknown values 400) answers 'show me the real DeFi / x402 / oracle code' structurally (openapi@1.8.61).",
		detail:
			"Scan-derived semantics: an unscanned repo can never match, and [] means the code proved nothing domain-specific; an honest null, not a negative. Populates as scan waves reach repos (the EC-taxonomy corpus is being scanned prominence-first). Evidence mapping: @blend-capital/blend-* → defi-lending; @soroswap/@phoenix-protocol → defi-amm; @defindex → defi-yield; @reflector-network + the SEP-40 lastprice interface trait → oracle; @x402/x402-* → payments-x402; passkey-kit/stellar-wallets-kit/@creit.tech → wallet-infra; the sep24-ramp capability → anchor-ramp; @stellar-indexer/mercury-sdk → indexer.",
	},
	{
		date: "2026-08-14",
		surfaces: ["api"],
		type: "added",
		summary:
			"Repo quality tiers + Electric Capital taxonomy coverage (staged): every `/api/repos/search` row now carries `tier` (quality | community | archive; tag-and-demote: archive sinks in ranking and never rides as inline codeReferences, but stays name-findable) and `source` (project-link | ec-taxonomy). The index expands from ~2.4k project-linked repos toward ~10.5k via Electric Capital's public crypto-ecosystems Stellar list, metadata-only, each repo scored on own-merit at ingest (openapi@1.8.60).",
		detail:
			"Lead with quality-tier repos; treat archive-tier as historical reference only. EC-sourced repos carry no inherited authority; their score is pure freshness/traction own-merit until they earn anchors (SCF, judge scores, project links, code scans). Ingest is staged over dispatched waves with read-back verification, rename-twin guards, GraphQL budget pacing, and a post-ingest live answer-key gate (10 canonical queries must keep their top-3 answers); allowlisted canonical repos can never tier to archive.",
	},
	{
		date: "2026-08-14",
		surfaces: ["api"],
		type: "added",
		summary:
			"Relation-class sweep (sls-064 analogs): repos.successorRepo + superseded ranking demotion, builtBy reference fix + nightly referential-integrity lane, SEP rows dated (openapi@1.8.59).",
		detail:
			"Round-6 Raven probes generalized sls-064: (A) repo generations: blend-contracts now carries successorRepo=blend-capital/blend-contracts-v2 (curated REPO_SUCCESSIONS, verified against the repos' own statements) and superseded generations rank below successors at equal relevance; (B) peer's builtBy pointed at a non-existent slug; fixed via ownership-registered curation, and a nightly S0 referential-integrity lane now asserts every served builtBy/canonicalSlug/supersededByReportId target resolves, so no stored cross-reference can dangle silently again; (C) SEP research rows gain observedAt + publishedAt from each SEP's own preamble dates (Updated preferred over Created); the provenance-trio gap on stellar-protocol-sourced chunks closes as the corpus refresh re-reaches them.",
	},
	{
		date: "2026-08-14",
		surfaces: ["api"],
		type: "added",
		summary:
			"audits: relation metadata + extraction completeness (sls-064): engagementId/reportVersion/supersededByReportId/engagementStart/engagementEnd/findingsExtraction (openapi@1.8.58).",
		detail:
			"Raven's eval loop found 4 (protocol, auditor) pairs holding 2 rows each with no way to classify a revision vs a separate engagement (stellar-raven sls-064). New per-row fields: engagementId links every report of ONE engagement (curated in AUDIT_RELATIONS, verified against the reports' own text; the confirmed Veridise Soroban Core pair 28/42 now shares veridise-soroban-core-2023q4 with its stated Oct 30-Dec 22 2023 window; reportVersion 'V2' on 28 as its title states); supersededByReportId stays null unless a document states supersession; never guessed; findingsExtraction makes findingsTotal 7 vs null read as different states of knowledge, not conflicting counts. Unclassified pairs stay null: never asserted independent. Finding-identifier indexing (the item's 4th recommendation) is a follow-up phase.",
	},
	{
		date: "2026-08-14",
		surfaces: ["api"],
		type: "changed",
		summary:
			"searchRepos ranking: verified mainnet usage now ranks above raw keyword coverage (code-truth 5).",
		detail:
			"Within a stellarness tier, a repo whose attributed contract has real lifetime events (codeInUse, stellar.expert-verified) outranks a keyword-luckier row without usage evidence; the round-5 probe case where unused oracle feeders outranked the one oracle live on mainnet. Exact identity (alias/anchor) still beats usage; usage never lifts a no-evidence repo above a code-verified one (the F4 contract holds); rows without usage are unaffected relative to each other. Coarse binary tier, fixture-gated in the ranking harness.",
	},
	{
		date: "2026-08-13",
		surfaces: ["api"],
		type: "added",
		summary:
			"searchRepos capability filter: 'which repos actually implement X' becomes structural (openapi@1.8.57).",
		detail:
			"The Raven-lens gap hunt found agents could only free-text toward capability questions ('sep-24 anchor implementation' surfaced protocol/docs repos, not implementers). searchRepos now takes capability=<tag> over the closed scan-derived sdkCapabilities set (contract-invoke, fee-bump, horizon, mpp, passkey, sep10-auth, sep24-ramp, signing, soroban-rpc, tx-building, wallet-kit, wallet-provider, x402); unknown tags 400 with the valid list. Scan-derived semantics: an unscanned repo can never match; absence of a scan is NOT absence of the capability (the nightly scan-coverage detector + waves close that gap).",
	},
	{
		date: "2026-08-13",
		surfaces: ["api"],
		type: "added",
		summary:
			"Toolchain dimension on analyzeEcosystem + ciPresent/testsPresent on repo rows (openapi@1.8.56, code-truth track).",
		detail:
			"dimension=toolchain returns the Soroban-SDK version-status distribution across scanned repos (current/supported/deprecated/unknown, from the dated soroban-versions table), the deprecated-toolchain roster (capped 50, full count alongside), and engineering-practice counts. Repo rows gain ciPresent/testsPresent: tree-level presence facts from the code scan (a CI config exists / test files exist), presence only, never a claim CI passes or coverage is good; null until the repo's next scan records them. Population accrues via the weekly stale-first re-scan.",
	},
	{
		date: "2026-08-13",
		surfaces: ["api"],
		type: "added",
		summary:
			"codeInUse on repo rows: live mainnet usage joined to the code (openapi@1.8.55, code-truth track).",
		detail:
			"searchRepos rows gain codeInUse {contracts, events, eventsDelta, subinvocations, subinvocationsDelta, asOf}: the weekly stellar.expert pass now rolls per-contract activity up to the repo it is attributed to (scanner-verified mainnet contract ids + stellar.expert wasm validation). codeDepth is the static half (the code is serious); codeInUse is the dynamic half (the deployed contract is live, with activity deltas week over week). Deltas null until a second snapshot: never zero. null = no verified contract joined, never 'unused'.",
	},
	{
		date: "2026-08-13",
		surfaces: ["api"],
		type: "added",
		summary:
			"Audit-drift on project rows: audits.driftDays + audits.codeChangedSinceAudit (openapi@1.8.54, code-truth track).",
		detail:
			"'Audited' and 'audited 14 months and hundreds of commits ago' are different claims; the audits rollup on searchProjects rows now carries driftDays (whole days since the latest report) and codeChangedSinceAudit (whether any joined repo committed on a later day than that report; day-granular). Null when either side lacks a date: absence of evidence, never a freshness claim. Derived at serve time from the audits registry and the repos join the rows already carry; no new write path.",
	},
	{
		date: "2026-08-13",
		surfaces: ["api"],
		type: "added",
		summary:
			"Feedback→quality loop plumbing: vote kinds on POST /api/feedback + nightly-aggregated feedbackSignal on project rows (openapi@1.8.53).",
		detail:
			"POST /api/feedback now accepts kind 'worked' / 'did-not-work' with a required target {surface: projects|repos, slug} (message optional on votes; report kinds unchanged). Votes aggregate nightly per target: distinct voters only (one per hashed IP, latest vote wins), into feedbackSignal {votes, worked, score, asOf} served on searchProjects rows. score stays null until ≥5 distinct voters (anti-gaming floor): sub-floor counts are visible but carry NO ranking influence, and nothing folds into confidence scores until real signal crosses the floor. Repos votes are accepted and stored; repo-row serving lands when any repo target accrues votes.",
	},
	{
		date: "2026-08-13",
		surfaces: ["api"],
		type: "added",
		summary:
			"projects: per-product deployment records; products[] with mandatory evidenceUrl + asOf (openapi@1.8.50, closes the #742 model; sls-023/029 root).",
		detail:
			"Provider-level status and product-on-network status are different statements: DTCC the org is Development while its tokenized-collateral product on Stellar is ANNOUNCED (H1 2027, per its own case study); an oracle provider being Live says nothing about which feed is live on which network. products[] records name/kind/network/status/contractId with a REQUIRED evidence URL and as-of date; citation-grade by construction, curated only (a record without verifiable evidence does not ship; Band/RedStone/DIA/WisdomTree/Figure rows are deferred pending verified mappings, which is honest where fabrication is not). Seeded with DTCC and Lightecho; rows accrue via curation.",
	},
	{
		date: "2026-08-12",
		surfaces: ["api"],
		type: "added",
		summary:
			"Fact confidence: statusConfidence, scfConfidence, codeVerified.codeConfidence, tomlConfidence, deterministic trust scores from provenance (openapi@1.8.49).",
		detail:
			"Every provenance-carrying fact family now serves a confidence object {score, label, ageDays}: the basis-class weight (human-verified > official-record/stellar-toml > onchain/code-scan > site-liveness > operator-announcement > source-inherited > unverified) \u00d7 a stepwise freshness decay (full \u226430d, floor 0.5 past a year; unknown age dampens to 0.6). Pure function of the basis/asOf the provenance trios ship; no model, no randomness; the same row serves the same score until its provenance changes, so consumers can cache and re-derive. Null = no recorded provenance: absence of evidence is never served as a low score. Computed at serve time: corpus-wide from day one. Distinct from retrieval `confidence` (does this row answer your query); this scores the FACT.",
	},
	{
		date: "2026-08-12",
		surfaces: ["api"],
		type: "added",
		summary:
			"GET /api/changes: the change feed: what moved since T, for memory-carrying consumers (openapi@1.8.48).",
		detail:
			'A consumer holding cached or remembered claims (an agent memory, an institutional cache) reconciles against /api/changes?since=<ISO> instead of re-reading the corpus. Rows come from stored per-row timestamps (no new write path), newest-first per surface (projects/repos/partners, filterable via surfaces=), each carrying changedAt plus facets naming which DATED fact families moved (status, scf-awards, code-facts, toml; ["row"] = undated change, re-read the row). Absence means nothing changed since T: not an existence claim; deletions surface as 404 on re-read. meta.truncated signals paging via a later since. Pairs with the provenance trios shipped today: the asOf timestamps this feed exposes are the ones award/code/toml facts now carry.',
	},
	{
		date: "2026-08-12",
		surfaces: ["api"],
		type: "added",
		summary:
			"partners: tomlSourceUrl + tomlFetchedAt; anchor-capability fields carry their stellar.toml provenance (openapi@1.8.47).",
		detail:
			"Provenance slice 3: getPartners, getPartner and the matchmaker rows now carry the exact stellar.toml URL the anchor-capability fields (assets, seps, rampTypes, jurisdiction) were last system-enriched from, and the date of that fetch, so a consumer can re-verify an anchor's SEP claims at the source instead of trusting the directory. Stamped on every successful toml parse (not delta-gated); null = never toml-enriched. Completes the citation trio across the three fact families: SCF awards (1.8.45), repo code facts (1.8.46), anchor capabilities (1.8.47).",
	},
	{
		date: "2026-08-12",
		surfaces: ["api"],
		type: "added",
		summary:
			"repos: codeVerified.scannedRef; every code fact pinned to the commit it was computed at (openapi@1.8.46).",
		detail:
			"Provenance slice 2 (after the SCF award trio): searchRepos and explainRepo codeVerified gains scannedRef, the default-branch commit SHA the scan fetched, so symbols, contractInterface, sdkCapabilities, stellarDeps and codeDepth are citable at github.com/<fullName>/tree/<scannedRef> instead of floating against a moving repo. Null on rows scanned before 2026-08-12; populates as waves re-reach repos.",
	},
	{
		date: "2026-08-12",
		surfaces: ["api"],
		type: "added",
		summary:
			"projects: SCF award provenance trio; scfBasis / scfAsOf / scfSourceUrl on every award-bearing row (openapi@1.8.45).",
		detail:
			"The sls-024 provenance pattern (basis / as-of / source URL), extended from lifecycle status to SCF award facts. Every award claim now says how we know (official-record = parsed from the communityfund.stellar.org submission cards; human-verified = curated correction), when it was last verified, and the exact official page to re-verify against; built for memory-carrying consumers that store claims and must later defend them. Same-day context: an 18-row award-poisoning incident (matcher substring bug, fixed + repaired) is the argument made flesh; a consumer holding an award claim with its sourceUrl can catch a lie without us. Populates as enrichment re-reaches rows; the full pass runs at ship time.",
	},
	{
		date: "2026-08-12",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"repos: sdkCapabilities now actually persists; the write path had silently dropped it since the field shipped (openapi@1.8.44).",
		detail:
			"detectSdkCapabilities ran on every scan since 2026-07-09, but signalsToWrite (the scanner's write-path safety gate) never carried the key and the Repos collection never declared the field, so every wave computed capabilities and threw them away; the entire corpus served []. Found by the rozo-mpprouter x402 verification: symbols and stellarDeps from the same pass persisted while capabilities vanished. Fixed across write-shape + schema, guarded by a scan-write-shape test case and a pinned field-population probe (rozo x402). Existing rows populate as scan waves re-reach them; agent-stack repos re-scanned immediately.",
	},
	{
		date: "2026-08-12",
		surfaces: ["mcp"],
		version: "scout-mcp@1.2.0",
		type: "changed",
		summary:
			"scout-mcp 1.2.0: tool schemas catch up to the 1.8.x API arc (activity filter, hackathons q, leaderboard type, repo-docs source, code-truth fields in descriptions).",
		detail:
			"The MCP layer had lagged the live contract since 1.1.12 (July 22): search_repos gains the `activity` filter and its description now names the code-truth layers (contractInterface ABI, targetProtocol+protocolCaps, stellarDeps dependents reverse-read, x402/mpp capability tags, activityState/activitySignals/knowledgeNotes); get_hackathons gains free-text `q` (named-event resolution); get_leaderboard gains the exact `type` filter + dataAsOf/metricDefinitions citation guidance; search_research's source enum adds `repo-docs`.",
	},
	{
		date: "2026-08-11",
		surfaces: ["api"],
		type: "added",
		summary:
			"repos: sdkCapabilities gains `x402` and `mpp` tags; the agent-payments era becomes filterable (openapi@1.8.43).",
		detail:
			"The capability tag set predated the agent-payments stack: rozo-mpprouter (a full x402 resource server + facilitator on Stellar mainnet) served sdkCapabilities []. Two new closed-set tags fire on concrete import/identifier patterns only (never prose mentions): x402 (@x402/* imports, X-PAYMENT header handling, x402 handler/route identifiers) and mpp (@stellar/mpp imports, mpp/charge + mpp/session paths, Mpp client identifiers). 'Which repos actually implement x402 payments' is now answerable from code truth. Populates as scan waves re-reach repos.",
	},
	{
		date: "2026-08-11",
		surfaces: ["api"],
		type: "changed",
		summary:
			"projects: lifecycle provenance populated corpus-wide; `statusSourceUrl` on inherited rows, explicit `unverified` basis, never bare nulls (openapi@1.8.42).",
		detail:
			"Closes the sls-024 population gap: the nightly lumenloop sync now stamps statusSourceUrl (the canonical lumenloop source file), statusBasis and statusAsOf on every row it maintains (stronger evidence bases are never overwritten); a backfill floor gives every remaining blank (including Inactive rows, previously un-qualified accusations) the explicit `unverified` basis with a date. New statusBasis enum value: `unverified` = the label is retained but its source is unknown; per the never-accuse discipline a Live or Inactive label with basis unverified must not be read as verified lifecycle truth. Regression fixtures pin slender, laina, k2-lend and orbitcdp in the daily field-population guard.",
	},
	{
		date: "2026-08-11",
		surfaces: ["api"],
		type: "added",
		summary:
			"hackathons: free-text `q` lookup; named-event resolution without paging the catalog; plus Protocol 27 in the versions table (openapi@1.8.41).",
		detail:
			"Raven's prior-art review flagged 'scout_hackathons ignores free-text q' as the capability gap blocking named-event eval questions;?q= now matches event name/title/organizer (case-insensitive substring). Also: LATEST_PROTOCOL 26→27 (verified: Horizon current_protocol_version 27, sdk v27.0.x since 2026-07-21); versionStatus judgments recalibrate (sdk 26 → supported), targetProtocol maps sdk 27 → P27, and the committed cap-registry re-verified (2 status movements). While probing: category/scfAwarded project filters and /api/hackathons/compare?slugs= were confirmed fully functional; earlier external notes calling them unwired/dormant are stale.",
	},
	{
		date: "2026-08-10",
		surfaces: ["api"],
		type: "added",
		summary:
			"research: `repo-docs` source; canonical in-repo documentation (per-protocol guides, kit docs) joins the research corpus (openapi@1.8.40).",
		detail:
			"Curated ingest of documentation that lives INSIDE canonical ecosystem repos and was invisible to retrieval; the motivating case: Stellar-Indexer-SDK ships per-protocol extension guides under src/protocols/*/README.md, so 'how do I index Blend state' had nothing to surface. Initial sources: Stellar-Indexer-SDK, Stellar-Wallets-Kit, colibri (+examples), passkey-kit. Chunked, hashed, embedded like SEPs/CAPs; filter with ?source=repo-docs. Curated allowlist, not a corpus-wide README sweep; extended as consumers ask.",
	},
	{
		date: "2026-08-10",
		surfaces: ["api"],
		type: "added",
		summary:
			"repos: `stellarDeps`; the dependency graph on searchRepos codeVerified; package-name queries surface dependents (openapi@1.8.39).",
		detail:
			"Stellar-ecosystem dependencies extracted from each repo's manifests (Cargo.toml dependency sections + package.json dep maps), allowlist-matched and stored verbatim. Forward read: a repo row lists the stack it builds on. Reverse read: searching a package name (passkey-kit, @stellar/stellar-sdk, blend-contract-sdk) surfaces its DEPENDENTS: adoption evidence from manifests, which no README mention can fake. Populates as scan waves reach repos (the daily unified wave + re-scan policy).",
	},
	{
		date: "2026-08-10",
		surfaces: ["api"],
		type: "added",
		summary:
			"repos: `targetProtocol` + `protocolCaps` on searchRepos codeVerified: the sdk⇄protocol⇄CAP join (openapi@1.8.38).",
		detail:
			"Answers 'which protocol does this repo's SDK pin target, and which CAPs define that protocol' directly on the repo row: targetProtocol is derived from the pinned soroban-sdk MAJOR via the maintained sdk→protocol table (advisory by doctrine; the mapping has documented irregularities like 23.x spanning P24→P25; null = unknown, never guessed), and protocolCaps joins the committed cap-registry rows declaring that protocolVersion ({cap, title, status, url}, ≤10). Pure serve-time derivation from already-scanned facts; no new scanning, populates immediately for every repo with a stored sorobanSdkVersion.",
	},
	{
		date: "2026-08-08",
		surfaces: ["api"],
		type: "added",
		summary:
			"repos: `contractInterface`; Soroban contract ABI (full pub fn signatures per #[contractimpl] block) on searchRepos codeSignals (openapi@1.8.37).",
		detail:
			"Symbols say WHAT a contract implements; the interface says HOW TO CALL IT. Each entry is `Contract.fn(arg: Type, …) -> Ret`, extracted from the scanned Rust sources' #[contractimpl] impl blocks (brace-matched, so neighbouring non-contract impls never leak in). The host-injected env: Env parameter is stripped, matching the SDK's own contractspec; what remains is what a caller passes. Multi-contract repos (soroban-examples) prefix each fn with its contract name. Empty for non-contract repos or repos scanned before 2026-08-08; populates as scan waves re-reach repos.",
	},
	{
		date: "2026-08-08",
		surfaces: ["api"],
		type: "changed",
		summary:
			"repos: repoScore now blends commit velocity; commits90d refines freshness within the fresh band (a tie-breaker of ≤ ~2 points, calibrated against the ranking fixture suite).",
		detail:
			"Two repos that both committed last week can differ 50x in how alive they are; date-based freshness alone could not tell them apart. repoScore's freshness component is now scaled by activitySignals.commits90d (1 commit ≈ 0.85x, 30+ per 90d = 1.0x). The swing is deliberately capped at roughly two score points: a tie-breaker among equally-fresh repos, never a rank-upheaver, and null commits90d applies no penalty (missing data is never punished). Every existing ranking invariant in the fixture suite holds unchanged; scores propagate with the next weekly enrich pass. No schema change.",
	},
	{
		date: "2026-08-05",
		surfaces: ["api"],
		type: "added",
		summary:
			"repos: `knowledgeNotes`; dated facts with named sources on searchRepos rows (curated + derived audit crosslinks) (openapi@1.8.36).",
		detail:
			"Repo rows now carry `knowledgeNotes`: an array of dated FACTS, each naming its source. Two sources at launch: curated (hand-verified packaging/doc-map/companion-repo facts, e.g. an SDK's per-protocol extension docs living in subdirectory READMEs) and derived:audit (the repo's owning project has verified security-audit reports in our registry; exact projectSlug join, never fuzzy matching). Notes are rebuilt wholesale on every enrich pass, so curation is self-healing and stale notes cannot linger. Facts, never summaries; empty array = nothing on record, never an unknown.",
	},
	{
		date: "2026-08-04",
		surfaces: ["api"],
		type: "added",
		summary:
			"research: CAP crosswalk facts; `capStatus` + `capProtocolVersion` on every source=cap result, parsed from each CAP's own preamble (openapi@1.8.35).",
		detail:
			"CAP prose has been searchable for a while; the structured preamble facts were not. Every source=cap research result now carries `capStatus` (Final/Implemented/Accepted/Draft/Rejected; the CAP's own declaration; cite it before treating a CAP as protocol truth) and `capProtocolVersion` (which protocol shipped it; null = not declared upstream, never guessed). This is the first leg of the code-truth crosswalk: protocol history ⇄ CAPs today, joining to soroban-sdk version status next. Existing rows backfill on the next corpus refresh; a committed cap-registry (86 CAPs as of 2026-08-04: 45 Final, 9 Implemented, 17 Draft) is the internal join table behind it.",
	},
	{
		date: "2026-08-04",
		surfaces: ["api"],
		type: "added",
		summary:
			"repos: `activitySignals`; commits-in-90d velocity, latest release, and open-PR count on every searchRepos row (openapi@1.8.34).",
		detail:
			"Repo rows now carry an `activitySignals` snapshot from the enrich pass: `commits90d` (default-branch commits in the 90 days before `asOf`; the velocity discriminator within an activityState: two 'active' repos can differ 50x here), `lastReleaseAt` + `releaseTag`, `openPRs`, and `asOf` dating the snapshot. Null means not-yet-captured (rows backfill on the weekly refresh), never zero activity. Ranking is deliberately unchanged in this release; repoScore does not yet consume these signals; that blend lands separately, gated by the answer-key eval, so ordering cannot silently regress while the data ships.",
	},
	{
		date: "2026-08-04",
		surfaces: ["api"],
		type: "added",
		summary:
			"repos: `activityState` on every searchRepos row + an `activity` filter: observable maintenance state (active/maintained/dormant/archived/unknown) with honest semantics (openapi@1.8.33).",
		detail:
			"Every repo row now carries `activityState`, derived at serve time from lastCommitAt + isArchived so it can never go stale: active = commit within 45 days; maintained = within 180; dormant = a KNOWN commit older than 180 days; archived = the owner's own declaration; unknown = no commit date held. The semantics are deliberately conservative: dormant is an observation (complete libraries go quiet), archived is the only death verdict, and unknown is absence of evidence; never read either as defunct. A strict `activity` query filter accompanies it (unknown values 400 with the valid list). Ranking is unchanged: the existing staleness demotion already handles ordering; this makes the state a first-class, filterable fact instead of something consumers reverse-engineer from timestamps.",
	},
	{
		date: "2026-08-03",
		surfaces: ["api"],
		type: "changed",
		summary:
			"spec: every served meta field is now documented; 69 previously-undocumented fields across 13 endpoints, plus the `warnings` unknown-param disclosure; bogus `winnersOnly` values now 400 (openapi@1.8.32).",
		detail:
			"Closes the served-but-unspecced class the contract-honesty sweep isolated: every meta field the API serves is now declared in the OpenAPI spec with honest semantics, including the shared `note`/`warnings` on the standard meta block, per-endpoint vocabularies (`validTypes`, `validRamps`, `validKinds`, `validSources`, `dimensions`, `quarters`, `categories`), retrieval provenance on research (`mode`, `model`, `scoreModel`), stablecoins snapshot provenance (`dataAsOf`, `methodology`, `upstream`), the analyze dimension payloads and funding rollup fields, the full hackathon winners row shape (with `voteCount` honestly documented as always 0 since the DoraHacks v1 hub migration), and `answerSource` on explainRepo. One behavior fix rides along: `winnersOnly` on hackathon builds now returns 400 with the accepted forms on a garbage value instead of silently ignoring it (the invalid-accepted class; same treatment as partners' `accepting`). Response data is unchanged: this release makes the contract say what the API already does.",
	},
	{
		date: "2026-08-03",
		surfaces: ["api"],
		type: "added",
		summary:
			"projects: `scfRoundAwards`; each awarded round's official submission record (published budget + award type), the reconciling basis sls-058 asked for (openapi@1.8.31).",
		detail:
			"Project rows now carry `scfRoundAwards`: one entry per awarded SCF round with the round number, the published submission budget in USD (null = award confirmed, budget not published; never guessed), and the official award type. This closes sls-058 defect 2: `scfTotalAwardedUSD` is the project's own SCF-page total and can exceed the sum of round budgets (top-ups SCF doesn't itemize per round); previously nothing exposed reconciled the two, so an agent reading the aggregate next to `scfAwardedRounds` could misattribute it to a single round. The `scfCountBasis` meta note was also corrected: totals are scraped from SCF's own pages (SDF's figure), not in-house sums, and per-round amounts ARE published; the old text claimed otherwise.",
	},
	{
		date: "2026-08-03",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"repos: a plain org-name query now floats that org's own repos first (searchRepos q=soroswap previously buried soroswap/core in 6th).",
		detail:
			"Single-word queries that exactly equal a repo owner's whole name gain the same exact-identity ranking as identifier-form lookups: the org's own repos outrank higher-authority repos that merely mention or tag the term. Guarded to single-token queries of 5+ characters matching the owner segment only, so vocabulary queries (wallet, oracle) and substring org names (Blockchain-Oracle) cannot ride it, and Stellar-evidence ordering still applies within everything else. Found by the golden retrieval eval (repos-soroswap was its only failing case, 47/48 → 48/48 expected).",
	},
	{
		date: "2026-08-03",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"hackathons: live DoraHacks feed restored after an upstream API migration; getHackathons had served 0 rows since 2026-07-31.",
		detail:
			"DoraHacks retired its legacy endpoints (hard 404) in favor of a new v1 hub API with renamed paths, parameters, and response fields, which silently emptied every DoraHacks-backed surface: getHackathons, getHackathon, searchHackathonBuilds, compareHackathons, and the analyze hackathon dimensions. The integration now targets the new API and maps it back to the served shapes, so response contracts are unchanged. Winners are joined from the new winner-assignments endpoint (the per-submission winner_prizes field no longer exists upstream). One data-level regression to note: the upstream API no longer exposes vote counts, so the votes field on hackathon builds now reports 0; winner/placement data is unaffected. Detected by the daily grounded self-audit (issue #752).",
	},
	{
		date: "2026-07-31",
		surfaces: ["api"],
		type: "added",
		summary:
			"rfps: Q3 2026 quarter published; two new open briefs (LayerZero DVN, x402 Facilitator with Bazaar); Q2 briefs are now closed.",
		detail:
			"The active SCF quarter rolled to q3-2026. Two Delegate-selected briefs are open: a Stellar-compatible LayerZero DVN (for teams already operating production DVNs on LayerZero V2; greenfield proposals out of scope) and an x402 facilitator for both Stellar networks with a Stellar-native Bazaar discovery layer (permissive OSI license required, discovery is the largest share of the budget). All q2-2026 briefs now report status closed. The quarter filter accepts q3-2026; the synthetic scf-round row follows the active quarter automatically.",
	},
	{
		date: "2026-07-29",
		surfaces: ["api", "api-client"],
		version: "openapi@1.8.30",
		type: "added",
		summary:
			"leaderboard: each row's github object now names the exact repos its stats aggregate over.",
		detail:
			"raven #742 residual 3 (sls-036): rows exposed repoCount but never the repository identities, so 'activity' could not be reconciled against a known set; a count you cannot audit is a number you have to take on faith. Each row's github object now carries repos (sorted owner/name strings, repoCount === repos.length), and the CSV export gains a ';'-joined repos column. The members are our index's attribution: a repo absent from the list may still exist on GitHub; coverage, never a negative claim. Additive, no shape change to existing fields.",
	},
	{
		date: "2026-07-28",
		surfaces: ["api"],
		version: "openapi@1.8.29",
		type: "fixed",
		summary:
			"getSkill routing metadata no longer names the retired soroban slug; its own example question 404'd.",
		detail:
			'sls-059 (upstream #746): the get-one-skill operation\'s x-routing exampleQuestions, keywords, and path-parameter description all still said "soroban", a slug the operation itself rejects with 404; the SDF roster renamed the topic\'s skill to "smart-contracts" (the endpoint gate tracked the rename in sls-053; the routing metadata did not). Routing metadata is load-bearing: consumers score these examples to decide when to call the operation, so the showcase question steered callers directly into a miss. All three spots now say "smart-contracts". Descriptions-only change, no response-shape change.',
	},
	{
		date: "2026-07-26",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"builders: a no-match query now names where the answer actually lives instead of ending the conversation.",
		detail:
			'The last-resort empty state returned a flat "none match these filters" with nowhere to go, which reads as "we don\'t know this" even though for the real queries landing there we usually hold the answer on another surface: a surname is in the SDF people index, a one-word query is very often a project or a GitHub org. The empty state now always carries tryInstead naming /api/people, /api/projects/search and /api/repos/search with the reason each might hold it. Separately, a partial match against a curated builder name (a bare first name or surname) surfaces that person as a didYouMean CANDIDATE; named, not returned as a row, and explicitly not to be reported as the answer unless the caller confirms. Refusing to guess and refusing to help are different things; the resolver still refuses to resolve one token to one person.',
	},
	{
		date: "2026-07-26",
		surfaces: ["api", "api-client"],
		version: "openapi@1.8.29",
		type: "added",
		summary:
			"Every list endpoint now serves meta.counts.{returned,total}, so a consumer can tell a complete read from a truncated one.",
		detail:
			"ADDITIVE: no field moved or changed meaning. The spec has long documented meta.counts.{returned,total} as the list-endpoint contract, but five endpoints drifted from it: /api/leaderboard served NO counts at all (a limit-truncated page was indistinguishable from a complete one), /api/changelog served returned/total FLAT on meta rather than nested under counts (so generic tooling reading meta.counts saw nothing; on the endpoint whose job is advertising artifacts), and /api/clusters, /api/skills and /api/hackathons served returned with no total. All five now carry meta.counts.total. /api/changelog ALSO keeps its flat meta.returned/meta.total for backward compatibility; those are DEPRECATED; read meta.counts. One deliberate exception: /api/research serves total: null plus totalBasis:'unbounded-similarity-ranking', because similarity ranking over a bounded candidate pool has no crisp matching set to count; a number there would falsely assert a complete read. Read a null total as 'unknowable by construction', never as zero or as 'no more rows'.",
	},
	{
		date: "2026-07-26",
		surfaces: ["api", "api-client"],
		version: "openapi@1.8.28",
		type: "fixed",
		summary:
			"projects/search: a one-character typo in a project name now finds the project instead of returning unrelated rows.",
		detail:
			"The keyword ladder is exact-token based, so a single wrong character dropped every tier at once, and the vector fallback could not rescue it either; the embedding of a misspelled proper noun sits near arbitrary short tokens rather than near the project meant. A search for a project whose name was mistyped returned unrelated directory entries even though we hold the project and answer it correctly when spelled right. On an empty candidate set the search now consults the project name registry and retries against the single project within a typo's distance, reporting the correction in the new optional meta.didYouMean {from, to, slug, note}. Deliberately refusal-heavy: short (≤2 token) queries only, names of 5+ characters only (never 3-4 character asset tickers, which sit one edit from each other), and a unique winner is required; a tie declines rather than guesses. Entities genuinely absent from the directory are NOT corrected; they keep falling through to the semantic advisory added in 1.8.27. The correction respects every caller filter, so a ?status-scoped search cannot widen through it.",
	},
	{
		date: "2026-07-26",
		surfaces: ["api", "api-client"],
		version: "openapi@1.8.27",
		type: "added",
		summary:
			"projects/search: meta.advisory now also fires on a semantic-only page; the rows are neighbours, not matches, and say so.",
		detail:
			'When matchMode is "semantic", no keyword tier matched and every row came from vector similarity. Previously only a fully EMPTY page carried an advisory, so a query for a project we do not hold returned three confidently-named neighbours with no structured signal that none of them is the thing asked for (a search for a project name we lack returned unrelated directory entries). The rows still ship: a neighbour is occasionally the right answer for a conceptual query, but the advisory now states plainly that no project matches the name, and routes to repo search (code-only entities), the research corpus (prose mentions), and /submit (genuine coverage gap). Additive: the advisory object is optional and absent whenever a keyword tier matched.',
	},
	{
		date: "2026-07-23",
		surfaces: ["api", "mcp"],
		version: "openapi@1.8.26",
		type: "added",
		summary:
			"searchProjects `onchain` now carries asset transaction-volume + active-address metrics: assetPayments (lifetime payment-operation count), assetTrades, assetPaymentsAmount (whole asset units, NOT USD), assetPaymentsDelta, and assetTrustlines (accounts that EVER opened a trustline = reach, distinct from assetHolders = active balances today). Contract-based protocols get a per-profile contract-activity rollup (events + subinvocations). All from the same dated stellar.expert snapshot; already in the DB and on project profiles; this projects them onto the API too.",
	},
	{
		date: "2026-07-23",
		surfaces: ["api", "mcp"],
		version: "openapi@1.8.25",
		type: "added",
		summary:
			"searchHackathonBuilds (GET /api/hackathons/builds; scout-mcp search_hackathon_builds); topic search across EVERY Stellar hackathon submission (DoraHacks buidls), the prototype layer of prior art. Answers 'has anyone already built X at a hackathon?' with each build's event, placement/award, votes, and repo/demo links. Complements searchProjects (shipped products); an empty result is a real whitespace signal.",
	},
	{
		date: "2026-07-23",
		surfaces: ["api"],
		version: "openapi@1.8.24",
		type: "changed",
		summary:
			"searchProjects now describes itself as THE way to look up a specific project by name (not only prior-art/competitor discovery), so a plain project-name question routes to the directory instead of docs/skills.",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.23",
		type: "added",
		summary:
			"analyzeEcosystem dimension=developers answers 'how many active developers build on Stellar?' with the current Electric Capital monthly-active-dev count (total + Stellar-exclusive), month/year trend, tenure, top countries, and peer-chain scale; commit-derived and as-of dated.",
		detail:
			"SDF/institution battery: 'how many developers' fell back to stale 2022/2023 EC PDFs in the research corpus even though a fresh EC snapshot (monthly-active devs, refreshed weekly) already lived in the repo with no queryable surface. The new dimension serves it structured and dated; 3,784 MAD (2,566 Stellar-exclusive) as of the snapshot, with vs-30d/90d/1y deltas, full-time/part-time tenure, top countries, and peer-chain MAD for scale. Basis spells out it's Electric Capital commit-derived methodology, not a headcount. Routing/keywords/exampleQuestions updated so agents discover it.",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.22",
		type: "added",
		summary:
			"getBuilders by GitHub login now answers for indexed repo owners without a Passport profile: a handle query (e.g. kalepail) that matched no builder but owns indexed Stellar repos returns one CODE-DERIVED row (match.basis 'repo-owner', evidence in codeEvidence).",
		detail:
			"P2 from the improvement-loop triage: the builders collection is Stellar-Passport only, so a prolific GitHub contributor whose repos we DO index (kalepail; passkey-kit, kale-sc, smart-account-kit) returned a bare 0, and a single-token login didn't even trip the person-lookup steer. Now, only when Passport profiles matched none AND the query is handle-shaped (one login-charset token, not a skill/vocabulary term) AND it EXACTLY matches an indexed repo owner, we synthesize one builder row from repo OWNERSHIP: bio/roleTitle null (not a claimed profile), projects from the owner's linked repos, and codeEvidence carrying the repos. Skill/topic queries never reach this path. New match.basis value 'repo-owner' distinguishes it from Passport 'profile-text' rows. Names still route to /api/people (SDF roster) / /api/research as before.",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.21",
		type: "changed",
		summary:
			"searchProjects now documents the accountability/diligence filter composition: `?scfAwarded=1&status=Inactive` is the roster of SCF-funded projects that later went inactive, and `meta.counts.total` is the count. The words 'inactive/defunct/abandoned' don't route from free-text `q`; they must be passed as `status=Inactive`.",
		detail:
			"Cross-cutting persona battery (SDF/institution view): a natural-language 'which SCF projects are now inactive' returned Live projects because status-intent words don't route from `q`. The capability already existed (status + scfAwarded filters compose server-side, 12 SCF-funded Inactive projects with amounts) but wasn't discoverable from the spec. Added the composition to the status param description, an exampleQuestion, and a useWhen entry so the discovery index teaches it. No behavior change: routing/description only.",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.20",
		type: "fixed",
		summary:
			"analyzeEcosystem dimension=gaps no longer reports 'Oracle' as an absent vertical. Oracle isn't a `types` value (oracles are typed category=Infrastructure with types=[] by convention), so it was a permanent false-absent; removed from the measured vertical set.",
		detail:
			"Caught live within the hour: dimension=gaps returned absent:['Oracle'] even though Reflector/Band/RedStone are Live oracles; they carry types=[] and 'Oracle' isn't a projects `types` option at all, so a types-based tally can never see them. The gap vertical universe now contains only real `types` values, and the basis documents that category-conventioned verticals (oracles) aren't measurable on the types axis (use searchProjects/category for oracle discovery). No other vertical was affected.",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.19",
		type: "added",
		summary:
			"compareHackathons now reports cohort DURABILITY: each event's snapshot carries stillActiveCount / liveCount / activeRatePct (how many of its projects are still alive in the directory today), and deltas flags which event's cohort survived best.",
		detail:
			"The endpoint compared prize/turnout but not OUTCOME durability; 'event A had 2× the submissions but half survived' wasn't answerable. Each curated snapshot now cross-references its projects against current directory status: stillActiveCount (status Live/Pre-Release/Development), liveCount (Live only), and activeRatePct (stillActive/submissions). deltas.activeRatePct names the most/least durable cohort. Curated hackathons only: a DoraHacks-sourced event has no directory project join, so the fields stay undefined (absence = not joinable, never 'zero survived').",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.18",
		type: "added",
		summary:
			"analyzeEcosystem dimension=gaps: the 'what should I build / where's the whitespace' answer. Per-vertical coverage + three honest gap kinds: unproven (built, nothing Live), underbuilt (very few), absent (canonical vertical with zero), flagged supply-side, NOT demand.",
		detail:
			"The Scout-skill question agents kept inferring from raw counts now has a direct field. dimension=gaps tallies the ACTIVE directory by product TYPE (the fine vertical taxonomy, not the coarse 7-category one): byType carries total/live/inProgress/scfFunded/hackathonWinners per vertical (thinnest-first), and signals splits the whitespace into unproven / underbuilt (total ≤ 3) / absent. Deliberately descriptive, never prescriptive: the basis field states this is SUPPLY-side coverage of our directory, not market demand; a thin vertical may be under-served OR low-demand, so validate demand (real asks, RFPs) before treating a gap as an opportunity. Signals restrict to canonical buildable verticals; broad catch-alls (Infrastructure/SDK/Tooling/Analytics) are excluded. Included in dimension=all.",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.17",
		type: "added",
		summary:
			"New getStablecoins (/api/stablecoins): every Stellar stablecoin ranked by USD MARKET CAP; the comparable metric. Corrects the 'biggest stablecoin' answer that raw supply got wrong (yen/peso units aren't USD-comparable) and adds the issuers we were missing (USDY/Ondo, PYUSD, EURC, …).",
		detail:
			"Boxy review of getLeaderboard sort=supply: circulating supply is denominated in each asset's own peg, so ranking whole-asset units treated GYEN (100.87M yen ≈ $676K) and ARST (243M pesos ≈ $243K) as if comparable to USD stablecoins, and our ~19 on-chain seeds missed the actual largest: USDY/Ondo at $467.5M. getStablecoins proxies the authoritative stablecoin snapshot (stablecoin.stellarlight.xyz, 23 issuers, dated, refreshed continuously), normalizes its display values to raw numbers, and ranks by marketCapUSD (supply × USD price) by default. Rows carry the peg so denomination is explicit; supply is served but flagged within-peg-only. Params: sort=marketcap|supply|holders|volume, peg=USD|EUR|JPY|…, limit. getLeaderboard sort=supply stays (raw issued-asset units incl. governance tokens) with its metricDefinition now pointing here for USD-comparable stablecoin size. null = not tracked, never zero.",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.16",
		type: "added",
		summary:
			"getLeaderboard sort=supply: rank asset issuers by circulating supply. Rows now carry assetCode + assetSupply + assetHolders (from stellar.expert; null = no verified issued asset, never 'zero supply').",
		detail:
			"Completes the metrics-sort family started by sort=tvl. 'What's the biggest stablecoin on Stellar by supply?' had no answer even though the directory already tracks per-issuer circulating supply (Circle USDC ~272M / 648K holders, Etherfuse CETES, Anclap PEN, all via projects.onchain from stellar.expert). Now: sort=supply orders issuers descending with untracked (assetSupply null) always below every tracked one; pair with type=Stablecoin for a stablecoin-only board. assetCode/assetSupply/assetHolders added as trailing CSV columns and to LeaderboardProject; meta.metricDefinitions.supply states the semantics. Covers verified asset ISSUERS (stablecoins, tokenized RWAs) in our on-chain seed set; not a full-ledger asset census.",
	},
	{
		date: "2026-07-21",
		surfaces: ["api"],
		version: "openapi@1.8.15",
		type: "added",
		summary:
			"getLeaderboard sort=tvl: rank projects by DefiLlama-verified TVL. Rows now carry tvlUSD + tvlAsOf (null = not tracked on DefiLlama, never 'zero TVL'; untracked rows sort last).",
		detail:
			"Found by persona-battery testing through the Raven gateway: an institution asking 'top Stellar DeFi by TVL' sent sort=tvl and got a 400; the natural leaderboard ask had no sort, and rows carried no TVL at all even though the directory tracks DefiLlama-verified tvlUSD per project. Now: sort=tvl orders tracked projects descending with untracked (tvlUSD null) always below every tracked row; combine with type=DEX,Lending for a DeFi board. tvl_usd added as a trailing CSV column; meta.metricDefinitions.tvl states the semantics where the numbers appear.",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.14",
		type: "added",
		summary:
			"SCF Public Goods Award as structured truth: searchProjects rows carry publicGoods {awardRounds, evidenceUrl} for CSV-confirmed recipients, and 'public goods' queries reach them via structured inclusion.",
		detail:
			"Asked in the ecosystem today ('do we have an eval for public goods projects? they're not really indexed in the stellar docs'); they're not in the docs because they live in the directory, but 'public goods' wasn't a structured concept anywhere. Now: 10 CSV-confirmed recipients (pg-atlas-frontend Airtable exports, Status=Awarded) carry publicGoods.awardRounds + evidence; the award itself drives keyword INCLUSION (recipients' prose rarely says 'public goods'); null = not a confirmed recipient at our source, never 'not a public good'. Deliberately excluded: merged-proposal inference (rejected proposals merge too) and Q2'26 outcomes (on Tansu, unreadable via REST). A golden-eval question now guards the recall.",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.13",
		type: "fixed",
		summary:
			"getLeaderboard ranked an ARBITRARY 300 of ~850 eligible projects (unsorted capped fetch); blend/phoenix/soroswap never entered the board. Population is now every eligible project. Plus agent-loop clarity fixes: chunk-level severity semantics, lastActivityAt null = index gap, TVL-rollup routing pointer, escrow vocabulary.",
		detail:
			"Found by agent-in-the-loop testing through the Raven gateway: a cold agent noticed the top-200 activity board contained 4 of 13 major DeFi names; probing confirmed the population fetch was limit:300 with no sort, so ranking ran over whichever 300 rows the DB returned first. The fetch now covers all eligible (Live/Development/Pre-Release) projects with a narrow 6-field select. Also from the same runs: searchResearch severity documented as CHUNK-level (an architecture chunk can carry 'high' while the findings table reads 'unknown'); searchProjects lastActivityAt null documented as an index gap (closed-source products), never 'no activity'; searchProjects routes TVL-complete rollups to analyzeEcosystem (the types taxonomy has no DeFi umbrella; RWA-typed Spiko carries most TVL); escrow/milestone added to the shared synonym registry and an escrow flagship float added so the audited canonical platform outranks name-luck demos.",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.12",
		type: "added",
		summary:
			"searchProjects rows carry an `audits` rollup ({count, auditors, latestAt}) from the audit registry; 'is X audited' is now a closed-world row read, not a semantic sample.",
		detail:
			"Batched per-page join over /api/audits' hand-verified projectSlug links. Semantics match the registry: null = no audit on record at our source, NOT a claim the project is unaudited; full report rows stay on /api/audits, findings text via searchResearch source=audit. Surfaced by live agent-in-the-loop testing through the Raven gateway: a cold agent answering 'is Blend audited' found six reports in the corpus but flagged that the project row itself carried no audit signal, making the complete list unreachable as structured truth.",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.11",
		type: "changed",
		summary:
			"Discovery-facing spec text: searchProjects documents its onchain metrics block (contract events/subinvocations, asset holders/supply, deltas); searchResearch documents the existing `query` alias of `q`.",
		detail:
			"Documentation-only; no serving behavior changed. searchProjects' operation description now names the on-chain vocabulary its rows already carry, so downstream operation catalogs (agent gateways rank ops by this text) surface it for on-chain activity questions. searchResearch's long-accepted `query` alias is now in the parameter schema, so spec-derived client validators stop rejecting natural `{query: ...}` calls that the live API accepts (q wins when both present; neither returns 400).",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.10",
		type: "added",
		summary:
			"?fields= response projection on the five heaviest list endpoints (projects/search, repos/search, research, builders, partners); agents can request only the row fields they need.",
		detail:
			"fields=name,slug,tvlUSD returns rows with just those keys (case-insensitive). Identity keys (id/slug/fullName/githubUsername/url/source, where present on a row) are always included so projected rows still join back to their records; unknown field names are ignored rather than rejected (additive-contract ethos; a renamed field must degrade, not break callers); meta blocks are never projected. Nested objects are whole-key selections (fields=onchain returns the whole onchain block; dot-paths unsupported). Absent fields= returns the exact previous full response; purely additive.",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.9",
		type: "added",
		summary:
			"Full row schemas documented for builders, people, rfps, hackathons, skills, clusters, and leaderboard; every list endpoint's item shape is now a named component, guarded by the daily live⊆spec field-coverage check.",
		detail:
			"Previously only Project/Partner/Audit/ResearchResult rows had documented shapes; the other seven list operations served rows the spec typed as bare objects (the anchorProfile under-documentation class, unguarded on 7 of ~10 shapes). New components: Builder (incl. match/codeEvidence provenance semantics), Person, Rfp (rowType discriminator), Hackathon (absent prizePoolUSD/hackersCount = unknown, never zero), Skill (absent optional fields = not-applicable, never false), Cluster (size is a taxonomy count, not a competitor count), LeaderboardProject (github.* numbers are as-of meta.dataAsOf). Also documented: the /api/rfps top-level `funding` string and the /api/leaderboard `ecosystem` Electric-Capital block. No serving behavior changed: this is documentation of existing responses, now drift-guarded.",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.8",
		type: "added",
		summary:
			"/api/status sources[] gains researchDocs and partners rows; the freshness guard now covers the research corpus and partner directory crons.",
		detail:
			"Two new rows in sources[]: researchDocs (the primary research corpus behind /api/research; previously the #2 endpoint by usage had no freshness row) and partners (partner directory profiles; counts ALL rows incl. unpublished drafts, populationId partner-accounts|status:all; /api/partners serves published-only, so its total can be smaller). The daily self-audit now applies staleness thresholds to audits/researchDocs/partners, so a stalled ingest cron surfaces as a tracked failure instead of silence.",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.7",
		type: "added",
		summary:
			"On-chain deltas + partner-asset join: projects.onchain gains eventsDelta/subinvocationsDelta/assetHoldersDelta with prevAsOf/deltaDays; partner-linked issuer assets auto-join their projects.",
		detail:
			"Snapshot-over-snapshot activity: from the second enrichment run, each contract carries eventsDelta and subinvocationsDelta and assets carry assetHoldersDelta, with prevAsOf + deltaDays defining the comparison window; lifetime counts can't distinguish a dead contract from a busy one; deltas can. null delta = no prior snapshot, NOT zero activity. Coverage: partner records with a projectSlug and enrichment-verified on-chain assets now auto-join their canonical (top-holders) asset to the project row.",
	},
	{
		date: "2026-07-20",
		surfaces: ["api"],
		version: "openapi@1.8.6",
		type: "added",
		summary:
			"On-chain metrics on project rows: projects.onchain; per-contract activity (events, subinvocations, storage) + asset holders/supply from stellar.expert, hand-verified join keys.",
		detail:
			"searchProjects rows gain an `onchain` group for projects with verified on-chain join keys (contract addresses from the projects' own deployment manifests/READMEs; assets from canonical issuer accounts). Per contract: lifetime events + subinvocations + storageEntries + createdAt + the wasm-validation repo when available. Per asset: funded-trustline holders + supply in whole units. Semantics: onchain null = not tracked in our registry, never 'no activity'; stellar.expert's direct invocation counter is currently null service-wide, so events/subinvocations are the honest activity signals. Refreshed weekly.",
	},
	{
		date: "2026-07-19",
		surfaces: ["api"],
		version: "openapi@1.8.5",
		type: "added",
		summary:
			"findingsTotal/severityCounts now populate on /api/audits for auditor formats that parse deterministically; 20 of 58 reports carry verified counts (previously 100% null).",
		detail:
			"Per-auditor grammars (OtterSec, Veridise, Certora, Code4rena, Hacken) extract findings counts ONLY when the report round-trips an internal consistency check: enumerated finding IDs must equal the report's own stated total, and per-finding severity words must agree with their ID prefixes. One failed check → null (= not extracted, NOT zero; unchanged semantics). severityCounts populate where the format carries per-finding severity (Certora tables, Code4rena tier headings). Shattered formats (Halborn, Runtime Verification, Quarkslab...) deliberately stay null rather than guessed.",
	},
	{
		date: "2026-07-19",
		surfaces: ["api"],
		version: "openapi@1.8.4",
		type: "fixed",
		summary:
			"Audit filters now scope retrieval (no more silent false negatives); /api/audits gains real-date since validation, didYouMean on filtered empties, and a dateBasis honesty field.",
		detail:
			"Cold-audit fixes on the new surfaces: (1) /api/research auditor/protocol/severity filters previously post-filtered an unscoped pool; a query whose top-K lacked audit chunks returned 0 even when matching audit chunks existed; the filters now imply source=audit at retrieval, and a contradictory explicit source= is a 400. severity is case-insensitive. (2) /api/audits: since= rejects impossible YYYY-MM-DD dates (2026-13-01 previously passed and matched nothing); filtered empties return meta.didYouMean suggestions from the registry's own values; rows carry dateBasis (published | portal-record) so wall-clock portal timestamps aren't mistaken for publication recency.",
	},
	{
		date: "2026-07-19",
		surfaces: ["api", "mcp"],
		version: "openapi@1.8.3 / scout-mcp@1.1.11",
		type: "added",
		summary:
			"New `/api/people` (getPeople) + `get_people` MCP tool: the SDF team/people index; leadership, board of directors, and advisors (name → role → org), quoted from stellar.org/foundation/team with provenance. Answers 'who is <person>', 'what's their SDF role', 'who's on the board'. Deliberately distinct from getBuilders (GitHub-contributor profiles): a VP of Ecosystem or a board member is not a 'builder'. Filter by `q` (name/role/org) and `section` (Leadership/Board of directors/Advisors).",
		detail:
			"Closes the person-lookup gap where getBuilders returned 0 for well-known SDF people (Justin Rice = VP Ecosystem, Tomer Weller, board members) and searchResearch surfaced only tangential prose. The roster's roles + section grouping are extracted from the team page's __NEXT_DATA__ card blocks (reusing the sls-055 parser, now also capturing each card's section from its container title) into a committed registry (src/data/sdf-people.ts, regenerated by scripts/build-sdf-people.ts), DB-independent and deterministic for the drift guard. getBuilders now cross-links: a name-shaped query that matches the SDF roster returns a concrete identification (name, role, section) plus a pointer to /api/people, instead of a misleading 'broaden your filter'.",
	},
	{
		date: "2026-07-19",
		surfaces: ["api"],
		version: "openapi@1.8.2",
		type: "changed",
		summary:
			"Audit and ResearchResult row schemas fully documented in the spec (previously generic objects); daily drift guard now field-covers both.",
		detail:
			"components.schemas.Audit and components.schemas.ResearchResult document every served field with null semantics (projectSlug null = no directory project, NOT unaudited; findingsTotal/severityCounts null = not extracted, NOT zero; severity is section-inferred). The daily api-drift field-coverage check now asserts live rows ⊆ spec for /api/audits and /api/research alongside projects/partners; a new field that ships undocumented turns the guard red.",
	},
	{
		date: "2026-07-19",
		surfaces: ["api"],
		version: "openapi@1.8.1",
		type: "added",
		summary:
			"New research source 'release': stellar-core/stellar-cli/SDK GitHub release notes (protocol upgrade tags, dated); sdf-blog titles repaired for foundation-news posts.",
		detail:
			"The corpus was snapshot-shaped: Protocol 27 'Zipper' reached mainnet with no document saying what shipped when. /api/research?source=release now serves one dated doc per stable GitHub release of stellar/stellar-core, stellar-cli, js-stellar-sdk, and rs-soroban-sdk. Separately, ~50 stellar.org foundation-news posts (including the Protocol 27 and 26 upgrade guides) were ingested with their titles collapsed to 'Stellar' (brand-prefix og:title ordering); titles now extract correctly, restoring their retrieval weight.",
	},
	{
		date: "2026-07-19",
		surfaces: ["api"],
		version: "openapi@1.8.0",
		type: "added",
		summary:
			"New GET /api/audits: enumerable security-audit registry (one row per report, hand-verified projectSlug links); /api/research now honors auditor/protocol/severity filters instead of silently ignoring them.",
		detail:
			"The audit corpus gains a structured half: /api/audits lists every stellarsecurityportal.com report with normalized auditor, publication date, and a verified directory-project link (project=, auditor=, q=, since= filters; unknown params 400). Agents can now answer 'list all audits for X' / 'what has firm Y audited' by enumeration instead of vector retrieval. On /api/research, the previously-ignored auditor/protocol/severity params now filter audit-chunk metadata (unknown severity values 400); severity remains section-inferred and mostly 'unknown' on PDF-derived chunks; /api/audits is the reliable report-level surface. /api/status gains an 'audits' source row. Registry rows carry findingsTotal/severityCounts as null until deterministic extraction lands (null = not extracted, NOT zero).",
	},
	{
		date: "2026-07-16",
		surfaces: ["api"],
		version: "spec 1.7.28",
		type: "fixed",
		summary:
			"searchResearch brand/lookup queries: a chunk containing EVERY query token verbatim is now fetched into the pool even when cosine retrieval missed it, and carries a relevance floor of 0.8. Live failures this fixes: bare q=Alchemy returned 0 results (the lone-word embedding's nearest neighbours were all low-value chunks), and 'Alchemy Stellar Data API transfers balances' ranked the official Indexers chunk that literally documents Alchemy's Data API below top-15, behind pages merely titled 'Balances'/'Token Transfers'.",
		detail:
			"Same fetch-not-rank root as the sls-019 identifier lookup and the recency supplement: the pool is supplemented with full-lexical-coverage chunks (AND-match over ≤8 de-pluralized query tokens; gated on the vector pool lacking any full-coverage chunk so the hot path pays the extra find only on a real miss), each carrying its REAL stored-embedding cosine. Ranking floors full-coverage relevance at 0.8; under curated anchors (0.85) and exact CAP/SEP IDs (0.9), so genuinely-closer embeddings still win and raw cosine orders full-coverage peers. The floor applies only while coverage is DISCRIMINATING (at most 5 chunks in the pool carry it): the first deploy floored generic-vocabulary coverage and regressed 3 golden cases ('SCF handbook link' served seven uniform-floored pages containing scf/handbook/link over the actual handbook root); widely-covered tokens are not a lookup key. scoreModel.note documents the floor and its gate.",
	},
	{
		date: "2026-07-15",
		surfaces: ["api"],
		version: "spec 1.7.27",
		type: "fixed",
		summary:
			"`/api/projects/search` result counts are now computed AFTER canonical deduplication (sls-056). `meta.counts.returned` and `total` previously counted the pre-fold page, so a query whose results included a lineage-shadow duplicate reported more rows than the payload carried, e.g. q=OrbitCDP served one canonical row while both counts said 2. Counts now hold the invariants returned === projects.length and total >= returned.",
		detail:
			"The shadow-fold (a merged-away duplicate whose canonicalSlug points at the surviving record is swapped for its canonical, or dropped if the canonical is already present) and the status/type belt-filters run AFTER the page is assembled, so counting `projects.length + semanticAdds.length` over-reported by exactly the rows those steps removed. `returned` is now the served array length; `total` subtracts the same per-page fold delta from the pre-slice match total (still ≥ returned). No response-shape change: only the count values are corrected.",
	},
	{
		date: "2026-07-14",
		surfaces: ["api"],
		version: "spec 1.7.26",
		type: "added",
		summary:
			"searchResearch now answers SDF leadership-role questions and stamps crawl-observation dates. The Team page's per-member ROLES ('Founder and Chief Scientist', 'VP of Ecosystem') live only in the page's embedded card data: a plain <main> scrape yielded a role-less name list, so ingestion now recovers the Name→Role roster from that embedded data. Every research chunk also carries a new `observedAt` (crawl-observation date: when ingest last observed the content live at the source), distinct from `publishedAt` (the source's own stated date).",
		detail:
			"Team-page extraction parses the embedded Sanity card blocks (fail-safe: if the structure changes the ingester's signature guard REFUSES the page rather than silently re-ingesting a role-less list); the leadership roles are now registered signatures. `observedAt` is stamped on every ingest run, re-written even when content is unchanged (metadata-only, no re-embed), so it reflects last-observation, not last-change like Payload updatedAt. First lit on the sdf-org corpus.",
	},
	{
		date: "2026-07-14",
		surfaces: ["api"],
		version: "spec 1.7.25",
		type: "fixed",
		summary:
			"Leaderboard `type` filter correctness + documentation (#524): the `type` param added in 1.7.23 was served but (a) undocumented in the OpenAPI spec and (b) matched by SUBSTRING, so type=DEX false-included Indexer/Codex rows. It now uses exact whole-element membership, documents the `type` query parameter with its full enum and multi-value (repeatable + comma-separable, EITHER-membership) semantics, and echoes the applied scope at meta.filters.type.",
		detail:
			"Root cause: Payload's contains operator compiles to a case-insensitive substring regex, so as an array-membership filter it silently leaks partial matches (projects/search stayed correct only because it also post-filters in JS). The leaderboard now selects with the exact `in` operator and re-asserts membership with a JS backstop; the same belt-and-suspenders gate. Documenting the previously-undocumented `type` param also closes a served-but-undocumented drift. No response-schema field change: each row already carried `types`.",
	},
	{
		date: "2026-07-14",
		surfaces: ["api"],
		version: "spec 1.7.24",
		type: "changed",
		summary:
			"Golden-eval standing-miss fixes: searchResearch recency-intent queries now pool-supplement the corpus's newest publication-dated docs (fetch-stage fix; the Protocol 27 'Zipper' announcement never entered the vector pool for 'latest soroban release') and stop counting dev-docs 'Last updated' maintenance dates as publication evidence in the recency re-rank; a curated vertical-anchor registry floors relevance for the canonical docs of a recognized consumer intent (first vertical: bridge-assets; the CCTP cross-chain-transfers how-to and the Allbridge Soroban bridge audit); searchRepos gains a streaming-payments vertical flagship set (fluxity/sstream; canonical Stellar streaming repos whose descriptions carry no 'streaming payments' tokens).",
		detail:
			"Supplemented chunks are scored with their real stored-embedding cosine on the same scale as the vector pool; no invented relevance; anchor docs are direct-fetched into the pool when the vector stage missed them (the sls-019 inclusion-not-just-ranking principle). Also fixes a JSON-over-escaped regex in the scf-handbook-link golden lock (the expectation could never match any URL; retrieval was already serving stellar.gitbook.io/scf-handbook at rank 1).",
	},
	{
		date: "2026-07-14",
		surfaces: ["api"],
		version: "spec 1.7.23",
		type: "changed",
		summary:
			"Three consumer-reported contract fixes: projects rows gain optional productKind/availability wallet-taxonomy fields (sls-033/#519); /api/builders rejects unsupported query params with 400 + supportedParams, closing the Engine E invalid-accepted class (#521); /api/leaderboard gains a validated type filter (was silently ignored) + per-row types (#524).",
		detail:
			"Wallet productKind (hardware-wallet | mobile-app | browser-extension | web-app | protocol | sdk-kit) + availability serve where curated (null = not-yet-classified, never a negative claim). Unsupported-param rejection is additive-safe (only previously-ignored params now 400). Leaderboard type validates against the projects types enum, filters at the DB layer before ranking.",
	},
	{
		date: "2026-07-14",
		surfaces: ["api", "mcp"],
		version: "spec 1.7.22",
		type: "added",
		summary:
			"sls-055/#533: new 'sdf-org' research source; canonical non-blog stellar.org organizational pages, quotable. Covers the SDF Mandate (current + 2019/2017 historical, incl. the self-funded / pays-taxes structure wording), Terms of Service (incl. the Delaware non-profit corporation wording), Foundation, Team (leadership + board roster), Enterprise Fund (venture-style fund, portfolio totaling over $100m), and the Quarterly Reports index.",
		detail:
			"searchResearch's `source` enum gains 'sdf-org'. The page family is declared once in a CANONICAL_PAGES registry (URL + per-page verbatim signature phrases, verified live 2026-07-13) that drives BOTH the ingester (scripts/ingest-sdf-org.ts: rendered-page text scoped to the page's main element, publishedAt only when the page states a date, e.g. the Terms effective-date line) and a weekly corpus-coverage class guard that reds the health tracker if any family member's page or quotable wording goes missing; the sls-020 security-program pages are folded into the same registry, so the family is guarded as a class rather than patched per query. Corpus rows land with the next research-corpus refresh after deploy.",
	},
	{
		date: "2026-07-14",
		surfaces: ["api-client", "mcp"],
		type: "changed",
		summary:
			"@stellar-light/api-client 1.6.0 (major-minor: the never-populated builder `scfTier` property is REMOVED from generated types, matching the live contract, alongside six spec revisions of new fields: `identity`, `routes`, `venueRole`, status provenance, `llamaSlugs`/`tvlMethodUrl`, funding snapshot deltas, the `type`/`status` filters, and the `security-program` research source) and @stellar-light/scout-mcp 1.1.10 (terse tool descriptions per the sls-051 split, `cap` + `security-program` source enums, scfTier claim removal).",
		detail:
			"If you generated against api-client 1.5.3 (spec 1.7.15-era), regenerate once against 1.6.0 for the 1.7.16→1.7.21 union. The only removal is builder `scfTier` (was empty string on every row since introduction; the live API stopped emitting it in spec 1.7.19 per sls-040/#521).",
	},
	{
		date: "2026-07-13",
		surfaces: ["api", "mcp"],
		version: "spec 1.7.21",
		type: "added",
		summary:
			"sls-020: new `security-program` research source; SDF's bug-bounty / vulnerability-disclosure program status. Covers the 2026-05-07 consolidation into a single HackerOne program (general Stellar Immunefi program deprecated; the OpenZeppelin-on-Stellar Immunefi bounty remains active and separate) and labels the stale stellar.org bug-bounty landing page as superseded for program-status claims.",
		detail:
			"searchResearch's `source` enum gains 'security-program' (records ingested from the live HackerOne program policy via public GraphQL, publishedAt from the policy's own effective date, plus a curated dated supersession record). The scout-mcp source enum also gains the previously-missing 'cap' value; the MCP wrapper was rejecting a filter the live API serves; both MCP changes ride the next npm publish.",
	},
	{
		date: "2026-07-13",
		surfaces: ["api"],
		version: "spec 1.7.21",
		type: "fixed",
		summary:
			"sls-019: exact CAP/SEP identifier queries now retrieve their own document at rank 1 (q=CAP-0038 had ranked its target 23rd), and source-filtered pages no longer serve duplicate chunks of one document while distinct in-source documents exist (q=Asset+Clawback&source=cap had served cap-0035.md 9× in one page). sls-022: the YieldBlox incident record now carries verified facts: event 2026-02-22, completed drain of 61,249,278 XLM + ~1,000,197 USDC (≈$10.2M USD), pool-operator oracle misconfiguration (USTRY/Reflector), ~48M XLM later quarantined (quarantine ≠ recovery), replacing the wrong 'May 2026, attempted & contained, $61M' row.",
		detail:
			"Identifier forms (CAP-38 / cap 0038 / sep#10 / SEP-0024 …) normalize to the canonical slug; the named document is pinned above vector order with relevance floored at 0.9 (the scoreModel note now states exact-identifier matches rank first). If the vector pool misses the named doc it is fetched directly by ID. Source-filtered $vectorSearch surveys a deeper candidate pool BEFORE the source $match and re-trims after it, so the best-chunk-per-document collapse has enough distinct documents to fill a page. Golden eval gains exact-ID rank-1 locks (cap-0021/0038/0058), a no-duplicate-URLs dedup lock, a security-program transition lock, and a YieldBlox incident-facts lock (forbids 'May 2026 attempted' and '$61M' renderings).",
	},
	{
		date: "2026-07-13",
		surfaces: ["api"],
		version: "spec 1.7.20",
		type: "added",
		summary:
			"sls schema wave (all additive): sls-032 #516; project rows gain nullable `routes` (curated route-level bridge evidence: `fromChain`/`toChain`, `direction`, `assets`, `assetRepresentation` canonical|wrapped|bridged|interchain, `mechanism`, `sourceUrl`, `asOf`; null = not curated, NEVER 'no routes'; a Bridge project hit stays discovery-only). sls-035 #517; rows gain nullable `venueRole` (amm | native-orderbook | aggregator-router | trading-ui | wallet-integrated) so a DEX cluster count stops reading as a competitor count. sls-036 #524 residual; getLeaderboard meta gains `dataAsOf` (the repo-index rollup timestamp the served github numbers are as-of; distinct from `generatedAt`). sls-039 #522; rows gain `llamaSlugs` (the mapped DefiLlama identifiers `tvlMethod` refers to) + `tvlMethodUrl` (provider citation URL; the provider page carries the full TVL time series; this API serves the dated current point). sls-044 #520; analyze funding gains `snapshotAsOf`, `previousSnapshot`, `snapshotDelta` (`addedProjects`/`removedProjects` slug lists + `removedReasons` with mechanical codes dedupe | eligibility-reclassification | source-correction | unknown), `deltaBasis`, and an explicit `deltaUnavailable` reason when no comparison exists yet.",
		detail:
			"Response-shape notes: `routes` and `venueRole` are curator-populated (grounded in provider docs with source URL + as-of date); most records serve null, which means UNKNOWN/not-yet-curated, never a negative claim; do not answer canonical-USDC route questions from a bare Bridge project hit (that is the sls-032 finding; quote-time facts like fees/availability are intentionally not encoded). `llamaSlugs`/`tvlMethodUrl` serve the existing enricher mapping (null = not DefiLlama-tracked, matching `tvlUSD` semantics). Funding delta: snapshots persist server-side one-per-set-state (keyed by `projectSetHash`); the first read after this deploy serves `deltaUnavailable` honestly until a second, different set state is observed. First curated data rides the same wave: bridge routes for usdc-swap / allbridge / estrela / CCTP (rubic deliberately not route-encoded; its evidence is chain-level integration, and an aggregator's asset outcome is quote-time), and `venueRole` for the ten clearest DEX-landscape records (soroswap/aquarius/phoenix/sushi/comet = amm, stellarterm/stellarx = trading-ui, lobstr/scopuly = wallet-integrated, stellarbroker = aggregator-router).",
	},
	{
		date: "2026-07-13",
		surfaces: ["api", "mcp", "skill"],
		version: "spec 1.7.19",
		type: "removed",
		summary:
			"sls-040 (upstream #521): removed the always-blank `scfTier` field from /api/builders rows. The source field was never populated (116/116 live profiles empty), so the emitted empty string contradicted the documented contract that SCF-tier data is unsupported; an observable ambiguity a machine consumer could misread as a supported-but-empty signal. Builder rows no longer carry the key at all.",
		detail:
			"getBuilders response rows drop `scfTier` entirely (it was \"\" on every row; no consumer could ever have read a real value from it). The routing guidance is unchanged: SCF-tier/award-track filtering remains unsupported on /api/builders; a project's award history lives on /api/projects/search rows. If person-level SCF tier ever gains a real source it will return as a typed, documented field with provenance, per #521's option 2. The MCP get_builders tool description and the skill API reference now state the removal. Note: an unsupported scfTier QUERY parameter is still silently ignored (no 4xx); explicit unknown-param rejection is tracked separately.",
	},
	{
		date: "2026-07-12",
		surfaces: ["api"],
		type: "added",
		summary:
			"sls-050: rename continuity as structured data. Project rows gain a nullable `identity` block ({currentName, aliases, renamedAt, sourceUrl}) served whenever a record carries former names; alias lookups now rank as exact-name matches in searchProjects (q=vibrant resolves to vesseo with the continuity disclosed, not via invisible synonyms). Additive.",
		detail:
			"Response shape (byte-aligned with the OpenAPI schema): project rows gain an optional nullable `identity` object: `identity.currentName`, `identity.aliases` (array), `identity.renamedAt`, `identity.sourceUrl`; served only when a record carries former names; NO new top-level fields. Search: aliases join the candidate query and name matching (exact alias = exact-name rank). First populated record: vesseo (formerly Vibrant). The general mechanism replaces per-case synonym patches for renames. (Detail corrected 2026-07-13 per consumer report sls-054: the original sentence described internal storage field names, not the served shape.)",
	},
	{
		date: "2026-07-12",
		surfaces: ["api"],
		type: "changed",
		summary:
			"sls-052 + sls-053: x-routing vocabulary curation (repo-health terms on getLeaderboard, SDF-organizational terms on searchResearch, stack+role terms on getBuilders; the three families measured as unrecovered at the 1.7.16 absorb) and the skills directory now derives the SDF catalog from skills.stellar.org/llms.txt (24h cache): superseded `soroban` is gone; `smart-contracts`, `setup-stellar-contracts`, and `agent-browser-webauthn` now listed.",
		detail:
			"x-routing additions are additive curation inside the 1.7.16 structure; descriptions unchanged, capture guards hold. The routing-surface CI check gains the inverse guard sls-052 recommends: each operation's x-routing must cover the vocabulary of the question families it is expected to win. Skills consumers should refresh: the soroban slug no longer appears; smart-contracts is the maintained successor.",
	},
	{
		date: "2026-07-11",
		surfaces: ["api"],
		version: "spec 1.7.16",
		type: "changed",
		summary:
			"sls-051 structural fix: operation descriptions rewritten as terse purpose statements (every one now ≤600 chars; searchProjects was 2,330, searchResearch 2,395), and the routing vocabulary they carried (category/product enumerations, synonym chains, question exemplars) MOVED, not deleted, to a new machine-readable `x-routing` extension on each operation: {purpose, keywords[], useWhen[], notFor[], exampleQuestions[]}. WHY: enumeration-heavy description prose was lexically capturing question families other operations answer (22/122 extended-lane docs-shaped questions ranked searchProjects top-1 at the 1.7.15 absorb), and each prose repair just moved the capture to a new family; 1.7.15 fixed editorial capture and created docs capture. Consumers that cached operation descriptions should re-baseline against 1.7.16; lexical/embedding routers should score `x-routing` as separately-weighted fields rather than concatenating it into the description (convention documented in info.description under 'Routing metadata').",
		detail:
			"17 operations shrank (before→after chars): searchResearch 2395→399, searchProjects 2330→362, getLeaderboard 1551→390, analyzeEcosystem 1510→390, searchRepos 1436→381, getBuilders 1321→353, getClusters 1241→382, getRfps 1174→385, getHackathon 1066→364, getHackathons 1061→384, compareHackathons 928→370, listSkills 890→398, explainRepo 826→370, getStatus 757→309, getPartners 738→393, getSkill 720→369, partnerAssistant 659→374. No parameter or response-shape changes: operation descriptions + the additive x-routing extension only. Guarded in contract CI by scripts/eval/routing-surface-check.ts: asserts every description ≤600 chars and that sls-051's docs-shaped probes ('which Wasm target does the current Stellar CLI build to?' et al.) never rank searchProjects' description as top token-coverage nor ≥0.35 absolute. scout-mcp tool descriptions received the same shrink and ride the next npm publish.",
	},
	{
		date: "2026-07-11",
		surfaces: ["api-client", "mcp"],
		type: "changed",
		summary:
			"@stellar-light/api-client 1.5.3 + @stellar-light/scout-mcp 1.1.9 published: client types regenerated for spec 1.7.15 (status + type filters, meta.warnings, provenance fields statusAsOf/statusSourceUrl/statusBasis + tvlSource/tvlMethod, builder match provenance, rfps rowType, analyze tvl dimension, population digests); MCP search_projects gains the status param and drops the false scfTier claim from get_builders.",
		detail:
			"If you generated against api-client 1.5.1 (spec 1.6.1-era) or 1.5.2, regenerate once; three spec revisions (1.7.13/1.7.14/1.7.15) landed between publishes. All changes additive.",
	},
	{
		date: "2026-07-11",
		surfaces: ["api"],
		version: "spec 1.7.15",
		type: "added",
		summary:
			"sls-041..050 wave (all additive): getBuilders rows carry `match` (matchedFields/matchedProjects/matchedTerms: WHY a skill query hit) + `codeEvidence` (indexed repos owned by the builder that match the query) + meta.matchBasis; getClusters no longer truncates its input at 500 active projects and both it and analyzeEcosystem carry a `meta.population` scope digest (id/totalAvailable/included/truncated; identical ids ⇒ comparable numbers); getStatus sources gain `populationId`; analyze funding gains `projectSetHash` (stable digest of the awarded-project SET; distinguishes amount corrections from membership changes across snapshots); getRfps rows carry a `rowType` discriminator ('rfp' vs synthetic 'scf-round') + counts.syntheticRounds + meta.countBasis (open counts briefs; returned counts rows); searchRepos rows carry `stellarEvidence` (code-verified/sdf-org/curated/mentioned/none: why a repo ranks), scanned-but-proof-'none' repos no longer rank as Stellar-proven, and `codeVerified.isDeployableContract` is pinned false for known platform/SDK/tooling repos (stellar-core, rs-soroban-env, CLI/SDKs, their cdylibs are runtime/fixtures, not deployable products); searchProjects anchorProfile gains `profileState` + meta.anchorProfileBasis (empty capability arrays = unknown, never a negative claim).",
		detail:
			"Data fixes riding the wave: Band award facts aligned to the official SCF record (SCF #16, $60K; the canonical row's unsourced #41/$100K corrected); Bitso anchor profile filled from Bitso's own sources (USDC on/off-ramp over Stellar); Vibrant→Vesseo rename mapped bidirectionally in search synonyms. Regression guards ship in the daily self-audit (band award lock, rfps row/count contract, clusters⇄analyze population parity, stellar-core classification, zero-knowledge ranking evidence, vibrant→vesseo recall).",
	},
	{
		date: "2026-07-11",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Version disambiguation: spec bumped to 1.7.14 with no contract change. Two parallel additive changes (status/TVL provenance fields; type filter + leaderboard metricDefinitions + analyze tvl dimension + repo alias recall) both shipped labeled 1.7.13, so for a window that version string covered two different contracts. 1.7.14 marks the union state so drift CI re-baselines cleanly.",
		detail:
			"No fields or operations change in this bump. If your catalog was generated from 1.7.13, regenerate once against 1.7.14 to be certain you have the union (both changelog entries dated 2026-07-11 describe the two constituent changes).",
	},
	{
		date: "2026-07-11",
		surfaces: ["api"],
		version: "openapi@1.7.13",
		type: "added",
		summary:
			"Contract-honesty batch (sls-025/033/036/038/040): searchProjects gains a real `type` filter (?type=Wallet now filters server-side on types[] membership; it was silently ignored; unknown values 400 with validTypes; echoed in meta.filters.type). analyzeEcosystem gains `dimension=tvl` and serves the TVL rollup the description promised (totalTvlUSD + top10 by tvlUSD, DefiLlama-sourced, asOf-dated; also in dimension=all). getLeaderboard responses carry meta.metricDefinitions defining every served metric (issues = OPEN-issue backlog rollup, issue-only excluding PRs; a backlog snapshot, not activity; activity/lastActivityAt = latest default-branch commit across indexed repos; repoCount = indexed-repo coverage). searchRepos recall: owner-segment and separator-insensitive alias matching (q=progax01, q=stellar8004, q=subquery/stellar-subql-starter now resolve; erc/eip/src-NNNN standards tokens expand to their number), and zero-result pages carry meta.searched (tokens + expansions + fields searched) stating an empty page is NOT evidence of nonexistence. getBuilders descriptions no longer advertise SCF-tier/award-track recruiting (every live scfTier value is empty; the response field remains, explicitly labeled unpopulated).",
		detail:
			"All additive; nothing removed or renamed. New optional response members: searchProjects meta.filters.type; analyze `tvl` block (+ 'tvl' in meta.validDimensions); leaderboard meta.metricDefinitions; searchRepos meta.searched (zero-result responses only). searchRepos ranking: an exact owner/name/path alias match now outranks keyword/semantic neighbors (below curated canonical/flagship floats); other queries rank as before. Consumers that treated q=wallet keyword results as a Wallet-type roster should switch to ?type=Wallet.",
	},
	{
		date: "2026-07-11",
		surfaces: ["api"],
		type: "added",
		summary:
			"Provenance fields on searchProjects rows (sls-023/024/029/031, additive): `statusAsOf` (when the lifecycle label was last asserted, ISO 8601), `statusSourceUrl` (primary evidence URL), `statusBasis` (what KIND of evidence: operator-announcement | site-liveness | onchain-activity | human-verified | source-inherited), `tvlSource` (which source produced tvlUSD, e.g. 'defillama'), `tvlMethod` (how it was computed; inclusion scope for reconciling cross-source differences). Data: DTCC corrected Live → Development (its own announcement says DTC tokenization on Stellar is expected H1 2027; an entity being live is not a live Stellar deployment); Band + Lightecho oracles gain supportedNetworks from primary evidence (Stellar-docs-listed mainnet contract + Band's own Soroban repo; Lightecho's README mainnet contract).",
		detail:
			"All five fields are optional/nullable and null on legacy rows; zero writes to existing data; curation and the TVL enricher populate them going forward. Semantic-fallback rows also now carry tvlUSD/tvlAsOf (they were silently null on that path). Consumers should read a bare status as source-relative and undated; statusBasis 'operator-announcement' can describe PLANS (like DTCC's H1-2027 target), so pair it with statusAsOf and the description before claiming a live deployment. Cite TVL as '<tvlSource> as of <tvlAsOf>'; concurrent sources legitimately differ by pricing time and inclusion scope.",
	},
	{
		date: "2026-07-11",
		surfaces: ["api"],
		type: "added",
		summary:
			"searchProjects intent upgrades (spec 1.7.12): new `status` filter (the 81-record Inactive corpus is now reachable: ?status=Inactive); unknown query params are no longer silently ignored (meta.warnings names them and points at the supported set); 'X vs Y' comparison queries guarantee BOTH named subjects in results; TVL-superlative queries ('highest tvl') admit and rank the actual tvlUSD leaders; negated prose ('non-custodial') no longer matches the positive intent ('custody'). Research: recency-intent queries ('latest/recent/current…') rank by dated freshness; evergreen-doc scoring no longer serves a 2024 protocol section for 'latest soroban release'.",
		detail:
			"All additive; nothing removed or renamed. meta.warnings is a new optional string[] on searchProjects responses; meta.filters gains `status` (echoed, null when absent). Ranking changes are query-intent-scoped: plain topical queries rank exactly as before; only vs/tvl/recency/negation intents change. Consumers that guessed unsupported params (country/sep/network) now get an explicit warning instead of silently-unfiltered results; put those terms in q (structured coverage is matched from query text).",
	},
	{
		date: "2026-07-10",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Liveness wave: 38 provably-defunct projects flipped Live → Inactive (each individually researched with positive evidence: shutdown notices, parked/unregistered domains, abandoned footprints, recorded on the row as lifecycle.note, e.g. Whalestack wound down to a BTCPay redirect; nTokens discontinued the BRL anchor; Lumenaut's inflation pool ended with Protocol 12). 13 records whose PRODUCT is alive got their dead recorded URL repointed (stellarbeat → OBSRVR Radar, fastbuka → Choppaddi rebrand, afriex, xycloans, arst…). chainatlas merged into chainsatlas (duplicate).",
		detail:
			"Directory truth change only; no shape change. Live count 871 → 832. Inactive records stay name-searchable (heavily down-ranked) and now explain themselves via lifecycle.note; they drop out of active listings, leaderboard, clusters and funding aggregates. Methodology + full evidence table: the liveness triage in our changelog-linked improvements notes.",
	},
	{
		date: "2026-07-10",
		surfaces: ["api-client"],
		version: "api-client@1.5.1",
		type: "fixed",
		summary:
			"Types catch up to openapi 1.7.9-1.7.11: matchMode union gains 'semantic', meta.counts gains optional `semantic`. Consumers on 1.5.0 narrowing matchMode exhaustively hit an unknown value at runtime when the API serves a semantic-fallback page; update to 1.5.1.",
		detail:
			"Generated-types-only release; no runtime behavior change in the client.",
	},
	{
		date: "2026-07-10",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Duplicate project records merged (12 pairs, e.g. stellar-expert/stellarexpert, soroban-pulse/sorobanpulse, coins-ph/coinsph): each pair was ONE project split across an SCF-funded record and a lumenloop-enriched record, splitting funding/description/repos between rows. The canonical record now carries the complete facts; the duplicate stays name-searchable as a lineage shadow (canonicalSlug → canonical, status Inactive, lifecycle.note explains). No records deleted; no shape change.",
		detail:
			"Consumers resolving a shadow should follow its canonicalSlug pointer for funding/status/repos. Aggregates (analyze funding, clusters, leaderboard) already exclude Inactive rows, so per-project stats stop double/under-counting. Repo enrichment now links repos only to canonical records.",
	},
	{
		date: "2026-07-10",
		surfaces: ["api"],
		version: "openapi@1.7.11",
		type: "changed",
		summary:
			"searchResearch title-match refinement: a query naming a record's protocol field exactly (q='hiyield audit') now counts as a FULL title match; previously the generic token 'audit' gave the named record and an off-protocol audit the same boost, and the wrong record kept #1 on a 0.01 cosine edge (1.7.10 live-verify residual).",
		detail:
			"Ranking-order change only; no shape change. Unit test pins the real-world case (both titles contain 'Audit Report', only the protocol field discriminates).",
	},
	{
		date: "2026-07-10",
		surfaces: ["api"],
		version: "openapi@1.7.10",
		type: "changed",
		summary:
			"searchResearch ranking overhaul (audit R2, worst cell at 12%): dated meeting recaps (developers.stellar.org/meetings/YYYY/MM/DD) no longer ride dev-docs' canonical authority + evergreen freshness; they now score as meeting-notes (authority 0.5) with their URL date as freshness, so a one-line recap can't outrank the CAP/doc it mentions. Crawl-artifact rows (author archives, pagination mirrors) are dropped at serve time and pruned from the corpus. Exact-duplicate content mirrored across URLs collapses to one row. A title-match signal now feeds relevance ('Install the CLI' ranks top for q=install stellar cli; named-protocol audit lookups match the protocol field). Deeper candidate pool (8×) so 'best chunk per document' actually yields distinct documents.",
		detail:
			"Also ingest-side (lands with the next corpus refresh): CAP/SEP titles read the preamble Title: field first (cap-0066/sep-0020 carried mid-document body fragments as titles); dev-docs rows get publishedAt from the pages' own 'Last updated on' footer (was null on 100% of rows). Ranking-order change only: response shape unchanged; meeting rows now serialize their URL-derived publishedAt instead of null.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.9",
		type: "changed",
		summary:
			'Semantic-fallback honesty on searchProjects (audit R1): when NO keyword tier matches and results come from the vector fallback, meta.matchMode now says `semantic` (new enum value) with an honest matchModeLabel; previously it claimed `strict`/`majority` ("all keywords matched") over pure similarity guesses. Semantic rows\' confidence is now computed from the ABSOLUTE cosine band and hard-capped below `high` (max 0.7 / medium); the top fallback guess no longer reads 0.9+ "high". meta.counts gains `semantic` (rows on this page served by the fallback).',
		detail:
			"Why: an agent consuming a confident wrong answer is worse off than with an empty set. Keyword-matched rows are unchanged. Additive/labeling change: no rows removed, ranking order unchanged (semantic adds still append below keyword hits). Consumers pinning matchMode enums should add `semantic`.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.8",
		type: "added",
		summary:
			"F7+F8 (audit root #8): cross-lane hints; empty or weak-match responses on searchProjects/searchRepos/searchResearch/getPartners now carry meta.hints pointing at the lane that answers ('code → /api/repos/search', 'providers → /api/partners'…); superlative queries ('biggest dex') get meta.superlativeNote stating result order is NOT a size/usage ranking; Project rows gain tvlUSD/tvlAsOf (DefiLlama, weekly refresh; null = not tracked, never zero).",
		detail:
			"Also: single-word camelCase known-item queries fixed (q=DeRisk missed the record named DeRisk; the raw joined form now participates alongside the split tokens; Engine A run-1 catch). Hints appear ONLY on empty/relaxed-tier responses; healthy strict results are unchanged.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.7",
		type: "changed",
		summary:
			"searchRepos ranking: Stellar evidence now ranks ABOVE raw keyword score (3-tier: code-verified/SDF/canonical > stellar-mentioned incl. README > no evidence); org-swept other-chain repos no longer beat code-verified Stellar repos on niche verticals. Repo owner is now searchable (q=allbridge reaches allbridge-io/*). explainRepo gains an honesty guard: an unmapped question whose best search hit shares no query token returns the no-route response with nearest candidates as alternateRepos, instead of confidently explaining a lexical-noise repo.",
		detail:
			"Ranking-order change only: response shapes unchanged; no operation description text changed. Values re-rank immediately; 3 unit tests pin the policy.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.6",
		type: "added",
		summary:
			"searchResearch gains the `cap` source: Core Advancement Proposals (stellar-protocol/core) join the corpus at SEP-tier authority, closing the audit's biggest protocol-lane gap (CAP-number queries previously fell through to meeting-notes junk). Dev-docs ingestion also extended: the page cap no longer truncates ~400 reference pages (tokens/asset-issuance, validators, learn), and author/pagination junk URLs are excluded at the source.",
		detail:
			"New corpus content lands with the next scheduled refresh-research-corpus run. cap chunks are evergreen (no freshness decay), authority 1.0, filterable via ?source=cap.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.5",
		type: "fixed",
		summary:
			"getRfps: an SCF round in Submission phase is now served as a first-class OPEN row (id scf-round-N, category scf, links to the handbook + application page); previously the live open-round fact existed only in meta.scfRound while every idea row read closed, so row-reading agents concluded no funding was open (observed in a live Raven session, reported by Emir/SDF).",
		detail:
			"Additive row, appears under status=open and default listings while a round is accepting submissions; disappears when the window closes. Daily self-audit now asserts the phase⇔row contract in both directions.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.4",
		type: "fixed",
		summary:
			"searchProjects semantic lane (F3, audit root #3): semantic-augmented rows now serialize `types` and `prominence` (previously always []/null; a projection bug); zero-keyword-hit queries (misspellings, slug forms) get a semantic RESCUE pass at a lower similarity floor instead of a dead total:0; keyword confidence now discriminates by match completeness (was a uniform ~0.97 across a page).",
		detail:
			"Rescue results are flagged by the existing meta.semantic; the calibrated 0.68 floor still guards augmentation on top of keyword results. Confidence values shift for partial matches (2-of-3 tokens now reads lower than a full match); consumers sorting by confidence get honest ordering.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.3",
		type: "fixed",
		summary:
			"Search lexical core (F2, audit root #2): iterative stemming (donations/donate, savings/save, charities/charity now co-retrieve), currency NAMES map to stored codes ('kenyan shilling' → KES rows), relaxed match tiers must keep the intent-bearing rare token (generic verbs like buy/get/send can no longer be the only match; 'peruvian sol' no longer floods on 'sol'), repo symbol search handles digit-boundary identifiers (groth16, secp256r1, ed25519, ScVal). Builders: 'south america'/'central america' location umbrellas.",
		detail:
			"Values/recall only, no shape changes. matchMode semantics unchanged except loose-1/majority additionally require an anchor-token hit; all-generic queries behave as before.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.2",
		type: "fixed",
		summary:
			"searchProjects recall (F1, full-surface audit root #1): a record's `types` and `coverage.seps` now drive candidate INCLUSION, not just ranking; type-browse queries ('social impact projects', 'education', 'decentralized exchange') and SEP queries ('sep-24 anchors') retrieve records whose prose never says those words. getBuilders: `q` now matches githubUsername, and location accepts common non-English spellings (brasil, méxico).",
		detail:
			"The audit measured type-name retrievability at 3/15 (Social Impact) to 63/141 (SDK) because select fields were excluded from the candidate query; they now join via exact-membership clauses driven by the intent-type map (new browse vocabulary: exchange, education, analytics, dashboard, security, impact, ai, infrastructure). Additive recall only; existing results keep their ranking.",
	},
	{
		date: "2026-07-09",
		surfaces: ["skill"],
		type: "fixed",
		summary:
			"Scout skill api-reference caught up to the OpenAPI 1.7.x surface (stellar-scout#8): getPartners now documents the `ramps` filter and the typed Partner row (rampTypes/seps/assets/freshness/trust/verified); explainRepo and searchRepos document the full codeVerified block (symbols, sdkCapabilities, mainnetContractId) and the code-depth term in repoScore.",
		detail:
			"Skill prose is bundled by downstream agents as runtime guidance, so it lagging the spec meant agents missed callable capabilities. Synced to the Stellar-Light/stellar-scout mirror in the same change.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.1",
		type: "changed",
		summary:
			"searchResearch results are now trust-ranked and deduplicated: one best chunk per document, ordered by the confidence signal (relevance + freshness + authority) instead of raw retrieval score. Duplicate chunks of a single post no longer crowd the top-K, and semantically-close but stale docs (e.g. a 2022 never-productionized research protocol) no longer outrank current sources on consumer-intent queries.",
		detail:
			"Motivating case: 'bridge assets from EVM to Stellar' returned Starbridge (2022) chunks twice while CCTP/Allbridge content sat below the fold; now the top-K carries the Allbridge/Spectra/Tricorn bridge audits + CCTP-bearing integration docs. Response shape unchanged (raw `score` still returned per row); only ordering and per-document dedupe changed. Golden eval: 21/21 pre-existing research questions unchanged, new bridge-evm-to-stellar case added.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api"],
		version: "openapi@1.7.0",
		type: "changed",
		summary:
			"Spec info.version bumped 1.6.1 → 1.7.0, covering the 2026-07-08/09 contract additions that shipped under an unchanged version: codeVerified.symbols/sdkCapabilities/mainnetContractId, Project.canonicalSlug/lifecycle/anchorProfile, typed Partner/PartnersResponse, and the getPartners `ramps` filter.",
		detail:
			"Going forward info.version bumps with every observable contract change (including description-only changes), so downstream catalogs can use it as a staleness signal instead of diffing the whole document.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api", "api-client"],
		type: "fixed",
		summary:
			"getPartners gains a real `ramps` filter (`on-ramp` / `off-ramp`, comma-separated to require both; unknown values 400 with `validRamps`). CORRECTION: a fix-verification note on the public tracker cited `?ramps=on-ramp` as a probe before this param existed; the endpoint silently ignored it and returned the unfiltered set. The advertised contract is now the implemented contract.",
		detail:
			"Filters on the structured Partners.rampTypes capability field (the same data the `q` relevance scorer already weighted). meta.filters echoes `ramps`; meta.validRamps lists accepted values. Corridor lookups compose: ramps=on-ramp&q=mexico.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api-client"],
		version: "@stellar-light/api-client@1.5.0",
		type: "added",
		summary:
			"api-client 1.5.0 published: regenerated types for spec 1.6.1; codeVerified gains `symbols`, `sdkCapabilities`, `mainnetContractId`; Project gains `canonicalSlug`, `lifecycle`, restored `anchorProfile`; partners responses are now fully typed (Partner/PartnersResponse schemas).",
		detail:
			"Registry-verified: the published d.ts carries the new codeVerified fields. Consumers on 1.4.x see the new response fields as untyped extras; upgrade for autocomplete/type-safety on code-facts data.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api", "api-client"],
		type: "fixed",
		summary:
			"codeDepth accuracy: tiered Stellar-path file selection fixes monorepo dilution for JS/TS repos (multi-chain SDKs/wallets whose Stellar integration files were displaced by bigger non-Stellar files now score on their actual Stellar code), and Rust workspace breadth now scales with evidenced-deep crates instead of raw declared-crate count (stub Cargo.toml padding no longer inflates depth).",
		detail:
			"Affected JS repos re-score on their next scan wave (multi-chain SDK/wallet monorepos; previously under-scored). No shape changes; values only. Answer-key gate now 12 JS deep + 14 shallow labels, margin 0.110.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api", "api-client"],
		type: "changed",
		summary:
			"codeDepth for JS/TS dapps is now the calibrated jsDepth, not a flat 0.3. A repo's `codeVerified.codeDepth` now separates real Stellar integration (wallets, dapps, SDKs; 0.5-1.0) from boilerplate/templates (≤0.3) for js-sdk repos, using the same 0-1 scale as Rust contracts. Grounded in a 29-label adversarially-verified answer key + CI gate.",
		detail:
			"Only js-sdk-proof repos with actual JS sources are re-scored; Rust contracts, other-language SDKs, and non-code repos are unchanged. sdkCapabilities carries the underlying evidence. Populated as scan waves reach non-Rust repos (was uniformly 0.3 before).",
	},
	{
		date: "2026-07-09",
		surfaces: ["api", "api-client"],
		type: "added",
		summary:
			"JS/TS code facts (gist gap 1, phase 1): searchRepos + explainRepo codeVerified gains `sdkCapabilities`: Stellar SDK capability tags detected in a repo's actual JS/TS sources (tx-building, signing, soroban-rpc, sep10-auth, sep24-ramp, wallet-kit, passkey, …), and `symbols` now covers JS/TS exported surfaces when a repo has no Rust.",
		detail:
			"The dapp-depth fact set: 'real wallet integration vs boilerplate' is legible from which SDK calls appear. Closed tag enum; [] = not yet scanned post-2026-07-09 or no JS sources (scan-dated, not a negative). Scoring for non-Rust repos deliberately stays flat until a JS answer key is mined; these are facts, not judgments. Populated by scan waves.",
	},
	{
		date: "2026-07-09",
		surfaces: ["api", "api-client"],
		type: "fixed",
		summary:
			"Spec correction: `codeVerified.mainnetContractId` was mis-nested in the explainRepo response (a stray property under `content` instead of inside the schema; caught by spectral) and MISSING from the Repo component entirely. Now correctly placed in both; snapshot + client types regenerated.",
		detail:
			"No behavioral change to the live API: the served field was always correct; only the spec's description of it was wrong. Downstream catalogs regenerating from the spec pick up Repo.codeVerified.mainnetContractId as documented.",
	},
	{
		date: "2026-07-08",
		surfaces: ["api", "api-client"],
		type: "added",
		summary:
			"searchRepos codeVerified gains `mainnetContractId`; a README-claimed contract id the scanner VERIFIED to exist on Stellar mainnet (stellar.expert echo-check). Unfakeable deployment evidence: an address string is cheap, a live contract isn't. Verified deployment also weighs ~3x a bare address mention in codeDepth.",
		detail:
			"Populated by scan waves (fail-open: network problems never penalize; the response must echo the requested id, so garbage/empty ids can't false-verify). Null = no verified address, NOT 'not deployed'. Also part of scorer v3: sampling-aware breadth gate + education/demo example markers; the ground-truth answer key grew 20 → 66 verified labels (57 gating + 9 frontier) via a 111-agent adversarially-verified label-mining pass.",
	},
	{
		date: "2026-07-08",
		surfaces: ["api", "api-client"],
		type: "added",
		summary:
			"searchRepos results gain `codeVerified.symbols`; the public code-symbol surface (pub fn/struct/enum/trait names) extracted from each repo's scanned Rust sources. Search also MATCHES on them: 'escrow' now retrieves a repo whose code defines release_escrow/EscrowContract even if its README never says the word (weighted between name/topic and description hits).",
		detail:
			"Closes the structure≠semantics gap: the index knew a repo HAS a deployable contract, not WHAT it implements. Symbols are extracted offline from the same fetched sources the codeDepth scan reads (pub items only, plumbing names filtered, capped 60/repo, top 20 exposed), populated by scan waves; repos scanned before 2026-07-08 carry [] until rescanned. Empty symbols on a scanned repo is 'not yet rescanned', NOT 'no public API'.",
	},
	{
		date: "2026-07-08",
		surfaces: ["api", "api-client"],
		type: "added",
		summary:
			"Contract-as-code guarantee: the OpenAPI spec is now a committed snapshot (specs/openapi.json) and @stellar-light/api-client types are GENERATED from it; CI blocks any contract change that isn't announced in this changelog. Consumers can rely on: every schema/param/op change appears here, same release.",
	},
	{
		date: "2026-07-08",
		surfaces: ["mcp"],
		version: "@stellar-light/scout-mcp@1.1.8",
		type: "changed",
		summary:
			"get_partners `q` param description corrected: q is relevance-ranked by structured capability fit (assets/ramps/SEPs/country/services/region), not a literal name+description keyword search; the old text under-sold capability queries like 'USDC off-ramp Mexico'.",
	},
	{
		date: "2026-07-08",
		surfaces: ["api", "api-client"],
		type: "fixed",
		summary:
			"OpenAPI spec under-documented the live contract. CORRECTION: `Project.anchorProfile` was wrongly removed from the spec as 'never-implemented' (it IS served on Anchor-typed searchProjects rows and is now load-bearing for ramp queries); re-documented, plus `Project.canonicalSlug`, `Project.lifecycle`, and a full `Partner` component for getPartners (previously spec'd as a bare untyped object).",
		detail:
			"anchorProfile is the integration-oriented ramp profile joined from the partner directory ({slug,country,regions,assets,seps,rampTypes,asOf,url}; seps [] + non-empty rampTypes = proprietary ramp API rather than SEP-6/24). canonicalSlug = duplicate-lineage pointer; lifecycle = historical-archive context. The new Partner component documents all 31 live row fields incl. the system-computed `verified`/`trust`/`freshness` objects. Downstream catalogs generated from the spec (e.g. schema-drift detectors) should see this as ADDITIVE schema drift only; no ops/params/routing text changed. Prevention: the daily api-drift guard now asserts live-response field coverage (every field a live row serves must be documented in its spec component), so under-documentation is caught by our CI before any consumer's drift detector.",
	},
	{
		date: "2026-07-08",
		surfaces: ["api", "mcp", "api-client"],
		type: "fixed",
		summary:
			"searchProjects now retrieves on STRUCTURED truth, not just prose. A record's `types` and curated `coverage` (countries/currencies/SEPs) are searchable + drive INCLUSION, so a generic 'Mexico on-ramp MXN' query surfaces Etherfuse (coverage MXN/Mexico; prose about Stablebonds) and 'DEX AMM swap liquidity pool' surfaces Sushi (type=DEX; desc says 'liquidity provision', not 'pool') (sls-018, sls-019).",
		detail:
			"Root cause: the candidate query + scoring read only name/description/category, so structured coverage, the exact fields built for corridor queries, was invisible to search, and a strict-AND near-miss dropped a category match for lacking one prose word. Fix (src/lib/project-search-match.ts, unit-tested): coverage values (+ implied anchor/ramp vocabulary for any covered record) and types/supportedNetworks fold into the searchable haystack; a project that IS the queried category or whose coverage serves a queried country/currency is admitted one match-tier looser (structured truth > one extra word); a corridor coverage hit under ramp intent bypasses the tier entirely. Precision-gated: the corridor bypass fires only on ramp/anchor intent + a literal coverage-value match, so topic queries don't over-recall. New known-item recall guard in the daily self-audit (scripts/self-audit.ts) asserts Etherfuse/Sushi/Soroswap stay retrievable; the class, not just the two instances.",
	},
	{
		date: "2026-07-08",
		surfaces: ["api", "api-client"],
		version: "@stellar-light/api-client@1.4.0",
		type: "added",
		summary:
			"searchProjects results now carry structured `coverage` {countries, currencies, seps, asOf} for Anchor-typed projects (sls-012) and `supportedNetworks` [] (sls-017); corridor/chain questions become filterable + dated instead of prose-mined. getHackathon detail adds `prizeTiers` [] {place, rank, amountUSD, asset} parsed from the prize prose (sls-016).",
		detail:
			"coverage is synced from the matching partner record (SEPs/currencies/country), null for non-anchors; ~16 anchor projects populated (e.g. bitso → MXN/BRL/ARS/COP/USD, mykobo → SEP-6/24/31·EUR). supportedNetworks distinguishes a multichain wallet's omission from a negative (LOBSTR = [stellar, xrpl]). prizeTiers joins to winners via placementRank (empty when a hackathon has no itemized split). OpenAPI Project schema reconciled: the never-implemented `anchorProfile` field was removed in favor of the real `coverage`/`supportedNetworks`. api-client 1.4.0 regenerated from the live spec.",
	},
	{
		date: "2026-07-08",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"getPartners and getBuilders free-text `q` are relevance-matched, not strict all-token substring. getPartners routes `q` through the shared matchmaker scorer (weighted by assets/ramps/SEPs/country/region); 'USDC off-ramp' in LatAm went 1 → 6 results. getBuilders `q` gains synonym + singular/plural stem expansion (payments ↔ boleto/PIX/remittance) (sls-010).",
		detail:
			"Found by dogfooding our own MCP tools with natural questions: the list endpoints used tokens.every(hay.includes) so adding keywords returned FEWER results, and structured capability fields never counted. getPartners now reuses scorePartners (the concierge engine); a latent region bug where 'usd' inside 'USDC' mis-gated queries to North-America was fixed with word-boundary matching (regression-tested). getBuilders q=payments in Brazil went 1 → 2. Ranking-only change; no param/shape changes.",
	},
	{
		date: "2026-07-06",
		surfaces: ["api"],
		version: "openapi 1.6.1",
		type: "fixed",
		summary:
			"sls-014: getRfps meta.scfRound is now LIVE (6h revalidate from communityfund.stellar.org/awards' embedded award_rounds payload); no more stale-at-birth round state. sls-015: searchProjects description scopes its product name-drops to directory facts (editorial/analysis content belongs to content platforms).",
		detail:
			"scfRound previously shipped as a hand-curated constant that asserted 'no round confirmed open' while the cited source showed SCF #45 in Submission (sls-014). It now parses the awards page's structured round data (roundNumber/phase/submission deadline) on a 6-hour revalidate, adds currentPhase + roundsInProgress + source:'live'|'unavailable', and enforces the invariant: on fetch failure the note says the live check failed and points at verifyAt; it never asserts a negative. sls-015: the searchProjects operation description's named-product mentions (Etherfuse Stablebonds, Soroswap, explorers) are now explicitly bounded to directory facts, per the finding that agents read them as routing claims for editorial questions. DESCRIPTION CHANGE: downstream routing catalogs should re-baseline after ingesting (the change was requested by the downstream eval itself).",
	},
	{
		date: "2026-07-06",
		surfaces: ["api"],
		version: "openapi 1.6.0",
		type: "changed",
		summary:
			"getPartners default results now pass a directory quality bar (tagline + contact path, non-archived) with the pilot cohort sorted first; new all=1 param returns the unfiltered set. New `pilot` boolean on partner entries.",
		detail:
			"The partner directory default view now shows only complete, non-archived profiles; most seeded rows were placeholder-thin (no tagline) and read as noise to consumers. Pass all=1 for every published partner (the previous behavior). Sort is pilot-first, then freshness. Additive param + response field; the getPartners operation DESCRIPTION is unchanged (routing-neutral for downstream catalogs; only the default result set is curated, a data-quality improvement). Archived (owner-confirmed dead) partners stay reachable at /api/partners/{slug} with freshness.status=archived.",
	},
	{
		date: "2026-07-06",
		surfaces: ["api"],
		version: "openapi 1.5.0",
		type: "added",
		summary:
			"codeVerified block on repos: code-truth from analyzing each repo's ACTUAL source (stellarProof, codeDepth, deployable-contract, soroban-sdk version status). The discriminator between a popular repo and real, current, deep Soroban code.",
		detail:
			"search_repos results and explain_repo now carry a codeVerified object: stellarProof (how we know it's Stellar: cargo-sdk/contract-macros/lang-sdk/js-sdk/stellar-toml), codeDepth (0-1 substance of the contract logic, not stars), isDeployableContract (Cargo cdylib), sorobanSdkVersion + versionStatus (current/supported/deprecated/unknown vs the latest protocol). Derived by scanning the repo's Cargo.toml + source through a shared, tested pipeline; codeDepth also feeds repoScore so code-verified deep contracts outrank starred-but-shallow ones. null until a repo is code-scanned (honest: we never claim verification we haven't done). ADDITIVE + routing-neutral: new response fields only, no operation added/removed, no operation-description changes.",
	},
	{
		date: "2026-07-05",
		surfaces: ["api"],
		version: "openapi 1.4.5",
		type: "fixed",
		summary:
			"Data-quality fixes from an adversarial recheck of the sls-* feedback items: hackathon winner ranking (i18n placement parsing), name-search over-fire, blog chunk hygiene, funding count basis, and JSON errors on the skill-detail route.",
		detail:
			"sls-005: placementRank now parses Spanish ordinals + emoji medals and reads the award title, so LatAm/emoji hackathons rank correctly and genuine flat-pool events honestly report winnersRanked=false (was wrong in both directions). sls-009: only an EXACT name/slug match dominates authority now; prefix/whole-word matches drop to a late tiebreaker, so a generic query like 'swap' no longer ranks a 0-prominence 'SwapX' above flagship Soroswap. sls-006: SDF-blog nav/footer boilerplate is stripped at ingest and metadata/related-post stubs are dropped, so retrieval returns article prose not chrome (re-crawl pending). sls-013: countBasis now states byRound[].count is per-round membership (non-additive). sls-011: /api/projects/search meta carries scfCountBasis where the SCF numbers appear. sls-004: /api/skills/{slug} is force-dynamic (GET still CDN-cached via headers) so non-GET returns JSON 405, not a plaintext Vercel error. Schema-only/additive + behavior fixes; no operation-description changes (routing-neutral).",
	},
	{
		date: "2026-07-04",
		surfaces: ["api"],
		version: "openapi 1.4.4",
		type: "changed",
		summary:
			"searchResearch description trim (routing hygiene): the 1.4.0 'Soroban security practice' phrasing ('vulnerability classes auditors find', 'audit findings') was lexically strong enough to capture how-to/checklist questions that belong to the ecosystem SKILLS lane in downstream routers. Reworded to 'Soroban security incidents: reentrancy, soroban-sdk advisories/CVEs, denial-of-service'; topical coverage kept, tutorial-shaped phrasing removed.",
		detail:
			"Measured on the lexical spec-routing eval before shipping: the stolen skills case routes back to its skill (skills lane restored to its floor) with ZERO scout top-1 losses; all 1.4.0 routing gains hold (legacy 232/338). Downstream catalogs that gate on routing baselines: after ingesting, the only remaining swing vs a 2026-07-03 baseline is the +10 legacy improvement; re-baseline upward.",
	},
	{
		date: "2026-07-03",
		surfaces: ["api"],
		version: "openapi 1.4.3",
		type: "added",
		summary:
			"Anchor corridor data goes structured (sls-012): Anchor-typed rows in `/api/projects/search` now carry `anchorProfile`: country, regions, asset codes, supported SEPs, ramp types, and an asOf date, joined from the partner directory's stellar.toml enrichment. 'Which anchors serve corridor X→Y' becomes filterable, dated evidence instead of prose-mining shortDescriptions.",
		detail:
			"Single source of truth: the data lives on partner records (already exposed at /api/partners) and is joined by normalized name at read time; null when no partner record matches. Cite anchorProfile.asOf as the coverage as-of date.",
	},
	{
		date: "2026-07-03",
		surfaces: ["api"],
		version: "openapi 1.4.2",
		type: "fixed",
		summary:
			"SCF funding data made reconcilable (sls-011/013): `/api/projects/search` rows gain `scfAwardedRounds` (e.g. [2, 17, 22]; rounds are authoritative; dollar totals are in-house reconstructions and can differ between aggregators, reconcile on rounds). `/api/analyze` funding dimension: `byRound` now actually populates (read the wrong field name since launch), amounts apportioned equally across a project's rounds instead of double-counted, `postHackathonStatusFunnel` scoped to hackathon-linked projects (was counting all 890 projects as Unknown via an unselected field), and the block gains `computedAt` + `methodologyVersion` + `countBasis` so metric swings are explainable.",
		detail:
			"countBasis states it explicitly: we count distinct PROJECTS (SDF's site counters count SUBMISSIONS; totals differ by design), and SCF doesn't publish per-award amounts for all rounds, so no cumulative dollar figure is official. Present computedAt alongside any quoted total.",
	},
	{
		date: "2026-07-03",
		surfaces: ["api"],
		version: "openapi 1.4.1",
		type: "changed",
		summary:
			"Four consumer-reported fixes (sls-007/009/010 + repo-search hygiene): `/api/projects/search` now ranks exact/prefix/whole-word NAME matches above all authority signals (q='Blend' returns Blend first, not a higher-authority keyword match); `/api/builders` `location` accepts region umbrellas (Latin America/LatAm, Africa, Asia, Europe → expanded to the country values profiles carry); `/api/rfps` meta gains `scfRound` (currentRound, lastConfirmedRound, submissionWindow, asOf, verifyAt; curated, null when unconfirmed rather than guessed); repo-search term matching moves to two-sided word boundaries (kills mid-word substring noise).",
		detail:
			"Name-lookup is the standard directory contract: exact=3/prefix=2/whole-word=1 dominates prominence/SCF authority in the keyword path. scfRound fields are curated because SCF publishes no machine-readable round feed; always present asOf with round answers. All changes additive or ranking-behavior only; no fields removed.",
	},
	{
		date: "2026-07-03",
		surfaces: ["api"],
		type: "changed",
		summary:
			"`/api/projects/search` region-umbrella synonyms: queries with 'LatAm' now also match records described with country vocabulary (Brazil, Mexico, Argentina, Colombia, Chile, Peru); likewise 'Africa', 'Asia', 'Europe'. 'LatAm asset issuers' now surfaces PagFinance/CashAbroad-class projects whose records name countries, not regions.",
		detail:
			"Search behavior only: no paths, params, response shapes, or operation descriptions changed. Prompted by a live agent query that missed country-described projects on a region-worded question.",
	},
	{
		date: "2026-07-03",
		surfaces: ["api"],
		version: "openapi 1.4.0",
		type: "changed",
		summary:
			"Routing-guidance enrichment round 2 (info.version → 1.4.0): seven discovery operations' descriptions gained real-user topic vocabulary; searchResearch (SCF application process/Instawards/review timeline, Soroban security practice: reentrancy/CVEs/DoS classes, ecosystem history: Protocol 20 launch/XLM supply/UNHCR/Enterprise Fund, asset listing, contract verification), searchProjects (wallets/anchors/NFT marketplaces/perps/explorers/market map), searchRepos (streaming payments, ZK verifiers, passkey smart wallets, SDK/CLI versions, OZ RWA), getRfps (current-round + closed-RFP checks), getBuilders (by region/stack), getClusters (market-map/whitespace), analyzeEcosystem (TVL rollups).",
		detail:
			"Description text only: no paths, params, or response shapes changed. Measured on the lexical spec-routing eval: scout top-1 53.7%→66.3% (legacy lane) and 72%→84% (real-user lane, top-3 100%), overall +10 cases, zero hard per-case regressions (every strict flip is a case whose accepted-services set already includes scout). Downstream catalogs that gate on routing baselines should re-baseline after ingesting.",
	},
	{
		date: "2026-07-03",
		surfaces: ["api"],
		version: "openapi 1.3.3",
		type: "added",
		summary:
			"Three consumer-reported contract fixes: `/api/hackathons/{slug}` gains `winnersRanked` (true = winners array is placement-sorted; false = tier-labeled winners, array order meaningless; placementRank is the only ordering signal); `/api/projects/search` rows gain `scfAmountStatus` ('undisclosed' = award confirmed but amount unpublished, vs 'disclosed'/null; stop guessing on null amounts); and method misuse on every public endpoint now answers a JSON 405 with an Allow header instead of an empty non-JSON body.",
		detail:
			"Addresses downstream integration findings sls-002 (ambiguous null SCF amounts), sls-004 (non-JSON error responses), and sls-005 (tier winner arrays read as rankings). All additive.",
	},
	{
		date: "2026-07-03",
		surfaces: ["api", "mcp"],
		version: "openapi 1.3.2",
		type: "added",
		summary:
			"Dated freshness on answer surfaces: `/api/repos/explain` now returns `repoMeta` (lastCommitAt, stars, isArchived, repoScoreLabel of the routed repo) so grounded answers carry an as-of date; `/api/projects/search` rows gain `lastActivityAt` (most recent commit across the project's own repos) and each inline repo ref now includes `lastCommitAt`. Also: scout-mcp's search_research `source` enum adds the missing 'incident' value (MCP ⇄ API parity).",
		detail:
			"Attach repoMeta.lastCommitAt / lastActivityAt as the as-of date when citing answers instead of asserting undated facts. All changes additive: no field removed or renamed.",
	},
	{
		date: "2026-07-02",
		surfaces: ["api"],
		version: "openapi 1.3.1",
		type: "added",
		summary:
			"`/api/projects/search` results now carry `builtBy`: the organization/entity behind each project ('who built LOBSTR?' → Ultra Stellar; Soroswap → Paltalabs), null when no org is linked. Also: the `status` enum gains 'Inactive' (defunct/archived projects stay name-searchable but are heavily down-ranked and excluded from the leaderboard/directory, e.g. Keybase).",
		detail:
			"Attribution is resolved from the curated entities collection (one org per project). Sort/present with builtBy for 'who is behind X' questions instead of guessing from project descriptions.",
	},
	{
		date: "2026-07-02",
		surfaces: ["api"],
		version: "openapi 1.3.0",
		type: "changed",
		summary:
			"OpenAPI routing overhaul (info.version → 1.3.0): every discovery operation's description now enumerates its answerable topics with real ecosystem vocabulary; searchResearch (compliance/Travel Rule, bug bounties, incidents/post-mortems, SCF governance, SDF, SCP history, ambassador programs), searchProjects (NFT/RWA/lending/wallets/anchors + 'who built X'), searchRepos (OpenZeppelin, SEP-41, fuzz testing), getBuilders (recruit/hire), getRfps/getClusters/analyzeEcosystem. Write ops carry `x-side-effecting: true` so consumers classify them without parsing prose.",
		detail:
			"Measured against a lexical spec-routing eval: routing a corpus of real builder questions to the correct operation jumped from 31.6% to 50.5% top-1 and 67.4% to 85.3% top-5. `info.version` is bumped on ANY additive path/description change so drift consumers can diff the version string, not just paths.",
	},
	{
		date: "2026-07-02",
		surfaces: ["api"],
		type: "added",
		summary:
			"Partner pipeline is real: new `POST /api/partners/submit-listing` (creates a reviewed draft partner account, or a claim request when the company is already listed), and the previously undocumented `POST /api/partners/match`, `/assistant`, and `/onboard` are now in the OpenAPI spec with operationIds.",
		detail:
			"All partner AI endpoints degrade to 503 `unavailable:true` without an AI backend; fall back to GET /api/partners filters. Concierge-surfaced partners are logged as leads and delivered in a weekly partner digest.",
	},
	{
		date: "2026-07-02",
		surfaces: ["api"],
		type: "added",
		summary:
			"OpenAPI polish: every operation now carries an `operationId` (`getStatus`, `searchProjects`, `explainRepo`, `submitFeedback`, etc.; matches the api-client method names). Added the missing `Repos` global tag. Every path now has full 'Use when / Not for' routing text (4 remaining ops closed).",
		detail:
			"Result: Spectral (spectral:oas ruleset) lints the spec at 0 errors / 0 warnings, and codegen tools (openapi-typescript, orval, kiota) emit predictable method names that match `@stellar-light/api-client`.",
	},
	{
		date: "2026-07-01",
		surfaces: ["mcp"],
		version: "scout-mcp@1.1.5",
		type: "added",
		summary:
			"Two new MCP tools: `get_partners` (the ecosystem partner directory) and `get_changelog` (this feed), so MCP-transport agents reach the same surface as the REST API + typed client. 18 tools total.",
	},
	{
		date: "2026-07-01",
		surfaces: ["api", "api-client"],
		type: "fixed",
		summary:
			"Response-shape drift reconciled with the OpenAPI spec: documented `/api/projects/search` item `confidence`/`repos`/`via`, `/api/repos/search` `meta.canonical`/`meta.note`, and `/api/repos/explain` `meta`. `/api/repos/explain` now always returns `answered`/`sources`/`alternateRepos` (even when nothing routes). `/api/status` adds `apiVersion` (tracks the OpenAPI `info.version`); the two no longer drift.",
	},
	{
		date: "2026-07-01",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Hackathon `placementRank` now parses word ordinals ('First/Second/Third Place'), so events like `build-on-stellar` return the real 1st-place winner as `winners[0]` (was scrambled). And source-unranked winners now carry `placementRank: null` instead of a leaked `9999` sentinel.",
		detail:
			"Corrects the 2026-06-30 placementRank entry: `winners[0]` is the 1st-place entry only when the event has ranked placements. For a flat 'Winners' bucket (many DoraHacks events), every winner is `placementRank: null` and order is not significant; check for null rather than assuming winners[0] is 1st.",
	},
	{
		date: "2026-06-30",
		surfaces: ["api"],
		type: "added",
		summary:
			"`GET /api/partners` is now populated: 24 curated ecosystem partners (5 audit firms + 19 anchors), filterable by `?type` / `?sector` / `?region` / `?q`. Was previously empty.",
		detail:
			"Curated seed data (`verified:false`); partners can claim + enrich via the portal. Use for 'who should audit my contract' / 'find an anchor' discovery. Audit firms: Veridise, OtterSec, Runtime Verification, Certora, Halborn.",
	},
	{
		date: "2026-06-30",
		surfaces: ["api"],
		type: "changed",
		summary:
			"Every public `/api` endpoint now returns `X-API-Version: 1` and permissive CORS (`Access-Control-Allow-Origin: *`) uniformly: cross-origin/browser agents can call any endpoint and version-pin consistently.",
	},
	{
		date: "2026-06-30",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"`/api/analyze` `categories.totalProjects` reconciled to the active-project count (~888) with an explicit `scope` label; was a stale 500. Intentionally differs from `/api/status`, which counts the full collection.",
	},
	{
		date: "2026-06-27",
		surfaces: ["api", "skill"],
		type: "fixed",
		summary:
			'`/api/skills` no longer advertises a stale "14 tools" count for Scout MCP; reconciled with the shipped tool set (16 after `explain_repo`).',
	},
	{
		date: "2026-06-30",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"Hackathon detail winners are now sorted by placement and carry a numeric `placementRank` (1 = best) where the source provides an ordinal, so `winners[0]` is the 1st-place entry. Previously the array was scrambled with only a string label, making winner-order claims ungroundable.",
		detail:
			"Applies to both the DoraHacks-feed and curated/DB winner paths. Sort/filter on `placementRank` instead of parsing the `hackathonPlacement` string. (See the 2026-07-01 entry: unranked winners carry `placementRank: null`.)",
	},
	{
		date: "2026-06-30",
		surfaces: ["api"],
		type: "fixed",
		summary:
			"`/api/repos/explain` degrades gracefully when DeepWiki hasn't indexed a repo; returns `answered:false` + the routed authoritative repo, instead of surfacing DeepWiki's \"Repository not found\" error as if it were an answer.",
	},
	{
		date: "2026-06-30",
		surfaces: ["api", "mcp"],
		version: "scout-mcp@1.1.4",
		type: "added",
		summary:
			"Repo intelligence: deep code answers. Infra/protocol questions now route to the authoritative repo (error/result codes, consensus/SCP, XDR → stellar-core; Horizon → stellar/go; RPC → stellar-rpc) and `explain_repo` / GET /api/repos/explain returns a source-grounded answer pulled from DeepWiki: the actual answer, not just a link.",
		detail:
			"search_repos now floats curated canonical SDF repos to the top for infra queries and adds a `deepWikiUrl` to every result. The new `explain_repo` MCP tool + /api/repos/explain endpoint pair our routing with DeepWiki's repo Q&A: our index picks WHICH repo is authoritative, DeepWiki explains WHAT'S INSIDE. 16 MCP tools total.",
	},
	{
		date: "2026-06-27",
		surfaces: ["api", "mcp", "skill"],
		version: "scout-mcp@1.1.3",
		type: "changed",
		summary:
			"Every tool/endpoint description rewritten to be use-case-driven: each states when to use it and which sibling tool to use instead, so agents pick the right tool instead of calling all of them. Added GET /api/changelog (this feed).",
		detail:
			"Disambiguates the confusable clusters (search_projects vs search_repos vs search_research; the three hackathon tools; clusters vs leaderboard vs analyze). Kept consistent across the MCP, OpenAPI, and skill docs.",
	},
	{
		date: "2026-06-23",
		surfaces: ["api", "mcp", "api-client"],
		version: "scout-mcp@1.1.2, api-client@1.2.1",
		type: "removed",
		summary:
			"Dropped the dead `scfTier` and `featured` builder filters; they were advertised but unseeded, so they could never match.",
		detail:
			"Removed from /api/builders, the filter-miss advisory, the OpenAPI spec, the MCP `get_builders` tool, and the typed client. The working builder filters are `q`, `location`, and `skill`. `scfTier` remains a response field on each builder.",
	},
	{
		date: "2026-06-22",
		surfaces: ["api", "skill"],
		version: "openapi 1.2.0",
		type: "fixed",
		summary:
			"Declared enums are now enforced: `projects/search.category`, `leaderboard.format`, and `clusters.dimension` return `400 + validX` on invalid values instead of silently accepting them.",
		detail:
			"Added matching drift-guard assertions so the daily CI check now also tests invalid-value rejection, not just spec⇄live⇄doc agreement.",
	},
	{
		date: "2026-06-20",
		surfaces: ["api", "mcp", "api-client", "skill"],
		version: "scout-mcp@1.1.0",
		type: "added",
		summary:
			"New `/api/repos/search`: an indexed-and-scored Stellar GitHub repo / code-reference index, plus the `search_repos` MCP tool (the 15th tool).",
		detail:
			"Searches ~1,900 Stellar ecosystem repos by tech/keyword, ranked by `repoScore` (freshness + traction + hackathon/SCF/builder authority). The same graded repos are injected inline into `/api/projects/search` as `codeReferences`.",
	},
	{
		date: "2026-06-19",
		surfaces: ["api"],
		type: "changed",
		summary:
			"`/api/clusters` accepts a value filter (e.g. `?category=RWA`); `/api/leaderboard` now reports real per-project GitHub stars; `/api/builders` enriched from GitHub (bio/location/website).",
	},
];
