# Data design

Every shape of data in the server: what's in it, where it is made and where it
goes. Only `src/index.ts` exists today, so most shapes are planned.

A data shape is the form a piece of data takes, such as an object with named
fields. JSON-RPC is the message format MCP uses. Each message is a JSON object
that asks for something or answers a request. MCP (the Model Context Protocol)
is the set of rules an AI agent uses to talk to the server. stdout is the
channel the server writes its replies to. stderr is a second channel for logs
and errors, which the agent doesn't read as messages.

## Where data goes today

**What it shows:** the data that moves in and out of the server as it is
today.
**How to read it:** an arrow points from where data is made to where it goes.
Its label names the data.

```mermaid
flowchart LR
  agent["AI agent"]
  src_index_ts["src/index.ts"]
  stdout["stdout"]
  stderr["stderr"]

  agent -->|JSON-RPC request on stdin| src_index_ts
  src_index_ts -->|JSON-RPC reply| stdout
  stdout -->|JSON-RPC reply| agent
  src_index_ts -->|log and error text| stderr
```

Files in this diagram: [src/index.ts](../../src/index.ts)

## Where `scan_page`'s data will go

**What it shows:** the data `scan_page` will pass between parts. None of it
is built yet.
**How to read it:** follow the dashed arrows from the agent's request to the
text it gets back.

axe-core is a library that finds accessibility problems in a web page. A
selector is the CSS address of one element on a page.

```mermaid
flowchart LR
  agent["AI agent"]
  src_tools["src/tools/<br/>(planned)"]:::planned
  src_scan["src/scan/<br/>(planned)"]:::planned
  src_findings["src/findings/<br/>(planned)"]:::planned

  agent -.->|scan_page input| src_tools
  src_tools -.->|address and selector| src_scan
  src_scan -.->|axe-core results| src_tools
  src_tools -.->|axe-core results| src_findings
  src_findings -.->|short plain text| src_tools
  src_tools -.->|tool result| agent

  classDef planned stroke-dasharray: 5 5
```

Files in this diagram: [src/tools/](../../src/tools),
[src/scan/](../../src/scan), [src/findings/](../../src/findings). The folders
exist but are empty.

## Every shape

| Shape | What's in it | Made in | Goes to |
| --- | --- | --- | --- |
| JSON-RPC request | `jsonrpc`, `id`, `method` (for example `initialize` or `tools/list`), `params` | The agent | `src/index.ts`, through the MCP SDK on stdin |
| JSON-RPC reply | `jsonrpc`, `id`, and `result` or `error` | The MCP SDK, inside `src/index.ts` | The agent, on stdout |
| Server info | `name: "radar"`, `version: "1.0.0"` | [src/index.ts](../../src/index.ts) | The agent, in the reply to `initialize` |
| Error text | `"Radar MCP Server error:"` and the error | [src/index.ts](../../src/index.ts) | stderr |
| `scan_page` input (planned) | an address, a selector (optional), a problem id (optional) | The agent | `src/tools/` |
| axe-core results (planned) | the problems axe-core found, each with its rule id and where it is on the page | `src/scan/` | `src/findings/`, through `src/tools/` |
| Tool result (planned) | short plain text: a summary first, then each problem, or "Couldn't check" and a next step | `src/findings/` and `src/tools/` | The agent |

The MCP SDK is the official package for building an MCP server
([`@modelcontextprotocol/server`](https://github.com/modelcontextprotocol/typescript-sdk)).
It reads and writes the JSON-RPC messages, so the project's code never
touches them directly. The `scan_page` input comes from
[`docs/design.md`](../design.md#2-version-one-scan_page).
