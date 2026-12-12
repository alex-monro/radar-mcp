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

## From the tools to the scan and the findings

> [!NOTE]
> **What it shows:** `src/tools/index.ts` adds the one tool,
> `src/tools/placeholder-scan.ts`. The tool uses `src/scan/index.ts` to run the
> scan, `src/findings/index.ts` to write the reply, and Zod to check its input.
> `src/scan/index.ts` uses Zod too.

> [!TIP]
> **How to read it:** an arrow points from a file to what it imports.

[Zod](https://zod.dev) is a package that checks data has the shape the code
expects.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: From the tools to the scan and the findings
  accDescr: src/tools/index.ts adds the one tool, src/tools/placeholder-scan.ts. The tool uses src/scan/index.ts to run the scan, src/findings/index.ts to write the reply, and Zod to check its input. src/scan/index.ts uses Zod too.
  src_tools_index_ts["src/tools/index.ts"]:::code
  src_tools_placeholder_scan_ts["src/tools/placeholder-scan.ts"]:::code
  modelcontextprotocol_server[["@modelcontextprotocol/server<br/>package"]]:::package
  src_scan_index_ts["src/scan/index.ts"]:::code
  src_findings_index_ts["src/findings/index.ts"]:::code
  zod[["zod<br/>package"]]:::package

  src_tools_index_ts --> src_tools_placeholder_scan_ts
  src_tools_placeholder_scan_ts --> modelcontextprotocol_server
  src_tools_placeholder_scan_ts --> src_scan_index_ts
  src_tools_placeholder_scan_ts --> src_findings_index_ts
  src_tools_placeholder_scan_ts --> zod
  src_scan_index_ts --> zod

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/tools/index.ts](../../src/tools/index.ts),
[src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts),
[src/scan/index.ts](../../src/scan/index.ts),
[src/findings/index.ts](../../src/findings/index.ts). Packages:
[@modelcontextprotocol/server](https://github.com/modelcontextprotocol/typescript-sdk),
[zod](https://zod.dev).

`src/scan/` and `src/findings/` never import each other. The tool goes
between them.

## What the scan uses

> [!NOTE]
> **What it shows:** `src/scan/index.ts` uses Playwright to drive Google
> Chrome, and `@axe-core/playwright` to run axe-core inside the page. It uses
> the `axe-core` package to read axe-core's own list of rules and its version.

> [!TIP]
> **How to read it:** an arrow points from a file to what it imports.

[Playwright](https://playwright.dev) is a package that drives a real browser
from code. [axe-core](https://github.com/dequelabs/axe-core) is a package that
finds accessibility problems in a web page. `@axe-core/playwright` runs it
inside the page in the browser. The `axe-core` package itself is loaded in
Node, the program that runs the server, only to read its list of rules and
its version. The
page can't change that copy.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: What the scan uses
  accDescr: src/scan/index.ts uses Playwright to drive Google Chrome, and @axe-core/playwright to run axe-core inside the page. It uses the axe-core package to read axe-core's own list of rules and its version.
  src_scan_index_ts["src/scan/index.ts"]:::code
  playwright[["playwright<br/>package"]]:::package
  axe_core_playwright[["@axe-core/playwright<br/>package"]]:::package
  axe_core[["axe-core<br/>package"]]:::package

  src_scan_index_ts --> playwright
  src_scan_index_ts --> axe_core_playwright
  src_scan_index_ts --> axe_core

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/scan/index.ts](../../src/scan/index.ts). Packages:
[playwright](https://playwright.dev),
[@axe-core/playwright](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright),
[axe-core](https://github.com/dequelabs/axe-core).

Today `src/scan/index.ts` starts the browser itself, once per scan. The
planned `src/scan/browser.ts` will start it the first time it's needed and
reuse it.

## Inside the shared core

> [!NOTE]
> **What it shows:** `src/findings/` is the shared core. It takes plain data
> in and gives text back. `src/findings/index.ts` uses `src/findings/rules.ts`
> for the hand-written words for 21 rules, and imports nothing else.

> [!TIP]
> **How to read it:** an arrow points from a file to what it imports.

The shared core is the code the Radar site and Orbit, the team's other
accessibility tools, will use later too. So it can't know what is using it,
and it imports nothing from outside its own folder.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: Inside the shared core
  accDescr: src/findings/ is the shared core. It takes plain data in and gives text back. src/findings/index.ts uses src/findings/rules.ts for the hand-written words for 21 rules, and imports nothing else.
  src_findings_index_ts["src/findings/index.ts"]:::code
  src_findings_rules_ts["src/findings/rules.ts"]:::code

  src_findings_index_ts --> src_findings_rules_ts

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
```

Files in this diagram: [src/findings/index.ts](../../src/findings/index.ts),
[src/findings/rules.ts](../../src/findings/rules.ts)

## What each file does

| File | Takes in | Does | Gives back |
| --- | --- | --- | --- |
| [src/index.ts](../../src/index.ts) | Nothing. Node runs it when the agent starts the server. | Connects the server that `createServer()` builds to stdin and stdout with [`serveStdio`](https://github.com/modelcontextprotocol/typescript-sdk), which builds a fresh server whenever it needs one. Writes errors and a "running" line to stderr. | A running server that answers MCP messages |
| [src/server.ts](../../src/server.ts) | Nothing | `createServer()`: builds a server named `radar`, version `1.0.0`, and calls `registerTools()` | A server with its tools |
| `src/version.ts` (planned) | `package.json` | Reads the version, so it can't drift | The version |
| [src/tools/index.ts](../../src/tools/index.ts) | A server | `registerTools()`: the only place tools are registered. Adds `placeholder_scan`. | Nothing |
| [src/tools/placeholder-scan.ts](../../src/tools/placeholder-scan.ts) | The agent's `url` | Says the input must be an http or https address. Calls `scanPage()`, then hands its result to `describeScan()`. Wraps the `Reply` it gets back as the tool result. If `scanPage()` throws, hands `describeScan()` the failure kind `unknown`. Builds no result text itself. | The text reply, marked as an error when the scan couldn't complete |
| More tool files (planned) | The agent's input to one tool | Checks the input, calls scan/ and findings/, and builds no result text. One file per tool. | The tool result |
| [src/scan/index.ts](../../src/scan/index.ts) | An address | `scanPage()`: starts the installed Google Chrome with a fresh, empty profile, opens the page, runs axe-core, checks the result's shape, and closes Chrome whatever happens. Gives up after 30 seconds to load or 60 seconds in all. Reads axe-core's own rule list and version in Node. `failureOf()` sorts an error from opening the page into a kind of failure, from Chrome's error name alone. Writes no text. | A `ScanResult`: the violations, the rule list and axe-core's version, or the kind of failure (a `ScanFailure`) |
| `src/scan/browser.ts` (planned) | Nothing | Starts a browser the first time one is needed, reuses it, and closes it | A browser |
| [src/findings/index.ts](../../src/findings/index.ts) | A `ScanOutcome`: the violations, axe-core's rule list and version, or the kind of failure | `describeScan()`: writes every word of the reply, in one of three forms: problems found, no problems found, or couldn't complete. Checks the rule list isn't empty and every violation names a rule on it, once. Groups the problems by severity, how bad axe-core rates each one, worst first, and gives each its title, count, rule id, sentence and up to three locations. For each kind of failure, writes a Reason and a Next step. | A `Reply`: the text, and whether the scan couldn't complete |
| [src/findings/rules.ts](../../src/findings/rules.ts) | Nothing | Holds `RULE_WORDS`: for 21 axe-core rule ids, a hand-written title, a count noun such as "image" and "images", and a sentence saying who is affected | The words for each of the 21 rules |
| `src/findings/group.ts`, `format.ts` (planned) | axe-core's results, as plain data | Sorts the worst first, groups them by problem, and writes the text a person reads. Today `src/findings/index.ts` does this. | Short text a person can read |
