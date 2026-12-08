# GRAVITY-72 · One notes file per ticket

**Date:** 2026-12-07

**What:** each ticket now writes its own notes file,
`docs/notes/sprint-<number>/GRAVITY-##.md`, instead of adding an entry to one
shared file per sprint. The `project-notes` skill, `AGENTS.md`, the README and
the overview say so. The two older sprint files stay as they are.

**Why:** two people working at once both edited the same sprint file, so the
second pull request to merge always had a conflict to fix by hand.

## Decisions

- **One notes file per ticket.** Why: separate files never clash, and the
  `notes` check already passes when any file under `docs/notes/` changes.
