# Radar MCP (Start Here!)

Radar MCP gives an AI coding agent, like Claude Code, a tool that checks a web
page for accessibility problems. These are problems that stop some people from
using a page. For example, a screen reader can't describe an image, or a
button can't be reached with a keyboard.

The tool opens the page in a real browser and runs
[axe-core](https://github.com/dequelabs/axe-core) on it. axe-core is the
standard library for finding these problems. Then the tool sends back a short
list in plain English: what is broken, who it affects, and what to fix first.

It is an MCP server. [MCP, the Model Context Protocol](https://modelcontextprotocol.io),
is the standard way to give an AI agent tools it can use. The server runs on
your own computer. Nothing is uploaded anywhere.

Nothing is built yet. The repo is set up and the plan is written. Version one
is a single tool called `scan_page`.

This README is for everyone on the team, new or not. Go through it from top to
bottom, in order.

## 1. Get access

Ask **Alex**, the **maintainer**, to add you to:

- **The GitHub repo.** You need this to push branches and open pull requests.
  Changes only reach `main` through a pull request.
- **The GRAVITY space in Jira.** Every piece of work is a ticket there.
- **The team Discord.** Ask questions there any time you're stuck.

## 2. Install the tools

- **[Node.js](https://nodejs.org) 24.** Check your version with `node -v`.
  - Older versions cause a quiet problem: npm installs a broken copy of a
    testing tool and doesn't tell you.
  - The lowest version that works is 22.12 for the server, and 22.23.4 for the
    checks. GitHub uses 24, so use 24.
- **[git](https://git-scm.com).**
- **[Claude Code](https://code.claude.com/docs).** The team builds with it,
  and the repo's instructions are written for it.
  - If you use a different agent, like Codex, turn off its "attribution"
    lines yourself. These are lines that credit the AI in your commits. See
    step 6. The repo only turns them off for Claude Code.

## 3. Set up the repo

Run these four commands:

```sh
git clone https://github.com/alex-monro/radar-mcp.git
cd radar-mcp
npm ci
npm run build
```

The build should finish with no errors and create `build/index.js`.

**Use `npm ci`, not `npm install`.** `npm ci` installs the exact versions
listed in `package-lock.json`, so everyone has the same code. `npm install`
can change that file without you noticing.

If you ran `npm install` by mistake, undo it like this:

```sh
git checkout package-lock.json
npm ci
```

The first command puts the file back. The second one reinstalls everything
the right way.

**Install the test browser.** Scans use Chrome or Edge if you have one. But
to work on this project, you also need Playwright's own browser:

```sh
npx playwright install chromium
```

**Check the server works.** MCP has a newer version and an older version, and
real apps still use both. Check that the server answers both:

```sh
npm run inspect:modern
npm run inspect:legacy
```

Each one starts the server with the
[MCP Inspector](https://github.com/modelcontextprotocol/inspector), the
official testing tool. It asks the server for its list of tools. No tools are
built yet, so each one should print:

```text
Radar MCP Server running on stdio
{
  "tools": []
}
```

If you see that, you're set up. An error means something is wrong. If `npx`
asks to install the Inspector, say yes.

## 4. Read these, in this order

1. **`docs/notes/overview.md`**: the project in plain English.
2. **The sprint files in `docs/notes/`**: what we've done so far, and why.
3. **`AGENTS.md`**: the rules every person and every agent follows. Your agent
   reads it on its own. You should read it too.
4. **`docs/design.md`**: what we're building, who it's for, and why.
5. **`docs/structure.md`**: where code goes. Read it before you add a file.
6. **`docs/decisions.md`**: every decision and the reason for it. This stops
   us from arguing about the same thing twice.

## 5. The skills

A skill is a set of written steps that an agent follows. Skills live in
`.claude/skills/`.

| Skill | When to use it |
| --- | --- |
| `plan-build-review` | Every ticket that changes `src/` or adds a package. You start it yourself. See below. |
| `prior-art-check` | Before you write anything big by hand. It looks for the standard way first. |
| `verify-change` | Before you say a change is done, and before every commit. |
| `project-notes` | After `verify-change`, before you push. |

### Building with the `plan-build-review` skill

⛔️ **Most of the risk in this project is in `src/`.** Two things can go
badly wrong there:

- A scan fails, but the tool says the page passed.
- Someone breaks the shared code that Radar and Orbit will also use.

This skill catches both before a pull request. That's why every ticket that
changes `src/` or adds a package must go through it.

**It never starts on its own.** You type `/plan-build-review GRAVITY-##`. If
you just ask Claude to "build GRAVITY-##", it skips the plan, your approval
and the review.

Skills load when a Claude Code session starts. After you pull a new or
changed skill, start a new session. Type `/` to see it in the menu.

**What it does:**

1. Asks you a few questions so it builds the right thing. Answer them.
2. Reads the code and docs before it plans.
3. Writes a plan. Every requirement gets a check that proves it works.
4. Waits for you. It builds nothing until you approve the plan or ask for
   changes.
5. Builds it and runs `verify-change`.
6. A second agent tries to break it. Anything it finds gets fixed. This
   happens two times at most.
7. Tells you what was checked and what wasn't. Read the "not checked" part.
   It also gives you a pull request description, ready to paste.
8. Suggests ways to improve the skill. You decide whether to use them.

It never pushes. You commit (or ask it to), then you push and open the pull
request.

## 6. Do your first ticket

### 1. Pick a ticket

Pick one from the current sprint in Jira. Assign it to yourself and move it
to **In Progress**. Only have one ticket in progress at a time.

### 2. Make a branch

Start from an up-to-date `main`, then make your branch. Its name starts with
the ticket key. Replace `##` with your ticket number:

```sh
git checkout main
git pull
git checkout -b GRAVITY-##-example-title-message
```

The key links the branch, its commits and its pull request back to the
ticket.

### 3. Build it

- **Changes `src/` or adds a package?** Run `/plan-build-review GRAVITY-##`
  in Claude Code. See
  [Building with the `plan-build-review` skill](#building-with-the-plan-build-review-skill).
- **Docs, Jira or settings only?** You don't need the skill.

### 4. Check it

If the ticket went through `/plan-build-review`, this already ran. Otherwise,
ask Claude to run the `verify-change` skill. It builds the server, checks both
MCP versions, and makes sure a scan that couldn't run never shows as a pass.

### 5. Write the note

If the ticket went through `/plan-build-review`, this already ran. Otherwise,
ask Claude to run the `project-notes` skill. It adds a short entry about your
branch to `docs/notes/`. If you forget, the `notes` check fails your pull
request.

### 6. Commit

Put the ticket key first in the message, for example
`GRAVITY-## example title message`.

Don't credit the AI in commits or pull requests:

- No `Co-Authored-By` line for an AI agent.
- No "Generated with" line.

Crediting a teammate with `Co-Authored-By` is fine. The repo's Claude Code
settings already turn the AI lines off for you.

### 7. Push and open a pull request

**You do this, not the agent.** The rules tell agents never to push, so if
Claude Code says no, that's expected.

**a. Push your branch.** This sends it to GitHub. Use your own branch name:

```sh
git push -u origin GRAVITY-##-example-title-message
```

**b. Open the pull request.** A pull request asks to merge your branch into
`main`.

1. Open the [repo on GitHub](https://github.com/alex-monro/radar-mcp).
2. Click the **Compare & pull request** button at the top. If you don't see
   it, click **Pull requests**, then **New pull request**, and pick your
   branch.
3. **Title:** the same as your commit message, like
   `GRAVITY-## example title message`.
4. **Description:** the box already has a form in it, with headings like "Why
   this change". Fill it in using the table in step c.
5. Click **Create pull request**.

**c. What to write in the description.** If the ticket went through
`/plan-build-review`, paste the description it gave you. If not, fill in each
part of the template:

| Part | What to write |
| --- | --- |
| First line | The template starts with `GRAVITY-##`. Replace `##` with your ticket number, for example `GRAVITY-16`. |
| Why this change | One or two sentences. The ticket tells you why. |
| Type of change | ⚠️ **Important:** tick one box only. See below. |
| What changed | A short list, in plain words |
| What was checked | What you ran or looked at, and what happened. For a docs change, "read it through, every link opens" is fine. |
| Not checked | Anything you couldn't test. Only write "Nothing" if that's true. |

**Ticking the "Type of change" box**

| If your change... | Tick |
| --- | --- |
| Changes anything in `src/`, or adds a package | **Code** |
| Only changes docs, Jira or settings | **Not code** |

**How to tick it:** in the description box, put an `x` between the brackets:
change `- [ ]` to `- [x]`. Don't add spaces. After you create the pull
request, you can also just click the box.

**d. Wait for the checks.** GitHub runs three checks on every pull request:

| Check | It fails if... |
| --- | --- |
| `build-and-start` | The server doesn't build, or doesn't start and list its tools |
| `notes` | You didn't add anything to `docs/notes/` |
| `attribution` | A commit or the description credits an AI agent |

When a check fails, it tells you what to fix. Fix it and push again.

### 8. Move the ticket to In Review

Add the pull request link to the ticket as a comment. A ticket can't be Done
without a pull request link.

### 9. Get it reviewed

#### ✍️ If you wrote the pull request

1. Ask for a review in Discord.
2. Wait. The reviewer approves, merges and moves your ticket to Done.

#### 🔍 If you're the reviewer

Do these steps in order.

| Step | What to do | Where |
| --- | --- | --- |
| 1. Read the description | Read "Why this change" and "What changed" so you know what to expect. | **Conversation** tab |
| 2. Check the checks | All three checks should have a green tick. If one is red, ask the author to fix it first. | Bottom of the **Conversation** tab |
| 3. Check the box | Changes `src/` or `package.json`? **Code** should be ticked. Only docs, Jira or settings? **Not code** should be ticked. If it's wrong, ask. | "Type of change" in the description |
| 4. Read what was checked | "What was checked" should say what the author ran and what happened. If it's empty on a **Code** change, ask before you approve. Read "Not checked" and ask about anything risky. | The description |
| 5. Look at the changes | Read each file. To ask about a line, hover over it, click the blue **+** and write your question. | **Files changed** tab |
| 6. Approve or ask for changes | Click **Review changes**. Pick **Approve** (ready), **Request changes** (say what to fix) or **Comment** (questions only). Click **Submit review**. | Top right of the **Files changed** tab |
| 7. Merge it | Only if you approved. Click **Merge pull request**, then **Confirm merge**, then **Delete branch**. | Bottom of the **Conversation** tab |
| 8. Move the ticket to Done | Open the ticket and move it to **Done**. The pull request link is already in a comment. | Jira |

## Roadmap

We're building these in order. Each piece is useful on its own, even before
the next one is done. Full details are in `docs/design.md`.

| Order | Piece | Release | What it does |
| --- | --- | --- | --- |
| 1 | `scan_page` | V1 | Opens any page, including one on your own computer, in a real browser with [Playwright](https://playwright.dev). Runs axe-core and sends back the problems in plain English, grouped. It can also check just one part of a page. If the scan couldn't run, it says "couldn't check", never "no problems found". |
| 2 | The skill | After V1 | Tells the agent to run `scan_page` by itself after it changes a page. The agent finds the file each problem comes from, fixes it, and scans again. |
| 3 | Keyboard journey test | After V1 | The agent tries to finish a task using only the keyboard. It reports where it gets stuck and writes a Playwright test that fails until the problem is fixed. Pop-up dialogs first, then date pickers. |
| 4 | AI checks | After V1 | The agent checks image descriptions, link text, headings and labels, and suggests better wording. Nothing changes until a person says yes. These suggestions are always kept separate from axe-core's results. |
| 5 | Extra rules in `scan_page` | After V1 | Simple code checks that axe-core doesn't do, like `autofocus`, links that open a new tab, and input border contrast. |
| 6 | Display conditions check | After V1 | Loads the page at 200% text, phone width, both orientations, high-contrast mode and reduced motion. Reports what breaks, with screenshots. |

Later, after those:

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
