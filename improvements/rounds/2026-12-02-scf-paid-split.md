# 2026-12-02: the SCF paid split and a 1% top-up

## Scope

Between the 2026-11-24 and 11-25 reads of the SCF sync, SCF added exactly
1% of one Build award's budget to the paid totals of about 20 project pages.
`splitPaidPage` allowed a fit 0.2% of the awarded total away from the paid
total and `nextScfPaid` let a share fall, so fastbuka's 94,700 read as SCF
#44 at 0.6 and #38 at 2/3 ("exact"), and most of the other pages stopped
splitting: their Build awards lost "final tranche paid". Make the split read
through the top-up, make a paid share never fall unless SCF's own paid total
falls, and prepare the Enrich SCF dry run, execute and read-back for the
owner. No production run in this round.

## Lanes

| lane | author, model | write set | output |
| --- | --- | --- | --- |
| scf-paid-split | agent, Claude Opus 5.5 | own worktree, branch `lane/d1202-scf-paid-split` off origin/main 7e229df3 | spec 1.9.174, not pushed |

Reads only: SCF's public project pages, the public Scout API with a browser
User-Agent, GitHub read-only, and a read-only clone of stellar-raven for the
gate replica. No database, no production run.

## Review

Claude Fable 5.2 (fresh context): fix, 2 medium. M1: the hold lasted one
run, because the next run compared against the split the holding run
recorded. M2: a split the hold disowned still gave the page's other
awards their shares. Fixed by replaying the rule over the stored reads in
order (a later read is held to what a read served, not to its split) and,
where a split puts any award below that, serving only the page's held 1s.
Owed: the cross-family (Grok) code pass and the reviewer's re-check.

## Log

- 2026-12-02 08:08Z, API 1.9.173: `/api/projects/search?q=fastbuka&limit=1`
  serves `scfPaid` split exact, totalPaidUSD 94,700, #44 (80,000,
  four-tranche) paidShare 0.6, #38 (70,000, thirds) paidShare 0.667,
  finalTranchePaid false, both seen by 2026-11-25T17:42:52Z.
  `q=lendwise` serves split no-fit, totalPaidUSD 67,336.7 on one #45 award
  of 66,670, paidShare null. SCF's pages (choppaddi-vmf, lendwise-snq) read
  at 08:08Z show the same totals and no per-award paid field.
- 08:14Z: every served row's SCF fields through the public API: 1,021 rows,
  728 with `scfPaid` (596 exact, 80 budgets-differ, 52 no-fit).
- 08:15Z to 08:27Z: the 739 SCF project pages those rows cite, one request
  at a time. 738 carry a project record; one (zkella's) answers Next's
  not-found payload, so it was not measured.
- Best fit per page (658 pages whose awards can be split at all), without a
  top-up: 605 within $0.01 of SCF's paid total, 1 at $33.33 (fastbuka's
  misread), 52 more than $300 away. No page needs a tolerance between $0.01
  and $300, so the tolerance is now $1.
- With a top-up of 1% of one Build award's budget: 625 within $0.01, 33
  more than $300 away. 20 pages fit only with it: lendwise, vrf-soroban,
  smart-treasury, pathpulse-ai, authline, prism, dig, blink, fewticket,
  acta, lend, ibis, venalabs, utoken, unstoppable-wallet, sollpay, jetpad,
  fastbuka, chimpdao, lobster. On all 20 the award carrying the 1% is paid
  in full in the only fit, and no page fits a top-up beside a plain fit, so
  the top-up is read only on an award paid in full. tipper and minah also
  rose by 1% of an award but fit nothing either way (they did not split on
  2026-11-24 either).
- The fixed code on those pages against the served rows: no row loses a
  share or an exact split. 19 rows whose SCF figures did not move since
  2026-11-25 change (the old code plans none of them); 18 of those regain a
  Build award paid in full. 12 rows' SCF figures moved since 2026-11-25
  (new tranche payments); the fixed and old code read them the same except
  lend (a top-up page: #45 0.6 and #43 paid in full, not null). The
  never-falls rule changes no row on today's pages; it is a guard.
- Raven gate replica (replica from lane/d1201-raven-hold, Raven 677deb04, a
  fresh clone): ACCEPT 1.9.174, the same totals as origin/main's spec, 0
  questions moved, 0 top-5 lists changed. origin/main's own replica is
  pinned to Raven c41c0f9 and exits 2 against Raven's head.

- Fix pass: tests for both findings fail on e20d47cf (4) and origin/main
  (9) and pass on the branch. Re-measured all 727 rows with the fix: the
  plan, shares and dates are identical (the rule still changes no row on
  today's pages). Gate replica against a fresh Raven clone (677deb04):
  ACCEPT 1.9.174, 0 questions moved, 0 top-5 lists changed.

## Outcome

Not shipped. For the owner: after the merge, an Enrich SCF dry run, read
its plan, an execute, and a read-back of every row above. Note that the
scheduled Wednesday run executes: a merge before a Wednesday lets that run
apply the fix without a dry run first.
