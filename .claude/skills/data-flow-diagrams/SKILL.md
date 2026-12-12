---
name: data-flow-diagrams
description: Use after any change to src/, at plan-build-review step 7 next to project-notes, or when someone asks to draw or update the diagrams of how data moves through the code. Writes Mermaid diagrams in docs/architecture/ that show what each file does and how the pieces connect, then checks them against the code.
---

# Data-flow diagrams

`docs/architecture/` shows a complete beginner how data moves through the code,
from the agent's request to the reply. Every diagram is
[Mermaid](https://mermaid.js.org/intro/), plain text that GitHub draws as a
picture in any Markdown file
([GitHub docs](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)).

This is about the code only. It does not draw the team workflow: skills,
checks or Jira.

## The pages

| Page | What it shows | Redraw it when the change... |
| --- | --- | --- |
| `README.md` | The guide to the diagrams. The big picture, how to read the diagrams, and a list of the other pages | adds, removes or renames a folder in `src/`, or changes how the agent reaches the server |
| `data.md` | Data design: every data shape, where it is made and where it goes | adds, removes or changes a data shape: a tool's input, a result, a message, a type passed between files |
| `files.md` | Which file imports which, and a table of what each file takes in, does and gives back | adds, removes or renames a file in `src/`, or changes an import or what a file does |
| `flows/<tool>.md` | One tool's full flow: the request, the reply, and every way it can fail | changes that tool, or anything its flow passes through |

`<tool>` is the tool's name as the agent sees it, for example
`flows/scan_page.md`. A tool gets a flow page once its file exists in
`src/tools/`. Until then, `README.md` says there are no flows yet.

## Same commit as the code

A diagram is updated in the same commit as the code it draws. That is what
stops diagrams going out of date: a reviewer sees the code change and the
picture change side by side, and `main` never holds one without the other.

- Run this skill **before** any commit that changes `src/`, not after.
- Stage the pages it changed with the code: `git add src/ docs/architecture/`.
- Never commit a `src/` change while `node scripts/check-architecture.mjs`
  fails, or while a page this skill picked in step 3 is left unchanged
  without a reason given in the report.
- If the code is already committed without its diagrams, add the diagram
  changes to that commit before the branch is pushed
  (`git commit --amend` if it is the last commit). If it was already
  pushed, make a follow-up commit and say so.

Every pull request also runs the same script as the `diagrams` check
(`.github/workflows/pr.yml`). A pull request whose diagrams don't match the
code fails there, even if this skill was skipped. The check covers the whole
pull request, not each commit, so the same-commit rule is still this skill's
job.

## How to draw

Every page uses the same rules, so `scripts/check-architecture.mjs` can check
them.

1. **Flowcharts, top to bottom.** Always `flowchart TD`. Other diagram types
   write boxes differently, and the check can't read them. A left-to-right
   diagram squashes everything into one wide row, and GitHub shrinks the
   text to fit. The one exception is the key in `README.md`, which is
   `flowchart LR` with no arrows, so its boxes stack in a column.

   Start every diagram with this line, unchanged, for bigger text and lines
   with right angles:

   ```text
   %%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
   ```

   Then, straight after the `flowchart` line, a title and a description for
   screen readers. The description is the "What it shows" text from rule 2.
   The check fails a diagram without them.

   ```text
   accTitle: Imports today
   accDescr: src/index.ts imports two packages, @modelcontextprotocol/server and @modelcontextprotocol/server/stdio.
   ```
2. **A description and a guide before every diagram.** First, "What it
   shows": two or three short sentences, at about an 8th-grade reading level,
   that say in words what the diagram shows. Someone who skips the diagram
   should still learn what it says. Then "How to read it": what the arrows
   and boxes mean in this diagram. Put each in a GitHub alert
   ([GitHub docs](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts)):
   `[!NOTE]` for "What it shows", which GitHub draws blue, and `[!TIP]` for
   "How to read it", which it draws green. Each has its own icon and title,
   so the colour is never the only clue. Leave a blank line between the two
   alerts, and between the second alert and the diagram.

   ```markdown
   > [!NOTE]
   > **What it shows:** `src/index.ts` is the only file of our code so far.
   > It uses two parts of the MCP SDK package: one builds the server, and one
   > connects it to the agent.

   > [!TIP]
   > **How to read it:** an arrow points from a file to what it imports.
   ```

   Use no other alert types, and no other way of colouring text. GitHub
   strips colour set by hand, and colour tricks with maths formatting read
   badly in a screen reader.

   The diagram's `accDescr` is the same text as "What it shows", without the
   backticks, so a screen reader and a sighted reader get the same
   description.

3. **At most about 12 boxes, and aim for 8.** If a diagram needs more, split
   it into two diagrams, each with its own two lines. One clear view beats
   one big map.
4. **Keep it readable.** A diagram that is wide or tangled is too small to
   read on GitHub.
   - No more than three boxes side by side in any row.
   - No crossing lines. Draw a tree or a straight line of steps. If lines
     still cross, split the diagram.
   - Arrow labels are one to three words. Put anything longer in a numbered
     list under the diagram.
   - When a diagram shows steps in order, like the big picture, data flows
     and tool flows, number the arrows: `|"4: address"|`. Write the number,
     a colon, then the label, in quotes. Never `4.`, which Mermaid reads as
     a list. A two-headed arrow takes both numbers: `|"1: request, 7: reply"|`.
     Under the diagram, a numbered list explains each step with the same
     numbers. Import diagrams have no numbers, because imports have no order.
   - Box labels are at most two short lines: the name, then `(planned)` or a
     few words on what it does.
   - No pair of arrows going back and forth between the same two boxes. Draw
     one two-headed arrow (`<-->`, or `<-.->` if planned) and label both
     directions, for example `|address, results|`.
   - When a diagram shows our code together with something outside the
     server, like the agent, put our code in `subgraph server["Inside the
     server"]`. Diagrams of our code alone, like the import diagrams in
     `files.md`, have no subgraph.
5. **One box per line, one arrow per line.** The only arrows the check can
   read are `a --> b`, `a -.-> b`, `a <--> b` and `a <-.-> b`, each with an
   optional `|label|`, between two box ids. No chains (`a --> b --> c`), no
   `&`, and no other arrow styles. The check reports any other form.
   Define each box on its own line, then draw the arrows between box ids.
   Both ends of every arrow must be boxes defined in the same diagram. In
   `files.md`, arrows mean "imports", which only go one way, so two-headed
   arrows fail there. A diagram starts with a line that is exactly
   ```` ```mermaid ````, never inside a quote (`>`) or a list item, and
   always has its closing fence. The check fails any other fence.
6. **A box id is its name, in lower case, with every other character turned
   into `_`.** `src/index.ts` is `src_index_ts`.
   `@modelcontextprotocol/server/stdio` is `modelcontextprotocol_server_stdio`.
   The check matches arrows to imports by these ids.
7. **A file box shows the file's path** from the repo root:
   `src_index_ts["src/index.ts"]`. Our code is always a rectangle, `[" "]`.
   The check fails a `src/` path in any other shape, and a box with a
   `src_` id but no `src/` path in its label. A second line in the label
   can say what it does: `src_index_ts["src/index.ts<br/>starts the server"]`.
8. **Only code that exists is solid.** A file that `docs/structure.md` plans
   but that doesn't exist yet is drawn dashed and labelled planned:

   ```text
   src_server_ts["src/server.ts<br/>(planned)"]:::planned
   ```

   Never draw a file that neither exists nor appears in `docs/structure.md`.
9. **Arrows.** A solid arrow (`-->`) is something the code does today. A dashed
   arrow (`-.->`) is planned. In `files.md` an arrow means "imports". On the
   other pages it means "data goes here", with a label saying what data:
   `agent -->|request| src_index_ts`.
10. **Every file box links to its file.** Mermaid's own links don't work on
   every viewer, so list the links under the diagram instead:

   ```markdown
   Files in this diagram: [src/index.ts](../../src/index.ts)
   ```

   Use a path relative to the page: `../../src/` from `docs/architecture/`,
   `../../../src/` from `flows/`. A planned file has no link, because it
   has nothing to link to. A folder box links to the folder.

   Write every link as a plain `[text](path)`. An `#anchor` on the end is
   fine. The check fails a link with a title, a path in `<angle brackets>`,
   a reference-style link, and HTML links (`href=`), because it can't check
   where they go.

   A folder box ends in `/`: `src_scan["src/scan/"]`. It is planned while
   the folder holds no file but `.gitkeep`, and solid once it holds code. A
   solid arrow between two folder boxes, or from a folder to a package, is
   right when a real import runs that way from a file inside the folder.
11. **Failure boxes.** In a flow, a box for a way it can fail uses the class
    `fail`, and holds its Reason word for word, from `src/findings/index.ts`:

    ```text
    fail_no_server{{"Couldn't complete. Reason: Nothing answered at this address."}}:::fail
    ```

    Don't rely on colour alone to tell a failure apart. Its label starts with
    "Couldn't complete. Reason:".
12. **Colour every box by its kind.** Give every box one class, and end every
    diagram with this block, so every page uses the same colours. Copy it
    unchanged, but leave out the `fail` line unless the diagram has a fail
    box:

    ```text
      classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
      classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
      classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
      classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
      classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
      linkStyle default stroke:#6E7781,stroke-width:2px
    ```

    | Class | For | Colour | Shape |
    | --- | --- | --- | --- |
    | `code` | our code that exists | blue, solid | rectangle `id["..."]` |
    | `planned` | anything not built yet. Wins over every other class, but the box keeps its kind's shape. | grey, dashed | its kind's shape |
    | `package` | a package the code imports. Label ends "package". | purple | double sides `id[["..."]]` |
    | `outside` | anything outside the server: the agent, a browser | yellow | rounded `id(["..."])` |
    | `outside` | a stream of text: stderr, stdout | yellow | cylinder `id[("...")]` |
    | `fail` | a way a tool can fail | red, thick border | six sides `id{{"..."}}` |

    The key in `README.md` has no arrows, so it has no `linkStyle` line.
    A diagram with a `subgraph server` also gets
    `style server fill:#F8FAFC,stroke:#334155,color:#0F172A`.

    Never change these colours on one page only. Every text colour has at
    least 12:1 contrast with its box, and the arrow colour at least 4:1 on
    GitHub's light and dark backgrounds. Colour is never the only clue: the
    shape and label must say the same thing. This is an accessibility
    project, so its own pages have to pass.

## How to write

- About an 8th-grade reading level: short sentences, everyday words. A
  reader who knows a little JavaScript, but not MCP, should follow it.
- Explain every term in one plain sentence the first time it appears on a
  page, even if another page explained it. No analogies.
- Say what the code does, not what it should do. Only write what the code,
  `docs/structure.md` or `docs/design.md` shows.
- Write "the team", not people's names.

## What each page must have

**`README.md`**

- What this folder is, in two sentences.
- How to read the diagrams: what each colour and shape means, the two kinds
  of arrow, the numbers on arrows, failure boxes, the link lists, and the
  screen-reader text. Then the key: one box of each kind, in a
  `flowchart LR` with no arrows.
- The big picture: the agent, the server's folders in `src/`, the browser and
  the page, with the data that moves between them.
- A table of the other pages, and a list of the tool flows (or "No tools yet").

**`data.md`**

- One diagram of where each data shape is made and where it goes. Split it if
  it passes about 12 boxes.
- A table: shape, what's in it (field names and types), made in (file), goes
  to (file or outside the server). Planned shapes are labelled planned.

**`files.md`**

- The import diagram: every file in `src/`, and every package a file imports.
  Every file in `src/` gets its own box, not only a row in the table. The
  check fails a file that has a link but no box. Split it by folder when it
  passes about 12 boxes.
- A table with one row per file in `src/`: file (linked), takes in, does,
  gives back. Planned files get a row too, labelled planned, with no link.

**`flows/<tool>.md`**

- The request: what the agent sends, field by field.
- The working path, from the request to the reply, through every file it
  passes.
- Every way the tool can fail. Each ends in a `fail` box with its Reason
  word for word, and never at the box for a clean result. Take them from the
  code first. Every case in `docs/design.md`'s "When a scan can't run" table must
  appear, or the page must say it isn't built yet.
- One sentence after the failure diagram: "None of these ends as a pass."
  Only write it if the diagram shows it is true.
- The reply: what the agent gets back, with a short real example.

## Steps

1. **Find what changed.**
   - Run `git diff --name-only HEAD -- src/` for what this commit will
     change, staged or not, and `git status --short src/` for new files.
   - To cover the whole branch, as `plan-build-review` does, also run
     `git diff --name-only main -- src/`.
   - On a first run, when `docs/architecture/` doesn't exist, treat every
     file in `src/` as changed.
   - If nothing in `src/` changed, say so and stop. Change no page.
2. **Read the code.** Read every changed file, and every file that imports it
   or that it imports. Run `node scripts/check-architecture.mjs` once first,
   to see which pages are already out of date.
3. **Pick the pages.** A page is touched if either is true:
   - it names a changed file. Every file box is linked in the list under its
     diagram, so `grep -rl "src/<path>" docs/architecture/` finds each page,
     including every flow the file is part of
   - the "Redraw it when" column of the table above says so

   Only touch those pages, and the diagrams on them that the change reaches.
   Leave the others as they are. A new tool file gets a new flow page.
4. **Draw and write** each picked page, following "How to draw", "How to
   write" and "What each page must have". Keep each page's existing order and
   wording where the code didn't change.
5. **Check your own work.** Run `node scripts/check-architecture.mjs`. It
   checks:
   - AC-1: every solid file box is a file that exists, and every planned box
     is a file that doesn't
   - AC-2: every file in `src/` is linked in `files.md`, and every solid
     arrow in `files.md` matches a real import, and the other way round
   - AC-5: every solid file box has a link to its file on the same page, and
     every link goes somewhere real
   - every diagram has an `accTitle` and an `accDescr`, and every arrow is
     one the check can read

   It prints each problem with the page and the AC. Fix them all and run it
   again until it prints `OK`. It does not check the rest, so do that by
   reading:
   - every diagram has its two lines and at most about 12 boxes
   - every "What it shows" is two or three plain sentences that match the
     diagram, and its `accDescr` is the same text
   - every numbered list matches the numbers on the arrows
   - every term is explained the first time it appears on each page
   - every flow shows every way the tool can fail, and none ends as a pass
6. **Stage and report.** Stage the changed pages with the code
   (`git add docs/architecture/`), so they go in the same commit. List the
   pages you changed and why, any picked page you left unchanged and why, the
   check's last line, and anything you couldn't draw. Commit only when asked,
   and then commit the code and its pages together.

## Limits

- The check can't tell whether a diagram draws. A typo can still break the
  picture on GitHub. Look at the page on GitHub after you push.
- The check can't tell whether a label says the right thing. Read it against
  the code.
