# GRAVITY-122 · Write clean code anyone can follow

**Date:** 2026-12-12

**What:** `CONTRIBUTING.md` has a new "Writing code" section: six principles
for how code is shaped, 14 line-by-line examples, and a rule that every
comment says why in at most 2–3 lines. `AGENTS.md` points to it. The
`plan-build-review` implementer follows it, and its reviewer reports a broken
point as a finding.

**Why:** AI-written code was compact and clever, so a beginner reviewing a
pull request could read the syntax but not follow it. Code only one person can
follow is hard for anyone to change safely.

## Decisions

- Clean, readable code is a rule, checked in review. See
  [decisions.md](../../decisions.md).
