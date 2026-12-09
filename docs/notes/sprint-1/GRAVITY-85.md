# GRAVITY-85 · plan-build-review runs the security check

**Date:** 2026-12-08

**What:** `plan-build-review` now runs the `security-check` skill twice:
- at the plan, so the plan says which security rows the change touches
- at the review, next to the Reviewer, again after each fix round

The final report and the pull request description include the result. The
notes file gets a Security line. `AGENTS.md` and the README list the skill.

**Why:** a skill nobody runs doesn't help. `plan-build-review` runs on every
code ticket, so the check happens every time.

**Security:** changes "A new risk gets into the code and nobody writes it
down". Every code ticket now runs the check. The row stays Not stopped yet
until GRAVITY-87 adds the notes check. `docs/security.md` isn't on this branch
yet (PR #45), so the row is updated after that merges.
