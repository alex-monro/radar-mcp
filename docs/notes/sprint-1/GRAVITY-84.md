# GRAVITY-84 · The security-check skill

**Date:** 2026-12-08

**What:** a new skill, `security-check`. At the plan it lists which rows of
`docs/security.md` a change touches. At the review it checks the change
against those rows and a list of this project's security questions, writes
any new rows, and adds a Security line to the ticket's notes file.

**Why:** the security list only stays true if every change is checked against
it, the same way each time.

**Security:** no new risks. This adds instructions, not code. It starts work
on "A new risk gets into the code and nobody writes it down", which stays Not
stopped yet until GRAVITY-85 and GRAVITY-87.

**New terms:** a skill is a written procedure an agent follows.

## Decisions

- **Our own checks come first, and the built-in `/security-review` is only an
  extra pass.** Why: it skips running out of resources, "missing hardening"
  and outdated libraries, so it would miss Chrome's sandbox being off. It
  reports a clean result when there's nothing to review, and other agents
  don't have it.

## Tried on a real change

Run against GRAVITY-71's branch, the skill caught the Critical row (Chrome
starts without its sandbox, `src/scan/index.ts:71`) and the downloads and
service worker defaults (line 96). It also showed that a branch made before
`docs/security.md` existed has nothing to check against, so the skill now
stops there and says to merge `main` first.
