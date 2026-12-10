# GRAVITY-102 · Clean up the small issues from the security docs reviews

**Date:** 2026-12-10

**What:** `docs/security.md` now shows what GRAVITY-71 fixed, follows the
localhost-only rule, and has a status for risks we can't stop. Docs no longer
say Radar "uploads nothing". `security-check` compares against the up-to-date
`main` and reads uncommitted work. `plan-build-review` stops when the security
check can't run, and its worker instructions moved to their own files.
`AGENTS.md` is under 200 lines.

**Why:** some docs and skills said the wrong thing, and agents follow them.

**Security:** no new risks. Updates the rows "The scan sees your logged-in
browser" and "A page sends the AI to a bad address" (now Stopped), "A page or
many scans use up the computer" and "A new risk gets into the code" (now
Partly stopped), "Page text reaches the company" and "A scan changes things on
your dev server" (now Can't be stopped), and rewrites the internal-address row
for localhost only.

## Decisions

- **Scans open localhost only, and live pages go to the Radar site.** Why: it
  stops a steered AI from opening addresses off your computer. Built in
  GRAVITY-89.
- **A "Can't be stopped" status.** Why: "Not stopped yet" made those risks
  look like unfinished work.
- **Each `plan-build-review` worker has its own file.** Why: the skill was 577
  lines, and each worker only needs its own part.
