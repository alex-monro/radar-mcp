---
name: start-ticket
description: Use when someone asks to create, write or start a Jira ticket in the GRAVITY space, or to pick up an existing one, for example "make a ticket for X", "start a ticket for X" or "start GRAVITY-12". Writes it in the team's ticket format, puts it in the active sprint under an epic, and starts it with a matching branch.
---

# Start a ticket

Keep tickets in one simple format, and put them where the team can see them.

- "Make" or "write a ticket" means steps 1, 2 and 4.
- "Start a ticket" means all four steps.
- If the ticket already exists, skip to step 3.

## 1. Write the ticket

Use this format. Keep it short and plain.

```markdown
## Why

The reason for this work. For a fix, say what is wrong today. For something
new, say what it lets someone do and who it helps. Two or three sentences.

## What to build

What to change, and in which files.

## Done when

- How we'll know it's finished. Things a person can check.

## Out of scope

- What this ticket does not cover, so nobody drifts into it.
```

End with one line saying whether it needs `/plan-build-review`. It does if it
changes `src/`, `scripts/` or `.github/workflows/`, or adds a package. Docs,
Jira and settings work doesn't.

The title says what the ticket does, in plain words, such as "Add a notes
check to pull requests". No numbers in titles.

**Show the draft to the person and wait for an OK before creating anything.**

## 2. Create it

An epic says what a ticket is for: GRAVITY-24 for setup, GRAVITY-6 for version
one. A sprint says when it's worked on, and an epic can run across sprints.
Every task goes under an epic. No labels for now.

Ask which epic it belongs under if it isn't obvious. Then create it in the
GRAVITY space as a Task:

- under that epic
- assigned to the person asking
- in the active sprint

The Jira connection can do all three when it creates the ticket. Its reply
may not say whether the sprint and epic worked, so check: search for the key
with `sprint in openSprints()` and `parent = <epic>`. If it isn't there, tell
the person. Don't create it again.

If you have no Jira tools, give the person the draft and stop.

## 3. Start it

1. Check they have no other ticket In Progress. If they do, say so and ask.
2. Move the ticket to In Progress.
3. `git switch main && git pull`
4. `git switch -c GRAVITY-##-short-name`, using the ticket's key and a few
   words from its title.

## 4. Report

Give the ticket key, its link, and the branch name if one was made.
