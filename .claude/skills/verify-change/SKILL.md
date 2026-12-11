---
name: verify-change
description: Use before saying any change to this MCP server is done, and before every commit. Builds, checks the server still answers both versions of the protocol, and runs the failure cases that must never read as a pass.
---

# Verify a change

Work the steps in order. Do not skip a step because the change looked small.
Report the result of each one. If a step fails, stop and say which.

Read this file again every time, and any other skill you follow alongside it,
such as `project-notes`. Skills change. Don't work from memory.

## 1. Build

```sh
npm run build
```

A type error is a failure. Do not work around it by loosening a type.

## 2. The server still starts and lists its tools

```sh
npm run inspect:modern
npm run inspect:legacy
```

These check both versions of the protocol, the current one and the older one.
Both must list the tools. Until `scan_page` is registered, both print
`"tools": []`. That is correct, not a failure.

These are failures:

- an empty list when a tool should be registered
- anything on stdout that isn't a JSON-RPC message. This usually means a
  stray `console.log`.

## 3. The scan works on a page that is fine

Scan a page with no known problems. The result must be the no-problems template
exactly as `src/findings/index.ts` writes it (`npm test` holds a copy).

## 4. The scan works on a page that is broken

Scan a page with known problems. Check that:

- the summary counts match the sections below it
- each problem names who is affected, in plain words
- each problem carries its axe-core rule id
- at most three locations are listed, then "N additional locations not shown."
- asking for one rule id returns every location of that problem

## 5. The failure cases still fail correctly

Each of these must return "couldn't complete" with a Reason and a Next step,
and must never return "no problems found".

| Case | How to produce it |
| --- | --- |
| Dev server not running | Scan a port with nothing on it |
| Selector matches nothing | Scan with a selector that is not on the page |
| Page never finishes loading | Scan a page that hangs |
| Redirect to a login screen | Scan a page that redirects elsewhere |
| No browser can start | Scan with Chrome and Edge unavailable and no Playwright Chromium installed |

This step is the one most often skipped. It is also the one that makes the
tool worth trusting. A tool that says "no problems" when it never looked is
worse than no tool.

## 6. Output length

Check the longest result is still well under 10,000 tokens. That is about
40,000 characters.

## 7. A check or script you wrote

Skip this step if the change adds no check or script.

Every check or script needs these three cases tested before it's done.

| Case | Must |
| --- | --- |
| Something it should catch | Fail |
| Something that's fine | Pass |
| It can't run, for example it's started from the wrong folder or a file it needs is missing | Fail, never pass |

Test the purpose of the rule, not only the ticket's examples. Ask what else
breaks the same way. For a pull request check, also see it fail once on GitHub
before merging, then pass.

## Then

Say which steps passed, in one short list. Do not commit unless every step
passed, and never push.
