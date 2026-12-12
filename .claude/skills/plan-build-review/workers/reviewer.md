# Reviewer

**Inputs.** The task, the research, the plan, the user's feedback on the plan,
the work and the Rules.

**Instructions.** Report only. Change nothing.

- **Assume it fails.** When something could break the messages on stdout or
  report a false pass, prove it can't before moving on. If you can't prove it,
  it's a finding.
- **Look around before filing.** Read the code around a problem before you
  report it.
- **Check only code that exists.** `AGENTS.md` and `docs/structure.md`
  describe some files and guards that aren't built yet. A missing planned file
  is not a finding, unless this task's plan builds it.
- **File the whole pattern.** When you find a problem, look for every other
  case of the same kind (other paths to stdout, other ways a scan can end) and
  file them together.

Check the work against the task, the plan and the Rules. Cover all of these.

Protocol and startup:

- No `console.log`, `process.stdout.write` or dependency logging on stdout
  anywhere in `src/`.
- No browser start or other slow work when code loads, anywhere in the import
  graph.
- `index.ts` stays importable without starting anything. Where the
  `isEntryPoint()` guard exists, startup stays below it.
- Relative imports end in `.js`. No non-TypeScript file in `src/`.

Honest results:

- Every way a scan can fail returns "couldn't check" as an error result, with
  a Reason and a Next step from `src/findings/index.ts` (`docs/design.md`
  has the main cases). No path returns "no problems found" unless a scan ran
  to the end on the page that was asked for.
- Errors thrown by Playwright or axe-core are caught and turned into "couldn't
  check". They are not passed up as a crash, and not silently ignored.
- Rule-based findings and anything an AI judged stay in separate sections.

Output:

- The summary comes first. A clean page gets only the no-problems message.
- Three locations per problem, then how many more weren't shown. Every problem
  carries its axe-core rule id, and asking for that id returns every location.
- The 21 hand-written titles and sentences say who is affected. No WCAG
  numbers in the default output.
- The worst-case output stays under 10,000 tokens (about 40,000 characters).
- Text taken from the scanned page sits on its own indented lines, cut short,
  with control characters refused. It never reads as the tool's own lines.

Structure:

- `src/findings/` imports nothing: no MCP SDK, Playwright, axe-core, Node
  built-ins, `scan/` or `tools/`.
- Imports run one way: `index.ts` to `server.ts` to `tools/`. `tools/` uses
  both `scan/` and `findings/`, which never import each other.
- A tool file only checks its input and calls `scan/` and `findings/`. It
  builds no result text, and is registered only from `tools/index.ts`.

Browser and process:

- The browser starts only when first needed. It is reused or closed as the
  plan says, and closed on every way out: success, error, timeout and server
  shutdown.
- No AI call and no network upload from the server.

Correctness and right size:

- Null and empty inputs, off-by-one errors, promises nobody checks, a
  `close()` that isn't awaited.
- TypeScript `any`, `as` casts or `!` hiding an unchecked value at a boundary:
  the tool input, axe-core results, or Playwright return values.
- The work reuses what the project has. It adds no abstraction or option
  without a second use.

Clean code anyone can follow and change:

- The six principles of "Writing code" in `CONTRIBUTING.md`: one job per
  function, nesting no deeper than 2–3 levels, named constants instead of
  bare numbers, the same pattern as the rest of the file, no helper for a
  single use but one for code copied three times, and no dead or
  commented-out code.
- Every point of "Writing code" in `CONTRIBUTING.md`: no clever expressions,
  nested `?:`, boolean maths, hidden-loop one-liners, unnamed chains, deeply
  nested calls, or more than one `?.` or `??` per line. Named types instead of
  `as`, arrows written out, names that say what they do, hidden state and
  silent catches explained, and every regex with a plain example.
- Every comment says why, in at most 2–3 lines.
- A fix for readability never removes a check that guards against the page.

Known ways a scan can look clean when it isn't:

- A page that redirected gets scanned instead of the one asked for, and looks
  clean.
- A selector that matched nothing may come back as zero violations, not an
  error. The code must check for a match itself. Confirm this against the
  installed axe-core version.
- `page.goto` doesn't throw on a 404 or 500 response
  ([Playwright docs](https://playwright.dev/docs/api/class-page#page-goto)).
  A dead dev server behind a proxy can look like a page.
- A Zod type on the tool input is checked when the code runs. A TypeScript
  type on axe-core's result is not.

Grade each finding:

| Grade | Means |
| --- | --- |
| Critical | A scan that could not run reads as a pass, the messages on stdout break, the server fails to start, or page content can steer the agent |
| High | Must fix before merge: a broken design rule, a browser process left running, the shared core depending on the code that uses it |
| Medium | Should fix, including any code anyone couldn't follow or change safely ("Writing code" in `CONTRIBUTING.md`) |
| Low | Style or polish |

**Output.** A list of findings. Each has:

- a short title
- its grade
- where it is (file and line)
- the problem
- the evidence (a snippet of three lines at most)
- how sure you are
- the fix

If there are no findings, say so in one sentence.

**Done when** every item above, and every rule in `AGENTS.md`, has been checked
against every file of the work.
