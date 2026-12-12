# Codebase structure

This is the official layout for the code. `AGENTS.md` has the
short version, written as rules.

## There is no standard to follow

This shapes everything below, so it's worth saying plainly: **MCP gives no
advice on how to lay out a project.**

- The official server quickstart's whole setup is `mkdir src` and
  `touch src/index.ts`, with helper code in the same file.
- There are four live TypeScript reference servers. Two are a flat `index.ts`
  plus `lib.ts`. One has a `tools/` folder. One registers nine tools in
  `index.ts`.
- An archived browser-automation server was 488 lines in a single file.

So this layout is **our decision, not a standard.** We wrote it down so it
holds up as the project grows and as agents work in it.

We copied the pattern from `src/filesystem` in the reference servers:

- a launcher
- a file that holds the MCP part
- the real logic in its own module, which imports nothing from the MCP SDK

## The tree

```text
radar-mcp/
├── src/
│   ├── index.ts              bin. shebang, entry guard, transport. nothing else
│   ├── server.ts             createServer(). builds and returns a registered server
│   ├── version.ts            read from package.json so it cannot drift
│   ├── tools/
│   │   ├── index.ts          registerTools(). the only place tools are registered
│   │   └── <name>.ts         one file per tool. input and calls only, builds no result text
│   ├── scan/                 Playwright and axe-core live here and nowhere else
│   │   ├── index.ts          runs a scan, returns raw axe results
│   │   └── browser.ts        launches a browser lazily, reuses it, tears it down
│   └── findings/             the shared core. see below
│       ├── index.ts
│       ├── rules.ts          the title, count noun and sentence per axe rule id
│       ├── group.ts          sort worst first, group by problem
│       └── format.ts         the text a person reads
├── scripts/                  dev only. never shipped
├── .githooks/                git hooks. npm ci turns them on. never shipped
├── docs/
├── tsconfig.json             the build. excludes tests
└── package.json              files: ["build"], so only build/ is published
```

**Not everything in this tree is built yet.** This document is the plan, and each
ticket fills in one part.

- A folder with no code yet holds a `.gitkeep` file so you can
  see the shape of the project as soon as you open it.
- `src/index.ts` is still the single file from the official tutorial.

## Which way imports go

Imports only go one way:

```text
index.ts → server.ts → tools/ → scan/
                       tools/ → findings/
```

**`findings/` is the end of the line.** It imports nothing from this project
and no outside package: no MCP SDK, no Playwright, no axe-core, no Node
built-ins. It takes axe results in as plain data and gives text back.

That rule exists for three reasons:

1. **Radar and Orbit can use the same code.** The Radar web app and the Orbit
   extension can use it too, so all three products say the same thing in the
   same words.
2. **It can become its own package later without changing.** The hard parts of
   that move are setting up the package and deciding its dependencies, not
   the code itself.
3. **Its tests are very fast.** They run in milliseconds with no browser,
   because there's nothing to start.

**This rule needs a check, not just a comment.** We looked at seven real MCP
projects for the lint tools `eslint-plugin-boundaries` and
`dependency-cruiser`. None of them use either. So the plan is a small script
that reads the imports in `findings/` and fails if it finds a forbidden one.
That's simpler than a lint plugin for one rule. It's
`scripts/check-src.sh`, run on every pull request by the `src-rules` check. It
fails on any import in `findings/` whose path doesn't start with `./`.

## Where types go

A type is the shape of some data, such as a scan result. TypeScript has no
rule about which file a type lives in, so this is our rule:

1. **A type goes at the top of the file that makes it,** right after the
   imports.
2. **When a second file in the same folder needs it,** it moves to that
   folder's `types.ts`, for example `src/scan/types.ts`.
3. **A type built from a Zod schema stays next to its schema.** Zod builds
   it with `z.infer` ([Zod docs](https://zod.dev/basics)), so the two change
   together.
4. **There is no project-wide types folder.** `findings/` can't import from
   outside itself, so it keeps its own copy of the shapes it reads.

Most TypeScript guides keep a type next to its code until something else
needs it, and warn that one big types file grows hard to read
([Total TypeScript](https://totaltypescript.com/where-to-put-your-types-in-application-code)).
The reference server we copied, `src/filesystem`, keeps its types at the top
of `lib.ts`.

## Five mistakes this layout prevents

Each of these passes every unit test, then breaks after the package is
published.

### 1. Starting a browser when the code loads

An MCP client starts the server, then waits for the first message
(`initialize`). If the server does slow work while its code is loading, it
looks like the server never started.

One survey of 922 published MCP servers found 28% of them timed out at start
because they contacted something during `initialize`.

That's why `browser.ts` is its own file. The browser only starts when it's
first needed, and nothing touches Playwright while the code loads.

### 2. The start-up file doing work when imported

If `index.ts` connects to stdin and stdout as soon as it loads, a test that
imports it takes over the test runner's stdin and stdout.

That's why `index.ts` gets an `isEntryPoint()` guard: it only starts the
server when it's run directly. The guard compares both file paths with
`realpath`, because the file `npx` runs is a link (symlink) to
`build/index.js`.

### 3. `tsc` doesn't copy files that aren't TypeScript

Any `.html`, `.md`, `.json` or `.sql` file inside `src/` quietly disappears
from `build/`. Then `files: ["build"]` publishes a package that crashes the
first time it's used.

So:

- Test pages are served from strings in the code by a test server, not kept
  as files.
- Any other file that has to ship needs its own copy step in the build script.

### 4. Relative imports without `.js`

`moduleResolution` is `Node16`, so the import is `./server.js` even though the
file is `server.ts`. Leaving off `.js` still type-checks, but fails when it
runs with `ERR_MODULE_NOT_FOUND`, and only after publish.

### 5. Tests built into the package

With plain `tsc`, a test file next to the code (`*.test.ts`) ends up in
`build/` and ships with the package.

That's why `tsconfig.json` leaves out `**/__tests__/**` and `**/*.test.ts`. A
second `tsconfig.test.json` that covers everything belongs with the test suite
in GRAVITY-23.

## Anything printed to stdout breaks the server

`stdout` carries the JSON-RPC messages between the agent and the server.
`console.log` writes to it and corrupts them. Use `console.error`, which
writes to stderr instead.

This is about layout, not just code, because it applies to **every package
the server imports**. A dependency that prints a banner or a progress bar to
stdout breaks the server.

It matters for the shared core too. `findings/` will also run in a web app,
where logging is normal. Even so, it must **never** write to stdout.
