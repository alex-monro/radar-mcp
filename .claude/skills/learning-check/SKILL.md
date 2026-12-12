---
name: learning-check
description: Use on every code ticket, with no skipping, and whenever someone asks to check how well they understand a change, including one they didn't build. Part 1 (predict) runs before the person has seen the code, Part 2 (understand) after. Writes an honest learning record to the private records repo in .learning/, and updates the person's concepts, the project's records table and its code map. Run it as /learning-check predict, /learning-check understand, or /learning-check catch-up GRAVITY-## for a ticket someone else built.
---

# Learning check

The team must understand the code the AI writes, not just ship it. This skill
is the learning loop: guess before the code is written, check after, and keep
an honest record of both. It's for learning, not grilling.

Read this file again every time. Read the templates and tables in `.learning/`
fresh each time too. They change. Don't work from memory.

## Rules for the whole check

- **Records stay private.** They live only in `.learning/`, the clone of the
  private gravity-learning repo. Never put anything from a record in this
  repo: not in `docs/notes/`, commits, pull requests or Jira. This repo is
  public.
- **Their answer and the correct answer are never mixed.** Their words go
  only under **Your answer**, **Your prediction** and Teach it back. The
  right answer goes only under **Correct answer** or a **Correction** note.
- **Answers are kept as written.** Fix typos in everyday words only. Never
  change technical words, code names, commands or numbers, even if they're
  wrong. A wrong command is part of the record.
- **Verdicts are words, blunt, and come with evidence.** Right, Partly or
  Wrong, never emojis: a screen reader reads ❌ as "cross mark".
  Each one gives the reason and the file and line, or the source.
- **Every explanation links its source,** an official doc where one exists,
  per `.claude/skills/prior-art-check`. The AI can be wrong, so the person
  must be able to check.
- **"I don't know" is a fine answer.** Mark it Wrong, then teach it right there.
- **One question at a time.** Ask, wait for the answer, then ask the next.
  Never show the answer before they've tried.
- **Short.** About 10 minutes for each part.
- **The agent never pulls or pushes.** gravity-learning is private, and the
  agent has no GitHub login, so a `git pull` or `git push` it runs gets stuck.
  Give the person the command instead, with the full path, because their shell
  may not be in the project folder.

## Step 0: Check the records repo is set up

Do this before writing anything, in both parts.

1. Check `.learning/` exists in the project folder.
2. Run `git check-ignore .learning`. It must print `.learning`.

If either fails, **stop and write nothing.** Say:

> Couldn't run the learning check: `.learning/` is missing or isn't ignored
> by git. Follow "Set up the learning records" in the README, section 3, then
> run this again.

Then ask the person to run this, so you start from the team's latest tables:

```sh
! git -C <full path to the project>/.learning pull --rebase
```

`-C .learning` runs git inside that folder. If it fails, stop and show the
error. Never run the pull yourself.

**Find the project folder:** `.learning/projects/<project>/`, where
`<project>` is this repo's folder name. If there's no folder by that name,
ask which one it is. Never make a new project folder without asking.

## How sure

Before each prediction, ask how sure they are. Record one of three words:

- **Sure:** "sure", "pretty sure", "confident"
- **Unsure:** "not sure", "I think", "maybe"
- **Guessing:** "no idea", "just guessing"

If an answer doesn't fit, ask which of the three it is.

## Part 1: Predict

Run it as `/learning-check predict`, before any code is written.

1. **Who.** Ask who is answering the questions, and who prompted the AI.
   They can be different people.
2. **New person?** If `.learning/people/<name>/concepts.md` doesn't exist,
   set them up first. See [A new person](#a-new-person).
3. **What was asked.** The ticket key, and what was asked in one or two
   sentences, in their words.
4. **Review question.** In their `concepts.md`, find the concept with the
   earliest **Next review** date that has passed. Only that one comes up this
   ticket. Ask one question that tests its **What to review**, not some other
   part of the concept. First ask how sure they are: sure, unsure or
   guessing. If no date has passed, skip this and say so.
5. **3 to 5 questions** about what the change should do and how. Pick
   questions where a wrong guess teaches something: where the code will go,
   what can fail, what a package does, what the agent sees. Before each
   answer, ask how sure they are.
6. **Write the record.** Copy `.learning/templates/record.md` to
   `.learning/projects/<project>/<KEY-##>-<name>.md`, with their name in
   lowercase, like `GRAVITY-88-mike.md`. Fill in the details table,
   What was asked, and Predict. In the Predictions table, put `—` under
   **Result** and **Correct answer** for now. Leave the rest as it is in the
   template.
7. Tell them the Predict part is saved, and to run
   `/learning-check understand` once the code is written.

If the code already exists, for a trial or because the check was missed, say
so in a `> [!NOTE]` under What was asked, so nobody mistakes the predictions
for real ones.

Don't mark the predictions yet. You don't know what will be built.

## Part 2: Understand

Run it as `/learning-check understand`, after the code is written and before
the pull request.

1. **Read the change:** `git diff main` and the record's Predict part.
2. **3 to 5 questions on the real code.** Ask about why, not just what: why
   this file, what happens if this fails, what this line sends where. For each
   one, help comes in stages, and only when they ask or are stuck:
   1. **Nudge:** a hint, without the answer.
   2. **Pointer:** the file and line.
   3. **Explanation:** the answer, with its source.
   4. **Diagram:** a Mermaid diagram, if it still isn't clear.

   Put each question's hints and correct answer together in one collapsed
   `<details>` section below the table, as the template shows.

   Record two things for each question, separately:
   - **Help needed:** alone (no help), with a hint (a nudge or a pointer), or
     explained (an explanation or a diagram).
   - **Verdict:** Right, Partly or Wrong on the answer itself. An answer
     given alone can still be Partly or Wrong. Then explain what was missing, with its source.
3. **Mark the predictions.** In the Predictions table, fill in **Result**
   (Right, Partly or Wrong) and **Correct answer**: one line on what the code
   really does, with a link to the file and line. Never add a second table
   that repeats the predictions.
4. **Go deeper.** One row in the Go deeper table for each concept they got
   Partly or Wrong:
   - **Source:** the official docs page.
   - **Try this:** one short exercise, in one line. It's done on a scratch
     branch, never on `main` or the ticket branch.
   - **Diagram:** a Mermaid diagram below the table, if it helps.
   - **Like in front-end code:** one line on what it's like in front-end
     code, such as React or the browser, and where the comparison stops being
     true. Write **—** if there's no accurate one.
5. **Teach it back.** Ask them to explain the main idea in two lines, as if
   to a teammate. Keep their words. If it's wrong, say what's wrong in a
   **Correction** note below it.
6. **Focus next.** The one thing to study next.
7. **Fill in the rest of the record,** then update the tables. See
   [Updating the tables](#updating-the-tables).
8. **Keep it short.** Explain no term in the record: `guide.md` does that
   once, and the record links to it. Keep each table cell to a line.
9. **Check the record will render** on GitHub: tables have the right number
   of columns, a `|` inside a cell is written `\|`, collapsed sections have
   both `<details>` and `</details>`, alerts start with `> [!NOTE]` and the
   like, and placeholders use `{}` not `<>`.
10. **Give them the command to push.** The agent never pushes. Commit before
   pulling: `git pull --rebase` refuses to run with uncommitted changes.

   ```sh
   ! cd <full path to the project>/.learning && git add -A && git commit -m "<KEY-##> learning record for <name>" && git pull --rebase && git push
   ```

## Catch-up: a ticket someone else built

Run it as `/learning-check catch-up GRAVITY-##`. It's for a reviewer, or
anyone learning a part of the code they didn't build. A **—** in their column
of `map.md` shows where they haven't been yet.

It's Part 1 and Part 2, with three changes:

1. **Predict from the ticket and the pull request description only.** Ask
   them not to open the diff until the predictions are saved. If they've
   already read the code, say so in a `> [!NOTE]`, as for a trial.
2. **"Prompted by"** is whoever built it. Read it from the builder's record or
   the pull request.
3. **The record is their own:** `<KEY-##>-<name>.md`, like
   `GRAVITY-71-alex.md`, named like every record. Never write into the
   builder's record.

For Part 2, read the change from the pull request: `git diff main...<branch>`
while it's open, or `git show <merge commit>` once it's merged. Then update
the tables as usual, for the person catching up.

## Updating the tables

Do all five, every time. Read each file first.

### 1. The person's `concepts.md`

For each concept in the record (the review question, the predictions and the
questions on the code):

- **Which table:** each project has its own section, `## <project>`. A
  concept goes in the table of the project the record is for. If that
  project has no section yet, add one from the template: the heading, one
  line from the project's records page saying what it is, and links to its
  records page and `map.md`. A concept that comes up in two projects has a
  row in each, with its own dates.
- **Concept names:** before adding a row, look in that project's table for
  one that means the same thing, and reuse its name. Never make two rows for
  one concept in the same project, or its history splits in half.
- **Seen in:** add a link to the record.
- **Guesses (before the code):** for a prediction or the review question, add
  how sure they were, then the verdict, like `Sure, wrong`.
- **Code questions (after):** for a question on the code, add the verdict
  alone, like `Partly`. There was no guess first, so there's no "how sure".
- In both columns, join steps with `→`, oldest first. Put **—** in a column if
  the concept hasn't come up that way yet. Replace the **—** the first time
  it does.
- **Next review:** set from the newest step in either column, with the rule
  in brackets, like `2026-12-12 (Wrong: 3 days)`:
  - Wrong: in 3 days
  - Partly: in 1 week
  - Right: in 1 month. If the step before was also Right, double the last
    gap: 2 months, then 4.
  - A Wrong or Partly starts the gaps over.
- **What to review:** the specific point they missed, in a few words, from
  the newest Wrong or Partly, like "finally runs even after return". Take it
  from the record's answer for that question. After a Right, write "the
  concept in general".
- **Where to learn:** the concept's name is a link to the official docs
  from Go deeper. There is no separate column for it.


### 2. The project's `README.md`

Add a row at the **top** of the records table, newest first, with all eight
columns:

| Column | What goes in it |
| --- | --- |
| Ticket | The key, linking to the record. Several people can have a row for one ticket. |
| Date | Today, `YYYY-MM-DD` |
| Answered by | Name |
| Prompted by | Name |
| What was built | A few words |
| Predictions | Count of verdicts on the predictions, like `2 right · 1 partly · 2 wrong` |
| Understanding | Count of help needed, like `3 alone · 1 with a hint · 1 explained` |
| Focus next | The one thing to study |

### 3. The main `README.md`

Add 1 to the project's **Records** count in the Projects table.

### 4. The project's `map.md`

- **Records:** add the record to each part of the code the change touched.
- **The person's column:** set it from this record's verdicts on that part:
  the most common one, and the lower one if there's a tie. Write it as Right,
  Partly or Wrong. If the change touched that part but no question covered
  it, write **Not asked**, unless the cell already has a verdict. A verdict
  always replaces **Not asked**. **—** means only "never worked on it".
- **New parts:** add a row for any part of the code that isn't there yet,
  with `—` for everyone else.
- **Built now:** remove "(planned)" from a part once it exists in the code.
- **Diagrams:** add a link once that part has its own flow chart in
  `docs/architecture/flows/`. Use full GitHub links, like
  `https://github.com/alex-monro/radar-mcp/blob/main/docs/architecture/flows/<file>.md`.

### 5. The person's **Next up**

Last, rewrite the **Next up** box at the top of their `concepts.md` from the
tables you just updated. Never add to it: replace all of it.

- **Next review:** the earliest **Next review** date, and its concepts.
- **Code to work on:** their Wrong and Partly parts in each project's
  `map.md`, then their **Not asked** parts.
- **Focus next:** from their newest record, linking to it.

Link each line to where it comes from. Keep it to these three lines.

## A new person

The first time someone answers:

1. Copy `.learning/templates/concepts.md` to
   `.learning/people/<name>/concepts.md`. Use their name in lowercase for the
   folder. Put their name in the heading, and replace the example section
   with one for the project they're answering on, with an empty table. Add a link to it under **Where to start** in
   `.learning/README.md`.
2. Add a column with their name to every project's `map.md`, with `—` in
   every row.
3. Tell them to ask the owner of gravity-learning for an invite. Only the
   owner can send one. Without it, they can't push.
