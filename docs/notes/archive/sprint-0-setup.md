# Sprint 0, setup

**Goal:** the repo, the agent setup and both machines are ready, and the team
can pick up a ticket.

## What happened

### GRAVITY-25 · Create the GitHub repo and push

**What:** the project started from the official MCP TypeScript tutorial, with
`AGENTS.md`, two skills and a decision log added, and went up on GitHub.
`AGENTS.md` is the instruction file every developer's AI agent reads first. A
skill is a written procedure an agent follows.

**Why:** the tutorial was chosen over a ready-made preset because the preset
bundles everything into one file, and Playwright usually cannot be bundled.

### GRAVITY-9 · Jira workflow rules

**What:** rules for working from Jira. A branch name starts with its ticket
key, the key goes in every commit message, and every code ticket needs a
branch and a pull request.

**Why:** the key is what links a branch, its commits and its pull request back
to the ticket.

### GRAVITY-7 · Line endings

**What:** a `.gitattributes` file that stores every text file with the same
line endings.

**Why:** the commit says "for cross-machine work". The team works on different
machines.

### GRAVITY-10 · Protocol check scripts

**What:** two npm scripts, `inspect:modern` and `inspect:legacy`. Each starts
the server with the MCP Inspector and asks it for its list of tools. The
Inspector is the official tool for testing an MCP server.

**Why:** MCP has an older and a newer version of its protocol, and real clients
still use both. Each script checks one of them.

### GRAVITY-30 · Protect main

**What:** a GitHub rule on `main`. Changes need a pull request, and force
pushes and deleting the branch are blocked.

**Why:** so nothing lands on `main` without a pull request.

### GRAVITY-31 · Codebase layout

**What:** the folder layout in `docs/structure.md` and a "Where code goes"
section in `AGENTS.md`.

**Why:** MCP publishes no layout guidance, so the team chose one and wrote it
down. The aim is to keep the plain-English code separate so other products can
reuse it.

### GRAVITY-32 · Remove code that went in ahead of its tickets

**What:** the code that shipped with GRAVITY-31 was removed. The folders and
the docs stayed.

**Why:** it was written and merged without review, and nobody on the team
could defend it. Code nobody understands is worse than no code.

### GRAVITY-7 · Review the plan and setup

**What:** the design now says how the scanner finds a browser. It tries Chrome,
then Edge, then Playwright's own Chromium. If none starts, it says "couldn't
check" with the command to install one.

**Why:** installing Playwright does not download a browser, so a fresh install
would fail on its first scan.

### GRAVITY-36 · Turn off agent attribution

**What:** a shared Claude Code settings file that stops Claude Code adding
lines like "Co-Authored-By: Claude" to commits and pull requests.

**Why:** the repo's rule is that git history carries no agent attribution.
Codex has its own settings and is not covered by this file.

### GRAVITY-34 · Check every pull request builds and starts

**What:** a GitHub Actions check. On every pull request to `main` it installs,
builds, and runs both protocol checks. GitHub Actions is GitHub's tool for
running steps automatically.

**Why:** so a change that breaks the build is caught before it reaches `main`.

### GRAVITY-33 · Project notes

**What:** this folder, and the `project-notes` skill that keeps it up to date.
Each branch adds its entry before it is pushed.

**Why:** so someone new can understand the project in plain English without
reading every ticket and pull request.

### GRAVITY-48 · The plan-build-review skill

**What:** a skill, `plan-build-review`, that takes one ticket from questions to
reviewed, checked code in eight steps: confirm intent, research, plan, plan
approval, build, review and fix, report, learn. It runs only when someone types
`/plan-build-review`. Every ticket that changes `src/` or adds a dependency
goes through it.

**Why:** so every code ticket is planned, approved and reviewed the same way
before it reaches a pull request. It was adapted from an existing build loop,
with this repo's rules in place of the old ones.

### GRAVITY-50 · A README for a new teammate

**What:** a `README.md` that walks a new teammate through the project in order:
get access, install the tools, set up the repo, what to read, and how to take a
first ticket to a pull request. It ends with the roadmap.

**Why:** a new teammate joins next week, and until now that knowledge was spread
over `AGENTS.md`, `docs/` and the skills, with nothing saying where to start.

### GRAVITY-52 · The README roadmap as a table

**What:** the four planned pieces in the README's roadmap are now a table,
matching `docs/design.md`. The unplanned "Later" ideas stay a list.

**Why:** each piece has the same facts, so a table is quicker to scan.

### GRAVITY-49 · Fail a pull request that has no notes entry

**What:** a second check on every pull request, called `notes`. It fails if
the pull request changes nothing in `docs/notes/`, and says to run the
`project-notes` skill. It does not read what the note says.

**Why:** the rule that every branch adds a note was only an instruction to the
agent. A person working without the agent, or an agent that skips the step,
could merge with no note and nobody would notice.

### GRAVITY-38 · Mark planned files in AGENTS.md

**What:** the "Where code goes" section of `AGENTS.md` now marks every file
that is not built yet as "(planned)". That covers `server.ts`, `version.ts`,
`tools/index.ts`, `scan/browser.ts` and the entry guard in `index.ts`. The
rule about importing `index.ts` now says it starts the server on import today.

**Why:** an agent reading `AGENTS.md` would trust a safety check that does
not exist yet.

### GRAVITY-39 · Say who pushes and opens pull requests

**What:** `AGENTS.md` now says agents commit when asked and then stop. The
person who ran the agent pushes the branch, opens the pull request, and moves
the ticket to In Review with the link.

**Why:** the old rule said "Never push" but every ticket needs a pull request,
and nothing said who pushes.

### GRAVITY-40 · State the Node version

**What:** setup in `AGENTS.md` and the README now asks for Node 24, and
`package.json` says the server needs Node 22.12 or newer. npm warns anyone
installing on an older Node.

**Why:** on Node 20, npm does not fail. It quietly installs an old Inspector
that cannot run the protocol checks. This happened during GRAVITY-34.

### GRAVITY-41 · Install Playwright's browser during setup

**What:** setup in `AGENTS.md` now installs Playwright's own Chromium with
`npx playwright install chromium`. Chromium is the open-source browser that
Chrome is built on.

**Why:** scans use Chrome or Edge when one is installed, so users rarely need
it. Developers do, to test what happens when neither is there and to compare
results between browsers.

### GRAVITY-42 · Point setup at the inspect scripts

**What:** the last setup step in `AGENTS.md` now runs `npm run inspect:modern`
and `npm run inspect:legacy` instead of the long Inspector commands. It also
says both print an empty tool list until `scan_page` exists.

**Why:** the scripts already existed, and an empty list looked like a broken
server.

### GRAVITY-43 · Fix the import rule

**What:** `AGENTS.md`, `docs/structure.md` and the overview now say `tools/`
uses both `scan/` and `findings/`, and that `scan/` and `findings/` never
import each other.

**Why:** the old rule allowed `scan/` to import `findings/`, but `scan/` only
returns raw axe-core results, so it never needs to. Only `tools/` does.

### GRAVITY-44 · Link the libraries AGENTS.md names

**What:** every library and tool `AGENTS.md` names now links to its official
page: MCP, axe-core, TypeScript, the MCP server package, Zod, Playwright, the
axe-core Playwright package, the MCP tutorial, Node, nvm and the MCP Inspector.

**Why:** `AGENTS.md` has a rule never to name a library without a link, and
it broke that rule itself.

### GRAVITY-37 · Fail a pull request that carries agent attribution

**What:** a new check on every pull request, called `attribution`. It reads
every commit message and the pull request description, and fails on an
agent's `Co-Authored-By` line, "Generated with" an agent, a claude.ai link, a
`Claude-Session` line or the 🤖 emoji. It runs again when the description is
edited.

**Why:** only Claude Code has a setting that turns attribution off. Other
tools add it by default, and once merged it is public on GitHub.

### GRAVITY-51 · A pull request template

**What:** every new pull request now starts from a template: the ticket key,
why, the type of change, what changed, what was checked and what was not.
Step 7 of `plan-build-review` now hands back a filled-in description, and the
README tells people to use it and what to look for when reviewing. The
README was also rewritten in simpler words, with the pull request steps split
into smaller parts, and step 9 now walks a reviewer through every step,
from reading the description to merging.

**Why:** the skill leaves no trace in the repo, so nothing showed whether a
`src/` change went through it or what it left unchecked. Review is where that
gets caught.

### GRAVITY-58 · design.md in plain language

**What:** `docs/design.md` is rewritten at about an 8th-grade reading level.
Long sentences are shorter, dense paragraphs are lists, and terms like
selector, severity and headless are explained. Every fact, number, link and
rule is unchanged. The sample output and the "couldn't check" messages are
word for word, because the code will copy them.

It is also reorganised into five parts, starting with an "At a glance"
summary. The ticket was wording only, but the team also added two things:

- a section saying Radar is an assistant, not a compliance guarantee or an
  audit, and is open about what it can't check
- what the [A11Y Project checklist](https://www.a11yproject.com/checklist/)
  can and can't automate, and two new tools after V1 to cover more of it

**Why:** the doc was accurate but hard to read, and new teammates read it
early.

### GRAVITY-59 · structure.md in plain language

**What:** `docs/structure.md` is rewritten at about an 8th-grade reading
level. Each of the five mistakes now has its own heading, long sentences are
shorter, and terms like lazy launch and symlink are explained. The folder tree,
every rule and every number are unchanged. The planned import check now points
to GRAVITY-53, which replaced GRAVITY-23 for that job.

The README roadmap also gets the two new tools from GRAVITY-58, so it
matches the design doc. A follow-up pull request adds a short guide to the
README on which "Type of change" box to tick and how to tick it, and says
when `verify-change` and `project-notes` already ran and when to ask for
them. The README was then tightened: section 6 opens with a "who does what"
table showing Claude does most of the work and the person pushes and checks,
it has eight steps instead of nine, and the description step is now "get it
written, then check it".

**Why:** anyone adding a file reads this first, and it was hard to read.

### GRAVITY-60 · decisions.md in plain language

**What:** `docs/decisions.md` is rewritten at about an 8th-grade reading
level, with a short "Adding a decision" note at the top. Every decision,
reason, number and link is unchanged. One decision from today was added:
whoever approves a pull request merges it. The `project-notes` skill's
writing rules now also ask for about an 8th-grade reading level, and it now
adds each decision to `docs/decisions.md` as well as the sprint notes.

**Why:** the reasons are what stop settled questions being reopened, so they
need to be easy to read. Nothing told anyone how to write new entries, and
no skill added them, so decisions only reached the file when someone
remembered.

### GRAVITY-61 · AGENTS.md in plain language

**What:** `AGENTS.md` is rewritten at about an 8th-grade reading level. Long
sentences became short ones or lists. Every rule, link, command and number is
kept, and no "never" got weaker. The scope now names all five pieces after
version one. The "say what was and wasn't checked" rule from the design is now
listed with the others. The folder map and the two finishing skills are now
tables, and the map says which folders are still empty.

**Why:** every person and every agent reads this file first, so it has to be
the easiest doc to follow.

### GRAVITY-62 · The skills in plain language

**What:** three of the four skills in `.claude/skills/` are rewritten at about
an 8th-grade reading level: `plan-build-review`, `verify-change` and
`prior-art-check`. Long sentences became short ones, lists or tables. The
steps, commands, links and rules are unchanged. `project-notes` was already
plain, so only its file lists became tables. The scope rule in
`plan-build-review` now names all five pieces after version one. A skill is a
set of written steps that Claude follows.

**Why:** the skills still used old wording that no longer matched
`AGENTS.md`, such as "protocol eras" and "at module load".

### GRAVITY-45 · Drop AGENTS.local.md

**What:** `AGENTS.local.md` is gone from `.gitignore` and `AGENTS.md`. Personal
notes are optional and stay on your machine. Claude Code reads
`CLAUDE.local.md` in the repo, which git ignores. Codex reads
`~/.codex/AGENTS.md`, which applies to every repo.

**Why:** no tool the team uses reads `AGENTS.local.md`, so notes written there
were silently ignored.

### GRAVITY-54 · verify-change uses the inspect scripts

**What:** step 2 of the `verify-change` skill now runs `npm run inspect:modern`
and `npm run inspect:legacy` instead of the long Inspector command. It also
says that `"tools": []` is the right answer until `scan_page` exists.

**Why:** `AGENTS.md` setup already used the two scripts, so the skill and setup
said different things. Without the note, an agent could report the empty tool
list as a failure.

### GRAVITY-63 · prior-art-check fits this project

**What:** the `prior-art-check` skill is rewritten around one idea: assume you
don't know, and research first. It ends with a report that teaches the reader
in plain words and marks every claim as checked, from the project, or not
checked, each with a source. Its triggers name this project's cases.

**Why:** the old skill was long and written for a React app. The team wanted
it short, honest about what is known, and useful for learning.

### GRAVITY-46 · A start-ticket skill

**What:** a short `start-ticket` skill. It writes a ticket in the team's format
(Why, What to build, Done when, Out of scope), shows it for an OK, then creates
it under an epic in the active sprint. Starting a ticket, new or existing, also
moves it to In Progress and makes its branch. `AGENTS.md` and the README point
to it.

**Why:** new tickets landed outside the sprint, and starting one took several
steps by hand. The team wanted it kept basic.

### GRAVITY-53 · A check for the two src/ rules

**What:** a fourth pull request check, `src-rules`, runs
`scripts/check-src.sh`. It fails if anything in `src/` uses `console.log`,
`console.info`, `console.debug` or `console.dir`, which all print to stdout.
It also fails if a file in `src/findings/` imports anything whose path doesn't
start with `./`, which blocks packages, Node's built-ins, `scan/` and `tools/`.

**Why:** both rules break the product when forgotten, and until now only
`AGENTS.md` said so. Nothing checked them.

### GRAVITY-64 · Diagrams of how data moves through the code

**What:** a new `data-flow-diagrams` skill draws the code as Mermaid diagrams
in `docs/architecture/`. Mermaid writes a diagram as plain text, and GitHub
draws it. A script, `scripts/check-architecture.mjs`, checks the diagrams
against `src/`. The skill runs before every commit that changes `src/`,
and the diagrams go in the same commit as the code.

**Why:** the docs said where code goes, but nothing showed how data moves
from the agent's request to the reply. A new teammate needs a picture.

### GRAVITY-65 · Fail a pull request whose diagrams don't match the code

**What:** a fifth pull request check, `diagrams`, runs
`scripts/check-architecture.mjs`. It fails if a diagram in
`docs/architecture/` no longer matches `src/`: a missing or wrongly drawn
file, an import with no arrow, or a broken link.

**Why:** the `data-flow-diagrams` skill only works if someone runs it.
Nothing stopped diagrams going out of date when it was skipped.
### GRAVITY-67 · Agents test their checks harder

**What:** tickets that change `scripts/` or `.github/workflows/` now go
through `/plan-build-review`, like `src/`, so a second agent tries to break
them. `verify-change` gained a step: every check or script is tested with a
case it must fail, one it must pass, and one where it can't run, which must
fail. It also says to re-read skills, not work from memory.

**Why:** the agents writing GRAVITY-53's check missed two holes that only an
outside review caught.

### GRAVITY-68 · Review and harden the diagrams check

**What:** `scripts/check-architecture.mjs`, which the `diagrams` check runs,
went through `/plan-build-review` after it merged. It now fails on anything
it can't read, instead of skipping it: diagrams written in an unusual way,
file boxes in other shapes, links in other forms, and import lines it can't
parse. A `src/` file now needs a box in `files.md`, not just a link.

**Why:** GRAVITY-65 merged before its review. The review found ways the check
passed while a diagram was wrong.

### GRAVITY-68 · Remove the test file left on main

**What:** `src/leaf.ts` and its temporary row in `docs/architecture/files.md`
are removed. They were only there to prove the `diagrams` check fails on
GitHub.

**Why:** #36 was merged before the commit that removed them, so `main`'s own
`diagrams` check failed.

### GRAVITY-47 · The ticket key goes into commit messages by itself

**What:** a git hook, a small script git runs on each commit, adds the ticket
key from the branch name to the start of a `git commit -m` message. A message
that already has a key is left alone, and an empty one still aborts. `npm ci`
turns the hook on, and it can never stop a commit or break an install.

**Why:** people forget the key, and the key is what links a commit to its
Jira ticket.

## Decisions

- **Version one is one tool, `scan_page`.** Everything else depends on
  something untested, and version one has to ship.
- **No AI call inside the server.** The agent calling the tool is already an
  AI, so there is no key to manage and no cost.
- **No score out of 100.** A perfect score has been shown on a page people
  could not use.
- **The shared plain-English code starts as a folder here, not a package.**
  Nobody has used it yet, so what belongs in it is unknown.
- **Empty folders from the start.** The layout is visible the moment you open
  the repo, and no code is written ahead of the ticket that needs it.
- **Use a browser already on the machine.** See GRAVITY-7 above. Still open:
  whether axe-core gives the same results in Chrome as in Playwright's
  Chromium.
- **Jira kept simple.** No story points, no numbers in ticket titles, and
  ticket status updated from commit messages. At this team size the extra
  tracking tells you nothing.
- **Every pull request needs a notes entry, even a tiny one.** There is no
  way to skip the `notes` check. One gets added only if the team finds it
  needs one.
- **Whoever approves a pull request merges it.** They also move the ticket to
  Done, so the person who reviewed it closes the loop.
- **A person can still be a co-author.** The attribution check only fails a
  `Co-Authored-By` line that names an agent, so a teammate can be credited for
  pair work. The catch is a list of agent names to keep up to date.
- **Personal notes are optional, and the file depends on the tool.**
  `CLAUDE.local.md` for Claude Code, `~/.codex/AGENTS.md` for Codex, which
  covers every repo. Neither reaches GitHub.
- **prior-art-check reports claims, not a comparison table.** Every claim is
  marked checked, from the project, or not checked, with a source. Comparing
  several packages side by side was dropped to keep the skill short.
- **start-ticket uses the Jira connection in Claude Code, not `twg`.** The
  connection can put a new ticket in the active sprint when it creates it.
  `twg` wasn't installed, and no sprint command for it was found.
- **The src-rules check skips `console.log` inside a comment.** A comment
  can't print anything, so failing on it would only add noise. Code after a
  closed `/* */` comment on the same line is still checked.
- **Diagrams in Mermaid, not mind maps.** Data moves between parts in more
  than one direction, and a mind map can only draw a tree. Each diagram stays
  under about 12 boxes, because one big map was too hard to read.
- **The diagrams check looks at the diagrams, not at which files changed.**
  Failing every pull request that changes `src/` without changing
  `docs/architecture/` would also fail small fixes that change no diagram.
- **Scripts and workflows count as code.** They go through
  `/plan-build-review`, because they decide what reaches `main`.
- **The diagrams check fails on what it can't read.** Learning every way to
  write a diagram or an import would need a parser. Rejecting the rest keeps
  the script small and never passes by accident.
- **A commit hook that only saves typing is fine.** It never blocks a
  commit, and if it is off you type the key yourself. A diagrams hook was
  turned down earlier because it had to enforce a rule, and a hook can be
  skipped.

The full list, with sources, is in `docs/decisions.md`.
