# How the code fits together

Start here. These pages draw how data moves through Radar MCP, from an AI
agent's request to the reply, so you can see what each file does and how the
pieces connect.

The diagrams are kept up to date by the `data-flow-diagrams` skill after every
change to `src/`. Only `src/index.ts` exists today. Everything else is drawn
as planned.

## How to read the diagrams

The diagrams are written in [Mermaid](https://mermaid.js.org/intro/). Mermaid
is a way to write a diagram as plain text. GitHub draws it as a picture.

- **A box** is one part: a file, a folder, a package, or something outside the
  server. A package is code from npm that the project installs.
- **The colour of a box** says what kind of part it is. The shape and the
  label say it too, so the colour is never the only clue:
  - **Blue, solid:** our code that exists today.
  - **Grey, dashed, labelled "(planned)":** in the plan in
    [`docs/structure.md`](../structure.md), but nobody has built it yet.
  - **Purple, labelled "package":** a package the code imports.
  - **Yellow:** something outside the server, like the agent.
  - **Red, thick border, starting "Couldn't check":** a way a tool can fail.
    It only appears on the tool flow pages.
- **An arrow** points the way data moves. Its label says what data. In
  [`files.md`](files.md) an arrow means "imports" instead. A two-headed arrow
  means data goes both ways.
- **A solid arrow** happens today. **A dashed arrow** is planned.
- **Under each diagram** is a list of links to the files in it. Links inside a
  diagram don't work on every viewer, so they're listed there instead.

**Key:** one box of each kind.

```mermaid
flowchart LR
  key_code["Our code, built"]:::code
  key_planned["Our code<br/>(planned)"]:::planned
  key_package["A package"]:::package
  key_outside["Outside the server"]:::outside
  key_fail["Couldn't check:<br/>a way a tool fails"]:::fail

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  classDef fail fill:#FEE2E2,stroke:#B91C1C,color:#4A0D0D,stroke-width:3px
```

## The big picture

**What it shows:** the parts of the system and the data that moves between
them.
**How to read it:** start at the agent at the top and follow the arrows down.
Dashed parts aren't built yet.

An agent is the AI coding assistant a developer works with, like Claude Code.
[MCP](https://modelcontextprotocol.io) (the Model Context Protocol) is the set of rules the agent uses to talk to
the server and use its tools. stdio means the server's standard input and
output, the plain text channel the agent and server use to send each other
messages.

```mermaid
flowchart TD
  agent["AI agent"]:::outside
  subgraph server["Inside the server"]
    src_index_ts["src/index.ts"]:::code
    src_server_ts["src/server.ts<br/>(planned)"]:::planned
    src_tools["src/tools/<br/>(planned)"]:::planned
    src_scan["src/scan/<br/>(planned)"]:::planned
    src_findings["src/findings/<br/>(planned)"]:::planned
  end
  browser["Browser<br/>(planned)"]:::planned

  agent <-->|MCP messages| src_index_ts
  src_index_ts -.-> src_server_ts
  src_server_ts -.-> src_tools
  src_tools -.->|address| src_scan
  src_tools -.->|results| src_findings
  src_scan -.->|opens page| browser

  classDef outside fill:#FEF3C7,stroke:#B45309,color:#3B2600
  classDef code fill:#DBEAFE,stroke:#1D4ED8,color:#0B2545,stroke-width:2px
  classDef package fill:#EDE9FE,stroke:#6D28D9,color:#2E1065
  classDef planned fill:#F3F4F6,stroke:#6B7280,color:#1F2937,stroke-dasharray:5 5
  linkStyle default stroke:#6E7781,stroke-width:2px
  style server fill:#F8FAFC,stroke:#334155,color:#0F172A
```

Files in this diagram: [src/index.ts](../../src/index.ts),
[src/tools/](../../src/tools), [src/scan/](../../src/scan),
[src/findings/](../../src/findings). The folders exist but are empty.

The two-headed arrow means messages go both ways: the agent asks, the server
answers. Once `scan_page` is built, a scan will go like this:

1. The agent asks for a scan, and `src/index.ts` passes the request to
   `src/tools/`.
2. `src/tools/` gives the address to `src/scan/`, which opens the page in the
   browser and gets axe-core's results back.
3. `src/tools/` gives the results to `src/findings/`, which turns them into
   short text.
4. `src/tools/` sends that text back to the agent.

What the planned parts will do, from [`docs/structure.md`](../structure.md):

- `src/tools/` holds one file per tool. A tool is an action the agent can ask
  the server to do. The first one is `scan_page`.
- `src/scan/` opens the page in a real browser and runs
  [axe-core](https://github.com/dequelabs/axe-core), a library that finds
  accessibility problems in a web page.
- `src/findings/` turns axe-core's results into short text a person can read.
  It imports nothing, so other Radar products can share it.

## The pages

| Page | What it shows |
| --- | --- |
| [data.md](data.md) | Every shape of data: what's in it, where it is made and where it goes |
| [files.md](files.md) | Which file imports which, and what each file takes in, does and gives back |

## Tool flows

A tool flow page shows one tool from the request to the reply, and every way
it can fail. Each one lives in `flows/`.

No tools yet. `scan_page` gets its flow page once its file exists in
`src/tools/`.
