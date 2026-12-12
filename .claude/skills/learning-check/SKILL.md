---
name: learning-check
description: Use on every code ticket, with no skipping, and whenever someone asks to check how well they understand a change, including one they didn't build. Part 1 (predict) runs before the person has seen the code, Part 2 (understand) after. Writes an honest, short learning record to the private records repo in .learning/ and updates the person's page. Run it as /learning-check predict, /learning-check understand, /learning-check catch-up GRAVITY-## for a ticket someone else built, or /learning-check check-up GRAVITY-## to go over a ticket's open concepts again.
---

# Learning check

The team must understand the code the AI writes, not just ship it. This skill
is the learning loop: guess before the code is written, check after, and keep
an honest record of both. It's for learning, not grilling.

Read this file again every time. Read `.learning/templates/record.md`,
`.learning/templates/person.md` and `.learning/README.md` fresh each time too.
They are the source of truth for the layout. Don't work from memory.

Each check touches **two files only**: the record, and the person's page.

## Rules for the whole check

- **Records stay private.** They live only in `.learning/`, the clone of the
  private gravity-learning repo. Never put anything from a record in this
  repo: not in `docs/notes/`, commits, pull requests or Jira. Treat this repo
  as public.
- **Their answer and the correct answer are never mixed.** Their words go only
  in the **Your guess** and **Your answer** columns. The correct answer goes
  only in **Result** (before the code) or the collapsed **Answers** (after).
- **Answers are kept as written.** Fix typos in everyday words only. Never
  change technical words, code names, commands or numbers, even if they're
  wrong.
- **Results are words, blunt, and come with evidence.** Right, Partly or
  Wrong, never emojis: a screen reader reads ❌ as "cross mark". Each one
  gives the file and line, or the source.
- **Every explanation links its source,** an official doc where one exists,
  per `.claude/skills/prior-art-check`. The AI can be wrong.
- **"I don't know" is a fine answer.** Mark it Wrong, then teach it right there.
- **One question at a time.** Ask, wait, then ask the next. Never show the
  answer before they've tried.
- **Short.** About 10 minutes for each part. Explain no term in the record:
  the records repo's `README.md` does that once. Keep each table cell to one line.
- **The agent never pulls or pushes `.learning/`.** Give the person the
  command, with the full path.

## Step 0: Check the records repo is set up

Do this before writing anything, in both parts.

1. Check `.learning/` exists in the project folder.
2. Run `git check-ignore .learning`. It must print `.learning`.

If either fails, **stop and write nothing.** Say:

> Couldn't run the learning check: `.learning/` is missing or isn't ignored
> by git. Follow "Set up the learning records" in the README, section 3, then
> run this again.

Then ask the person to run this, so you start from the latest pages:

```sh
! git -C <full path to the project>/.learning pull --rebase
```

If it fails, stop and show the error. Never run the pull yourself.

Records go in `.learning/projects/radar-mcp/`. If that folder isn't there, the
clone is out of date or wrong: ask.

## Part 1: Predict

Run it as `/learning-check predict`, before any code is written.

1. **Who.** Ask who is answering, and who prompted the AI. They can differ.
2. **New person?** If `.learning/people/<name>.md` doesn't exist, see
   [A new person](#a-new-person).
3. **In their words.** The ticket key, and what was asked in one or two
   sentences, as they say it.
4. **Review.** On their page, the row of **Review next**, in any project,
   with the oldest **When** that has passed. Ask one question that tests its
   **What to look at**. First ask how sure they are. If no date has passed,
   write "none was due" and say so. A Right takes the row off the list; see
   [Updating the person's page](#updating-the-persons-page).
5. **3 to 5 guesses** about what the change should do and how. Pick questions
   where a wrong guess teaches something: where the code will go, what can
   fail, what a package does, what the agent sees. Before each answer, ask how
   sure they are: **Sure**, **Unsure** or **Guessing**. If an answer doesn't
   fit, ask which of the three it is.
6. **Write the record.** Copy `.learning/templates/record.md` to
   `.learning/projects/radar-mcp/<KEY-##>-<name>.md`, name in lowercase, like
   `GRAVITY-88-mike.md`. Fill in the top table, **In your words** and **Before
   the code**, with the review's result. Put `—` in each guess's **Result** for now.
7. Tell them the guesses are saved, and to run `/learning-check understand`
   once the code is written.

If the code already exists (a trial, or the check was missed), add a
`> [!NOTE]` under **In your words** saying so, so nobody mistakes the guesses
for real ones.

## Part 2: Understand

Run it as `/learning-check understand`, after the code is written and before
the pull request is merged.

1. **Read the change:** `git diff main` and the record's **Before the code**.
2. **3 to 5 questions on the real code.** Ask about why, not just what. Help
   comes in stages, only when they ask or are stuck: a nudge, then the file
   and line, then the answer with its source, then a Mermaid diagram if it
   still isn't clear. Write each row's **Result** as the result, then how much
   help it took: `**Partly**, with a hint`. Alone, with a hint (a nudge or the
   file), or explained (the answer or a diagram). An answer given alone can
   still be Partly.
3. **Explain it back.** Ask them to explain the main idea in two lines, as if
   to a teammate. Keep their words in the last row. If it's wrong or
   incomplete, its **Result** says "See answer {n}" and the correction goes in
   **Answers**.
4. **Answers.** In the collapsed section, one numbered item per question: the
   correct answer, with the file and line and its source.
5. **Mark the guesses.** Fill in each guess's **Result**: Right, Partly or
   Wrong, then one line on what the code really does, with a link to the file
   and line.
6. **Study next.** Fill in all four parts: **What** (the one thing to
   study), **Why it matters** (what goes wrong without it, in one or two
   sentences), **Read** (one bullet per official docs link, each with why
   it's worth reading) and **Try this** (numbered steps on a scratch branch).
7. **Update their page.** See [Updating the person's page](#updating-the-persons-page).
8. **Check it renders** on GitHub: tables have the right number of columns, a
   `|` inside a cell is written `\|`, the collapsed section has both
   `<details>` and `</details>`, and a numbered answer that runs over several
   lines indents its later lines by three spaces.
9. **Give them the command to push.** Commit before pulling.

   ```sh
   ! cd <full path to the project>/.learning && git add -A && git commit -m "<KEY-##> learning record for <name>" && git pull --rebase && git push
   ```

## Catch-up: a ticket someone else built

Run it as `/learning-check catch-up GRAVITY-##`. It's for a reviewer, or
anyone learning a part of the code they didn't build. It's Part 1 and Part 2,
with three changes:

1. **Guess from the Jira ticket and the pull request description only.** Ask
   them not to open the diff until the guesses are saved. If they've already read the
   code, say so in a `> [!NOTE]`.
2. **Prompted by** is whoever built it. Read it from the builder's record or
   the pull request.
3. **The record is their own:** `<KEY-##>-<name>.md`. Never write into the
   builder's record.

For Part 2, read the change from the pull request: `git diff main...<branch>`
while it's open, or `git show <merge commit>` once it's merged.

## Check-up: go over a ticket again

Run it as `/learning-check check-up GRAVITY-##`, whenever the person wants to,
usually after studying. It asks again about every concept from that ticket
that's still on their list. Do Step 0 first.

1. **Who.** Ask who is answering. Open their page and their record for the
   ticket, `<KEY-##>-<name>.md`. If there's no record, stop and say so.
2. **Which concepts.** Every **Review next** row whose **From** links this
   ticket, whatever its date. If there are none, say the ticket is already
   reviewed and stop.
3. **One question per concept,** testing its **What to look at**. A new
   question, not the one from the record. First ask how sure they are. Help
   comes the same way as in Part 2.
4. **Write it in the record.** Add a **Check-ups** section at the end the
   first time, from the template, then one dated table per check-up: the
   concept, their answer as written (with how sure), and the result with its
   source.
5. **Update their page.** See
   [Updating the person's page](#updating-the-persons-page).
6. **Check it renders**, then **give them the command to push**, as in Part 2,
   with the message `<KEY-##> check-up for <name>`.

## Updating the person's page

Read `.learning/people/<name>.md` first. Change only the rows of these five
sections. Leave the short description under each heading as the template has
it.

**Review next**, **Code to work on** and **My records** each have one
`### <project>` heading per project, with its own table and no Project
column. Projects go in alphabetical order. The first time a project appears
in a section, add its heading and the template's table header. When a section
is empty, it says "Nothing yet." under its description; when a project's
table is empty, remove its heading too.

### Review next

Only what they got **Wrong** or **Partly**. One row per concept per project,
soonest **When** first. For each concept in the record (the review, the
guesses, the questions on the code, or a check-up):

- **Right takes it off.** A concept answered Right isn't added, and an
  existing row answered Right is removed. Its record keeps it.
- **Same concept?** Look for a row in this project that means the same thing
  and reuse it. Never two rows for one concept in one project. A concept that
  also came up in another project gets its own row, with its own dates.
- **Concept:** the name links to the official docs from **Study next** or the
  answer's source.
- **So far:** add the new result. Before the code, with how sure: `Before:
  Sure, wrong`. After the code, the result alone: `After: Partly`. A check-up
  or review: `Check-up: Unsure, partly`. Join steps with `→`, oldest first.
- **When:** from the newest result: Wrong in 3 days, Partly in 1 week.
- **What to look at:** the specific point missed, in a few words, from the
  newest Wrong or Partly.
- **From:** a link to each record the concept came up in, like
  `[GRAVITY-74](../projects/radar-mcp/GRAVITY-74-mike.md)`, oldest first.

Under each project's heading, one **Check-up** line lists
`` `/learning-check check-up <KEY-##>` `` for every ticket that still has a row
in that table, joined with ` · `. Remove a ticket from the line when its last
row goes.

### What you've reviewed

When the last **Review next** row from a ticket goes, add one line at the top:
`- [<KEY-##>](<record>) · <project> · <what was built> · all right on
<YYYY-MM-DD>`. Replace "Nothing yet." the first time.

### Study next

Replace it with the record's **Study next**, as one numbered item (`1.`),
then "From" and a link to the record's `#study-next`.

### Code to work on

One row per folder where their newest answer was Wrong or Partly:

- **Code:** the folder, like `` `src/scan/` ``.
- **What it does:** what that code does, in under ten plain words.
- **Last time:** `**Wrong**` or `**Partly**`, the newest result.

Remove the row once they get it Right.

### My records

Add one row at the top of the project's table: date, linked key, what was
built in a few words, then the counts in **Before the code** and **After**,
like `1 right, 2 wrong`. A check-up adds no row here.

## A new person

The first time someone answers:

1. Copy `.learning/templates/person.md` to `.learning/people/<name>.md`, name
   in lowercase. Put their name in the heading. Keep each section's
   description, and replace its example (the project heading, check-up line,
   table or line) with "Nothing yet."
2. Add a link to their page in the **Open your page** line of
   `.learning/README.md`.
3. Tell them to ask the owner of gravity-learning for an invite. Without one,
   they can't push.
