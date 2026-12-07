# Decisions

Every decision the team has made, and why. Newest first.

**The reason matters more than the decision.** It stops us from reopening a
settled question unless something new has come up.

**Adding a decision:**

- Add one row at the top of the table.
- Write it at about an 8th-grade reading level: short sentences, everyday
  words.
- Always give the reason. Link the source if there is one.

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-07 | Diagrams of the code are Mermaid flowcharts in `docs/architecture/`, drawn top to bottom, at most about 12 boxes each, with no crossing lines, one fixed colour and shape for each kind of box, numbered arrows where order matters, and a short description in words before each diagram, which screen readers also get. A script checks them against `src/`. File links go in a list under each diagram, not inside it. A diagram changes in the same commit as the code it draws. | Mermaid is free (MIT licence), is plain text an agent can write, and GitHub draws it in Markdown ([GitHub docs](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)). A trial in Coggle mind maps failed: data moves between parts with arrows, and a mind map is only a tree. A first draft with 159 boxes was unreadable. Left-to-right diagrams came out as one squashed row with tiny text on GitHub. Colour makes the kinds of box easier to tell apart, but the shape and label always say the same thing, so nobody depends on seeing colour. Links inside a diagram don't work on every viewer. Diagrams that change apart from the code go out of date. In the same commit, the reviewer sees both together. |
| 2026-12-07 | Personal notes are optional. Claude Code users put them in `CLAUDE.local.md`, Codex users in `~/.codex/AGENTS.md`. `AGENTS.local.md` is no longer in `.gitignore` or `AGENTS.md`. | No tool the team uses reads `AGENTS.local.md`. Claude Code's docs list it as "Not read" ([Claude Code memory](https://code.claude.com/docs/en/memory)). By default Codex reads `AGENTS.override.md` and `AGENTS.md` ([Codex AGENTS.md guide](https://learn.chatgpt.com/docs/agent-configuration/agents-md)). Codex has no personal file for one project. Its `~/.codex/AGENTS.md` applies to every repo. |
| 2026-12-06 | Whoever approves a pull request also merges it, and moves the ticket to Done. | The reviewer has just checked it, so they're the right person to finish it. |
| 2026-12-06 | Radar is an accessibility assistant. It is not a compliance guarantee, a replacement for human judgement, or an audit. Every result says which kind of check found it, and what wasn't checked. | Being open about limits is what makes the results worth trusting. A tool that suggests it checked more than it did is worse than no tool. |
| 2026-12-06 | Two more tools after V1: extra code rules inside `scan_page`, and a display conditions check (200% text, phone width, orientation, high contrast, reduced motion). The keyboard journey test and AI checks grow to cover more of the checklist. | We sorted the [A11Y Project checklist](https://www.a11yproject.com/checklist/). About 35 of its 55 items can be done by code, about 15 by AI with a person confirming, and about 6 only by a person. These are estimates until each check is built and tested. |
| 2026-12-06 | A pull request check fails agent attribution. A `Co-Authored-By` line naming a person is allowed. One naming an agent is not. | Only Claude Code has a setting to turn attribution off. Other tools add it by default. Banning every `Co-Authored-By` line would also stop a teammate getting credit for pair work. The cost: a list of agent names to update when a new tool appears. |
| 2026-12-06 | Use a browser that's already on the computer: Chrome first, then Edge, then Playwright's Chromium if it's there. If none starts, return "couldn't check" with `npx playwright install chromium`. | Installing Playwright doesn't download a browser, so a fresh install would fail its first scan. That breaks "one command to install". Most developers already have Chrome. Playwright has no documented way to download a browser from code, and some package managers and settings skip install scripts. [Playwright browsers](https://playwright.dev/docs/browsers) |
| 2026-11-30 | The code layout is a launcher, a `createServer` factory, a `tools/` folder with one entry file, and the real logic in `scan/` and `findings/`. | MCP gives no advice on layout. The official quickstart is one file, and two of the four live reference servers are flat. So this is our decision, not a standard. It copies `src/filesystem` from the reference servers. |
| 2026-11-30 | A small script will check that `findings/` imports nothing it shouldn't. Not a lint plugin. | We checked seven real MCP projects for `eslint-plugin-boundaries` and `dependency-cruiser`. None use either. A script with no new package is simpler than a plugin for one rule. Not written yet. Planned in GRAVITY-53. |
| 2026-11-30 | The code folders exist from the start, each holding a `.gitkeep`, and stay empty until a ticket needs them. | You can see the layout as soon as you open the repo, not just read about it. No code is written before the ticket that needs it. |
| 2026-11-30 | Kept eleven subtasks under one story instead of turning them into a checklist. | Atlassian's community advice says subtasks used as a to-do list clutter reports. But each of these is a separate agent run with its own acceptance criteria, which is the point. |
| 2026-11-30 | No numbers at the start of ticket titles. Order comes from the backlog, and dependencies are "blocks" links. | Numbers go out of date as soon as the order changes, and only repeat what the board already shows. |
| 2026-11-30 | No story points. Count tickets instead. | Tracking speed tells us nothing on a team this small. Caring more about numbers than value is a known Jira mistake. |
| 2026-11-30 | Jira status is updated from commit messages ("smart commits"), not Jira Automation. | The free plan limits automation to 150 steps. A commit message costs nothing. |
| 2026-11-30 | `scan_url`, the tool that uses Radar's online scanner, comes back later as a second tool. | We still want to scan public sites, just not in V1. |
| 2026-11-30 | V1 is `scan_page` alone. The skill, keyboard journeys and AI checks come after. | Each of the others depends on something untested. V1 has to ship. |
| 2026-11-30 | No score out of 100 in the tool. | Someone has shown a perfect score on a page people couldn't use. The Radar site keeps its score for now. |
| 2026-11-30 | The shared core starts as a module inside this project, not a separate package. | Nobody has used it yet, so we don't know what belongs in it. |
| 2026-11-30 | Rebuilt the project from the official MCP TypeScript tutorial instead of the xmcp preset. | The preset bundles the server with its own compiler, and Playwright usually can't be bundled. That's an untested risk just to save five lines of setup. |
| 2026-11-30 | No AI call inside the server. The agent using the tool judges alt text and wording. | No key to manage, no cost, and the agent already has the code open. |
| 2026-11-30 | Keyboard journeys report pass, fail or inconclusive. Only a fail writes a test. | An agent getting stuck doesn't prove there's a bug. Published systems like this often report failures that aren't real. |
