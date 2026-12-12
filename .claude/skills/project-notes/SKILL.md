---
name: project-notes
description: Use before saying a change is done, after verify-change and before the branch is pushed. Keeps docs/notes/ current, with a plain-English overview of the project and one notes file per ticket recording what was done and why.
---

# Project notes

`docs/notes/` is how someone new learns this project.

| File | What it holds | How it changes |
| --- | --- | --- |
| `overview.md` | What the project is, right now | Rewritten, never added to |
| `sprint-<number>/GRAVITY-##.md` | One file per ticket: what it did, why, and any decisions | Written by that ticket's branch only |
| `archive/sprint-0-setup.md`, `archive/sprint-1-first-tool.md` | Older notes, from before each ticket had its own file | Never changed |

Each ticket writes its own file, so two branches never edit the same notes
file, and their pull requests don't clash.

## overview.md

Rewritten, never appended to. It describes the project as it is on this branch
right now: what it does, who it is for, and how the pieces fit together.

If this branch changes any of that, edit the overview so it is true again, and
remove anything that no longer is. Do not describe history here. History lives
in the ticket files.

## One file per ticket

The file is `docs/notes/sprint-<number>/GRAVITY-##.md`, using the ticket key
from the branch name. Get the sprint number from Jira if the Jira tools are
available: the sprint the ticket is in. Otherwise ask. Create the sprint's
folder if it doesn't exist yet. A sprint's goal lives on the sprint in Jira.

```markdown
# GRAVITY-34 · Check every pull request builds and starts

**Date:** 2026-12-05

**What:** GitHub now builds and starts the server on every pull request.

**Why:** so code that breaks the build is caught before it reaches main.

**New terms:** CI means checks that run automatically on every change.

## Decisions

- Use the browser already on the machine. See
  [decisions.md](../../decisions.md).
```

| Part | What goes in it | Rules |
| --- | --- | --- |
| **Heading** | The ticket key, then what it did in a few words | One file per ticket. If this branch already has a file, update it. Never edit another ticket's file once it is merged. |
| **Date** | The day the branch is pushed | Use the date in the format `YYYY-MM-DD` |
| **What, Why, New terms** | What changed, why, and any new term explained in one sentence | Leave out **New terms** if there are none |
| **Decisions** | One line for each choice this ticket made that someone might later ask "why did we do that?" about: the decision in a few words, then a link to `docs/decisions.md` | Leave the section out if there are none. The decision and its reason are written once, as a row at the top of the table in `docs/decisions.md`, with today's date, following the note at the top of that file. Never write the reason again here: that file is the full record. |

## Steps

1. Read everything this branch changes, committed or not:
   `git log main..HEAD --format="%s%n%b"`, `git status --short` and
   `git diff --stat main`. If the Jira tools are available, read the ticket
   for the reason, and find its sprint.
2. Write or update this ticket's file,
   `docs/notes/sprint-<number>/GRAVITY-##.md`.
3. Add any decisions: the full row in `docs/decisions.md`, and one line linking to it in the ticket's file.
4. Reread `overview.md` against the code, `docs/structure.md` and
   `docs/design.md`. Update it if this branch changed the big picture.
5. Show the diff. Next to it, list what you left out of the notes and why:
   a change too small to mention, a commit later undone, a detail that
   lives in another file. Show the list to the person, and never write it
   into the notes. Write "Nothing left out" only if that is true. Commit only
   when asked, and never push.

## Writing rules

- Write at about an 8th-grade reading level: plain English, short sentences,
  everyday words. A reader who knows JavaScript but not MCP should be able to
  follow it.
- Explain every term in one plain sentence the first time it appears in a file.
  No analogies.
- Say what and why. Leave out file-by-file detail.
- Keep the What and Why under about 80 words together.
- Only write what the branch, ticket and docs show. If the reason is not
  recorded anywhere, write "Reason not recorded" instead of guessing.
- Say "the team", not people's names.
