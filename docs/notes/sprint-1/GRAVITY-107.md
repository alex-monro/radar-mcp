# GRAVITY-107 · Agents lay out options, and the person chooses

**Date:** 2026-12-10

**What:** a new rule in `AGENTS.md`. When a choice would set the project's
direction, the agent gives two or three options, the trade-offs and a
recommended default, and the person chooses. `plan-build-review`'s Planner now
treats every direction-setting choice as an open decision, not only a new
dependency. `plan-build-review` steps 1 and 4 and `start-ticket` already
worked this way, so they're unchanged.

**Why:** an agent can't stand behind a decision the way a person has to.
Working through the trade-offs is also how the team learns.

## Decisions

- **Asked to "just pick", the agent recommends and waits for a yes.** Why: a
  flat refusal would only slow people down, and a yes keeps the choice with
  the person.
