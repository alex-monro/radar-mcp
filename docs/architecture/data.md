# Data design

Every shape of data in the server: what's in it, where it is made and where it
goes. Only `src/index.ts` exists today, so most shapes are planned.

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

## Where `scan_page`'s data will go

> [!NOTE]
> **What it shows:** None of this is built yet. The agent will send `scan_page`
> its input. `src/tools/` will pass the page's address to `src/scan/` and get
> axe-core's results back. It will pass those results to `src/findings/` and get
> short text back, then send that text to the agent.

> [!TIP]
> **How to read it:** start at the agent at the top. Each two-headed arrow is a
> request and its answer. Its label names both.

[axe-core](https://github.com/dequelabs/axe-core) is a library that finds accessibility problems in a web page. A
selector is the CSS address of one element on a page.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: Where the data of scan_page will go
  accDescr: None of this is built yet. The agent will send scan_page its input. src/tools/ will pass the page's address to src/scan/ and get axe-core's results back. It will pass those results to src/findings/ and get short text back, then send that text to the agent.
  agent(["AI agent"]):::outside
  subgraph server["Inside the server"]
    src_tools["src/tools/<br/>(planned)"]:::planned
    src_scan["src/scan/<br/>(planned)"]:::planned
    src_findings["src/findings/<br/>(planned)"]:::planned
  end

  agent <-.->|"1: input, 4: reply"| src_tools
  src_tools <-.->|"2: address, results"| src_scan
  src_tools <-.->|"3: results, text"| src_findings

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
  style server fill:#F8FAFC,stroke:#334155,color:#0F172A
```

Files in this diagram: [src/tools/](../../src/tools),
[src/scan/](../../src/scan), [src/findings/](../../src/findings). The folders
exist but are empty.

1. The agent sends the `scan_page` input to `src/tools/`.
2. `src/tools/` sends the address to `src/scan/`, and gets axe-core's results
   back.
3. `src/tools/` sends the results to `src/findings/`, and gets short text
   back.
4. `src/tools/` replies to the agent with that text.

`src/scan/` and `src/findings/` never call each other. `src/tools/` goes
between them.

## Every shape

| Shape | What's in it | Made in | Goes to |
| --- | --- | --- | --- |
| JSON-RPC request | `jsonrpc`, `id`, `method` (for example `initialize` or `tools/list`), `params` | The agent | `src/index.ts`, through the MCP SDK on stdin |
| JSON-RPC reply | `jsonrpc`, `id`, and `result` or `error` | The MCP SDK, inside `src/index.ts` | The agent, on stdout |
| Server info | `name: "radar"`, `version: "1.0.0"` | [src/index.ts](../../src/index.ts) | The agent, in the reply to `initialize` |
| Status line | `"Radar MCP Server running on stdio"`, once at start | [src/index.ts](../../src/index.ts) | stderr |
| Error text | `"Radar MCP Server error:"` and the error | [src/index.ts](../../src/index.ts) | stderr |
| `scan_page` input (planned) | an address, a selector (optional), a problem id (optional) | The agent | `src/tools/` |
| axe-core results (planned) | the problems axe-core found, each with its rule id and where it is on the page | `src/scan/` | `src/findings/`, through `src/tools/` |
| Tool result (planned) | short plain text: a summary first, then each problem, or "Couldn't check" and a next step | `src/findings/` and `src/tools/` | The agent |

The MCP SDK is the official package for building an MCP server
([`@modelcontextprotocol/server`](https://github.com/modelcontextprotocol/typescript-sdk)).
It reads and writes the JSON-RPC messages, so the project's code never
touches them directly. The `scan_page` input comes from
[`docs/design.md`](../design.md#2-version-one-scan_page).
