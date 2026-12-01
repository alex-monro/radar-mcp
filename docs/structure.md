# Codebase structure

GRAVITY-31. This is the authoritative layout. `AGENTS.md` carries the short
version as rules.

## There is no convention to follow

Worth stating plainly, because it shapes everything below. The Model Context
Protocol publishes no guidance on project layout. The official server
quickstart's entire scaffold is `mkdir src` and `touch src/index.ts`, with
helpers in the same file. Of the four live TypeScript reference servers, two
are a flat `index.ts` plus `lib.ts`, one has a `tools/` directory, and one
registers nine tools in `index.ts`. An archived browser-automation server was
488 lines in a single file.

So this layout is a decision, not a standard. It is written down so that it
holds as the project grows and as agents work in it.

The pattern copied is `src/filesystem` from the reference servers: a launcher,
a file holding the MCP surface, and the logic in its own module that imports
nothing from the SDK.

## The tree

```
radar-mcp/
├── src/
│   ├── index.ts              bin. shebang, entry guard, transport. nothing else
│   ├── server.ts             createServer(). builds and returns a registered server
│   ├── version.ts            read from package.json so it cannot drift
│   ├── tools/
│   │   ├── index.ts          registerTools(). the only place tools are registered
│   │   └── <name>.ts         one file per tool. input shape and reply shape only
│   ├── scan/                 Playwright and axe-core live here and nowhere else
│   │   ├── index.ts          runs a scan, returns raw axe results
│   │   └── browser.ts        launches a browser lazily, reuses it, tears it down
│   └── findings/             the shared core. see below
│       ├── index.ts
│       ├── rules.ts          the plain-English sentence per axe rule id
│       ├── group.ts          sort worst first, group by problem
│       └── format.ts         the text a person reads
├── scripts/                  dev only. never shipped
├── docs/
├── tsconfig.json             the build. excludes tests
└── package.json              files: ["build"], so only build/ is published
```

Every directory here is empty, held by a `.gitkeep` so the shape of the
project is visible the moment you open it. `src/index.ts` is still the single
file from the official tutorial. Nothing below has been built yet. This
document is the plan, and each ticket fills in one part of it.

## Dependency direction

One way only.

```
index.ts → server.ts → tools/ → scan/ → findings/
                       tools/ ────────→ findings/
```

`findings/` is the leaf. It imports nothing from this project and no
third-party package. No MCP SDK, no Playwright, no axe-core, no node builtins.
It takes axe results as plain data and returns text.

Three things follow from that, and they are the whole reason for the rule:

1. The Radar web app and the Orbit extension can consume the same code, so all
   three products say the same thing in the same words.
2. It can be lifted into its own published package later without touching its
   contents. The expensive parts of that move are workspace plumbing and peer
   dependency decisions, not the code.
3. Its tests run in milliseconds with no browser, because there is nothing to
   start.

This rule needs a check, not a comment. Seven real MCP repositories were
checked for `eslint-plugin-boundaries` and `dependency-cruiser` and none use
either, so the plan is a small script that reads the imports under
`findings/` and fails on a forbidden one, rather than a lint plugin for a
single rule. Not written yet. It belongs with the test suite in GRAVITY-23.

## Five mistakes this layout exists to prevent

Each of these passes every unit test and breaks after publish.

**A browser launched at module load.** An MCP client spawns the server and
waits on the `initialize` handshake. Work done at import time reads to the
user as the server never starting. One survey of 922 published MCP servers put
28% of them in an init-timeout bucket for contacting something upstream during
`initialize`. `browser.ts` is a separate file precisely so the launch is lazy
and nothing at module scope touches Playwright.

**The bin file doing work when imported.** If `index.ts` attaches a transport
at module load, a test that imports it hijacks the test runner's stdin and
stdout. Hence `isEntryPoint()`, which resolves both sides through `realpath`
because the npm bin shim `npx` runs is a symlink to `build/index.js`.

**`tsc` does not copy non-TS files.** Any `.html`, `.md`, `.json` or `.sql`
file inside `src/` silently vanishes from `build/`, and `files: ["build"]`
then publishes a package that crashes on first use. So test pages are served
from inline strings by a test server rather than kept as files, and any asset
that must ship needs an explicit copy step in the build script.

**Relative imports without `.js`.** `moduleResolution` is `Node16`, so it is
`./server.js` even though the file is `server.ts`. Omitting it typechecks and
then fails at runtime with `ERR_MODULE_NOT_FOUND`, only after publish.

**Tests compiled into the output.** With plain `tsc`, a colocated `*.test.ts`
lands in `build/` and ships. `tsconfig.json` excludes `**/__tests__/**` and
`**/*.test.ts` for that reason. A second `tsconfig.test.json` covering
everything belongs with the test suite in GRAVITY-23.

## Anything written to stdout breaks the protocol

`stdout` carries the JSON-RPC stream. `console.log` corrupts it. Use
`console.error`.

This is a layout concern and not only a code one, because it applies to every
package in the import graph. A dependency that prints a banner or a progress
bar on stdout breaks the server. It also constrains the core: `findings/` is
shared with a web app where logging is reasonable, and it must still never
write to stdout.
