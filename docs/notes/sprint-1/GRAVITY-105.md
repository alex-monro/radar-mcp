# GRAVITY-105 · Add a goldfish review of plans before they're approved

**Date:** 2026-12-10

**What:** a new `goldfish-review` skill. Three fresh agents read a plan cold.
One explains it back, one looks for failure modes and scope problems, and one
checks it against the repo. `plan-build-review` runs it at step 3, before the
plan is approved. A trial run on the GRAVITY-88 ticket found five real gaps,
and the ticket was rewritten to fix them.

**Why:** the session that writes a plan can't see where it is unclear. Gaps
only showed up during the build.

**New terms:** a goldfish is a new agent that starts with no memory of the
conversation, so it only knows what the doc actually says.

## Decisions

- **Three goldfish, not the five stages of Google's
  [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model).**
  Why: `plan-build-review` already agrees the goal at step 1 and reviews the
  code after the build. The style critics and the second zoom-out only fit
  Google's own process. The implementation readiness check was kept, because
  it catches wrong paths and missing code before the build.
- **It runs inside step 3 of `plan-build-review`, not as a new step.** Why: a
  new step would renumber every step reference in that skill, and missing one
  would break it quietly.
