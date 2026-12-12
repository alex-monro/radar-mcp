# Radar MCP Design Doc

November 30, 2026 · Maintainer: Alex Monro

## At a glance

- **What:** an accessibility checker that an AI coding agent can run while
  you build.
- **Version one:** one tool, `scan_page`. It scans a page and returns the
  problems in plain English, worst first.
- **Never a fake pass:** if a scan can't run, it says "couldn't check", never
  "no problems found".
- **Nothing extra:** no account, no AI key, and no Radar server. It runs on
  your own computer and sends results only to your AI agent. The agent still
  sends what it reads to the company that runs the AI, and the page it scans
  can load whatever it likes.
- **An assistant, not an audit:** it helps while you build. It is not a
  compliance guarantee, and it always says what it couldn't check.

**Contents**

1. [Why we're building it](#1-why-were-building-it): goal, what Radar is
   and isn't, who it's for, research, how it fits with Radar and Orbit
2. [Version one: `scan_page`](#2-version-one-scan_page): the plan, friction
   rules, output, failed scans, testing
3. [After version one](#3-after-version-one): checklist coverage, extra
   rules, AI checks, keyboard journey test, display conditions check, future
   ideas
4. [Limits](#4-limits): what we won't build or claim
5. [Open questions](#5-open-questions)

## 1. Why we're building it

### Goal

Radar MCP should be the easiest accessibility checker for a developer who
builds with an AI coding agent.

It is an MCP server. That's a small program that gives an AI agent tools it
can use.

Every feature has to pass one test: **does it make the person do work they
didn't need to?** If yes, cut it or hide it.

### What Radar is, and what it isn't

Radar is an **accessibility assistant**. It helps while you build accessible
sites and apps.

It is **not**:

- a compliance guarantee
- a replacement for human judgement
- an accessibility audit

We are 100% open about what it can and can't do:

- **Code checks** are reliable, but they only cover part of accessibility.
- **AI checks** are suggestions. They can be wrong, so a person always
  confirms them.
- **Some things only a person can judge.** Radar says so, and never pretends
  it checked them.

Every result follows this rule. It says which kind of check found each
problem, and it ends by saying what it couldn't check.

### Who it is for

A developer building a site, or a single component, with an agent like Claude
Code. They are not an accessibility expert. They want to know three things:

- what is broken
- who it affects
- what to fix first

The first users are the team, on the Radar site, the Orbit site and their own
projects.

### What the research found

The world doesn't need another scanner. What's missing is:

- results people can actually read
- checks that run without anyone asking
- keyboard problems reported as tests a developer can run again

| Finding | Source |
| --- | --- |
| Automated rules find about 57% of accessibility issues by volume. This was measured across 13,000+ pages. | [Deque coverage report](https://www.deque.com/automated-accessibility-coverage-report/) |
| Six types of problem make up 96% of the errors found on the top million home pages. | [WebAIM Million 2026](https://webaim.org/projects/million/) |
| 89 of 138 people who use accessibility tools had trouble understanding the results. | [CNR survey](https://iris.cnr.it/bitstream/20.500.14243/414419/1/prod_471892-doc_191837.pdf) |
| None of 16 developers asked their AI assistant about accessibility. | [CHI 2025 study](https://arxiv.org/html/2502.10884v1) |
| The makers of axe-core have their own MCP server. The free plan runs standard scans and needs a sign-up. Its keyboard test and AI guidance cost money. | [Deque free plan](https://www.deque.com/blog/axe-mcp-server-now-has-a-free-plan/), [keyboard test](https://docs.deque.com/devtools-for-web/4/en/devtools-igt-keyboard) |
| A paid agent already checks whether alt text describes the image well. | [BrowserStack](https://www.browserstack.com/release-notes/en/meet-the-new-a11y-issue-detection-agent) |
| Most free, open source accessibility MCP servers return raw JSON (data made for code, not people). One returns short plain text. | [a11y-mcp](https://raw.githubusercontent.com/priyankark/a11y-mcp/main/src/index.js), [axecap](https://raw.githubusercontent.com/ICJIA/axecap-mcp/main/README.md) |
| Testing keyboard journeys automatically is still being researched. One system was right about 41.4% of the failures it reported. Another confirmed 274 of 309 (88.7%) on 31 generated sites. | [Flow-A11y](https://arxiv.org/abs/2607.03100), [A11yLTLNav](https://arxiv.org/pdf/2609.17959) |
| In small studies, AI judged labels and link text well (85 to 98% right). It was worst at alt text (about 78% right). | [CHItaly 2025](https://iris.cnr.it/retrieve/af8db3e4-a656-4e49-ab4f-989e0f1e32c2/CHItaly2025_paper_LLM-accessibility-published-openaccess.pdf), [Springer 2024](https://link.springer.com/10.1007/s10209-024-01108-z) |
| Claude Code warns when one tool result is longer than 10,000 tokens, so our output has to stay short. | [Claude Code docs](https://code.claude.com/docs/en/mcp) |

### How it fits with Radar and Orbit

Radar and Orbit are sister products. They share one core. The core takes raw
axe-core results and turns them into plain language. It:

- groups the problems
- sorts them worst first
- adds a sentence about who is affected

| Product | Where it runs | What it adds on top of the core |
| --- | --- | --- |
| Radar site | In the browser. You paste a link. | Scans any public page, with a score and an AI summary |
| Orbit | A Chrome extension, on the page you have open | Highlights each problem on the page |
| Radar MCP | Inside the AI agent, while you code | Scans of localhost (your own computer), single components, and the keyboard journey test |

The core starts as a small module inside this project. It has no MCP or
Playwright code in it. Later, once it's been used enough to show what belongs
in it, it becomes a package that all three products install.

The core has one maintainer: the author of this doc. They decide what goes
in. Everyone else on the team adds to it through pull requests that the
maintainer reviews.

## 2. Version one: `scan_page`

### The plan: the tools

We build these in order. Each one is useful even before the next is done.

| Order | Piece | Release | What it does |
| --- | --- | --- | --- |
| 1 | `scan_page` | V1 | Opens any address, including localhost, with Playwright. Runs axe-core. Returns plain text, grouped. Can take a selector to check just one component. |
| 2 | The skill | After V1 | Tells the agent to run `scan_page` by itself after it changes a page or component. Also tells it how to find the source file a problem comes from, fix it in the component (so one fix covers every place it shows up), and scan again to make sure. |
| 3 | Keyboard journey test | After V1 | The agent tries to do a task using only the keyboard and reports where it gets stuck. Starts with dialogs (pop-up windows). |
| 4 | AI checks | After V1 | The tool gives the agent each image with its alt text, plus link text, headings, labels and form fields. The agent suggests better wording. Nothing changes until the person says yes. |
| 5 | Extra rules in `scan_page` | After V1 | Simple code checks that axe-core doesn't do, like `autofocus`, new-tab links and input border contrast. |
| 6 | Display conditions check | After V1 | Loads the page at 200% text, phone width, both orientations, high-contrast mode and reduced motion. Reports what breaks, with screenshots. |

**Version one is `scan_page` alone.** It takes three things, and nothing else:

- an address
- a selector (optional)
- a problem id (optional)

It is done when it passes the test plan in "How we know it works" below.

`scan_page` checks the page as it first loads. Some states only appear after
you do something, like an open dialog or a form showing errors. The keyboard
journey test reaches those. It scans again at each new state.

The project starts with no tools. An earlier prototype had one tool,
`scan_url`. It called Radar's online scanner, so it could only reach public
sites.

### Friction rules

"Friction" means anything that slows a person down or makes them do extra
work.

1. **One command to install.** No Radar account, no AI API key, no Docker.
   - Installing Playwright does not download a browser. That's a separate
     `npx playwright install` step
     ([Playwright browsers](https://playwright.dev/docs/browsers)).
   - So Radar uses a browser that's already on the computer. It tries Google
     Chrome first, then Microsoft Edge, then a Chromium that Playwright
     installed earlier.
   - If none of them can start, the scan says it couldn't complete, with a
     next step. Today only Google Chrome is tried, so the next step is to
     check it is installed and opens; the browser fallback adds the command
     for Playwright's Chromium.
2. **Nothing to set up.** It works on localhost with no settings.
3. **It runs without being asked.** The package comes with a skill. A skill is
   a short instruction file. This one tells the agent to run Radar after it
   changes a page or component. This matters because in a
   [2025 study](https://arxiv.org/html/2502.10884v1), none of 16 developers
   asked their AI assistant about accessibility. The skill comes after V1.
4. **One screen of output, with one next step.** Plain words, worst problem
   first.
5. **It can check one component.** A selector (the CSS address of an element)
   picks the component to test. The checks may still look at nearby elements
   when they need to, to judge how the component behaves.

### Output

The result is short plain text. Both the agent and the person can read it.
It follows one of three templates: problems found, no problems found, or
couldn't complete (see "When a scan can't run").

- **Summary first.** The address, how many types of issue were found, and
  how many at each severity. If the page is clean, a short message says no
  issues were detected by the automated checks, and that manual review is
  still needed.
- **Grouped by severity (how serious it is), worst first.** Inside a group,
  the problem with the most locations comes first and page-level findings
  last. Numbering runs across groups.
- **Each problem** shows a short title, how many elements were flagged and
  its axe-core rule id, a plain sentence, and up to three locations, then
  how many additional locations were not shown.
- **A plain sentence that says who is affected.** We write a title and a
  sentence by hand for 21 common problems, starting from the Radar site's.
  They include the six types of problem that make up 96% of errors on the
  top million home pages ([WebAIM Million 2026](https://webaim.org/projects/million/)).
  Any other problem uses the help text from axe-core's own rule list as its
  title.
- **The full details stay reachable.** Every problem keeps its rule id. Asking for one problem by its id, to get every location and axe-core's details about why it failed, comes later; until it is built the reply doesn't mention it.
- **A separate "needs a human look" section** for checks axe-core couldn't
  decide.
- **ABOUT THIS SCAN** ends a result with problems found or none found, not
  one that couldn't complete. With problems found, it says where findings,
  severity ratings and locations come from. Both say that automated checks
  cover only part of accessibility.

```text
RADAR scanned this site for accessibility issues.
http://localhost:3000/

7 issue types found
2 critical · 3 serious · 2 moderate

CRITICAL

1. Images need text alternatives
   33 images flagged · image-alt

   Screen reader users may miss information or hear filenames
   instead of useful descriptions.

   Example locations:
   img[src$="border_left_top.gif"]
   img[src$="border_top.gif"]
   img[src$="border_right_top.gif"]
   30 additional locations not shown.

2. Dropdown has no accessible name
   1 dropdown flagged · select-name

   Screen reader users may not know what this dropdown is for.

   Location:
   select

SERIOUS

3. Links have no accessible names
   7 links flagged · link-name

   Screen reader users may not know what these links do.

   Example locations:
   #home > a[onfocus="blur();"]
   #news > a[onfocus="blur();"]
   #tickets > a[onfocus="blur();"]
   4 additional locations not shown.

4. Text has insufficient contrast
   2 locations flagged · color-contrast

   People with low vision may have difficulty reading this text.

   Locations:
   #visitors > p
   #footer > p

5. Page language is not specified
   Page-level finding · html-has-lang

   Screen readers may use the wrong pronunciation.

   Location:
   html

MODERATE

6. Content sits outside landmark regions
   22 locations flagged · region

   This content may be harder to find using landmark navigation.

   Example locations:
   #logos
   h1
   .subline
   19 additional locations not shown.

7. Main content landmark needs attention
   Page-level finding · landmark-one-main

   A main landmark helps screen reader users navigate directly
   to the primary content.

   Location:
   html

ABOUT THIS SCAN

Findings and severity ratings come from axe-core's automated
rules, including best-practice checks.
Locations are CSS selectors copied from the scanned page.
More about each rule: https://dequeuniversity.com/rules/axe/4.14/<rule id>

Automated checks cover only part of accessibility. Results requiring
manual review are not included in this report.
```

### When a scan can't run

**A scan that couldn't run must never look like a pass.** In each case below,
Radar returns "couldn't check" as an error, with the next step. It never says
"no problems found".

Every such reply has this form, marked as an error:

```text
RADAR couldn't complete the accessibility scan.
{address}

Reason: {Reason}

Next step: {Next step}

An incomplete scan does not mean there are no accessibility issues.
```

The Reason and Next step, word for word:

| Situation | Reason | Next step |
| --- | --- | --- |
| The dev server is not running | Nothing answered at this address. | Start the dev server and scan again. |
| The selector matches nothing (not built yet) | No element on the page matches this selector. | Decided when it is built. |
| The page never finishes loading | The page did not finish loading within 30 seconds. | Check that the page loads in a browser, then scan again. |
| The page redirects, for example to a login screen (not built yet) | It redirected to another address, which is named in the result. | Decided when it is built. |
| No browser can be started | Google Chrome was not found or would not start. | Check that Google Chrome is installed and opens, then scan again. |

Other ways a scan can fail, such as an error status or a result that can't
be trusted, have their own Reason and Next step in `src/findings/index.ts`.
Edge and Playwright's Chromium come with the browser fallback, with their
own words.

Radar can only spot a login screen if the page redirects to it. A login form
shown at the same address looks like any other page.

### How we know it works

The test set has two versions of each dialog and date picker: one that works,
and one that is broken on purpose.

Radar runs on the same cases as plain axe-core and as one existing agent
tool. It also runs on five broken setups:

- a dev server that is stopped
- a selector that matches nothing
- a page that never finishes loading
- a page that redirects to a login screen
- a computer with no browser Radar can start

| Measure | What counts as good |
| --- | --- |
| Real bugs found | Finds the broken version |
| Wrong accusations | Stays quiet on the working version |
| Scans that can't run | Returns "couldn't check" with a next step, and never "no problems found" |
| Full details | Every location of a problem can be found by its id |
| Repeats | The same failure on every run |
| Inconclusive runs | Reported as inconclusive, with no test written |
| Written test | Fails before the fix and passes after, with the assertion unchanged |
| Friction | One command from install to first result, with no account |

For V1, only the rows about scans apply. The keyboard rows apply once that
piece is built.

The team also uses it while building its own sites, and keeps a list of what
it caught.

## 3. After version one

### What we can cover from the A11Y Project checklist

The [A11Y Project checklist](https://www.a11yproject.com/checklist/) has 55
items in 15 groups. We sorted each one by what can do the work:

- **Code:** rule-based checks. Reliable, the same result every time.
- **AI:** the agent judges from a screenshot, the page text or the code. It
  can be wrong, so a person confirms.
- **Person:** no reliable way to automate it today. Radar says so.

| Group | Code can do | AI can help with | Needs a person |
| --- | --- | --- | --- |
| **Content** | Duplicate link and button text. Centred or justified long text. | Is the wording plain? Is link text descriptive? | Final call on reading level |
| **Global code** | `lang`, page title, zoom not disabled, landmarks (axe-core). `autofocus` and `title` tooltips. HTML validation. | Does the reading order make sense? | Can a session timeout be extended? |
| **Keyboard** | Is focus visible? Focusable elements you can't see. | Does the focus order match the layout? | — |
| **Images** | Every `img` has `alt` (axe-core) | Is decorative `alt` really decorative? Does a chart have a real description? Does the alt include the image's text? | Final call on complex images |
| **Headings** | One `h1`, no skipped levels, no empty headings (axe-core) | Do headings really introduce their content? | — |
| **Lists** | Broken list markup (axe-core) | Text that looks like a list but isn't marked up as one | — |
| **Controls** | Links and buttons have names, links stand out from text (axe-core). Skip link exists and shows on focus. New-tab links. `div`s acting as buttons. | Is the new-tab warning clear? | — |
| **Tables** | `th`, `scope` and `caption` (axe-core) | Is a table used for layout instead of data? | — |
| **Forms** | Labels (axe-core). Valid `autocomplete` values. After a test submit: errors linked to their inputs, error list above the form. | Do related fields need a `fieldset`? Which fields should use `autocomplete`? Is an error shown only by colour? | — |
| **Media** | Autoplay. Controls are real buttons. Can it be paused by keyboard? | — | — |
| **Video** | A captions track exists | — | Are the captions right? Seizure triggers. |
| **Audio** | — | Is there a transcript link nearby? | Is the transcript complete? |
| **Appearance** | At 200% text size: clipped or overlapping text. High-contrast mode screenshot. | Colour-only meaning. Instructions like "click the red button". Is spacing clear? | Is the layout consistent across the whole site? |
| **Animation** | Background video with no pause. Animations that keep running when reduced motion is on. | — | Flashing that could cause seizures |
| **Colour contrast** | Normal and large text (axe-core). Input borders, icons, `::selection` colours. | Text over images (axe-core can't measure it) | Borderline cases |
| **Mobile and touch** | Target size and spacing (axe-core). Horizontal scrolling at phone width. Orientation not locked. | — | — |

Roughly 35 items can be done or mostly done by code, about 15 need AI with a
person confirming, and about 6 need a person. These are estimates until each
check is built and tested.

The tools below turn this table into checks. `scan_page` (V1) already covers
most of the axe-core items.

### Extra rules in `scan_page`

Simple code checks that axe-core doesn't do. They run inside `scan_page` and
show up in the same output, with their own rule ids.

- `autofocus` on page load
- `title` attribute tooltips
- links that open a new tab (`target="_blank"`)
- centred or justified long text
- `autocomplete` values that aren't valid
- `div`s or `span`s acting as buttons
- input border, icon and `::selection` colour contrast
- video or audio that plays by itself

### AI checks

axe-core can tell that alt text is missing. It can't tell that alt text is
wrong. The agent can, so the tool gives it what it needs to judge.

- **What it looks at:** images with their alt text, link text, headings and
  form labels. Later also: plain wording, colour-only meaning, instructions
  that rely on sight ("click the red button"), tables used for layout,
  related form fields that need a `fieldset`, and text over images.
- **It sees the image.** The tool sends the picture along with the words. In
  [one study](https://iris.cnr.it/retrieve/af8db3e4-a656-4e49-ab4f-989e0f1e32c2/CHItaly2025_paper_LLM-accessibility-published-openaccess.pdf),
  alt text that described the wrong product passed when the AI only saw the
  words.
- **The person checks it.** The agent shows the current text next to its
  suggestion. No file changes until the person says yes.
- **Kept apart from rule-based findings.** AI suggestions can be wrong, so
  they are never mixed in with axe-core's results.
- **Each use of an image is judged on its own.** The same picture can be
  decoration in one place and a link in another. The
  [W3C alt decision tree](https://www.w3.org/WAI/tutorials/images/decision-tree/)
  explains this. The image itself is only sent once and then reused.
- **Ten at a time, worst first.**

### Keyboard journey test

The result is a failing test the developer can run. They don't have to just
trust an opinion.

1. **The developer states a goal in one sentence.** For example, "open the
   booking form, pick a date, and recover from an error using only the
   keyboard."
2. **The agent explores with real key presses.** No mouse clicks. No moving
   focus with code to get past a broken control.
3. **The tool records what happened after each key press:** which element has
   focus, the state of the page, a screenshot, and any new axe-core findings.
4. **It checks specific expectations.** For example: Did the dialog get focus?
   Did Escape or the close button close it? Where did focus go after that?
5. **It resets and tries again.** To count as a failure, a named expectation
   has to break, and it has to break again after the reset.
6. **It writes a Playwright test** that fails before the fix and passes after
   it. The part of the test that checks the result (the assertion) stays the
   same before and after.

Each journey ends with one of three results.

| Result | Meaning |
| --- | --- |
| Pass | The task was finished and every expectation held |
| Fail | A named expectation broke, and it broke again after a reset. Only this result creates a test |
| Inconclusive | The agent got stuck, but no named expectation broke. Reported as needing a person to look, never as a bug |

When a dialog is open, Tab is supposed to stay inside it. That's correct,
according to the [W3C dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialogmodal/),
so it isn't reported as a trap. It's only a trap when the person can't close
the dialog.

First we test dialogs, then date pickers.

Later, the same key presses also check:

- that focus is visible on every control
- that nothing you can't see takes focus
- that a skip link exists and shows when focused
- that media can be paused from the keyboard
- the form error flow: submit with mistakes, then check the errors are listed
  above the form and linked to their inputs

### Display conditions check

Some problems only show up when the page is viewed a different way. This
check loads the page under each condition below, then reports what breaks,
with a screenshot the agent can look at.

| Condition | What it looks for |
| --- | --- |
| Text at 200% | Text that is cut off or overlaps |
| Phone width (320 pixels) | Sideways scrolling |
| Portrait and landscape | A page locked to one orientation |
| High-contrast mode | Controls or text that disappear |
| Reduced motion turned on | Animations that keep running |

Code finds the breakage. The agent looks at the screenshots for things code
can't judge, like spacing. A person makes the final call.

### Future ideas (not planned yet)

None of this is planned yet. These are ideas for after the tools above are built.

- **Results in the Radar interface.** The tool opens a results view that uses
  the Radar interface. It's shown on your own computer, with no upload to a
  Radar service.
- **A link to the results.** People open them from a link and compare before
  and after.
- **A fix button on each problem.** One click hands that problem to the agent
  to fix.
- **Mark for review.** Problems that need a person to decide go in a review
  list.
- **Maybe "fix all".** It would only apply fixes that have one correct answer.
  It would make them as a single commit that can be undone, then scan again to
  show what changed. Everything else stays in the review list.
- **`scan_url` for public sites.** The earlier tool that uses Radar's online
  scanner comes back as a second tool.

## 4. Limits

### What we won't build or claim

- **No score out of 100 in the tool.** People
  [criticise](https://www.matuzo.at/blog/building-the-most-inaccessible-site-possible-with-a-perfect-lighthouse-score/)
  scores because they give a verdict the tool can't really give. The Radar
  site keeps its score for now.
- **No WCAG numbers or lists of passes** in the normal output. A problem only
  shows its axe-core rule id.
- **No AI call inside the server.** The agent using the tool is the AI. There's
  no separate Radar account or AI API key. The person's normal agent usage
  still counts.
- **No upload to a Radar service by default.** Radar scans on your computer
  and sends the results to the coding agent. Uploading anything is the
  person's choice. The agent does send what it reads to the company that runs
  its AI, and the scanned page loads whatever it asks for, so we never claim
  that nothing leaves the computer. See
  [`docs/security.md`](security.md).
- **No claim that AI checks or keyboard testing are unique.**
  [Deque](https://docs.deque.com/devtools-for-web/4/en/devtools-igt-keyboard),
  [BrowserStack](https://www.browserstack.com/release-notes/en/meet-the-new-a11y-issue-detection-agent)
  and open source agent skills already do versions of both.
- **No claim about accuracy until we measure it.** "Fewer wrong reports and
  less work to reproduce a bug" is an idea we still have to prove.

## 5. Open questions

- [ ] What is the package called on npm?
- [ ] How does the skill get installed with the package? Needs checking
  against the current Claude Code docs.
- [ ] Which existing agent tool do we compare against?
- [ ] Can we reliably measure whether a focus ring is visible? Untested.
- [ ] Does axe-core give the same results in installed Chrome or Edge as in
  Playwright's own Chromium? Their headless mode (running with no window) is
  different ([Playwright browsers](https://playwright.dev/docs/browsers)). Run
  the test pages in both.
- [ ] What date does version one go on npm?
- [ ] Which piece does each person on the team take?
- [ ] How does the Radar interface get shown on your computer? A generated
  HTML file, or a small page the tool serves?
- [ ] Does Claude Code show the model an image that a tool returns? The MCP
  spec allows image results. Claude Code's docs don't say. Needs a test.
- [ ] How does a button on the results page reach the agent that edits the
  code? Untested.
- [ ] Which fixes count as having one correct answer? We decide rule by rule.
