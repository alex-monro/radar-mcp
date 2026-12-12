# The `placeholder_scan` flow

`placeholder_scan` opens one web page in Google Chrome, runs
[axe-core](https://github.com/dequelabs/axe-core) on it, and returns each
problem in plain English. axe-core is a library that finds accessibility
problems in a web page. The tool's name is a placeholder until the team picks
one ([`docs/decisions.md`](../../decisions.md)).

## The request

An agent is the AI coding assistant a developer works with, like Claude Code.
It calls the tool with one field:

| Field | What it is | Example |
| --- | --- | --- |
| `url` | The http or https address of the page to scan | `http://localhost:3000` |

The MCP SDK, the official package for building an MCP server, checks the
input before the tool runs. An address that isn't http or https is turned
away with the SDK's own error, "Input validation error: Invalid arguments for
tool placeholder_scan: url: Invalid URL". No browser starts.

## The working path

> [!NOTE]
> **What it shows:** The agent's request reaches `src/index.ts`, then the
> server that `src/server.ts` builds, then the tool in
> `src/tools/placeholder-scan.ts`. The tool asks `src/scan/index.ts` to scan
> the address in Google Chrome, then asks `src/findings/index.ts` to write the
> reply. The reply travels back the same way.

> [!TIP]
> **How to read it:** start at the agent at the top. Follow the numbers on the
> arrows. A two-headed arrow carries a request one way and its answer back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: The working path of placeholder_scan
  accDescr: The agent's request reaches src/index.ts, then the server that src/server.ts builds, then the tool in src/tools/placeholder-scan.ts. The tool asks src/scan/index.ts to scan the address in Google Chrome, then asks src/findings/index.ts to write the reply. The reply travels back the same way.
  agent(["AI agent"]):::outside
  subgraph server["Inside the server"]
    src_index_ts["src/index.ts"]:::code
    src_server_ts["src/server.ts"]:::code
    src_tools_placeholder_scan_ts["src/tools/placeholder-scan.ts"]:::code
    src_scan_index_ts["src/scan/index.ts"]:::code
    src_findings_index_ts["src/findings/index.ts"]:::code
  end
  browser(["Google Chrome"]):::outside

  agent <-->|"1: request, 10: reply"| src_index_ts
  src_index_ts -->|"2: request"| src_server_ts
  src_server_ts <-->|"3: url, 9: result"| src_tools_placeholder_scan_ts
  src_tools_placeholder_scan_ts <-->|"4: url, 6: scan result"| src_scan_index_ts
  src_scan_index_ts <-->|"5: page, violations"| browser
  src_tools_placeholder_scan_ts <-->|"7: scan result, 8: reply"| src_findings_index_ts

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
  style server fill:#F8FAFC,stroke:#334155,color:#0F172A
```

Files in this diagram: [src/index.ts](../../../src/index.ts),
[src/server.ts](../../../src/server.ts),
[src/tools/placeholder-scan.ts](../../../src/tools/placeholder-scan.ts),
[src/scan/index.ts](../../../src/scan/index.ts),
[src/findings/index.ts](../../../src/findings/index.ts)

1. The agent sends a `tools/call` request for `placeholder_scan` to
   `src/index.ts`.
2. `src/index.ts` hands it to the server that `src/server.ts` built. That
   server got the tool from `src/tools/index.ts` when it started.
3. The server checks the `url` and calls the tool with it.
4. The tool calls `scanPage(url)`.
5. `scanPage` starts the installed Google Chrome with a fresh, empty profile,
   so no cookies or logins come along. It opens the page and waits up to 30
   seconds for it to load. Then it runs axe-core inside the page and gets the
   violations back. A violation is one rule axe-core found broken, with every
   element that breaks it.
6. `scanPage` checks the results have the expected shape and closes Chrome.
   It reads axe-core's rule list, axe-core's own list of every rule it knows,
   from the copy loaded in Node, the program that runs the server, where the
   page can't change it. It returns a scan result: the page's final address,
   its violations, the rule list and axe-core's version. If the scan couldn't
   complete, the scan result holds the kind of failure instead.
7. The tool hands the scan result to `describeScan()`.
8. `describeScan()` checks the result can be trusted, groups the problems
   worst first, and writes the whole reply as text. It hands the text back,
   marked if the scan couldn't complete. The hand-written titles and
   sentences for 21 common rules come from `src/findings/rules.ts`.
9. The tool wraps the text as the tool result. It writes no text of its own.
10. The server sends the result back to the agent.

## Every way it can fail

Each failure comes back as the "couldn't complete" reply, marked as an
error. `src/scan/index.ts` decides which kind of failure it was, and passes
on only that kind, plus a number for some kinds. It passes on no text from
Chrome, from Playwright, the package that drives Chrome, or from the page.
`src/findings/index.ts` writes every word: the Reason in each red box below,
and the Next step listed under each diagram. Every failure reply has this
form:

```text
RADAR couldn't complete the accessibility scan.
{address}

Reason: {Reason}

Next step: {Next step}

An incomplete scan does not mean there are no accessibility issues.
```

### When the scan can't start, or something unexpected happens

> [!NOTE]
> **What it shows:** If Google Chrome can't start, `src/scan/index.ts` stops
> before it opens the page. Any error it doesn't recognise, and any error the
> tool in `src/tools/placeholder-scan.ts` catches, gives a Reason that says
> something went wrong.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact Reason the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When the scan can't start, or something unexpected happens
  accDescr: If Google Chrome can't start, src/scan/index.ts stops before it opens the page. Any error it doesn't recognise, and any error the tool in src/tools/placeholder-scan.ts catches, gives a Reason that says something went wrong.
  src_tools_placeholder_scan_ts["src/tools/placeholder-scan.ts"]:::code
  src_scan_index_ts["src/scan/index.ts"]:::code
  fail_browser{{"Couldn't complete. Reason: Google Chrome<br/>was not found or would not start."}}:::fail
  fail_unknown{{"Couldn't complete. Reason: Something went<br/>wrong while opening or checking the page."}}:::fail

  src_tools_placeholder_scan_ts -->|url| src_scan_index_ts
  src_scan_index_ts -->|"Chrome won't start"| fail_browser
  src_scan_index_ts -->|unknown error| fail_unknown
  src_tools_placeholder_scan_ts -->|unexpected error| fail_unknown

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram:
[src/tools/placeholder-scan.ts](../../../src/tools/placeholder-scan.ts),
[src/scan/index.ts](../../../src/scan/index.ts)

- **Chrome won't start:** next step, "Check that Google Chrome is installed
  and opens, then scan again." None of Chrome's error is kept, because its
  later lines suggest a `playwright install` command that would replace the
  person's own Chrome.
- **Unknown error:** an error from opening the page that isn't one of the
  kinds below. `failureOf()` in `src/scan/index.ts` sorts each error into a
  kind, and calls anything it doesn't know "unknown".
- **Unexpected error:** the tool's own backstop. `scanPage()` catches its own
  errors, so this should not happen.
- `src/findings/index.ts` also gives this Reason for any kind it doesn't
  know, and for an HTTP status or a number of seconds that isn't a plain
  whole number.
- Next step for "Something went wrong": "Check that the page opens in a
  browser, then scan again."

### When nothing answers in time

> [!NOTE]
> **What it shows:** The scan stops if nothing answers at the address, if the
> server name can't be found, or if the page doesn't finish loading in 30
> seconds.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact Reason the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When nothing answers in time
  accDescr: The scan stops if nothing answers at the address, if the server name can't be found, or if the page doesn't finish loading in 30 seconds.
  src_scan_index_ts["src/scan/index.ts"]:::code
  fail_nothing{{"Couldn't complete. Reason: Nothing<br/>answered at this address."}}:::fail
  fail_name{{"Couldn't complete. Reason: The server name<br/>in this address could not be found."}}:::fail
  fail_load{{"Couldn't complete. Reason: The page did not<br/>finish loading within 30 seconds."}}:::fail

  src_scan_index_ts -->|refused| fail_nothing
  src_scan_index_ts -->|name unknown| fail_name
  src_scan_index_ts -->|over 30 seconds| fail_load

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/scan/index.ts](../../../src/scan/index.ts)

Chrome names each network error, such as `net::ERR_CONNECTION_REFUSED`, at
the start of Playwright's error message. `failureOf()` reads only that name.

- **Refused:** `net::ERR_CONNECTION_REFUSED`. Next step: "Start the dev
  server and scan again."
- **Name unknown:** `net::ERR_NAME_NOT_RESOLVED`. Next step: "Check that the
  address is spelled right, then scan again."
- **Over 30 seconds:** Playwright's timeout error. Next step: "Check that the
  page loads in a browser, then scan again."

### When the connection or the answer is wrong

> [!NOTE]
> **What it shows:** The scan stops if Chrome doesn't trust the page's
> security certificate, the file that proves a site is who it says it is, if the page doesn't answer with a secure connection,
> or if the page answers with an error status.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact Reason the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When the connection or the answer is wrong
  accDescr: The scan stops if Chrome doesn't trust the page's security certificate, the file that proves a site is who it says it is, if the page doesn't answer with a secure connection, or if the page answers with an error status.
  src_scan_index_ts["src/scan/index.ts"]:::code
  fail_cert{{"Couldn't complete. Reason: The browser did not<br/>trust the page's security certificate,<br/>so it did not open the page."}}:::fail
  fail_secure{{"Couldn't complete. Reason: The page did not<br/>answer with a secure (https) connection."}}:::fail
  fail_status{{"Couldn't complete. Reason: The page answered<br/>with an error (HTTP status 404)."}}:::fail

  src_scan_index_ts -->|certificate error| fail_cert
  src_scan_index_ts -->|not secure| fail_secure
  src_scan_index_ts -->|status 400 or more| fail_status

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/scan/index.ts](../../../src/scan/index.ts)

- **Certificate error:** any Chrome error whose name starts
  `net::ERR_CERT_`. Next step: "If this is your own dev server, scan its http
  address instead."
- **Not secure:** `net::ERR_SSL_PROTOCOL_ERROR`. Next step: "If this is your
  own dev server, scan its http address instead."
- **Status 400 or more:** 404 is only an example. The number is the page's
  real HTTP status. Next step: "Check that the address is right and the page
  opens in a browser, then scan again."

### When the page goes somewhere else

> [!NOTE]
> **What it shows:** The scan stops if the page keeps redirecting, if the
> address starts a file download, or if the page sends the browser to an
> address that isn't http or https.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact Reason the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When the page goes somewhere else
  accDescr: The scan stops if the page keeps redirecting, if the address starts a file download, or if the page sends the browser to an address that isn't http or https.
  src_scan_index_ts["src/scan/index.ts"]:::code
  fail_redirects{{"Couldn't complete. Reason: The page kept<br/>redirecting and never settled on one address."}}:::fail
  fail_download{{"Couldn't complete. Reason: This address starts<br/>a file download instead of showing a page."}}:::fail
  fail_not_web{{"Couldn't complete. Reason: The page sent the<br/>browser to an address that is not a web page,<br/>so it was not scanned."}}:::fail

  src_scan_index_ts -->|redirect loop| fail_redirects
  src_scan_index_ts -->|download starts| fail_download
  src_scan_index_ts -->|not a webpage| fail_not_web

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/scan/index.ts](../../../src/scan/index.ts)

A redirect is when a page sends the browser on to another address.

- **Redirect loop:** `net::ERR_TOO_MANY_REDIRECTS`. Next step: "Check the
  page's redirects, then scan again."
- **Download starts:** Playwright's "Download is starting" error. Next step:
  "Scan the address of a web page instead."
- **Not a webpage:** the address isn't http or https. That is
  `net::ERR_UNSAFE_REDIRECT`, or the page ended up at
  an address such as `about:blank`. The address is checked twice: once after
  the page loads, and again after axe-core runs, because a script on the page
  can move it in between. Next step: "Check what the page does when it loads,
  such as a redirect, then scan again."

### When axe-core can't finish

> [!NOTE]
> **What it shows:** The scan stops if axe-core fails inside the page, if its
> results aren't in the expected form, or if the whole scan takes more than
> 60 seconds.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact Reason the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When axe-core can't finish
  accDescr: The scan stops if axe-core fails inside the page, if its results aren't in the expected form, or if the whole scan takes more than 60 seconds.
  src_scan_index_ts["src/scan/index.ts"]:::code
  fail_axe{{"Couldn't complete. Reason: The accessibility<br/>checker, axe-core, could not finish on this page."}}:::fail
  fail_shape{{"Couldn't complete. Reason: axe-core's results<br/>were not in the expected form,<br/>so they can't be trusted."}}:::fail
  fail_time{{"Couldn't complete. Reason: The scan took longer<br/>than 60 seconds, so it was stopped."}}:::fail

  src_scan_index_ts -->|axe-core fails| fail_axe
  src_scan_index_ts -->|wrong form| fail_shape
  src_scan_index_ts -->|over 60 seconds| fail_time

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/scan/index.ts](../../../src/scan/index.ts)

axe-core runs inside the page, so a page can change what it says. That's why
none of the page's error text is passed on, and why the results are checked
for their form. Each violation carries a help sentence, written in the page,
and selectors, the CSS address of each element that breaks the rule. A help
sentence or a selector with a line break or another control character in it,
a character that isn't printed but can change the layout, also counts as the
wrong form. When the 60 seconds run out, the scan closes Chrome, and this
Reason replaces whichever kind of failure that caused.

- **axe-core fails:** next step, "Check the browser console for errors on the
  page, then scan again."
- **Wrong form:** next step, "Scan again. If it happens again, look for a
  script on the page that changes axe-core, or for hidden characters in
  element ids or class names."
- **Over 60 seconds:** next step, "Check whether a script on the page keeps
  it busy, then scan again."

### When the result can't be trusted

> [!NOTE]
> **What it shows:** `src/findings/index.ts` stops if axe-core's rule list is
> empty. It also stops if a violation names a rule that isn't on the list, or
> names the same rule twice.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact Reason the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When the result can't be trusted
  accDescr: src/findings/index.ts stops if axe-core's rule list is empty. It also stops if a violation names a rule that isn't on the list, or names the same rule twice.
  src_findings_index_ts["src/findings/index.ts"]:::code
  fail_empty{{"Couldn't complete. Reason: axe-core's list<br/>of rules could not be read, so the results<br/>could not be matched."}}:::fail
  fail_untrusted{{"Couldn't complete. Reason: axe-core's results<br/>named a rule it doesn't have, or the same<br/>rule twice, so they can't be trusted."}}:::fail

  src_findings_index_ts -->|empty rule list| fail_empty
  src_findings_index_ts -->|unknown rule| fail_untrusted

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/findings/index.ts](../../../src/findings/index.ts)

A real axe-core run only reports rules on its own list, each one once, so a
result that breaks this can't be trusted. An empty list leaves nothing to
match the result against. Either way the whole reply says the scan couldn't
complete, not just the one problem.

- **Empty rule list:** next step, "Run npm ci and npm run build in the
  radar-mcp folder, then scan again."
- **Unknown rule:** next step, "Scan again. If it happens again, look for a
  script on the page that changes axe-core, or run npm ci and npm run build
  in the radar-mcp folder."

None of these ends as a pass.

### The cases in `docs/design.md`

[`docs/design.md`](../../design.md#2-version-one-scan_page) lists five ways a
scan can fail, each with its own wording. This first tool covers some of them:

| Case | Today |
| --- | --- |
| The dev server is not running | Caught, in the design's words: "Nothing answered at this address." |
| The selector matches nothing | Not built yet. This tool has no selector input. |
| The page never finishes loading | Caught after 30 seconds, in the design's words. |
| The page redirects, for example to a login screen | Not built yet. Only a redirect loop, or a redirect away from http or https, is caught. |
| No browser can be started | Caught, in the design's words, but only Google Chrome is tried. Edge and Playwright's Chromium come later. |

## The reply

`src/findings/index.ts` writes every word of it. The agent gets one block of
text, in one of three forms.

**Problems found.** The reply starts with "RADAR scanned this site for
accessibility issues.", the address, how many issue types were found, and how
many of each severity. Severity is how bad axe-core rates a problem:
critical, serious, moderate or minor. Then the problems come in groups, worst
first, with a group called "unrated" last for a problem with no severity.
Each problem gets:

- a number and a title. For 21 common rules the title is hand-written, from
  `src/findings/rules.ts`. Any other rule gets the help sentence from
  axe-core's own rule list. The page can't write either one.
- how many elements were flagged and the rule id, or "Page-level finding"
  for a problem found once, on the whole page.
- for the 21 common rules, a hand-written sentence that says who is affected.
- up to three locations, each a CSS selector, then how many more weren't
  shown. A location longer than 100 characters is cut and marked "(cut)".

Inside a group, the problem with the most locations comes first. The reply
ends with "ABOUT THIS SCAN", which says where the findings come from, gives
the link pattern for each rule's help page, and says what automated checks
can't cover.

**No problems found.** The same first two lines, then "No accessibility
issues were detected by the automated checks.", a reminder that manual review
is still needed, and "ABOUT THIS SCAN". It only comes from a scan that
finished, with a rule list, and no violations.

**Couldn't complete.** The form shown in "Every way it can fail", marked as
an error.

A real reply made by `describeScan()` in `build/findings/index.js`, the built
copy of `src/findings/index.ts`. It was given two of the six violations from
`scripts/sample-broken-violations.json`, a saved axe-core result for the
broken test page (`image-alt` and `color-contrast`), with axe-core 4.14.1's
own rule list and version:

```text
RADAR scanned this site for accessibility issues.
http://localhost:4100/broken

2 issue types found
1 critical · 1 serious

CRITICAL

1. Images need text alternatives
   5 images flagged · image-alt

   Screen reader users may miss information or hear filenames
   instead of useful descriptions.

   Example locations:
   .hero
   #gallery > img:nth-child(1)
   #gallery > img:nth-child(2)
   2 additional locations not shown.

SERIOUS

2. Text has insufficient contrast
   1 location flagged · color-contrast

   People with low vision may have difficulty reading this text.

   Location:
   #low-contrast

ABOUT THIS SCAN

Findings and severity ratings come from axe-core's automated
rules, including best-practice checks.
Locations are CSS selectors copied from the scanned page.
More about each rule: https://dequeuniversity.com/rules/axe/4.14/<rule id>

Automated checks cover only part of accessibility. Results requiring
manual review are not included in this report.
```
