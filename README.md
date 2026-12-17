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

A learning check is optional on any ticket, and its records are kept in a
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

## 5. Where to find things

Every doc a person reads, and when to open it. Read the first three now.
Open the rest when you need them.

| Doc | What it holds | Open it when |
| --- | --- | --- |
| [`docs/notes/overview.md`](docs/notes/overview.md) | The project in plain English, as it is today | Now, first |
| [`AGENTS.md`](AGENTS.md) | The rules every person and agent follows. Your agent reads it by itself every session. | Now, so you know the rules it follows |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | The skills and agents, how we write code, and every step of a ticket, from picking it to getting it reviewed | Now, then whenever you do a ticket |
| [`docs/design.md`](docs/design.md) | What we're building, who it's for, why, and what comes after version one | You want the big picture or the roadmap |
| [`docs/structure.md`](docs/structure.md) | Where code goes, including files that are only planned, and why | Before you add a file |
| [`docs/architecture/`](docs/architecture/README.md) | Diagrams of how data moves through the code, and what each file does today | You want to see how the code fits together |
| [`docs/decisions.md`](docs/decisions.md) | Every decision and the reason for it | You wonder "why did we do it this way?" |
| [`docs/security.md`](docs/security.md) | Every known security risk, what we do about it, and what that doesn't cover | Your change touches the browser, the page or the output |
| [`docs/notes/`](docs/notes/) | Older per-ticket notes, up to 2026-12-16. Newer tickets are told in their pull request and commits. | You want the story behind an older ticket |
| [`SECURITY.md`](SECURITY.md) | How to report a security problem privately | You find one |

## 6. Do a ticket

Everything from picking a ticket to getting it reviewed is in
[`CONTRIBUTING.md`](CONTRIBUTING.md).

## Roadmap

`scan_page` is version one. After it come the skill, a keyboard journey test,
AI checks, extra rules and a display conditions check, in that order. Each
piece, and the ideas after them, are in
[`docs/design.md`](docs/design.md#the-plan-the-tools).

## Built with

[TypeScript](https://www.typescriptlang.org),
the [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk),
[Zod](https://zod.dev),
[Playwright](https://playwright.dev) and
[axe-core](https://github.com/dequelabs/axe-core) through
[@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright).
