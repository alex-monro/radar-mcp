# Radar MCP (Start Here!)

Radar MCP gives an AI coding agent, like Claude Code, a tool that checks a web
page for accessibility problems: things that stop some people from using it,
like an image a screen reader can't describe. It opens the page in a real
browser, runs [axe-core](https://github.com/dequelabs/axe-core) on it, and
sends back a short list in plain English: what's broken, who it affects, and
what to fix first.

It's an [MCP](https://modelcontextprotocol.io) server, which means an AI agent
can use it as a tool. It runs on your own computer, and Radar has no server of
its own: results go only to your AI agent. Your agent does send what it reads,
including the scan results, to the company that runs the AI. A scan also loads
the page and runs its scripts, the same as opening it in a browser, so the
page can send data where it likes and change things on a dev server.
[`docs/security.md`](docs/security.md) lists every known risk and how far each
fix goes. It's an assistant for building accessible sites, **not** a
compliance guarantee or an accessibility audit.

Version one is a single tool called `scan_page`. It isn't built yet. For now
there is a first version called `placeholder_scan`, which sends back axe-core's
raw results instead of plain English. Section 4 shows how to try it.

Go through this README from top to bottom, in order.

## 1. Get access

Ask **Alex**, the **maintainer**, to add you to:

- **The GitHub repo.** Changes only reach `main` through a pull request.
- **The GRAVITY space in Jira.** Every piece of work is a ticket there.
- **The team Discord.** Ask questions there any time you're stuck.

## 2. Install the tools

- **[Node.js](https://nodejs.org) 24.** Check your version with `node -v`.
  Older versions quietly install a broken testing tool.
- **[git](https://git-scm.com).**
- **[Claude Code](https://code.claude.com/docs).** The team builds with it,
  and the repo's instructions are written for it.
  - Using a different agent, like Codex? Turn off its lines that credit the AI
    in your commits. The repo only turns them off for Claude Code.

## 3. Set up the repo

```sh
git clone https://github.com/alex-monro/radar-mcp.git
cd radar-mcp
npm ci
npm run build
npx playwright install chromium
```

The last command installs a test browser that you need for working on this
project.

**Use `npm ci`, not `npm install`.** `npm ci` installs the exact versions in
`package-lock.json`, so everyone has the same code. If you ran `npm install`
by mistake, undo it:

```sh
git checkout package-lock.json
npm ci
```

**Check the server works:**

```sh
npm run inspect:modern
npm run inspect:legacy
```

These check the server answers both the newer and the older version of MCP.
Each one should print `Radar MCP Server running on stdio`, then a list of
tools that includes `"name": "placeholder_scan"`. If you see that, you're set
up.

> [!TIP]
> If `npx` asks to install the Inspector, say yes. It's the testing tool these
> two commands use.

### Set up the learning records

Every code ticket runs a learning check, and its records are kept in a
private repo.

1. Ask **Mike** to invite you to
   [mtq01/gravity-learning](https://github.com/mtq01/gravity-learning), then
   accept the invite.
2. From the `radar-mcp` folder, clone it into `.learning`, then check git
   ignores it:

   ```sh
   git clone https://github.com/mtq01/gravity-learning.git .learning
   git check-ignore .learning
   ```

   The second command should print `.learning`. If it prints nothing, stop
   and tell the team before you write any records.
3. Commit and push records from inside `.learning/`, never from `radar-mcp`.

For pushing, pulling and everything else, read
[gravity-learning's README](https://github.com/mtq01/gravity-learning#readme).
You'll get a 404 page until you've accepted the invite.

> [!WARNING]
> This repo is public. Never copy anything from a record into it: not into
> notes, commits or pull requests.

## 4. Try the first tool

You need [Google Chrome](https://www.google.com/chrome/) installed. For now,
the tool only uses Chrome.

1. Run `npm run build`, if you haven't already.
2. Start Claude Code in the `radar-mcp` folder. The repo's `.mcp.json` tells
   it about the server, called `radar`. Say yes when Claude Code asks whether
   to use it.
3. Ask: "use placeholder_scan on https://example.com". Use any page you like.

It opens the page in Chrome, with a fresh profile that has no cookies or
logins, and sends back every problem axe-core found, with up to three
elements that have it, then how many more. If the scan couldn't run, it says it couldn't complete, why, and what to do next.

**To practise on pages on your own computer,** run `npm run serve-test-pages`
in a second terminal, then scan `http://localhost:4100/broken`. That page has
six problems planted on purpose. `http://localhost:4100/clean` has none. The
list of every test page is at the top of `scripts/serve-test-pages.mjs`.

> [!NOTE]
> The results are raw for now: rule names and CSS selectors, not plain
> English, and every element is listed, so a busy page gives a long result.
> The tool that writes the short plain-English version comes later.

## 5. Read these, in this order

| Order | File | What you learn |
| --- | --- | --- |
| 1 | [`docs/notes/overview.md`](docs/notes/overview.md) | The project in plain English |
| 2 | [The notes in `docs/notes/`](docs/notes/) | What we've done so far, and why, one file per ticket |
| 3 | [`AGENTS.md`](AGENTS.md) | The rules every person and every agent follows |
| 4 | [`docs/design.md`](docs/design.md) | What we're building, who it's for, and why |
| 5 | [`docs/structure.md`](docs/structure.md) | Where code goes. Read it before you add a file. |
| 6 | [`docs/architecture/`](docs/architecture/README.md) | Diagrams of how data moves through the code, and what each file does. Start with its `README.md`. |
| 7 | [`docs/decisions.md`](docs/decisions.md) | Every decision and the reason for it |
| 8 | [`docs/security.md`](docs/security.md) | Every known security risk, what we do about it, and what that doesn't cover |

> [!NOTE]
> Your agent reads `AGENTS.md` on its own, at the start of every session. Read
> it yourself too, so you know the rules it's following.

## 6. The skills

A skill is a set of written steps that Claude follows. They live in
`.claude/skills/`. You don't need to remember when to use them. Claude runs
most of them when they're needed, and the table says when to ask.

| Skill | What it does | When it runs |
| --- | --- | --- |
| `plan-build-review` | Plans, builds and reviews a code change | **Only when you type it.** Every ticket that changes `src/`, `scripts/` or `.github/workflows/`, or adds a package. See below. |
| `verify-change` | Builds the server and runs the checks | Inside `plan-build-review`. Otherwise, ask Claude. |
| `project-notes` | Writes your ticket's own notes file in `docs/notes/sprint-<number>/` | Inside `plan-build-review`. Otherwise, ask Claude. |
| `data-flow-diagrams` | Redraws the diagrams in `docs/architecture/` that your change touched, and checks them against the code | Inside `plan-build-review`, before every commit that changes `src/`. Otherwise, ask Claude. |
| `prior-art-check` | Researches the current docs instead of trusting memory, then reports what it found with a source for every claim | When Claude is about to pick a library or API, or build something by hand |
| `start-ticket` | Writes a ticket in the team's format, puts it in the active sprint, and can make its branch | When you ask Claude to make or start a ticket |
| `security-check` | Checks a change against [`docs/security.md`](docs/security.md), asks this project's security questions, and writes any new risks into the list | Inside `plan-build-review`, at the plan and at the review. Otherwise, type `/security-check plan` or `/security-check review`. |
| `learning-check` | Asks you to predict what a change will do before the code is written, then checks how well you understand it after, and keeps a private record in `.learning/` | Inside `plan-build-review`: predict at step 1, before you've seen a plan, and understand at step 7. Reviewing someone else's pull request? Type `/learning-check catch-up GRAVITY-##` (see section 7, step 8). |

### Building with the `plan-build-review` skill

⛔️ **Most of the risk in this project is in `src/`.** A scan could fail but
say the page passed, or someone could break the shared code that Radar and
Orbit will also use. This skill catches both.

**It never starts on its own.** Type `/plan-build-review GRAVITY-##`. If you
just ask Claude to "build GRAVITY-##", it skips the plan, your approval and
the review.

What happens:

1. It asks you a few questions, then writes a plan. **It builds nothing until
   you approve the plan.**
2. It builds it, checks it, and a second agent tries to break it. The
   `security-check` skill checks it against [`docs/security.md`](docs/security.md)
   at the plan and at the review.
3. It tells you what was checked and what wasn't, and gives you a pull request
   description ready to paste.

The `learning-check` skill runs inside it too: you predict what the change will
do at the start, and answer questions on the real code at the end.

It never pushes. That's your job (section 7, step 5).

> [!NOTE]
> Skills load when a Claude Code session starts. After you pull a new or
> changed skill, start a new session.

## 7. Do a ticket

### Who does what

| Step | Who |
| --- | --- |
| 1. Pick a ticket | You |
| 2. Make a branch | You, or ask Claude |
| 3. Build it, check it, write the note | Claude, when you ask. You approve each step. |
| 4. Commit | Claude, when you ask |
| 5. Push and open a pull request | **You** |
| 6. Write the pull request description | Claude writes it. **You check it.** |
| 7. Move the ticket to In Review | You |
| 8. Get it reviewed | A teammate |

### 1. Pick a ticket

Pick one from the current sprint in Jira. The sprint says when a ticket is
worked on. Its epic says what it's for, like GRAVITY-24 for setup or GRAVITY-6
for version one. We don't use labels for now. Assign it to yourself and move
it to **In Progress**. Only have one ticket in progress at a time. Or ask Claude
to "start GRAVITY-##" and the `start-ticket` skill does this and step 2 for
you.

### 2. Make a branch

Replace `##` with your ticket number:

```sh
git checkout main
git pull
git checkout -b GRAVITY-##-example-title-message
```

The ticket key in the name links the branch and its pull request back to the
ticket.

### 3. Build it, check it, write the note

- **Changes `src/`, `scripts/` or `.github/workflows/`, or adds a package?**
  Type `/plan-build-review GRAVITY-##`.
  It does all three. See
  [Building with the `plan-build-review` skill](#building-with-the-plan-build-review-skill).
- **Docs, Jira or settings only?** Ask Claude to make the change, then ask it
  to run `project-notes`. If you forget the note, the `notes` check fails your
  pull request.

### 4. Commit

Ask Claude to commit, or do it yourself. The message starts with the ticket
key, like `GRAVITY-## example title message`.

On a `GRAVITY-##-...` branch, a git hook
([`prepare-commit-msg`](https://git-scm.com/docs/githooks#_prepare_commit_msg))
adds the key for you when you commit with `git commit -m "..."` or `-F`. It
also adds it to `git revert`, to a merge or squash merge you finish with
`git commit -m`, to `git cherry-pick` of a commit with no key, and to commits
made with `--no-verify`. A `git merge -m` message gets no key. It leaves a
message that already starts with a key alone. A commit you write in the editor
still needs the key typed. `npm ci` turns the hook on. To check, run
`git config core.hooksPath`. It should print `.githooks`. While it's on, hooks
in `.git/hooks`, and any global `core.hooksPath`, don't run in this clone.

No line that credits the AI, like `Co-Authored-By: Claude` or "Generated
with". The repo turns these off for Claude Code. Crediting a teammate with
`Co-Authored-By` is fine.

### 5. Push and open a pull request

**You do this, not Claude.**

> [!NOTE]
> Claude is told never to push. If it says no when you ask, that's expected.

**Push your branch** (use your own branch name):

```sh
git push -u origin GRAVITY-##-example-title-message
```

**Open the pull request:**

1. Open the [repo on GitHub](https://github.com/alex-monro/radar-mcp).
2. Click **Compare & pull request**. If you don't see it, click
   **Pull requests**, then **New pull request**, and pick your branch.
3. **Title:** the same as your commit message.
4. **Description:** see step 6.
5. Click **Create pull request**.

### 6. Write the pull request description

**Get it written:**

- **Went through `/plan-build-review`?** Paste the description it gave you.
- **Otherwise,** ask Claude: "Write the pull request description using the
  template." Paste what it gives you.
- You can also write it yourself, using the template's headings.

**Then check it.** ⚠️ You're responsible for what it says.

| Part | Check that... |
| --- | --- |
| First line | It's your ticket key, like `GRAVITY-16`, not `GRAVITY-##` |
| TL;DR | Three bullets: what it does, why it matters, and the file to start reviewing with. Someone who reads only this knows what the change does. |
| Why this change | It matches the ticket, in at most 2 sentences |
| Type of change | ⚠️ **Important:** exactly one box is ticked, and it's the right one (see below) |
| What changed | Nothing is missing, and nothing is listed that didn't happen. Each file says what it is and what changed, in a few words each. The last row links the notes file. |
| What was checked | It's true. Those things were really run or looked at. Each result says Pass, Fail or a few words. |
| Not checked | It's honest. "Nothing" only if that's really true. At most 3 bullets. |

Aim for about 150 words outside the tables. Detail goes in the notes file, not here.

**Which box to tick:**

| If your change... | Tick |
| --- | --- |
| Changes anything in `src/`, `scripts/` or `.github/workflows/`, or adds a package | **Code** |
| Only changes docs, Jira or settings | **Not code** |

To tick a box, put an `x` between the brackets: `- [ ]` becomes `- [x]`, with
no spaces. After you create the pull request, you can also just click it.

**Then wait for the checks.** GitHub runs five:

| Check | It fails if... |
| --- | --- |
| `build-and-start` | The server doesn't build, or doesn't start |
| `notes` | Nothing was added to `docs/notes/` |
| `attribution` | A commit or the description credits an AI agent |
| `diagrams` | A diagram in `docs/architecture/` no longer matches the code in `src/`: a file is missing or drawn wrong, an import has no arrow, or a link goes nowhere. Ask Claude to run `data-flow-diagrams`. |
| `src-rules` | `src/` uses `console.log`, `console.info`, `console.debug` or `console.dir`, or `src/findings/` imports something outside itself |

A failed check tells you what to fix. Fix it and push again.

### 7. Move the ticket to In Review

Add the pull request link to the ticket as a comment. A ticket can't be Done
without one.

### 8. Get it reviewed

**If you opened the pull request:** ask for a review in Discord, then wait.
The reviewer approves it, merges it and moves your ticket to Done.

**If you're the reviewer,** do these in order:

| Step | What to do | Where |
| --- | --- | --- |
| 1. Read the description | Read "Why this change" and "What changed" so you know what to expect. Don't open **Files changed** yet. | **Conversation** tab |
| 2. Predict | Type `/learning-check catch-up GRAVITY-##` and answer the predict questions. Predict before you read the code, or there's nothing left to predict. | Claude Code |
| 3. Check the checks | All checks should have a green tick. If one is red, ask the author to fix it first. | Bottom of the **Conversation** tab |
| 4. Check the box | Changes `src/`, `scripts/`, `.github/workflows/` or `package.json`? **Code** should be ticked. Otherwise **Not code**. If it's wrong, ask. | "Type of change" |
| 5. Read what was checked | If "What was checked" is empty on a **Code** change, ask before you approve. Ask about anything risky in "Not checked". | The description |
| 6. Look at the changes | Read each file. To ask about a line, hover over it, click the blue **+** and write your question. | **Files changed** tab |
| 7. Finish the learning check | Type `/learning-check understand` and answer its questions on the code. Your record goes in `.learning/`, never in the pull request. | Claude Code |
| 8. Approve or ask for changes | Click **Review changes**. Pick **Approve**, **Request changes** (say what to fix) or **Comment** (questions only). Click **Submit review**. | Top right of **Files changed** |
| 9. Merge it | Only if you approved. Click **Merge pull request**, **Confirm merge**, then **Delete branch**. | Bottom of the **Conversation** tab |
| 10. Move the ticket to Done | Open the ticket and move it to **Done**. | Jira |

## Roadmap

We're building these in order. Each one is useful on its own. Full details
are in `docs/design.md`.

| Order | Piece | Release | What it does |
| --- | --- | --- | --- |
| 1 | `scan_page` | V1 | Opens any page, including one on your own computer, in a real browser with [Playwright](https://playwright.dev). Runs axe-core and sends back the problems in plain English, grouped. It can also check just one part of a page. If the scan couldn't run, it says it couldn't complete and what to do next, never "no problems found". |
| 2 | The skill | After V1 | Tells the agent to run `scan_page` by itself after it changes a page. The agent finds the file each problem comes from, fixes it, and scans again. |
| 3 | Keyboard journey test | After V1 | The agent tries to finish a task using only the keyboard. It reports where it gets stuck and writes a Playwright test that fails until the problem is fixed. Pop-up dialogs first, then date pickers. |
| 4 | AI checks | After V1 | The agent checks image descriptions, link text, headings and labels, and suggests better wording. Nothing changes until a person says yes. These suggestions are always kept separate from axe-core's results. |
| 5 | Extra rules in `scan_page` | After V1 | Simple code checks that axe-core doesn't do, like `autofocus`, links that open a new tab, and input border contrast. |
| 6 | Display conditions check | After V1 | Loads the page at 200% text, phone width, both orientations, high-contrast mode and reduced motion. Reports what breaks, with screenshots. |

**Future ideas (not planned yet):**

- Show the results in the Radar app on your own computer, opened from a link.
- A fix button on each problem, and a list of problems a person needs to
  decide on.
- Maybe a "fix all" button, for fixes that only have one right answer.
- `scan_url`, which checks public websites using Radar's online scanner.

The plain-English code in `src/findings/` is shared. The Radar website and the
Orbit Chrome extension will use it later, so all three say the same thing in
the same words.

## Built with

[TypeScript](https://www.typescriptlang.org),
the [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk),
[Zod](https://zod.dev),
[Playwright](https://playwright.dev) and
[axe-core](https://github.com/dequelabs/axe-core) through
[@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright).
