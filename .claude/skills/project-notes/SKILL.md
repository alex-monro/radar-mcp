---
name: project-notes
description: Use before saying a change is done, after verify-change and before the branch is pushed. Keeps docs/notes/ current, with a plain-English overview of the project and one file per sprint recording what was done and why.
---

# Project notes

`docs/notes/` is how someone new learns this project. It holds two kinds of file.

| File | What it holds | How it changes |
| --- | --- | --- |
| `overview.md` | What the project is, right now | Rewritten, never added to |
| `sprint-0-setup.md`, `sprint-1-....md` | One file per sprint: what happened, and why | One entry added per branch |

## overview.md

Rewritten, never appended to. It describes the project as it is on this branch
right now: what it does, who it is for, and how the pieces fit together.

If this branch changes any of that, edit the overview so it is true again, and
remove anything that no longer is. Do not describe history here. History lives
in the sprint files.

## One file per sprint

Named after the sprint, for example `sprint-0-setup.md`. Get the current sprint
from Jira if the Jira tools are available. Otherwise ask.

```markdown
# Sprint 0, setup

**Goal:** the repo, the agent setup and both machines are ready.

## What happened

### GRAVITY-34 · Check every pull request builds and starts
**What:** GitHub now builds and starts the server on every pull request.
**Why:** so code that breaks the build is caught before it reaches main.
**New terms:** CI means checks that run automatically on every change.

## Decisions

- **Use the browser already on the machine.** Why: installing Playwright
  does not download a browser, so a fresh install would fail its first scan.
```

| Section | What goes in it | Rules |
| --- | --- | --- |
| **What happened** | One entry per branch, headed by the ticket key from the branch name | If this branch already has an entry, update it. Never edit another branch's entry once it is merged. |
| **Decisions** | A line for each choice this branch made that someone might later ask "why did we do that?" about | Explain it plainly. Also add it as a row at the top of the table in `docs/decisions.md`, with today's date, the decision and the reason, following the note at the top of that file. That file is the full record. |

## Steps

1. Read everything this branch changes, committed or not:
   `git log main..HEAD --format="%s%n%b"`, `git status --short` and
   `git diff --stat main`. If the Jira tools are available, read the ticket
   for the reason.
2. Write or update this branch's entry in the current sprint file. Create the
   file if it is the sprint's first entry.
3. Add any decisions, to the sprint file and to `docs/decisions.md`.
4. Reread `overview.md` against the code, `docs/structure.md` and
   `docs/design.md`. Update it if this branch changed the big picture.
5. Show the diff. Commit only when asked, and never push.

## Writing rules

- Write at about an 8th-grade reading level: plain English, short sentences,
  everyday words. A reader who knows JavaScript but not MCP should be able to
  follow it.
- Explain every term in one plain sentence the first time it appears in a file.
  No analogies.
- Say what and why. Leave out file-by-file detail.
- Keep each entry under about 80 words.
- Only write what the branch, ticket and docs show. If the reason is not
  recorded anywhere, write "Reason not recorded" instead of guessing.
- Say "the team", not people's names.
