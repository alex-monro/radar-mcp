# Radar MCP (Start Here!)

Radar MCP gives an AI coding agent, such as Claude Code, a tool that checks a
web page for accessibility problems. It opens the page in a real browser, runs
[axe-core](https://github.com/dequelabs/axe-core) on it, and returns the
problems as short plain English: what is broken, who it affects, and what to
fix first.

It is an MCP server. [MCP, the Model Context Protocol](https://modelcontextprotocol.io),
is the standard way to give an AI agent tools it can call. The server runs on
the developer's own machine, and nothing is uploaded anywhere.

Nothing is built yet. The repo is set up and the plan is written. Version one
is a single tool, `scan_page`.

This README is designed for current & new teammates. Work through it top to bottom, in order.

## 1. Get access

Ask *Alex*, the **maintainer**, to add you to:

- **The GitHub repo**, so you can push branches and open pull requests.
  Changes reach `main` only through a pull request.
- **The GRAVITY space in Jira**, where every piece of work is a ticket.
- **The team Discord**, where questions go. Ask there whenever you are stuck.

## 2. Install the tools

- **[Node.js](https://nodejs.org) 24.** 22.12 is the minimum to run the
  server, and the protocol checks need 22.23.4 or newer. On an older Node, npm
  quietly installs a broken Inspector instead of failing. GitHub checks pull
  requests on Node 24. Check yours with `node -v`.
- **[git](https://git-scm.com).**
- **[Claude Code](https://code.claude.com/docs)**. The repo's instructions and
  skills are written for agents, and the team builds with one. If you use
  another agent, such as Codex, turn off its attribution lines yourself
  (see step 6). The repo's settings only turn them off for Claude Code.

## 3. Set up the repo

```sh
git clone https://github.com/alex-monro/radar-mcp.git
cd radar-mcp
npm ci
npm run build
```

Use `npm ci`, not `npm install`. It installs exactly the versions in
`package-lock.json`, so everyone has identical code, while `npm install` can
change the lock file. The build should finish with no errors and create
`build/index.js`.

If you ran `npm install` by mistake, put the lock file back and install again
properly:

```sh
git checkout package-lock.json
npm ci
```

Then check the server starts and answers both versions of the MCP protocol.
Real clients still use both, the current one and an older one.

```sh
npm run inspect:modern
npm run inspect:legacy
```

Each one starts the server with the
[MCP Inspector](https://github.com/modelcontextprotocol/inspector), the
official testing tool, and asks it for its list of tools. No tool is built
yet, so each should print `Radar MCP Server running on stdio` and then
`"tools": []`. That means you are set up. An error means something is wrong.

The Inspector is installed by `npm ci`. If `npx` asks to install it anyway,
say yes.

Playwright itself is installed by `npm ci`. Scanning uses Chrome or Edge if
you have one. If you have neither, `scan_page` will tell you to run
`npx playwright install chromium`.

## 4. Read these, in this order

1. **`docs/notes/overview.md`**: the project in plain English.
2. **`docs/notes/`, the sprint files**: what has been done so far, and why.
3. **`AGENTS.md`**: the rules every developer and agent follows. Your agent
   reads it on its own. You should too.
4. **`docs/design.md`**: what the product is, who it is for, and why.
5. **`docs/structure.md`**: where code goes. Read it before you add a file.
6. **`docs/decisions.md`**: every decision and its reason, so a settled
   question is not reopened without new information.

## 5. The skills

A skill is a written procedure an agent follows. They live in
`.claude/skills/`.

| Skill | When to use it |
| --- | --- |
| `plan-build-review` | Every ticket that changes `src/` or adds a dependency. You start it yourself. See below. |
| `prior-art-check` | Before writing anything non-trivial by hand. It finds the standard way first. |
| `verify-change` | Before you say a change is done, and before every commit. |
| `project-notes` | After `verify-change`, before you push. |

### Building with the `plan-build-review` skill

⛔️ **Most of the project's real risk is in `src/`:** a scan that failed but reads as
a pass, or a change to the shared code that Radar and Orbit will use. This
skill catches those before a pull request, so every ticket that changes `src/`
or adds a dependency goes through it.

**It never runs on its own.** You type `/plan-build-review GRAVITY-16`.
Asking Claude to "build GRAVITY-16" without the slash command skips the plan,
your approval and the review. Skills load when a Claude Code session starts,
so after pulling a new or changed skill, start a new session. Type `/` to see
it in the menu.

**What it does:**

1. Asks a few questions so it builds the right thing. Answer them.
2. Reads the code and docs before planning.
3. Writes a plan in which every requirement has a check that proves it works.
4. Waits for you. It builds nothing until you approve the plan or say what to
   change.
5. Builds it and runs `verify-change`.
6. A separate reviewer tries to break it, and what it finds gets fixed, for
   two rounds at most.
7. Reports what was checked and what wasn't. Read the "not checked" part.
8. Suggests improvements to the skill itself. You decide whether to add them.

It never pushes. You commit, or ask it to, then push and open the pull
request.

## 6. Do your first ticket

1. **Pick a ticket** from the current sprint in Jira, assign it to yourself and
   move it to In Progress. One ticket in progress per person.
2. **Make a branch from `main`** that starts with the ticket key, for example
   `GRAVITY-16-broken-test-page`. The key is what links the branch, its
   commits and its pull request back to the ticket.
3. **Build it.** If the ticket changes `src/` or adds a dependency, run it
   through `/plan-build-review GRAVITY-16` in Claude Code. See
   [Building with the `plan-build-review` skill](#building-with-the-plan-build-review-skill)
   above. Docs, Jira and config work don't need it.
4. **Check it.** Run the `verify-change` skill. It builds, checks both protocol
   versions, and checks that a scan that could not run never reads as a pass.
5. **Write the note.** Run the `project-notes` skill. It adds your branch's
   entry to `docs/notes/`.
6. **Commit** with the ticket key first, for example
   `GRAVITY-16 add the broken test page`. No agent attribution in commits or
   pull requests: no `Co-Authored-By` line and no "Generated with" line. The
   repo's Claude Code settings turn these off for you.
7. **Push and open a pull request** to `main`. You do this, not the agent.
   The rules tell agents never to push, so when Claude Code declines, that
   is expected. GitHub checks that the pull request builds and starts.
8. **Move the ticket to In Review**, with the pull request link in a comment.
   Nothing reaches Done without a pull request link.
9. **Get it reviewed.** Everyone on the team reviews each other's pull
   requests. Ask in Discord for a review, and review other people's in turn.

## Roadmap

Built in this order. Each piece is useful without the next. Full detail is in
`docs/design.md`.

| Order | Piece | Release | What it does |
| --- | --- | --- | --- |
| 1 | `scan_page` | V1 | Opens any address, including localhost, in a real browser with [Playwright](https://playwright.dev), runs axe-core, and returns grouped plain English. An optional selector checks one component. A scan that could not run says "couldn't check", never "no problems found". |
| 2 | The skill | After V1 | Tells the agent to run `scan_page` on its own after it changes a page or component, trace each problem to its source file, fix it and scan again. |
| 3 | Keyboard journey test | After V1 | The agent tries a task using only the keyboard, reports where it gets stuck, and writes a Playwright test that fails until the problem is fixed. Dialogs first, then date pickers. |
| 4 | AI checks | After V1 | The agent judges image descriptions, link text, headings and labels, and suggests better wording. Nothing changes until a person confirms, and these suggestions are kept apart from axe-core's findings. |

Later, after those:

- Results shown in the Radar interface on your own machine, opened from a link.
- A fix button on each problem, and a review list for problems that need a
  person to decide.
- Possibly "fix all", for the fixes that have one correct answer.
- `scan_url`, which checks public sites through Radar's hosted scanner.

The plain-English code in `src/findings/` is shared. The Radar site and the
Orbit Chrome extension will use it later, so all three say the same thing in
the same words.

## Built with

[TypeScript](https://www.typescriptlang.org),
the [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk),
[Zod](https://zod.dev),
[Playwright](https://playwright.dev) and
[axe-core](https://github.com/dequelabs/axe-core) through
[@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright).
