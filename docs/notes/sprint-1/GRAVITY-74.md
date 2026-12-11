# GRAVITY-74 · Readable scan results in the team's own format

**Date:** 2026-12-10

**What:** `placeholder_scan`'s reply now follows one of three templates, in
the user's own format. Problems found: the address, how many issue types at
each severity, then the problems grouped CRITICAL to MINOR, each with a short
title, a count, its rule id, a sentence for 21 common rules, and up to three
locations. No problems found: a short message saying manual review is still
needed. Couldn't complete: a Reason and a Next step for each kind of failure.
`src/scan/` now reports only which kind of failure happened, and
`src/findings/`, the shared core, writes every word. It also takes over
GRAVITY-101's selector check, and adds a first `npm test`.

**Why:** the raw output used developer wording, and the page wrote the help
text, so a page could use it to talk to the AI. The first version of this
ticket was still hard to read, so the user gave the exact format.

**Security:** changes "A page hides instructions in its text to trick the AI"
(still Partly stopped: selectors are no longer quoted), "Page text reaches the
company that runs the AI" (still Can't be stopped; Playwright's error text no
longer reaches the reply), "A page or many scans use up the computer" (still
Partly stopped) and "People who install our package get package versions we
never tested" (still Not stopped yet). No new rows.

**New terms:** a rule id is axe-core's short name for one rule, such as
`image-alt`. A selector is the CSS address of an element on the page, which
the page itself writes. The shared core is the code in `src/findings/` that
the Radar site and Orbit will reuse. Pinning a package means installing one
exact version, never a newer one.

## Decisions

- **The reply follows the user's three templates.** Why: the user reviewed
  the first version, found it unreadable, and gave the exact format.
- **A hand-written title and sentence for 21 rules. Any other rule uses the
  help text from axe-core's own rule list, read in Node, as its title.** Why:
  the page wrote the help text before, so a page could use it to talk to the
  AI. Six would have left common problems, like landmarks, in developer
  wording.
- **No help link per problem. One line in ABOUT THIS SCAN gives the link
  pattern, with axe-core's version.** Why: the user's choice at plan review;
  the template has no link, and each problem already shows its rule id.
- **A location shows only its selector, one per line, without quotes, cut to
  at most 100 characters.** Selectors with line breaks or other control
  characters are refused, and ABOUT THIS SCAN says locations are copied from
  the scanned page. axe-core's copy of the element's HTML is never returned.
  Why: quotes made the output hard to read, and that HTML carries page text,
  such as alt text. Selectors are still written by the page, so some page
  text still reaches the AI, now unquoted.
- **A rule axe-core doesn't list, or the same rule twice, means the scan
  couldn't complete.** Why: a real axe-core run can't do either, so it means
  the page faked the result. It also stops a fake result flooding the output.
- **`axe-core` and `@axe-core/playwright` are pinned to 4.14.1 and upgraded
  together.** Why: the server now reads axe-core's rule list itself. If the
  two drifted apart, the page could run a newer axe-core than the list, and
  scans would say they couldn't complete.
- **A tool file writes no words of the reply, and `src/scan/` reports only a
  kind of failure.** Why: raised in the GRAVITY-71 review. The wording is the
  product, so it lives in the shared core, where Radar and Orbit will say the
  same thing. Playwright's error text isn't plain language and can carry an
  address the page chose.
- **A type goes at the top of the file that makes it, and moves to its
  folder's `types.ts` once a second file needs it.** Why: raised in this
  ticket's review. Types stay easy to find without one big types file.
- **`src/findings/` stays two files, `index.ts` and `rules.ts`.** Why: the
  user decided after approval that splitting files ahead of need is too many
  to jump through.
