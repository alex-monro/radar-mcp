# Data design

Every shape of data in the server: what's in it, where it is made and where it
goes. Shapes that aren't built yet are labelled planned.

A data shape is the form a piece of data takes, such as an object with named
fields. [JSON-RPC](https://www.jsonrpc.org/specification) is the message
format MCP uses. Each message is a JSON object that asks for something or
answers a request. [MCP](https://modelcontextprotocol.io) (the Model Context
Protocol) is the set of rules an AI agent uses to talk to the server. stdout is the
channel the server writes its replies to. stderr is a second channel for logs
and errors, which the agent doesn't read as messages.

## Where data goes today

> [!NOTE]
> **What it shows:** Today the agent and `src/index.ts` send each other JSON-RPC
> messages. `src/index.ts` also writes a short status line, and any errors, to
> stderr.

> [!TIP]
> **How to read it:** an arrow points from where data is made to where it goes.
> Its label names the data. The two-headed arrow means data goes both ways.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: Where data goes today
  accDescr: Today the agent and src/index.ts send each other JSON-RPC messages. src/index.ts also writes a short status line, and any errors, to stderr.
  agent(["AI agent"]):::outside
  subgraph server["Inside the server"]
    src_index_ts["src/index.ts"]:::code
  end
  stderr[("stderr")]:::outside

  agent <-->|JSON-RPC messages| src_index_ts
  src_index_ts -->|status and errors| stderr

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
  style server fill:#F8FAFC,stroke:#334155,color:#0F172A
```

Files in this diagram: [src/index.ts](../../src/index.ts)

## Where `placeholder_scan`'s data goes

> [!NOTE]
> **What it shows:** The agent sends `placeholder_scan` an address.
> `src/tools/` passes it to `src/scan/`, which opens the page in Google Chrome
> and gets axe-core's results back. `src/tools/` hands the scan result to
> `src/findings/`, which writes the text, and the tool replies to the agent.

> [!TIP]
> **How to read it:** start at the agent at the top. Each two-headed arrow is a
> request and its answer. Its label names both, and the numbers give the order.

[axe-core](https://github.com/dequelabs/axe-core) is a library that finds accessibility problems in a web page. A
selector is the CSS address of one element on a page. A violation is one rule
that axe-core found broken, with every element that breaks it. Its severity,
which axe-core calls `impact`, is how bad axe-core rates it. axe-core's
rule list is its own list of every rule it knows, with a short help sentence
for each.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: Where the data of placeholder_scan goes
  accDescr: The agent sends placeholder_scan an address. src/tools/ passes it to src/scan/, which opens the page in Google Chrome and gets axe-core's results back. src/tools/ hands the scan result to src/findings/, which writes the text, and the tool replies to the agent.
  agent(["AI agent"]):::outside
  subgraph server["Inside the server"]
    src_tools["src/tools/"]:::code
    src_scan["src/scan/"]:::code
    src_findings["src/findings/"]:::code
  end
  browser(["Google Chrome"]):::outside

  agent <-->|"1: url, 5: reply"| src_tools
  src_tools <-->|"2: url, scan result"| src_scan
  src_scan <-->|"3: page, violations"| browser
  src_tools <-->|"4: scan result, reply"| src_findings

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
  style server fill:#F8FAFC,stroke:#334155,color:#0F172A
```

Files in this diagram: [src/tools/](../../src/tools),
[src/scan/](../../src/scan), [src/findings/](../../src/findings)

1. The agent sends `{ url }` to `src/tools/placeholder-scan.ts`.
2. The tool gives the address to `scanPage()` in `src/scan/index.ts`, and
   gets a scan result back: the violations, or the kind of failure if the
   scan couldn't complete.
3. `src/scan/` opens the page in Google Chrome, runs axe-core inside it, and
   gets the violations back. It also reads axe-core's rule list and version
   in Node, the program that runs the server, where the page can't change
   them.
4. The tool hands the scan result to `describeScan()` in
   `src/findings/index.ts`, and gets a reply back: the text, and whether the
   scan couldn't complete.
5. The tool wraps the reply as the tool result and sends it to the agent.

`src/scan/` and `src/findings/` never call each other. `src/tools/` goes
between them.

## Every shape

| Shape | What's in it | Made in | Goes to |
| --- | --- | --- | --- |
| JSON-RPC request | `jsonrpc`, `id`, `method` (for example `initialize` or `tools/list`), `params` | The agent | `src/index.ts`, through the MCP SDK on stdin |
| JSON-RPC reply | `jsonrpc`, `id`, and `result` or `error` | The MCP SDK, inside `src/index.ts` | The agent, on stdout |
| Server info | `name: "radar"`, `version: "1.0.0"` | [src/server.ts](../../src/server.ts) | The agent, in the reply to `initialize` |
| Status line | `"Radar MCP Server running on stdio"`, once at start | [src/index.ts](../../src/index.ts) | stderr |
| Error text | `"Radar MCP Server error:"` and the error | [src/index.ts](../../src/index.ts) | stderr |
| `placeholder_scan` input | `url`: an http or https address. Anything else is turned away before the tool runs. | The agent | [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) |
| `Violation` in `src/scan/` | `id` (the axe-core rule id), `impact` (`minor`, `moderate`, `serious`, `critical` or none), `help` (one sentence, checked for line breaks and other control characters, then not used), `nodes`: each with a `target`, the element's selectors, each checked the same way | axe-core, inside Chrome. [src/scan/index.ts](../../src/scan/index.ts) checks its shape. | [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts), inside the `ScanResult` |
| `RuleInfo` | `ruleId`, `help` (one sentence). Nothing else from axe-core's rule list is kept. | axe-core's rule list, read in Node by [src/scan/index.ts](../../src/scan/index.ts) | [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts), inside the `ScanResult` |
| `ScanFailure` | `kind`, one of 14 names for why a scan couldn't complete, such as `nothing-answered`, `load-timeout` or `unknown`. `http-error` also has `status`, the HTTP status. `load-timeout` and `scan-too-long` also have `seconds`. No text from Chrome, Playwright or the page. | [src/scan/index.ts](../../src/scan/index.ts): `scanPage()`, and `failureOf()` for errors from opening the page. [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) makes `unknown` if `scanPage()` itself throws. | [src/findings/index.ts](../../src/findings/index.ts), inside the `ScanResult` |
| `ScanResult` | Either `ok: true`, the page's final `url`, its `violations`, the `rules` (a list of `RuleInfo`) and `axeVersion`, axe-core's version. Or `ok: false`, the `url` and a `failure` (a `ScanFailure`). | [src/scan/index.ts](../../src/scan/index.ts) | [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) |
| `ScanOutcome` and its `Violation` | The same fields as `ScanResult`, written out again by hand in `src/findings/`, which can't import `src/scan/`. Its `axeVersion` is optional. Its `Violation` has `id`, `impact` and `nodes`, but no `help`, so text the page wrote can't be read there. | [src/findings/index.ts](../../src/findings/index.ts) defines it, with its own copy of `ScanFailure`. The tool passes the `ScanResult` in as one. | [src/findings/index.ts](../../src/findings/index.ts) |
| `Failure` | A `ScanFailure`, or one of two kinds only `src/findings/` can notice: `empty-rule-list` and `rule-not-on-list` | [src/findings/index.ts](../../src/findings/index.ts) | Stays in [src/findings/index.ts](../../src/findings/index.ts), which picks the Reason and Next step for it |
| `RuleWords` | `title`, `one` and `many` (the count noun for one and for more, such as `image` and `images`), and `sentence`, the hand-written lines saying who is affected. One for each of 21 axe-core rule ids, in `RULE_WORDS`. | [src/findings/rules.ts](../../src/findings/rules.ts) | [src/findings/index.ts](../../src/findings/index.ts) |
| `Reply` | `text`, the whole reply, and `couldNotCheck`, true when the scan couldn't complete | [src/findings/index.ts](../../src/findings/index.ts) | [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) |
| `placeholder_scan` reply | One block of text in one of three forms. Problems found: "RADAR scanned this site for accessibility issues.", the address, a count by severity, then each problem grouped worst first with its title, count, rule id, sentence and up to three locations, then "ABOUT THIS SCAN". No problems found: the same start, "No accessibility issues were detected by the automated checks." and "ABOUT THIS SCAN". Couldn't complete: "RADAR couldn't complete the accessibility scan.", the address, a Reason and a Next step, marked as an error. | The text in [src/findings/index.ts](../../src/findings/index.ts). [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) wraps it as the tool result. | The agent |
| `scan_page` input (planned) | an address, a selector (optional), a problem id (optional) | The agent | `src/tools/` |
| Tool result (planned) | short plain text: a summary first, then each problem, or why the scan couldn't complete and a next step | `src/findings/` and `src/tools/` | The agent |

The MCP SDK is the official package for building an MCP server
([`@modelcontextprotocol/server`](https://github.com/modelcontextprotocol/typescript-sdk)).
It reads and writes the JSON-RPC messages, so the project's code never
touches them directly. It also checks the tool's input against its
[Zod](https://zod.dev) schema, a description of the shape the input must
have. The `scan_page` input comes from
[`docs/design.md`](../design.md#2-version-one-scan_page).
