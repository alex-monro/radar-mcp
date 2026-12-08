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
> and gets axe-core's results back. `src/tools/` turns the scan result into
> text and replies to the agent. Later, `src/findings/` will write that text.

> [!TIP]
> **How to read it:** start at the agent at the top. Each two-headed arrow is a
> request and its answer. Its label names both. The dashed arrow is planned.

[axe-core](https://github.com/dequelabs/axe-core) is a library that finds accessibility problems in a web page. A
selector is the CSS address of one element on a page. A violation is one rule
that axe-core found broken, with every element that breaks it.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: Where the data of placeholder_scan goes
  accDescr: The agent sends placeholder_scan an address. src/tools/ passes it to src/scan/, which opens the page in Google Chrome and gets axe-core's results back. src/tools/ turns the scan result into text and replies to the agent. Later, src/findings/ will write that text.
  agent(["AI agent"]):::outside
  subgraph server["Inside the server"]
    src_tools["src/tools/"]:::code
    src_scan["src/scan/"]:::code
    src_findings["src/findings/<br/>(planned)"]:::planned
  end
  browser(["Google Chrome"]):::outside

  agent <-->|"1: url, 4: reply"| src_tools
  src_tools <-->|"2: url, scan result"| src_scan
  src_scan <-->|"3: page, violations"| browser
  src_tools <-.->|"later: results, text"| src_findings

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
  style server fill:#F8FAFC,stroke:#334155,color:#0F172A
```

Files in this diagram: [src/tools/](../../src/tools),
[src/scan/](../../src/scan). `src/findings/` is planned, so it has no link.

1. The agent sends `{ url }` to `src/tools/placeholder-scan.ts`.
2. The tool gives the address to `scanPage()` in `src/scan/index.ts`, and
   gets a scan result back.
3. `src/scan/` opens the page in Google Chrome, runs axe-core inside it, and
   gets the violations back.
4. The tool turns the scan result into text and replies to the agent.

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
| `Violation` | `id` (the axe-core rule id), `impact` (`minor`, `moderate`, `serious`, `critical` or none), `help` (one sentence), `nodes`: each with a `target`, the element's selectors | axe-core, inside Chrome. [src/scan/index.ts](../../src/scan/index.ts) checks its shape. | [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) |
| `ScanResult` | Either `ok: true`, the page's final `url` and its `violations`, or `ok: false` and a `reason` | [src/scan/index.ts](../../src/scan/index.ts) | [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) |
| `placeholder_scan` reply | Text: "axe-core found 6 violations on" the address, each violation with its selectors, and a last line saying what was checked. Or "Couldn't check." and the reason, marked as an error. | [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) | The agent |
| `scan_page` input (planned) | an address, a selector (optional), a problem id (optional) | The agent | `src/tools/` |
| Tool result (planned) | short plain text: a summary first, then each problem, or "Couldn't check" and a next step | `src/findings/` and `src/tools/` | The agent |

The MCP SDK is the official package for building an MCP server
([`@modelcontextprotocol/server`](https://github.com/modelcontextprotocol/typescript-sdk)).
It reads and writes the JSON-RPC messages, so the project's code never
touches them directly. It also checks the tool's input against its
[Zod](https://zod.dev) schema, a description of the shape the input must
have. The `scan_page` input comes from
[`docs/design.md`](../design.md#2-version-one-scan_page).
