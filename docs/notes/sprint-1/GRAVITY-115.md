# GRAVITY-115 · Fewer places to look

**Date:** 2026-12-12

**What:** the README is the only start page, and section 5 is one table of
every doc and when to open it. The ticket steps moved from the README to
`CONTRIBUTING.md`, so the README went from 387 lines to 172. Each fact now
has one home, the roadmap lives only in `docs/design.md`, and the two oldest
notes files moved to `docs/notes/archive/`.

**Why:** the same facts were in three or four places, and three pages each
said "start here". A newcomer didn't know where to look, and copies drifted.

**New terms:** `CONTRIBUTING.md` is the standard name for a repo's "how to
work here" page. GitHub links it when someone opens a pull request.

## Decisions

- The README is the only start page, and the ticket steps live in
  `CONTRIBUTING.md`. See [decisions.md](../../decisions.md).
- `docs/structure.md` holds the plan, `docs/architecture/files.md` holds what
  exists today. See [decisions.md](../../decisions.md).
- A notes file links each decision instead of writing it out again. See
  [decisions.md](../../decisions.md).
