# Decisions

One line per decision, newest first. The reason matters more than the decision,
so that a settled question is not reopened without new information.

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-06 | A pull request check fails agent attribution. A `Co-Authored-By` line naming a person is allowed; one naming an agent is not | Only Claude Code has a setting that turns attribution off, and other tools have their own defaults. Banning every `Co-Authored-By` line would also stop a teammate being credited for pair work. The cost is a list of agent names that needs updating when a new tool appears |
| 2026-12-06 | Use a browser already on the machine: installed Chrome, then Edge, then Playwright's Chromium if present. If none starts, return "couldn't check" with `npx playwright install chromium` | Installing Playwright does not download a browser, so a fresh install would fail on its first scan and break "one command to install". Most developers already have Chrome. Playwright documents no way to download a browser from code, and an install script is skipped by some package managers and settings. [Playwright browsers](https://playwright.dev/docs/browsers) |
| 2026-11-30 | Layout is a launcher, a `createServer` factory, a `tools/` barrel, and the logic in `scan/` and `findings/` | MCP publishes no layout guidance at all. The official quickstart is one file and two of the four live reference servers are flat, so this is a decision we write down rather than a standard we follow. Copies `src/filesystem` from the reference servers |
| 2026-11-30 | The core boundary will be checked by a small script, not a lint plugin | Seven real MCP repositories were checked for `eslint-plugin-boundaries` and `dependency-cruiser` and none use either. A script with no new dependency beats a plugin for one rule. Not written yet |
| 2026-11-30 | The folders exist from the start, held by a `.gitkeep` each, and stay empty | The layout should be visible on opening the repo rather than only described in a document. No code is written ahead of the ticket that needs it |
| 2026-11-30 | Kept eleven subtasks under one story rather than collapsing them into a checklist | Atlassian's community guidance says subtasks used as a to-do list clutter reports, but each of these is a separate agent run with its own acceptance criteria, which the agent-workflow material treats as the point rather than clutter |
| 2026-11-30 | No numbered prefixes in ticket titles. Order is backlog rank, dependencies are "blocks" links | Numbers go stale the moment the order changes and only restate what the board already shows |
| 2026-11-30 | No story points. Count tickets | Velocity tracking carries no signal at this team size, and metrics over value is a documented Jira anti-pattern |
| 2026-11-30 | Status sync through smart commits rather than Jira Automation | The free plan caps automation at 150 steps per subscription. A commit message costs nothing |
| 2026-11-30 | `scan_url`, the tool that calls Radar's hosted scanner, comes back later as a second tool | Public-site scanning is still wanted, just not in V1 |
| 2026-11-30 | V1 is `scan_page` alone. The skill, keyboard journeys and AI checks come after | Each of the others depends on something untested. V1 has to ship |
| 2026-11-30 | No score out of 100 in the tool | A perfect score has been demonstrated on an unusable page. The Radar site keeps its score for now |
| 2026-11-30 | The shared core starts as a module in this project, not a package | Nobody has used it yet, so what belongs in common is unknown |
| 2026-11-30 | Rebuilt the project from the official MCP TypeScript tutorial rather than using the xmcp preset | The preset bundles the server with its own compiler, and Playwright usually cannot be bundled. Untested risk for five lines of saved config |
| 2026-11-30 | No AI call inside the server. The calling agent judges alt text and wording | No key to manage, no cost, and the agent already has the code open |
| 2026-11-30 | Keyboard journeys report pass, fail or inconclusive, and only a fail writes a test | An agent getting stuck is not proof of a bug. Published systems in this area report wrong failures often |
