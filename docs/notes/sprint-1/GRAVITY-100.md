# GRAVITY-100 · Run learning-check from plan-build-review

**Date:** 2026-12-10

**What:** `plan-build-review` now runs the `learning-check` skill on every code
ticket: predict at step 1, before any plan exists, and understand at step 7.
Pull requests get a "Concepts in this change" section, taken from the code
only. The reviewer steps in the README now start with a catch-up prediction,
before the reviewer reads the code.

**Why:** the team must understand the code the AI writes. Running the check
inside the skill every code ticket already uses means it can't be forgotten.

**New terms:** a catch-up is a learning check on a ticket someone else built,
done by the reviewer.

## Decisions

- **Predict runs at step 1, before the plan.** Why: once you've read the plan,
  your guesses aren't your own any more.
- **"Concepts in this change" comes from the code only.** Why: pull requests
  are public, and learning records are private.
