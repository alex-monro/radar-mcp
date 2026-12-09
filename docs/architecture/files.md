# Files and imports

Which file imports which, and what each file takes in, does and gives back.
Files that aren't built yet are planned in
[`docs/structure.md`](../structure.md).

To import is to use code from another file or package. A package is code from
npm that the project installs. The
[MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk) is the official package for building an MCP server, a program that gives an AI agent tools to use.

## From the start of the server to the tools

> [!NOTE]
> **What it shows:** `src/index.ts` starts the server. It uses `src/server.ts`
> to build it, and the MCP SDK to connect it to the agent. `src/server.ts` uses
> `src/tools/index.ts` to add the tools. `src/version.ts` is planned.

> [!TIP]
> **How to read it:** an arrow points from a file to what it imports. Dashed
> boxes and arrows are planned.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: From the start of the server to the tools
  accDescr: src/index.ts starts the server. It uses src/server.ts to build it, and the MCP SDK to connect it to the agent. src/server.ts uses src/tools/index.ts to add the tools. src/version.ts is planned.
  src_index_ts["src/index.ts"]:::code
  modelcontextprotocol_server_stdio[["@modelcontextprotocol/server/stdio<br/>package"]]:::package
  src_server_ts["src/server.ts"]:::code
  modelcontextprotocol_server[["@modelcontextprotocol/server<br/>package"]]:::package
  src_version_ts["src/version.ts<br/>(planned)"]:::planned
  src_tools_index_ts["src/tools/index.ts"]:::code

  src_index_ts --> modelcontextprotocol_server_stdio
  src_index_ts --> src_server_ts
  src_server_ts --> modelcontextprotocol_server
  src_server_ts -.-> src_version_ts
  src_server_ts --> src_tools_index_ts
  src_tools_index_ts --> modelcontextprotocol_server

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/index.ts](../../src/index.ts),
[src/server.ts](../../src/server.ts),
[src/tools/index.ts](../../src/tools/index.ts). Packages:
[@modelcontextprotocol/server](https://github.com/modelcontextprotocol/typescript-sdk).

## From the tools to the scan

> [!NOTE]
> **What it shows:** `src/tools/index.ts` adds the one tool,
> `src/tools/placeholder-scan.ts`. The tool uses `src/scan/index.ts` to run the
> scan, and Zod to check its input. `src/scan/index.ts` uses Playwright and
> axe-core. `src/findings/` is planned.

> [!TIP]
> **How to read it:** an arrow points from a file to what it imports. Dashed
> boxes and arrows are planned.

[Playwright](https://playwright.dev) is a package that drives a real browser
from code. [Zod](https://zod.dev) is a package that checks data has the shape
the code expects.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: From the tools to the scan
  accDescr: src/tools/index.ts adds the one tool, src/tools/placeholder-scan.ts. The tool uses src/scan/index.ts to run the scan, and Zod to check its input. src/scan/index.ts uses Playwright and axe-core. src/findings/ is planned.
  src_tools_index_ts["src/tools/index.ts"]:::code
  src_tools_placeholder_scan_ts["src/tools/placeholder-scan.ts"]:::code
  modelcontextprotocol_server[["@modelcontextprotocol/server<br/>package"]]:::package
  src_findings["src/findings/<br/>(planned)"]:::planned
  src_scan_index_ts["src/scan/index.ts"]:::code
  zod[["zod<br/>package"]]:::package
  playwright[["playwright<br/>package"]]:::package
  axe_core_playwright[["@axe-core/playwright<br/>package"]]:::package

  src_tools_index_ts --> src_tools_placeholder_scan_ts
  src_tools_placeholder_scan_ts --> modelcontextprotocol_server
  src_tools_placeholder_scan_ts --> src_scan_index_ts
  src_tools_placeholder_scan_ts -.-> src_findings
  src_tools_placeholder_scan_ts --> zod
  src_scan_index_ts --> zod
  src_scan_index_ts --> playwright
  src_scan_index_ts --> axe_core_playwright

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/tools/index.ts](../../src/tools/index.ts),
[src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts),
[src/scan/index.ts](../../src/scan/index.ts). `src/findings/` is planned,
so it has no link. Packages:
[@modelcontextprotocol/server](https://github.com/modelcontextprotocol/typescript-sdk),
[zod](https://zod.dev), [playwright](https://playwright.dev),
[@axe-core/playwright](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright).

Today `src/scan/index.ts` starts the browser itself, once per scan. The
planned `src/scan/browser.ts` will start it the first time it's needed and
reuse it.

## What each file does

| File | Takes in | Does | Gives back |
| --- | --- | --- | --- |
| [src/index.ts](../../src/index.ts) | Nothing. Node runs it when the agent starts the server. | Connects the server that `createServer()` builds to stdin and stdout with [`serveStdio`](https://github.com/modelcontextprotocol/typescript-sdk), which builds a fresh server whenever it needs one. Writes errors and a "running" line to stderr. | A running server that answers MCP messages |
| [src/server.ts](../../src/server.ts) | Nothing | `createServer()`: builds a server named `radar`, version `1.0.0`, and calls `registerTools()` | A server with its tools |
| `src/version.ts` (planned) | `package.json` | Reads the version, so it can't drift | The version |
| [src/tools/index.ts](../../src/tools/index.ts) | A server | `registerTools()`: the only place tools are registered. Adds `placeholder_scan`. | Nothing |
| [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) | The agent's `url` | Says the input must be an http or https address. Calls `scanPage()`. Writes each violation as its rule id, impact, help text and selectors, each quoted so a page can't add lines of its own. Ends with a line saying what was checked. | The text reply, or "Couldn't check." and the reason, marked as an error |
| More tool files (planned) | The agent's input to one tool | Checks the input and shapes the reply. One file per tool. | The tool result |
| [src/scan/index.ts](../../src/scan/index.ts) | An address | `scanPage()`: starts the installed Google Chrome with a fresh, empty profile, opens the page, runs axe-core, checks the result's shape, and closes Chrome whatever happens. Gives up after 30 seconds to load or 60 seconds in all. | A `ScanResult`: the violations, or the reason it couldn't run |
| `src/scan/browser.ts` (planned) | Nothing | Starts a browser the first time one is needed, reuses it, and closes it | A browser |
| `src/findings/index.ts`, `rules.ts`, `group.ts`, `format.ts` (planned) | axe-core's results, as plain data | Sorts the worst first, groups them by problem, and writes a plain-language sentence for each | Short text a person can read |
