# Radar MCP Design Doc

November 30, 2026 · Maintainer: Alex Monro

## Goal

Radar MCP is the accessibility checker with the least friction for a developer who builds with an AI coding agent.

It is an MCP server, which is a small program that gives an AI agent tools it can call. Every feature must pass one test. Does it require avoidable effort from the person using it? If yes, cut it or hide it.

## Who it is for

A developer building a site or a single component with an agent such as Claude Code. They are not an accessibility expert. They want to know what is broken, who it affects and what to fix first.

The first users are the team, on the Radar site, the Orbit site and their own projects.

## What the research found

The gap is not another scanner. It is results people can read, checks that run without being asked, and keyboard problems reported as tests a developer can rerun.

| Finding | Source |
| --- | --- |
| Automated rules find about 57% of accessibility issues by volume, measured across 13,000+ pages | [Deque coverage report](https://www.deque.com/automated-accessibility-coverage-report/) |
| Six problem types make up 96% of detected errors on the top million home pages | [WebAIM Million 2026](https://webaim.org/projects/million/) |
| 89 of 138 people who use accessibility tools had struggled to understand the results | [CNR survey](https://iris.cnr.it/bitstream/20.500.14243/414419/1/prod_471892-doc_191837.pdf) |
| None of 16 developers asked their AI assistant about accessibility | [CHI 2025 study](https://arxiv.org/html/2502.10884v1) |
| The makers of axe-core ship their own MCP server. The free plan runs standard scans and needs a sign-up. Its keyboard test and AI guidance are paid | [Deque free plan](https://www.deque.com/blog/axe-mcp-server-now-has-a-free-plan/), [keyboard test](https://docs.deque.com/devtools-for-web/4/en/devtools-igt-keyboard) |
| A paid agent already judges whether alt text is descriptive | [BrowserStack](https://www.browserstack.com/release-notes/en/meet-the-new-a11y-issue-detection-agent) |
| Most open source accessibility MCP servers return raw JSON. One returns compact plain text | [a11y-mcp](https://raw.githubusercontent.com/priyankark/a11y-mcp/main/src/index.js), [axecap](https://raw.githubusercontent.com/ICJIA/axecap-mcp/main/README.md) |
| Keyboard journey testing is active research. One system was right on 41.4% of the failures it reported. Another confirmed 274 of 309, or 88.7%, on 31 generated sites | [Flow-A11y](https://arxiv.org/abs/2607.03100), [A11yLTLNav](https://arxiv.org/pdf/2609.17959) |
| In small studies, AI judged labels and link text well, at 85 to 98%, and alt text worst, at about 78% | [CHItaly 2025](https://iris.cnr.it/retrieve/af8db3e4-a656-4e49-ab4f-989e0f1e32c2/CHItaly2025_paper_LLM-accessibility-published-openaccess.pdf), [Springer 2024](https://link.springer.com/10.1007/s10209-024-01108-z) |
| Claude Code warns when one tool result passes 10,000 tokens, so output has to stay short | [Claude Code docs](https://code.claude.com/docs/en/mcp) |

## Radar and Orbit

Radar and Orbit are sister products built on one shared core. The core turns raw axe-core results into plain language. It groups them, sorts worst first, and adds the sentence about who is affected.

| Product | Where it runs | What it adds on top of the core |
| --- | --- | --- |
| Radar site | In the browser, paste a link | Scans any public page, with a score and an AI summary |
| Orbit | Chrome extension, on the page you have open | Highlights each problem on the page |
| Radar MCP | Inside the AI agent, while coding | Localhost scans, single components, the keyboard journey test |

The core starts as a small module inside this project, with no MCP or Playwright code in it. It becomes a package all three install once it has been used enough to show what belongs in common.

The core has one maintainer, the author of this doc, who decides what goes in. Everyone else on the team contributes through pull requests the maintainer reviews.

## Friction rules

1. **One command to install.** No Radar account, no AI API key, no Docker. Installing Playwright does not download a browser, which is a separate `npx playwright install` step ([Playwright browsers](https://playwright.dev/docs/browsers)). So Radar uses a browser that is already on the machine, trying Google Chrome first, then Microsoft Edge, then a Chromium that Playwright installed earlier. If none can be started, the scan returns "couldn't check" with the one command to run.
2. **Nothing to configure.** It works on localhost with no settings.
3. **It runs without being asked.** The package ships a skill, a short instruction file that tells the agent to run Radar after it changes a page or component. In a [2025 study](https://arxiv.org/html/2502.10884v1), none of 16 developers asked their AI assistant about accessibility. The skill comes after V1.
4. **One screen of output with one next step.** Plain words, worst problem first.
5. **It can check one component.** A selector, the CSS address of an element, identifies the component being tested. Checks may observe surrounding elements needed to assess its behaviour.

## Tools

Built in this order. Each one is useful without the next.

| Order | Piece | Release | What it does |
| --- | --- | --- | --- |
| 1 | `scan_page` | V1 | Opens any address, including localhost, with Playwright. Runs axe-core. Returns grouped plain text. Takes an optional selector to check one component. |
| 2 | The skill | After V1 | Tells the agent to run `scan_page` on its own after it changes a page or component. Also tells it how to trace a problem back to the source file, fix it in the component so one change covers every place it appears, and scan again to confirm. |
| 3 | Keyboard journey test | After V1 | The agent tries a task using only the keyboard and reports where it gets stuck. Starts with dialogs. |
| 4 | AI checks | After V1 | The tool hands the agent each image with its alt text, plus link text, headings and labels. The agent suggests better wording. Nothing changes until the person confirms. |

Version one is `scan_page` alone. It takes an address, an optional selector and an optional problem id, and nothing else. It is done when it passes the test plan below.

`scan_page` checks the page as it first loads. States that need interaction, such as an open dialog or a form showing errors, are reached by the keyboard journey test, which scans again at each new state.

The project starts with no tools. An earlier prototype had one, `scan_url`, which called Radar's hosted scanner and could only reach public sites.

## Output

The result is short plain text that both the agent and the person can read.

- **Summary line first.** A clean page is that one line and nothing else.
- **Grouped by severity, then by problem.** A count, three locations, then "and N more". Each problem carries its axe-core rule id.
- **A plain sentence that names who is affected.** Hand-written for the six problem types that make up 96% of errors on the top million home pages ([WebAIM Million 2026](https://webaim.org/projects/million/)). Anything else falls back to axe-core's wording.
- **The full evidence stays available.** Every finding keeps its id, its location and axe-core's failure details. The agent asks for one problem by its id and gets every location. The summary ends by saying how. In V1 this is a second scan filtered to that problem.
- **A separate "needs a human look" section** for checks axe-core could not decide.
- **One closing line** that automated checks cover only part of accessibility.

```text
Scanned http://localhost:3000
7 problems. 2 critical, 3 serious, 2 minor. 1 needs a human look.

CRITICAL
1. 12 images have no description (image-alt)
   Screen reader users can't tell what these images show.
   Where: img.hero, .card img, footer img (and 9 more)

NEEDS A HUMAN LOOK
- 4 pieces of text over a background image. Contrast couldn't be measured. (color-contrast)

For every location of one problem, scan again with its id, for example image-alt.
Automated checks cover only part of accessibility.
```

## When a scan cannot run

A scan that could not run must never read as a pass. Each case below returns "couldn't check" as an error result, with the next step, and never "no problems found".

| Situation | What Radar returns |
| --- | --- |
| The dev server is not running | Couldn't check. Nothing answered at this address. Start the dev server and scan again. |
| The selector matches nothing | Couldn't check. No element on the page matches this selector. |
| The page never finishes loading | Couldn't check. The page did not finish loading within the time limit. |
| The page redirects, for example to a login screen | Couldn't check the page you asked for. It redirected to another address, which is named in the result. |
| No browser can be started | Couldn't check. No browser was found. Run `npx playwright install chromium` and scan again. |

A login screen can only be detected as a redirect. A login form shown at the same address looks like any other page.

## AI checks

axe-core can tell that alt text is missing. It cannot tell that alt text is wrong. The agent can, so the tool gives it what it needs to judge.

- **What it looks at.** Images with their alt text, link text, headings and form labels.
- **It sees the image.** The tool returns the picture along with the words. Judged from the words alone, alt text that described the wrong product passed in [one study](https://iris.cnr.it/retrieve/af8db3e4-a656-4e49-ab4f-989e0f1e32c2/CHItaly2025_paper_LLM-accessibility-published-openaccess.pdf).
- **The person verifies.** The agent shows the current text beside its suggestion. No file changes until the person confirms.
- **Kept apart from rule-based findings.** AI suggestions can be wrong, so they are never mixed in with axe-core's results.
- **Each use of an image is judged in its own context.** The same picture can be decoration in one place and a link in another, as the [W3C alt decision tree](https://www.w3.org/WAI/tutorials/images/decision-tree/) sets out. The image data is sent once and reused.
- **Ten at a time, worst first.**

## Keyboard journey test

The result is a failing test the developer can run, in place of an opinion they have to trust.

1. **The developer states a goal in one sentence.** For example, "open the booking form, pick a date, and recover from an error using only the keyboard."
2. **The agent explores with real key presses.** No clicks, and no moving focus by code to get past a broken control.
3. **The tool records facts after each key press.** The focused element, the state of the interface, a screenshot, and any new axe-core findings.
4. **It checks specific expectations.** Did the dialog receive focus, did Escape or the close button dismiss it, and where did focus go afterward.
5. **It resets and repeats.** A failure needs a named expectation that was violated, and it has to happen again after the reset.
6. **It writes a Playwright test** that fails before the fix and passes after. The assertion stays unchanged when the fix is verified.

Each journey ends in one of three results.

| Result | Meaning |
| --- | --- |
| Pass | The task was completed and every expectation held |
| Fail | A named expectation was violated, and it happened again after a reset. Only this result produces a test |
| Inconclusive | The agent got stuck, but no named expectation was violated. Reported as needing a person to look, never as a bug |

Tab staying inside an open dialog is correct behaviour per the [W3C dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialogmodal/). It is not reported as a trap. The trap is when the person cannot dismiss the dialog.

First scope is dialogs, then date pickers.

## Later

None of this is in version one.

- **Results in the Radar interface.** The tool opens a results view that uses the Radar interface, shown locally, with no upload to a Radar service.
- **A link to the results.** People open them from a link and compare before and after.
- **A fix button on each problem.** One click hands that problem to the agent to fix.
- **Mark for review.** Problems that need a person's decision go in a review list.
- **Fix all, possibly.** It would apply only the fixes that have one correct answer, as a single commit that can be undone, then scan again to show what changed. Everything else stays in the review list.
- **`scan_url` for public sites.** The earlier tool that calls Radar's hosted scanner comes back as a second tool.

## Not building and not claiming

- **No score out of 100 in the tool.** Scores are [criticised](https://www.matuzo.at/blog/building-the-most-inaccessible-site-possible-with-a-perfect-lighthouse-score/) as a verdict the tool cannot give. The Radar site keeps its score for now.
- **No WCAG numbers or lists of passes** in the default output. A problem carries only its axe-core rule id.
- **No AI call inside the server.** The agent using the tool is the AI. There is no separate Radar account or AI API key. The person's existing agent usage still applies.
- **No upload to a Radar service by default.** Radar scans locally and returns the results to the coding agent. Any upload is a choice the person makes.
- **No claim that AI checks or keyboard testing are unique.** [Deque](https://docs.deque.com/devtools-for-web/4/en/devtools-igt-keyboard), [BrowserStack](https://www.browserstack.com/release-notes/en/meet-the-new-a11y-issue-detection-agent) and open source agent skills already do versions of both.
- **No accuracy claim until it is measured.** Fewer wrong reports and less work to reproduce a bug is a hypothesis to prove.

## How we know it works

The test set is a working version and a deliberately broken version of each dialog and date picker. Radar runs on the same cases as plain axe-core and one existing agent tool. It also runs against five broken setups, which are a stopped dev server, a selector that matches nothing, a page that never finishes loading, a page that redirects to a login screen, and a machine with no browser Radar can start.

| Measure | What counts as good |
| --- | --- |
| Real bugs found | Finds the broken version |
| Wrong accusations | Stays quiet on the working version |
| Scans that cannot run | Returns "couldn't check" with a next step, and never "no problems found" |
| Full evidence | Every location of a problem can be retrieved by its id |
| Reproduces | The same failure on every repeat run |
| Inconclusive runs | Reported as inconclusive, with no test generated |
| Generated test | Fails before the fix and passes after, with the assertion unchanged |
| Friction | One command from install to first result, with no account |

For V1, only the rows about scans apply. The keyboard rows apply once that piece is built.

The team also uses it while building its own sites and keeps a list of what it caught.

## Open questions

- [ ] What is the package called on npm?
- [ ] How does the skill get installed along with the package? Needs checking against current Claude Code docs.
- [ ] Which existing agent tool do we compare against?
- [ ] Can a visible focus ring be measured reliably? Untested.
- [ ] Does axe-core give the same results in installed Chrome or Edge as in Playwright's own Chromium? Their headless mode differs ([Playwright browsers](https://playwright.dev/docs/browsers)). Run the test pages in both.
- [ ] What date does version one go on npm?
- [ ] Which piece does each person on the team take?
- [ ] How does the Radar interface get shown locally? A generated HTML file, or a small page served by the tool?
- [ ] Does Claude Code show the model an image returned by a tool? The MCP spec allows image results. Claude Code's docs do not say. Needs a test.
- [ ] How does a button on the results page reach the agent that edits the code? Untested.
- [ ] Which fixes count as having one correct answer? Decided rule by rule.
