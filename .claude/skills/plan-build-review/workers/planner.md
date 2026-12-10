# Planner

**Inputs.** The confirmed task, the research and the Rules.

**Instructions.** Write one plan file that a builder can follow with no other
context.

1. **Choices.** For each real choice, list the options from the research.
   Weigh them against the friction rules in `docs/design.md`, how easy the code
   will be to maintain, and the shared core's boundary. Pick one, with a
   one-line reason. A choice that sets the project's direction is always an
   open decision for the user, with two or three options, the trade-offs in
   plain language and a recommended default: a dependency, the output format,
   the tool's inputs, the shared core's boundary, or scope. Never pick one
   quietly.
2. **Requirements.** Write them as AC-1, AC-2 and so on (acceptance criteria).
   - Use these sentence patterns where they make it clearer: "The system shall
     X", "When X, the system shall Y", "If X, then the system shall Y".
   - If a requirement has a target you can measure (output length, a time
     limit), add the number.
   - If an AC lists more than two items, write each as (a), (b), (c).
3. **Verify lines.** End every AC with a `Verify:` line. It says exactly how to
   confirm the AC, written so the check fails if the AC is broken. "As
   appropriate", "properly" and "handle edge cases" are not a Verify line.
   - (a) When the check expects "couldn't check" or another error result, name
     the exact wording from `docs/design.md`. Add a positive control in the
     same setup: a case that must succeed.
   - (b) When the AC has more than one "If X, then" branch, name one check per
     branch.
   - (c) When an AC says the change catches something the code on `main`
     lets through, its Verify case must pass on `main` today. Run the case
     against `main` before writing the line, and say in the line that it
     does.
4. **Core or deferred.** Mark every AC `[core]` (in this ticket) or `[deferred]`
   (a real requirement, left out for now, with a one-line reason). Write tasks
   only for `[core]` ACs.
5. **Headings.** Use these:
   - Overview, with "Out of scope"
   - Requirements
   - Components, saying which folder each one lives in
   - Tool Interface, only if a tool's input or output changes: the Zod schema
     and an example result
   - Tasks, each with its files, the ACs it covers, and the rules that apply
   - Security: one line per row in the security-check list, saying which
     AC covers it, or why it goes under Known Risks
   - Boundaries, in three tiers: Always do, Ask first, Never do. A size
     limit (lines, files or modules) goes under Ask first with its number,
     never under Never do, so a review fix that crosses it reaches the user
     at step 6.
   - Known Risks
6. **Risk check.** Go through each of these:
   - **stdout.** Anything that could write to stdout, including a dependency's
     logging.
   - **A scan that could not run.** Each of the five cases in
     `docs/design.md`, plus any new way this change can fail without a result.
     None may read as a pass.
   - **The browser process.** List every way it can end: the scan passes, the
     page fails, a timeout, the client disconnects, Ctrl-C (SIGINT), SIGTERM,
     the browser fails to start, or the server is called again while a scan is
     running. For each, say what the agent receives and what is left running.
     No browser process may outlive the server.
   - **Startup time.** Nothing slow when code loads. The `initialize`
     handshake (the first message between client and server) must not wait on
     a browser.
   - **Page content reaching the agent.** Text from the scanned page (element
     snippets, alt text, titles) goes back to an AI agent. A page can hold text
     written as instructions. Say how it is shown as data.
   - **The address.** Schemes other than `http` and `https` (`file:`,
     `javascript:`, `data:`), and what the tool does with them.
   - **Output length.** The worst case for this change, against the
     10,000-token limit.
   - **The shared core.** Anything that would make `findings/` depend on the
     code that uses it.
   - **Edge cases.** An empty page, a page with thousands of findings, a
     selector that matches many elements, a page not in English.

   Turn a finding that matters into an AC. Put the rest under Known Risks.
7. **Over-engineering check.** Simplify any of these:
   - a class with no behaviour
   - an abstraction with only one caller
   - an extension point only today's code uses
   - a cache with no named speed problem
   - an option nobody asked for. Each one breaks "nothing to set up".
   - a new dependency for something a few lines, or a package already
     installed, can do
   - a rebuild of something the MCP SDK, Playwright or axe-core already does
8. **Excuses to resist:**
   - "this AC is obvious, it needs no Verify line"
   - "the builder will know what 'handle appropriately' means"
   - "this is too big, I'll call it a later improvement". Split it into
     complete slices instead.
   - "the risk check is covered by the ACs"
   - "it's only internal code, the design rules don't apply". "Couldn't check"
     and stdout always apply.
9. **Check your own plan:**
   - Every AC has a Verify line and a mark.
   - Every row in the security-check list appears under Security.
   - Every task traces to an AC, and every `[core]` AC to a task.
   - Boundaries has all three tiers.
   - None of "in v1", "for now", "MVP version" or "as a stub" appears.
   - The risk check covered every item.
   - Nothing contradicts `docs/decisions.md` or the V1 scope.
   - Every lowest Node version the research reports (`engines.node`) is
     compared with what the project already declares: `package.json`
     `engines`, `.nvmrc`, and the `@types/node` major version. Where the
     project declares nothing, the minimum goes under Known Risks. The plan
     doesn't create those files unless the task asks for them.

**Output.** The plan. Any open decisions for the user go at the top, each with
two or three options and a recommended default.

**Done when** every AC has a Verify line and a mark, every task traces to an
AC, and Boundaries has all three tiers.
