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
- **A solid box** is code that exists today.
- **A dashed box labelled "planned"** is in the plan in
  [`docs/structure.md`](../structure.md), but nobody has built it yet.
- **An arrow** points the way data moves. Its label says what data. In
  [`files.md`](files.md) an arrow means "imports" instead.
- **A solid arrow** happens today. **A dashed arrow** is planned.
- **A box with a thick border starting "Couldn't check"** is a way a tool
  can fail. It only appears on the tool flow pages.
- **Under each diagram** is a list of links to the files in it. Links inside a
  diagram don't work on every viewer, so they're listed there instead.

## The big picture

**What it shows:** the parts of the system and the data that moves between
them.
**How to read it:** start at the agent at the top and follow the arrows down.
Dashed parts aren't built yet.

An agent is the AI coding assistant a developer works with, like Claude Code.
MCP (the Model Context Protocol) is the set of rules the agent uses to talk to
the server and use its tools. stdio means the server's standard input and
output, the plain text channel the agent and server use to send each other
messages.

```mermaid
flowchart TD
  agent["AI agent"]
  subgraph server["Inside the server"]
    src_index_ts["src/index.ts"]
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

  classDef planned stroke-dasharray: 5 5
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
