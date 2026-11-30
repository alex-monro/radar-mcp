# Radar MCP Design Doc

November 30, 2026 · Alex Monro

## Goal

Radar MCP is the accessibility checker with the least friction for a developer who builds with an AI coding agent.

It is an MCP server, which is a small program that gives an AI agent tools it can call. Every feature must pass one test. Does it add a step for the person using it? If yes, cut it or hide it.

## Who it is for

A developer building a site or a single component with an agent such as Claude Code. They are not an accessibility expert. They want to know what is broken, who it affects and what to fix first.

The first user is Alex, on Radar, the Orbit site and alexmonro.com.

## Radar and Orbit

Radar and Orbit are sister products built on one shared core. The core turns raw axe-core results into plain language. It groups them, sorts worst first, and adds the sentence about who is affected.

| Product | Where it runs | What it adds on top of the core |
| --- | --- | --- |
| Radar site | In the browser, paste a link | Scans any public page, with a score and an AI summary |
| Orbit | Chrome extension, on the page you have open | Highlights each problem on the page |
| Radar MCP | Inside the AI agent, while coding | Localhost scans, single components, the keyboard journey test |

The core lives in its own file with no MCP or Playwright code in it. Later it becomes one small package that all three install, so they say the same thing in the same words.

Alex owns the core and decides what goes in. Others contribute through pull requests that he reviews.

## Friction rules

1. **One command to install.** No account, no key, no Docker.
2. **Nothing to configure.** It works on localhost with no settings.
3. **It runs without being asked.** The package ships a skill, a short instruction file that tells the agent to run Radar after it changes a page or component. In a [2025 study](https://arxiv.org/html/2502.10884v1), none of 16 developers asked their AI assistant about accessibility.
4. **One screen of output with one next step.** Plain words, worst problem first.
5. **It can check one component.** Pass a selector, the CSS address of an element, and it only looks at that part of the page.

## Tools

Built in this order. Each one is useful without the next.

| Order | Piece | What it does |
| --- | --- | --- |
| 1 | `scan_page` | Opens any address, including localhost, with Playwright. Runs axe-core. Returns grouped plain text. Takes an optional selector to check one component. |
| 2 | The skill | Tells the agent to run `scan_page` on its own after it changes a page or component. |
| 3 | Keyboard journey test | The agent tries a task using only the keyboard and reports where it gets stuck. Starts with dialogs. |

The project starts with no tools. An earlier prototype had one, `scan_url`, which called Radar's hosted scanner and could only reach public sites.

Later, and not in version one: AI checks of alt text, link text and headings with a suggest and confirm step, and a results page on the Radar site.

## Output

The result is short plain text that both the agent and the person can read.

- **Summary line first.** A clean page is that one line and nothing else.
- **Grouped by severity, then by problem.** A count, three locations, then "and N more".
- **A plain sentence that names who is affected.** Hand-written for the six problem types that make up 96% of errors on the top million home pages ([WebAIM Million 2026](https://webaim.org/projects/million/)). Anything else falls back to axe-core's wording.
- **A separate "needs a human look" section** for checks axe-core could not decide.
- **One closing line** that automated checks catch only part of the picture.

```
Scanned http://localhost:3000
7 problems. 2 critical, 3 serious, 2 minor. 1 needs a human look.

CRITICAL
1. 12 images have no description
   Screen reader users can't tell what these images show.
   Where: img.hero, .card img, footer img (and 9 more)

NEEDS A HUMAN LOOK
- 4 pieces of text over a background image. Contrast couldn't be measured.

Automated checks catch roughly half of accessibility problems.
```

## Keyboard journey test

The result is a failing test the developer can run, in place of an opinion they have to trust.

1. **The developer states a goal in one sentence.** For example, "open the booking form, pick a date, and recover from an error using only the keyboard."
2. **The agent explores with real key presses.** No clicks, and no moving focus by code to get past a broken control.
3. **The tool records facts after each key press.** The focused element, the state of the interface, a screenshot, and any new axe-core findings.
4. **It checks specific expectations.** Did the dialog receive focus, did Escape or the close button dismiss it, and where did focus go afterward.
5. **It resets and repeats.** A problem is reported only if it happens again. An agent getting stuck once is not enough.
6. **It writes a Playwright test** that fails before the fix and passes after.

Tab staying inside an open dialog is correct behaviour per the [W3C dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialogmodal/). It is not reported as a trap. The trap is when the person cannot dismiss the dialog.

First scope is dialogs, then date pickers.

## Not building and not claiming

- **No score out of 100 in the tool.** Scores are [criticised](https://www.matuzo.at/blog/building-the-most-inaccessible-site-possible-with-a-perfect-lighthouse-score/) as a verdict the tool cannot give. The Radar site keeps its score for now.
- **No rule codes or lists of passes** in the default output.
- **No AI call inside the server.** The agent using the tool is the AI, so there is no key and no cost.
- **Nothing leaves the machine by default.** Any upload to Radar is a choice the person makes.
- **No claim that AI checks or keyboard testing are unique.** [Deque](https://docs.deque.com/devtools-for-web/4/en/devtools-igt-keyboard), [BrowserStack](https://www.browserstack.com/release-notes/en/meet-the-new-a11y-issue-detection-agent) and open source agent skills already do versions of both.
- **No accuracy claim until it is measured.** Fewer wrong reports and less work to reproduce a bug is a hypothesis to prove.

## How we know it works

The test set is a working version and a deliberately broken version of each dialog and date picker. Radar runs on the same cases as plain axe-core and one existing agent tool.

| Measure | What counts as good |
| --- | --- |
| Real bugs found | Finds the broken version |
| Wrong accusations | Stays quiet on the working version |
| Reproduces | The same failure on every repeat run |
| Generated test | Fails before the fix and passes after |
| Friction | One command from install to first result, with no account |

Alex also uses it while building his own sites and keeps a list of what it caught.

## Open questions

- [ ] Does `scan_url` come back later for public sites, or does `scan_page` replace it?
- [ ] What is the package called on npm?
- [ ] How does the skill get installed along with the package? Needs checking against current Claude Code docs.
- [ ] Which existing agent tool do we compare against?
- [ ] Can a visible focus ring be measured reliably? Untested.
- [ ] What date does version one go on npm?
- [ ] Who else works on it, and on which piece?
