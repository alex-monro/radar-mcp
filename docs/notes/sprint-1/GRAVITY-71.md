# GRAVITY-71 · The first tool, a raw axe-core scan

**Date:** 2026-12-07

**What:** the server has its first tool, `placeholder_scan`. It opens a page
in the person's Google Chrome with a fresh, empty profile, runs axe-core, and
returns the raw violations as text. A scan that can't finish says "Couldn't
check" and why. `npm run serve-test-pages` serves test pages to scan.

**Why:** everything else in the sprint builds on one working scan, so the team
built the thinnest version first, to look at real output before designing
around it.

**New terms:** a violation is one axe-core rule the page breaks, with every
element that breaks it. A browser profile is where a browser keeps its
cookies and logins.

## Decisions

- **The tool is called `placeholder_scan` for now, and uses Chrome only.**
  Why: `scan_page` promises plain-English output this tool doesn't have yet.
  The name waits for the naming meeting. Edge and Playwright's Chromium come
  with the fallback ticket.
- **The input is called `url`.** Why: it's the name agents and Playwright
  already use.
- **Every result ends by saying what was checked.** Why: `AGENTS.md` says
  every result says what was and wasn't checked.
- **Text the page controls is quoted, and the page's own error text is never
  passed on.** Why: axe-core runs inside the page, so a page can fake its
  results, and quoted text can't add lines that read like instructions to the
  agent.
- **The whole scan stops after 60 seconds.** Why: axe-core's run has no time
  limit of its own, so a page that freezes would hang the tool forever.

## Real pages scanned

- **https://fake-university.com is the noisy test case for the ticket that
  shapes the output.** It is a demo site full of accessibility mistakes. One
  scan found 12 broken rules, and `color-contrast` alone listed 40 elements.
  Use it to check that the shaped output stays short: three elements per
  problem, then "and N more".
