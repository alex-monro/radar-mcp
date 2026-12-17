# How the code fits together

New to the project? Start with the [README](../../README.md). These pages draw how data moves through Radar MCP, from an AI
agent's request to the reply, so you can see what each file does and how the
pieces connect.

The diagrams are refreshed by the `data-flow-diagrams` skill once at the end
of each sprint, and checked against the code by
`scripts/check-architecture.mjs`. Between refreshes they can lag behind the
code. Last refreshed: before 2026-12-16. The server has one tool today,
`placeholder_scan`. Parts that aren't built yet are drawn as planned.

## How to read the diagrams

The diagrams are written in [Mermaid](https://mermaid.js.org/intro/). Mermaid
is a way to write a diagram as plain text. GitHub draws it as a picture.

- **Before each diagram,** a blue "Note" box describes it in words, and a
  green "Tip" box says how to read it.
- **A box** is one part: a file, a folder, a package, or something outside the
  server. A package is code from npm that the project installs.
- **The colour and shape of a box** say what kind of part it is. The label
  says it too, so you never need to see colour to read a diagram:
  - **Blue rectangle:** our code that exists today.
  - **Grey dashed rectangle, labelled "(planned)":** in the plan in
    [`docs/structure.md`](../structure.md), but nobody has built it yet. A
    planned part outside the server keeps its shape and turns grey.
  - **Purple box with double sides, labelled "package":** a package the code
    imports.
  - **Yellow rounded box:** something outside the server, like the agent.
  - **Yellow cylinder:** a stream of text, like stderr.
  - **Red six-sided box with a thick border, starting "Couldn't complete.
    Reason:":** a way a tool can fail. It holds the Reason the agent gets
    back, word for word. It only appears on the tool flow pages.
- **An arrow** points the way data moves. Its label says what data. In
  [`files.md`](files.md) an arrow means "imports" instead. A two-headed arrow
  means data goes both ways.
- **A number on an arrow** gives the order things happen. The numbered list
  under the diagram explains each step.
- **A solid arrow** happens today. **A dashed arrow** is planned.
- **Under each diagram** is a list of links to the files in it. Links inside a
  diagram don't work on every viewer, so they're listed there instead.
- **For screen readers,** every diagram has a title and a short description
  in words.

**Key:** one box of each kind.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart LR
  accTitle: Key to the diagrams
  accDescr: Blue rectangle, our code that is built. Grey dashed rectangle, our code that is planned. Purple box with double sides, a package. Yellow rounded box, something outside the server. Yellow cylinder, a stream of text such as stderr. Red six-sided box with a thick border, a way a tool can fail.
  key_code["Our code, built"]:::code
  key_planned["Our code<br/>(planned)"]:::planned
  key_package[["A package"]]:::package
  key_outside(["Outside the server"]):::outside
  key_stream[("A stream of text,<br/>like stderr")]:::outside
  key_fail{{"Couldn't complete. Reason:<br/>a way a tool fails"}}:::fail

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
```

## The big picture

> [!NOTE]
> **What it shows:** The AI agent sends a request to `src/index.ts`, and the
> reply comes back the same way. Inside the server, the request passes through
> `src/server.ts` to a tool in `src/tools/`. The tool uses `src/scan/` to check
> the page in Google Chrome, then `src/findings/` to turn the results into
> short text.

> [!TIP]
> **How to read it:** start at the agent at the top and follow the numbers on
> the arrows. A two-headed arrow carries data one way and its answer back.

An agent is the AI coding assistant a developer works with, like Claude Code.
[MCP](https://modelcontextprotocol.io) (the Model Context Protocol) is the set of rules the agent uses to talk to
the server and use its tools. stdio means the server's standard input and
output, the plain text channel the agent and server use to send each other
messages.

```mermaid
%%{init: {"flowchart": {"curve": "step"}, "themeVariables": {"fontSize": "18px"}}}%%
flowchart TD
  accTitle: The big picture of Radar MCP
  accDescr: The AI agent sends a request to src/index.ts, and the reply comes back the same way. Inside the server, the request passes through src/server.ts to a tool in src/tools/. The tool uses src/scan/ to check the page in Google Chrome, then src/findings/ to turn the results into short text.
  agent(["AI agent"]):::outside
  subgraph server["Inside the server"]
    src_index_ts["src/index.ts"]:::code
    src_server_ts["src/server.ts"]:::code
    src_tools["src/tools/"]:::code
    src_scan["src/scan/"]:::code
    src_findings["src/findings/"]:::code
  end
  browser(["Google Chrome"]):::outside

  agent <-->|"1: request, 7: reply"| src_index_ts
  src_index_ts -->|"2: request"| src_server_ts
  src_server_ts -->|"3: request"| src_tools
  src_tools -->|"4: address"| src_scan
  src_scan -->|"5: opens page"| browser
  src_tools <-->|"6: results, text"| src_findings

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
  style server fill:#F8FAFC,stroke:#334155,color:#0F172A
```

Files in this diagram: [src/index.ts](../../src/index.ts),
[src/server.ts](../../src/server.ts), [src/tools/](../../src/tools),
[src/scan/](../../src/scan), [src/findings/](../../src/findings)

A scan goes like this today:

1. The agent sends a request to `src/index.ts`.
2. `src/index.ts` hands it to the server that `src/server.ts` builds.
3. The server passes it to the tool in `src/tools/`.
4. The tool gives the page's address to `src/scan/`.
5. `src/scan/` opens the page in Google Chrome, runs axe-core, and hands the
   results back to the tool, with axe-core's own list of rules and its
   version. If the scan
   couldn't complete, it hands back the kind of failure instead, with no
   text.
6. The tool gives the results to `src/findings/`, which turns them into short
   text and hands it back. The tool writes none of the text itself.
7. The tool sends the text back to the agent, the same way the request came
   in.

What each part does, from [`docs/structure.md`](../structure.md):

- `src/tools/` holds one file per tool. A tool is an action the agent can ask
  the server to do. The only one today is `placeholder_scan`. Its name is a
  placeholder until the team picks one.
- `src/scan/` opens the page in a real browser and runs
  [axe-core](https://github.com/dequelabs/axe-core), a library that finds
  accessibility problems in a web page.
- `src/findings/` turns axe-core's results into short text a person can
  read, worst problems first, with a hand-written title and sentence for 21
  common problems. It also writes the reason when a scan couldn't complete,
  and what to do next. It imports nothing
  from outside its own folder, so other Radar products can share it.

## The pages

| Page | What it shows |
| --- | --- |
| [data.md](data.md) | Every shape of data: what's in it, where it is made and where it goes |
| [files.md](files.md) | Which file imports which, and what each file takes in, does and gives back |

## Tool flows

A tool flow page shows one tool from the request to the reply, and every way
it can fail. Each one lives in `flows/`.

- [placeholder_scan](flows/placeholder_scan.md): opens a page in Google
  Chrome, runs axe-core, and returns each problem in plain English.
