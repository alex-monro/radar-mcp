# GRAVITY-114 · Short pull request descriptions

**Date:** 2026-12-11

**What:** the pull request template now opens with a TL;DR of three
bullets: what the change does, why it matters, and the file to start
reviewing with. What changed and What was checked are tables, one short line
per row. The template, `plan-build-review` and the README set limits of about
150 words outside the tables.

**Why:** descriptions ran to 300–400 words of long bullets. A beginner had to
read all of it to learn what changed and whether it passed.

**New terms:** TL;DR ("too long; didn't read") is a short summary at the top
that a reader can stop at.

## Decisions

- **The TL;DR is always what, why and where to start.** Why: a reviewer new
  to the code doesn't know which file to open first. Putting it in the TL;DR
  adds no new section, so the description stays short.
- **What changed says what each file is, not only what changed in it.**
  Why: a reader new to the project often doesn't know what a file is for.
  The agent writes it fresh for each pull request, so there is no new doc to
  keep up to date. For code, it copies `docs/architecture/files.md`, so both
  say the same thing.
- **The template's hints sit in HTML comments.** Why: GitHub hides them once
  the pull request is open, so a hint nobody deleted doesn't add clutter.
