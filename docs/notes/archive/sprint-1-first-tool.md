# Sprint 1, the first tool

**Goal:** build the first working tool, an axe-core scan. An agent calls it on
a local page, and gets every problem back in plain English, worst first, with
enough detail to fix it. Done when the scan finds every problem planted on a
test page, the agent fixes them from that output alone, and a second scan
comes back clean. axe-core only this sprint. Ends Thursday, December 10.

## What happened

### GRAVITY-78 · Three lessons from GRAVITY-68 added to plan-build-review

**What:** the `plan-build-review` skill gained three rules. A test meant to
show a new catch must pass on `main` first, to prove it's new. A size limit is
an "Ask first" item, not a "Never do". A pull request that pushes a commit
meant to fail a check is opened as a draft until that check is green again.

**Why:** the GRAVITY-68 run hit all three. Its first test proved nothing new.
A line limit blocked review fixes. Its pull request was merged with a test file
still in it, which broke `main`.

### GRAVITY-80 · The diagrams skill's rules match the stricter check

**What:** the `data-flow-diagrams` skill's drawing rules now say what the
`diagrams` check enforces since GRAVITY-68: both ends of an arrow are boxes,
code boxes are rectangles with a path, links are plain `[text](path)`, folder
boxes end in `/`, and every `src/` file has a box in `files.md`.

**Why:** the rules still described the old, looser check, so an agent
following them could draw a page the check rejects.

### GRAVITY-70 · The README's reading list is a table

**What:** the "Read these, in this order" list in `README.md` is now a table
with the order, a link to each file, and what you learn from it. Four short
asides became GitHub alerts: three notes and one tip. An alert is a quoted
box that GitHub shows with a coloured label.

**Why:** a table and alerts are quicker to scan than a long list and loose
paragraphs, so the README is easier for someone new to follow.

### GRAVITY-81 · Epics, sprints, and no labels

**What:** the `start-ticket` skill, `AGENTS.md` and the README now say how
Jira tickets are grouped. A sprint is when a ticket is worked on. An epic is
what it's for: GRAVITY-24 for setup, GRAVITY-6 for version one. Every task has
an epic, and there are no labels for now.

**Why:** the first tickets had labels that nothing else used, and nothing
explained the difference between an epic and a sprint.

## Decisions

- **Size limits in a plan are "Ask first".** A limit that blocks a fix the
  review confirmed should reach a person, not stop the fix silently.
- **Epics group tickets, not labels.** Epics already say what a ticket is for.
  A `code` label may come later if the team agrees.

The full list, with sources, is in `docs/decisions.md`.
