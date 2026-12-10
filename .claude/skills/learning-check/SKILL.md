---
name: learning-check
description: Use on every code ticket, with no skipping, and whenever someone asks to check how well they understand a change. Part 1 (predict) runs before any code is written, Part 2 (understand) after. Writes an honest learning record to the private records repo in .learning/, and updates the person's concepts, the project's records table and its code map. Run it as /learning-check predict or /learning-check understand.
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
- **Answers are kept as written.** Fix typos in everyday words only. Never
  change technical words, code names, commands or numbers, even if they're
  wrong. A wrong command is part of the record.
- **Verdicts are blunt and come with evidence.** ✅ right, 🟡 partly, ❌ wrong.
  Each one gives the reason and the file and line, or the source.
- **Every explanation links its source,** an official doc where one exists,
  per `.claude/skills/prior-art-check`. The AI can be wrong, so the person
  must be able to check.
- **"I don't know" is a fine answer.** Mark it ❌, then teach it right there.
- **One question at a time.** Ask, wait for the answer, then ask the next.
  Never show the answer before they've tried.
- **Short.** About 10 minutes for each part.
- **The agent never pushes.** Give the person the commands to push.

## Step 0: Check the records repo is set up

Do this before writing anything, in both parts.

1. Check `.learning/` exists in the project folder.
2. Run `git check-ignore .learning`. It must print `.learning`.

If either fails, **stop and write nothing.** Say:

> Couldn't run the learning check: `.learning/` is missing or isn't ignored
> by git. Follow "Set up the learning records" in the README, section 3, then
> run this again.

Then run `git -C .learning pull --rebase`, so you start from the team's latest
tables. If it fails, stop and show the error.

**Find the project folder:** `.learning/projects/<project>/`, where
`<project>` is this repo's folder name. If there's no folder by that name,
ask which one it is. Never make a new project folder without asking.

## Part 1: Predict

Run it as `/learning-check predict`, before any code is written.

1. **Who.** Ask who is answering the questions, and who prompted the AI.
   They can be different people.
2. **New person?** If `.learning/people/<name>/concepts.md` doesn't exist,
   set them up first. See [A new person](#a-new-person).
3. **What was asked.** The ticket key, and what was asked in one or two
   sentences, in their words.
4. **Review question.** In their `concepts.md`, find the concept with the
   earliest **Review on** date that has passed. Ask one question on it. First
   ask how sure they are: sure, unsure or guessing. If no date has passed,
   skip this and say so.
5. **3 to 5 questions** about what the change should do and how. Pick
   questions where a wrong guess teaches something: where the code will go,
   what can fail, what a package does, what the agent sees. Before each
   answer, ask how sure they are.
6. **Write the record.** Copy `.learning/templates/record.md` to
   `.learning/projects/<project>/<KEY-##>.md`. Fill in the details table,
   What was asked, and Predict. Leave the rest as it is in the template.
7. Tell them the Predict part is saved, and to run
   `/learning-check understand` once the code is written.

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

   Record how much help each question needed:
   - **alone:** no help
   - **with a hint:** a nudge or a pointer
   - **explained:** an explanation or a diagram
3. **Predicted versus built.** Mark each prediction ✅, 🟡 or ❌, with the
   reason and the file and line in the code.
4. **Go deeper.** For each concept they got 🟡 or ❌:
   - **Sources:** the official docs page.
   - **Exercises:** one or two short ones, as a tick list. They're done on a
     scratch branch, never on `main` or the ticket branch.
   - **Diagram:** a Mermaid diagram, if it helps.
   - **Front-end comparison:** what it's like in front-end code, such as
     React or the browser. Say where the comparison stops being true. Leave it
     out if there's no accurate one.
5. **Teach it back.** Ask them to explain the main idea in two lines, as if
   to a teammate. Keep their words. If it's wrong, say what's wrong.
6. **Focus next.** The one thing to study next.
7. **Fill in the rest of the record,** then update the tables. See
   [Updating the tables](#updating-the-tables).
8. **Check the record will render** on GitHub: tables have the right number
   of columns, collapsed sections have both `<details>` and `</details>`,
   alerts start with `> [!NOTE]` and the like, and placeholders use `{}` not
   `<>`.
9. **Give them the commands to push.** The agent never pushes:

   ```sh
   cd .learning
   git pull --rebase
   git add -A
   git commit -m "<KEY-##> learning record for <name>"
   git push
   ```

## Updating the tables

Do all four, every time. Read each file first.

### 1. The person's `concepts.md`

For each concept in the record (the review question, the predictions and the
questions on the code):

- **Concept names:** before adding a row, look for one that means the same
  thing, and reuse its name. Never make two rows for one concept, or its
  history splits in half.
- **Seen in:** add a link to the record.
- **History:** add one step: how sure they were, then the verdict, like
  `Sure ❌`. Join steps with `→`.
- **Review on:** set from the newest step:
  - ❌: in 3 days
  - 🟡: in 1 week
  - ✅: in 1 month. If the step before was also ✅, double the last gap: 2
    months, then 4.
  - A ❌ or 🟡 starts the gaps over.
- **Where to learn:** the official docs link from Go deeper.

A concept from the code questions has no "how sure". Use the help it needed
instead: alone is ✅, with a hint is 🟡, explained is ❌.

### 2. The project's `README.md`

Add a row at the **top** of the records table, newest first, with all eight
columns:

| Column | What goes in it |
| --- | --- |
| Ticket | The key, linking to the record |
| Date | Today, `YYYY-MM-DD` |
| Answered by | Name |
| Prompted by | Name |
| What was built | A few words |
| Predictions | Count of verdicts on the predictions, like `✅ 2 · 🟡 1 · ❌ 2` |
| Understanding | Count of help needed, like `3 alone · 1 with a hint · 1 explained` |
| Focus next | The one thing to study |

### 3. The main `README.md`

Add 1 to the project's **Records** count in the Projects table.

### 4. The project's `map.md`

- **Records:** add the record to each part of the code the change touched.
- **The person's column:** set it to their latest result for that part: ✅,
  🟡 or ❌.
- **New parts:** add a row for any part of the code that isn't there yet,
  with `—` for everyone else.
- **Built now:** remove "(planned)" from a part once it exists in the code.
- **Diagrams:** add a link once that part has its own flow chart in
  `docs/architecture/flows/`. Use full GitHub links, like
  `https://github.com/alex-monro/radar-mcp/blob/main/docs/architecture/flows/<file>.md`.

## A new person

The first time someone answers:

1. Copy `.learning/templates/concepts.md` to
   `.learning/people/<name>/concepts.md`. Use their name in lowercase for the
   folder. Put their name in the heading, set the code map links, and delete
   the example row.
2. Add a column with their name to every project's `map.md`, with `—` in
   every row.
3. Tell them to ask the owner of gravity-learning for an invite. Only the
   owner can send one. Without it, they can't push.
