# Decisions

One line per decision, newest first. The reason matters more than the decision,
so that a settled question is not reopened without new information.

| Date | Decision | Why |
|---|---|---|
| 2026-11-30 | `scan_url`, the tool that calls Radar's hosted scanner, comes back later as a second tool | Public-site scanning is still wanted, just not in V1 |
| 2026-11-30 | V1 is `scan_page` alone. The skill, keyboard journeys and AI checks come after | Each of the others depends on something untested. V1 has to ship |
| 2026-11-30 | No score out of 100 in the tool | A perfect score has been demonstrated on an unusable page. The Radar site keeps its score for now |
| 2026-11-30 | The shared core starts as a module in this project, not a package | Nobody has used it yet, so what belongs in common is unknown |
| 2026-11-30 | Rebuilt the project from the official MCP TypeScript tutorial rather than using the xmcp preset | The preset bundles the server with its own compiler, and Playwright usually cannot be bundled. Untested risk for five lines of saved config |
| 2026-11-30 | No AI call inside the server. The calling agent judges alt text and wording | No key to manage, no cost, and the agent already has the code open |
| 2026-11-30 | Keyboard journeys report pass, fail or inconclusive, and only a fail writes a test | An agent getting stuck is not proof of a bug. Published systems in this area report wrong failures often |
