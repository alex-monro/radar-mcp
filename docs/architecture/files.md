# Files and imports

Which file imports which, and what each file takes in, does and gives back.
Only `src/index.ts` exists today. The rest is planned in
[`docs/structure.md`](../structure.md).

To import is to use code from another file or package. A package is code from
npm that the project installs. The
[MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk) is the official package for building an MCP server, a program that gives an AI agent tools to use.

## Imports today, and the next files planned

> [!NOTE]
> **What it shows:** `src/index.ts` is the only file of our code so far. It uses
> two parts of the MCP SDK package: one builds the server, and one connects it
> to the agent. Three more files are planned. `src/index.ts` will use
> `src/server.ts`, which will use the other two.

> [!TIP]
> **How to read it:** an arrow points from a file to what it imports. Dashed
> boxes and arrows are planned.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: Imports today, and the next files planned
  accDescr: src/index.ts is the only file of our code so far. It uses two parts of the MCP SDK package: one builds the server, and one connects it to the agent. Three more files are planned. src/index.ts will use src/server.ts, which will use the other two.
  src_index_ts["src/index.ts"]:::code
  modelcontextprotocol_server[["@modelcontextprotocol/server<br/>package"]]:::package
  modelcontextprotocol_server_stdio[["@modelcontextprotocol/server/stdio<br/>package"]]:::package
  src_server_ts["src/server.ts<br/>(planned)"]:::planned
  src_version_ts["src/version.ts<br/>(planned)"]:::planned
  src_tools_index_ts["src/tools/index.ts<br/>(planned)"]:::planned

  src_index_ts --> modelcontextprotocol_server
  src_index_ts --> modelcontextprotocol_server_stdio
  src_index_ts -.-> src_server_ts
  src_server_ts -.-> src_version_ts
  src_server_ts -.-> src_tools_index_ts

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/index.ts](../../src/index.ts). Packages:
[@modelcontextprotocol/server](https://github.com/modelcontextprotocol/typescript-sdk).

## Imports below the tools, planned

> [!NOTE]
> **What it shows:** None of this is built yet. `src/tools/` will use
> `src/scan/` and `src/findings/`. `src/scan/` will use two packages to drive a
> browser and run axe-core. `src/findings/` will use nothing at all.

> [!TIP]
> **How to read it:** an arrow points from a folder to what it imports.
> `src/findings/` imports nothing, so no arrow leaves it.

[Playwright](https://playwright.dev) is a package that drives a real browser
from code.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: Imports below the tools, planned
  accDescr: None of this is built yet. src/tools/ will use src/scan/ and src/findings/. src/scan/ will use two packages to drive a browser and run axe-core. src/findings/ will use nothing at all.
  src_tools["src/tools/<br/>(planned)"]:::planned
  src_scan["src/scan/<br/>(planned)"]:::planned
  src_findings["src/findings/<br/>(planned)"]:::planned
  playwright[["playwright<br/>package"]]:::package
  axe_core_playwright[["@axe-core/playwright<br/>package"]]:::package

  src_tools -.-> src_scan
  src_tools -.-> src_findings
  src_scan -.-> playwright
  src_scan -.-> axe_core_playwright

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/tools/](../../src/tools),
[src/scan/](../../src/scan), [src/findings/](../../src/findings). The folders
exist but are empty. Packages: [playwright](https://playwright.dev),
[@axe-core/playwright](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright).

## What each file does

| File | Takes in | Does | Gives back |
| --- | --- | --- | --- |
| [src/index.ts](../../src/index.ts) | Nothing. Node runs it when the agent starts the server. | Builds a server named `radar`, version `1.0.0`, with no tools yet. Connects it to stdin and stdout with [`serveStdio`](https://github.com/modelcontextprotocol/typescript-sdk), which builds a fresh server whenever it needs one. Writes errors and a "running" line to stderr. | A running server that answers MCP messages |
| `src/server.ts` (planned) | Nothing | `createServer()`: builds the server and registers its tools | A server with its tools |
| `src/version.ts` (planned) | `package.json` | Reads the version, so it can't drift | The version |
| `src/tools/index.ts` (planned) | A server | `registerTools()`: the only place tools are registered | Nothing |
| `src/tools/` tool files (planned) | The agent's input to one tool | Checks the input and shapes the reply. One file per tool. | The tool result |
| `src/scan/index.ts` (planned) | An address and a selector | Runs a scan with Playwright and axe-core | axe-core's results |
| `src/scan/browser.ts` (planned) | Nothing | Starts a browser the first time one is needed, reuses it, and closes it | A browser |
| `src/findings/index.ts`, `rules.ts`, `group.ts`, `format.ts` (planned) | axe-core's results, as plain data | Sorts the worst first, groups them by problem, and writes a plain-language sentence for each | Short text a person can read |
| [src/leaf.ts](../../src/leaf.ts) (temporary) | Nothing | Nothing | Nothing |
