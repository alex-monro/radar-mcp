# The `placeholder_scan` flow

`placeholder_scan` opens one web page in Google Chrome, runs
[axe-core](https://github.com/dequelabs/axe-core) on it, and returns axe-core's
raw results. axe-core is a library that finds accessibility problems in a web
page. The tool's name is a placeholder until the team picks one. The finished
tool, `scan_page`, will give plain-English results instead
([`docs/decisions.md`](../../decisions.md)).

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
> the address. It opens the page in Google Chrome and runs axe-core, and the
> results travel back the same way.

> [!TIP]
> **How to read it:** start at the agent at the top. Follow the numbers on the
> arrows. A two-headed arrow carries a request one way and its answer back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: The working path of placeholder_scan
  accDescr: The agent's request reaches src/index.ts, then the server that src/server.ts builds, then the tool in src/tools/placeholder-scan.ts. The tool asks src/scan/index.ts to scan the address. It opens the page in Google Chrome and runs axe-core, and the results travel back the same way.
  agent(["AI agent"]):::outside
  subgraph server["Inside the server"]
    src_index_ts["src/index.ts"]:::code
    src_server_ts["src/server.ts"]:::code
    src_tools_placeholder_scan_ts["src/tools/placeholder-scan.ts"]:::code
    src_scan_index_ts["src/scan/index.ts"]:::code
  end
  browser(["Google Chrome"]):::outside

  agent <-->|"1: request, 8: reply"| src_index_ts
  src_index_ts -->|"2: request"| src_server_ts
  src_server_ts <-->|"3: url, 7: text"| src_tools_placeholder_scan_ts
  src_tools_placeholder_scan_ts <-->|"4: url, 6: scan result"| src_scan_index_ts
  src_scan_index_ts <-->|"5: page, violations"| browser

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
[src/scan/index.ts](../../../src/scan/index.ts)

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
6. `scanPage` checks the results have the expected shape, closes Chrome, and
   returns a scan result: the page's final address and its violations.
7. The tool writes the violations as text.
8. The server sends the text back to the agent.

## Every way it can fail

Each failure comes back as "Couldn't check." and a reason, marked as an
error. The reason comes from `src/scan/index.ts`, or from Playwright when
the page couldn't be opened. Playwright is the package that drives Chrome.

### When the scan can't start

> [!NOTE]
> **What it shows:** If Google Chrome can't start, the scan stops before it
> opens the page. If something else goes wrong inside the tool, it says
> "Couldn't check" with the first line of the error.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact words the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When the scan can't start
  accDescr: If Google Chrome can't start, the scan stops before it opens the page. If something else goes wrong inside the tool, it says Couldn't check with the first line of the error.
  src_tools_placeholder_scan_ts["src/tools/placeholder-scan.ts"]:::code
  src_scan_index_ts["src/scan/index.ts"]:::code
  fail_unexpected{{"Couldn't check.<br/>The error's first line."}}:::fail
  fail_no_chrome{{"Couldn't check. Google Chrome was not found<br/>or would not start. Install Google Chrome<br/>and scan again."}}:::fail

  src_tools_placeholder_scan_ts -->|url| src_scan_index_ts
  src_tools_placeholder_scan_ts -->|unexpected error| fail_unexpected
  src_scan_index_ts -->|Chrome won't start| fail_no_chrome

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

When Chrome won't start, the first line of Chrome's error is added after the
sentence, unless it tells the person to run `playwright install`. That
command would replace the person's own Chrome.

### When the page can't be opened

> [!NOTE]
> **What it shows:** The scan stops if the page can't be opened or doesn't
> load in 30 seconds, if it answers with an error status, or if it ends up at
> an address that isn't http or https.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact words the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When the page can't be opened
  accDescr: The scan stops if the page can't be opened or doesn't load in 30 seconds, if it answers with an error status, or if it ends up at an address that isn't http or https.
  src_scan_index_ts["src/scan/index.ts"]:::code
  fail_goto{{"Couldn't check.<br/>Playwright's first line, such as<br/>page.goto: net::ERR_CONNECTION_REFUSED"}}:::fail
  fail_status{{"Couldn't check. The page answered<br/>with HTTP status 404."}}:::fail
  fail_address{{"Couldn't check. The page ended up at<br/>about:blank, which is not an http or<br/>https address, so it was not scanned."}}:::fail

  src_scan_index_ts -->|"won't open"| fail_goto
  src_scan_index_ts -->|status 400 or more| fail_status
  src_scan_index_ts -->|not a web address| fail_address

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/scan/index.ts](../../../src/scan/index.ts)

- **Won't open:** nothing answered at the address
  (`net::ERR_CONNECTION_REFUSED`), the page redirected to a file
  (`net::ERR_UNSAFE_REDIRECT`), or it didn't load in 30 seconds
  (`page.goto: Timeout 30000ms exceeded.`).
- **Status:** the number is the page's real HTTP status.
- **Not a web address:** the address in the message is wherever the page
  ended up. This is checked twice: once after the page loads, and again after
  axe-core runs, because a script on the page can move it in between.

### When axe-core can't finish

> [!NOTE]
> **What it shows:** The scan stops if axe-core fails inside the page, if its
> results aren't the expected shape, or if the whole scan takes more than 60
> seconds.

> [!TIP]
> **How to read it:** an arrow points from a file to a way it can fail. The
> red six-sided boxes hold the exact words the agent gets back.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: When axe-core can't finish
  accDescr: The scan stops if axe-core fails inside the page, if its results aren't the expected shape, or if the whole scan takes more than 60 seconds.
  src_scan_index_ts["src/scan/index.ts"]:::code
  fail_axe{{"Couldn't check. axe-core could not<br/>finish on this page."}}:::fail
  fail_shape{{"Couldn't check. axe-core's result was not<br/>in the expected shape, so it can't be trusted."}}:::fail
  fail_time{{"Couldn't check. The scan took longer<br/>than 60 seconds, so it was stopped."}}:::fail

  src_scan_index_ts -->|axe-core fails| fail_axe
  src_scan_index_ts -->|wrong shape| fail_shape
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
for shape. When the 60 seconds run out, the scan closes Chrome, and the
"longer than 60 seconds" words replace whatever error that caused.

None of these ends as a pass.

### The cases in `docs/design.md`

[`docs/design.md`](../../design.md#2-version-one-scan_page) lists five ways a
scan can fail, each with its own wording. This first tool covers some of them
in its own words:

| Case | Today |
| --- | --- |
| The dev server is not running | Caught, in Playwright's words: `page.goto: net::ERR_CONNECTION_REFUSED`. The design's wording isn't built yet. |
| The selector matches nothing | Not built yet. This tool has no selector input. |
| The page never finishes loading | Caught after 30 seconds, in Playwright's words. The design's wording isn't built yet. |
| The page redirects, for example to a login screen | Not built yet. Only a redirect away from http or https is caught. |
| No browser can be started | Caught, but only Google Chrome is tried. Edge and Playwright's Chromium come later. |

## The reply

The agent gets one block of text. It starts with the count, then each
violation as its rule id, impact and help text, with one line of selectors
for each element. Every page-supplied value is in quotes, so a page can't add
lines of its own. The last line says what was and wasn't checked.

A real reply from the broken test page, shortened here to two of its six
problems and two of the five images without alt text:

```text
axe-core found 6 violations on "http://localhost:4100/broken"

button-name (critical): "Buttons must have discernible text"
  ["#menu-button"]

image-alt (critical): "Images must have alternative text"
  [".hero"]
  ["img:nth-child(1)"]

Checked by axe-core's automated rules only. Not shown: results axe-core couldn't decide. Automated checks cover only part of accessibility.
```

A page with nothing wrong gets "axe-core found no violations on" the address,
then the same last line.
