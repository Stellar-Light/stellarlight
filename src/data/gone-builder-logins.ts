/**
 * Builder profiles whose GitHub login no longer exists.
 *
 * Stellar Passport still holds these profiles and the daily sync rewrites
 * their rows, so an edit to a row would not last. They are withheld where
 * every reader applies the public rule (PUBLIC_BUILDERS and isPublicBuilder
 * in src/lib/integrations/stellar-passport.ts), and /api/builders does not
 * rebuild one from the repos the login used to own. Nothing is deleted.
 *
 * Evidence, per login: the day GitHub's users API (GET /users/<login>)
 * answered 404. A renamed account answers the same way: its old login is
 * dead and the profile's links with it. A login comes off this list when
 * GitHub answers for it again or Passport holds the new one;
 * scripts/check-builder-hackathon-entries.ts asks GitHub about each again.
 *
 * ponytail: a list kept by hand, six logins found by one audit. A check in
 * the Passport sync that records a 404 on the row if they keep appearing.
 */
export const GONE_BUILDER_LOGINS: Record<string, string> = {
	atahanyild: "2026-12-11",
	keyboord01: "2026-12-11",
	edanteuu: "2026-12-11",
	SarthakKshirsagar01: "2026-12-11",
	Zaygal: "2026-12-11",
	"gustavo-f0ntz": "2026-12-11",
};

const gone = new Set(
	Object.keys(GONE_BUILDER_LOGINS).map((l) => l.toLowerCase()),
);

/** Whether a login, in any case, is on the list. */
export const isGoneBuilderLogin = (login?: string | null): boolean =>
	gone.has(String(login ?? "").toLowerCase());
