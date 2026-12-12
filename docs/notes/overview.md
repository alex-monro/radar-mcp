# Radar MCP, in plain English

## What this is

Radar MCP gives an AI coding agent, such as Claude Code, a way to check a web
page for accessibility problems. Accessibility problems are things that stop
some people from using a page, for example an image a screen reader cannot
describe, or a button you cannot reach with a keyboard.

MCP, the Model Context Protocol, is the standard way to give an AI agent tools
it can call. This project is an MCP server, which is a small program on the
developer's own computer. The agent starts it, talks to it, and closes it.
Nothing is hosted anywhere, and Radar sends its results only to the agent. The
agent does send what it reads, including scan results, to the company that
runs its AI, and the page being scanned can load whatever it asks for.

## Who it is for

A developer building a site with an AI agent who is not an accessibility
expert. They want to know what is broken, who it affects, and what to fix
first.

## How it will work

Version one has one tool, `scan_page`.

1. The agent calls `scan_page` with the address of a page, usually one running
   on the developer's own machine.
2. The server opens the page in a real browser using Playwright, a library that
   controls a browser from code.
3. It runs axe-core on the page. axe-core is the standard library for finding
   accessibility problems automatically.
4. It turns axe-core's results into short plain English, worst problem first,
   and sends that back to the agent.

If the scan could not run, it says it couldn't complete, with a next step,
and never "no problems found".

## Where things stand

The server has one tool, `placeholder_scan`, a first version of `scan_page`.
It opens a page in the person's own Google Chrome, with a fresh, empty profile
so it sees none of their cookies or logins. It runs axe-core and returns a
short plain-English report: problems grouped by severity, worst first, each
with a short title, a count, its rule id, a sentence saying who is affected
for 21 common rules, and up to three places on the page where it happens.
Those places are CSS selectors copied from the page, one per line and cut
short. It doesn't yet cap the length of the whole reply. If the scan can't
finish, it says it couldn't complete, why, and what to do next. Its name is
a placeholder until the team picks one. `npm test` runs the first tests, on
the code that writes the reply and on how scan failures are sorted.

The code sits in these folders:

- `src/tools/` holds the tools the agent can call.
- `src/scan/` holds the browser and axe-core code.
- `src/findings/` turns results into plain English and writes every word of
  the reply. It imports nothing, so the Radar site and the Orbit extension can
  reuse it later.

Imports only go one way. `tools/` uses `scan/` to run the scan and
`findings/` to turn the results into text. `scan/` and `findings/` never
import each other.

## How the team works

Every piece of work is a Jira ticket in the GRAVITY space, built on its own
branch named after the ticket, and merged into `main` through a pull request.
On a ticket branch, a git hook adds the ticket key to `git commit -m` messages.
GitHub checks that every pull request builds and starts, that it adds an
entry to the notes in this folder, that it carries no agent attribution, and
that `src/` prints nothing to stdout and `src/findings/` imports nothing from
outside itself.
Every pull request starts from a short template: a three-line TL;DR, then
tables of what changed and what was checked, and what was not, so the
reviewer can see it at a glance.

Every known security risk is listed in `docs/security.md`, with what we do
about it and what that fix doesn't cover. Every security problem, however it's
found, becomes a ticket that adds or updates its row. `SECURITY.md` tells
people how to report a problem privately.

A ticket that changes code first goes through the `plan-build-review` skill. A
skill is a written procedure an agent follows. This one has the agent ask
questions, research, write a plan, have fresh agents with no memory of the
conversation read the plan cold, get a person to approve it, build it, review
it, and report what was checked.

The team keeps learning records, on how well each person understands the code,
in a private repo. Each person clones it into `.learning/`, which git ignores,
and nothing from it goes into this public repo. `plan-build-review` runs the
`learning-check` skill on every code ticket: the builder predicts at the start
and answers questions on the code at the end, and the reviewer does the same
with a catch-up.

## Where to read more

- `README.md` for a new teammate's first steps, in order.
- `AGENTS.md` for the rules every developer and agent follows.
- `docs/design.md` for what the product is and why.
- `docs/structure.md` for where code goes.
- `docs/architecture/` for diagrams of how data moves through the code.
- `docs/decisions.md` for every decision and its reason.
- `docs/security.md` for every known security risk and how far each fix goes.
- The notes in this folder for what has been done so far: one file per ticket
  in a folder per sprint, like `sprint-1/`, plus two older files from before
  that.
