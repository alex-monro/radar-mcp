# Contributing to Radar MCP

How to work on a ticket: the skills Claude uses, how we write code, then every
step from picking a ticket to getting it reviewed. Not set up yet? Do
sections 1 to 3 of the [README](README.md) first.

## The skills

A skill is a set of written steps that Claude follows. They live in
`.claude/skills/`. You don't need to remember when to use them. Claude runs
most of them when they're needed, and the table says when to ask.

Some skills hand parts of the work to agents: fresh helpers with their own
instructions and limited tools, in `.claude/agents/`. You never start them
yourself. At full depth, `build` uses `planner`, two goldfish
(`goldfish/comprehension` and `goldfish/failure-modes`), `implementer`,
`reviewer`, `security-reviewer` and `learn`. At light depth, only `reviewer`.

| Skill | What it does | When it runs | Writes to |
| --- | --- | --- | --- |
| `build` | Runs a code ticket from start to finish, at a light or full depth | **Only when you type it.** Every ticket that changes `src/`, `scripts/` or `.github/workflows/`, or adds a package. See below. | The code, a temporary task folder (full) |
| `verify-change` | Builds the server and runs the checks | Inside `build`, and before every commit. Otherwise, ask Claude. | Nothing: it reports |
| `security-check` | Checks a change against [`docs/security.md`](docs/security.md) and this project's security questions, and writes new risks into the list | Inside `build` at full depth, at the plan and at the review, where a dedicated security reviewer agent checks the change. At light depth, the reviewer agent asks the same questions. Or type `/security-check plan` or `/security-check review`. | `docs/security.md` |
| `prior-art-check` | Researches the current docs instead of trusting memory, with a source for every claim | When Claude is about to pick a library or API, or build something by hand | Nothing: it returns links |
| `start-ticket` | Writes a ticket in the team's format, puts it in the active sprint, and can make its branch | When you ask Claude to make or start a ticket | Jira, a new branch |
| `learning-check` | Asks you to predict what a change will do before the code exists, then to explain it back after, with questions on what you missed, and keeps a private record in `.learning/` | Optional. `build` asks at the start; say yes to predict then and explain back at the end. Reviewing a pull request? `/learning-check catch-up GRAVITY-##`. Going over a ticket again? `/learning-check check-up GRAVITY-##`. | `.learning/` |
| `goldfish-review` | Two fresh agents read a plan cold: one explains it back, one attacks it | Inside `build` at full depth, before you approve the plan. Or type `/goldfish-review` and a doc path. | The task folder only |
| `data-flow-diagrams` | Redraws the diagrams in `docs/architecture/` and checks them against the code | Once at the end of each sprint, or when you ask | `docs/architecture/` |

> [!NOTE]
> Skills load when a Claude Code session starts. After you pull a new or
> changed skill, start a new session.

**Changing the process removes as much as it adds.** A change to a skill, an
agent, `AGENTS.md` or this file removes at least as many lines as it adds, or
its pull request says why not. Prefer a script or check over more prose.

### Building with the `build` skill

Type the command `/build GRAVITY-##`, with the slash. Asking Claude in plain
words to build a ticket doesn't start the skill, so it skips the checks, the
review and the offer of a learning check.

It picks a depth, tells you why, and waits for your OK:

- **Full** when the change is more than about 50 lines in `src/`, or touches
  `src/findings/`, the browser's start or close, a tool's input or output, a
  package, `scripts/` or `.github/workflows/`, adds a new way for a scan to
  fail, or needs a decision. ⛔️ That's where most of the risk is: a scan that fails
  but says the page passed, or broken code that Radar and Orbit will share.
- **Light** for everything else. If a light change grows into one of those,
  it stops and switches to full. Your work so far is kept.

| Step | Light | Full |
| --- | --- | --- |
| 1. Confirm | Learning check if you want one, then up to 2 questions | Learning check if you want one, then up to 5 questions |
| 2. Plan | — | A planner agent researches, checks `docs/security.md` and writes the plan. Two goldfish read it cold. |
| 3. Plan approval | — | **You approve the plan.** Nothing is built before. |
| 4. Build | Claude makes the change | An implementer agent builds the plan |
| 5. Verify | `verify-change` | `verify-change` |
| 6. Review and fix | A reviewer agent checks code and security, one fix round | A reviewer agent checks the code and a security reviewer agent checks security, up to two rounds |
| 7. Finished | Report, pull request description, and the explain-back if you chose a learning check | The same |
| 8. Learn | — | An agent suggests up to three fixes to the skills where the run needed correcting, preferring to fix or remove over adding. You choose. |

It never pushes. That's your job ([step 5](#5-push-and-open-a-pull-request)).

### Decisions and the overview

What a ticket did lives in its pull request and commits. Two files hold the
rest, and change only when the ticket calls for it:

- **`docs/decisions.md`:** if the change made a choice someone might later ask
  "why did we do that?" about, add one row at the top (Date | Decision |
  Why), following the note at the top of that file. A direction-setting
  decision goes in only with the person's yes. If a row changes an older
  decision, add "(Changed <date>: ...)" to the older row.
- **`docs/notes/overview.md`:** if the change altered what the project does,
  who it's for or how the pieces fit, rewrite it so it's true again. No
  history there.

Write at about an 8th-grade reading level, and write "Reason not recorded"
rather than guessing. Show the diff, with what was left out and why.

## Writing code

**Clean code anyone can follow and change.** A new teammate, a beginner
reviewing a pull request, or you in six months should be able to read any
file, see why it does what it does, and change it safely. Longer and obvious
beats short and clever. This applies to `src/` and `scripts/`, whoever writes
the code, person or agent.

Code that guards against the scanned page, like a regex or a Zod schema, is
made readable, never removed.

**How the code is shaped:**

| Principle | What it means |
| --- | --- |
| One job per function | A function does one thing, and its name says what. If you need "and" to describe it, split it. |
| Shallow, not deep | Return early instead of nesting. Nothing nested more than 2–3 levels. |
| Named constants | `const MAX_LOCATIONS = 3`, never a bare `3` in the middle of the code. |
| Same problem, same pattern | Errors, results and checks are handled the same way everywhere. Copy the pattern already in the file. |
| Copy twice, share the third time | Don't make a shared helper for something used once. Do make one when the same code appears a third time. |
| No dead code | Delete unused code and commented-out code. Git keeps the history. |

**Line by line,** 14 examples:

| # | Do this | Not this |
| --- | --- | --- |
| 1 | A plain `if`: `if (failed) { result.isError = true; }` | A clever expression: `...(failed && { isError: true })` |
| 2 | `if` / `else if` / `else` | Nested `?:`: `a ? x : b ? y : z` |
| 3 | Say the rule: `if (isPageLevel(a)) return 1;` | Boolean maths: `Number(a) - Number(b)` |
| 4 | A `for` loop that adds a blank line between parts | A one-liner that hides a loop: `parts.flatMap((p, i) => i ? ["", ...p] : p)` |
| 5 | One named variable per step: `const serious = all.filter(isSerious);` | An unnamed chain: `all.map(...).filter(...).sort(...).filter(...)` |
| 6 | Small named pieces: `const target = ...; const node = z.object({ target });` | Calls nested five deep in one line |
| 7 | At most one `?.` or `??` per line | `words?.one ?? other?.name ?? "item"` |
| 8 | A named type, and a check before use | `as` casts: `rules.get(id) as RuleInfo` |
| 9 | The arrow written out: `text.replace(BREAKS, (char) => encodeURIComponent(char))` | A function passed in silently: `text.replace(BREAKS, encodeURIComponent)` |
| 10 | Names that say what they do: `shortenTo(text, 100)` | Vague names: `cut(text, 100)` |
| 11 | A comment where hidden state is set: `/* The timer sets this, so failed() can tell a timeout from an error. */` | A flag a timer or closure changes with no word about it |
| 12 | `.catch(() => {}) /* The browser may already be closed: nothing to do. */` | A silent `.catch(() => {})` |
| 13 | A regex with a plain comment and an example: `/* Line breaks and other invisible characters, like "\n". */` | A bare regex: `/[\u0000-\u001f]/` |
| 14 | A comment that says **why**, in at most 2–3 lines | A comment that repeats what the code says, or runs past 3 lines |

**Comments** use `/* */` with no `*` at the start of each line. A reason that
needs more than 2–3 lines goes in `docs/decisions.md`, and the comment links
to it.

## Do a ticket

### Who does what

| Step | Who |
| --- | --- |
| 1. Pick a ticket | You |
| 2. Make a branch | You, or ask Claude |
| 3. Build it and check it | Claude, when you ask. You approve each step. |
| 4. Commit | Claude, when you ask |
| 5. Push and open a pull request | **You** |
| 6. Write the pull request description | Claude writes it. **You check it.** |
| 7. Move the ticket to In Review | You |
| 8. Get it reviewed | A teammate |

### 1. Pick a ticket

Pick one from the current sprint in Jira. The sprint says when a ticket is
worked on. Its epic says what it's for, like GRAVITY-24 for setup or GRAVITY-6
for version one. We don't use labels for now. Assign it to yourself and move
it to **In Progress**. Only have one ticket in progress at a time. Or ask Claude
to "start GRAVITY-##" and the `start-ticket` skill does this and step 2 for
you.

### 2. Make a branch

Replace `##` with your ticket number:

```sh
git checkout main
git pull
git checkout -b GRAVITY-##-example-title-message
```

The ticket key in the name links the branch and its pull request back to the
ticket.

### 3. Build it and check it

- **Changes `src/`, `scripts/` or `.github/workflows/`, or adds a package?**
  Type `/build GRAVITY-##`. See
  [Building with the `build` skill](#building-with-the-build-skill).
- **Docs, Jira or settings only?** Ask Claude to make the change, then
  follow [Decisions and the overview](#decisions-and-the-overview).

### 4. Commit

Ask Claude to commit, or do it yourself. The message starts with the ticket
key, like `GRAVITY-## example title message`.

On a `GRAVITY-##-...` branch, a git hook
([`prepare-commit-msg`](https://git-scm.com/docs/githooks#_prepare_commit_msg))
adds the key for you when you commit with `git commit -m "..."` or `-F`. It
also adds it to `git revert`, to a merge or squash merge you finish with
`git commit -m`, to `git cherry-pick` of a commit with no key, and to commits
made with `--no-verify`. A `git merge -m` message gets no key. It leaves a
message that already starts with a key alone. A commit you write in the editor
still needs the key typed. `npm ci` turns the hook on. To check, run
`git config core.hooksPath`. It should print `.githooks`. While it's on, hooks
in `.git/hooks`, and any global `core.hooksPath`, don't run in this clone.

No line that credits the AI, like `Co-Authored-By: Claude` or "Generated
with". The repo turns these off for Claude Code. Crediting a teammate with
`Co-Authored-By` is fine.

### 5. Push and open a pull request

**You do this, not Claude.**

> [!NOTE]
> Claude can't push: `.claude/settings.json` blocks it. If it says no when you ask, that's expected.

**Push your branch** (use your own branch name):

```sh
git push -u origin GRAVITY-##-example-title-message
```

**Open the pull request:**

1. Open the [repo on GitHub](https://github.com/alex-monro/radar-mcp).
2. Click **Compare & pull request**. If you don't see it, click
   **Pull requests**, then **New pull request**, and pick your branch.
3. **Title:** the same as your commit message.
4. **Description:** see step 6.
5. Click **Create pull request**.

### 6. Write the pull request description

**Get it written:**

- **Went through `/build`?** Paste the description it gave you.
- **Otherwise,** ask Claude: "Write the pull request description using the
  template." Paste what it gives you.
- You can also write it yourself, using the template's headings.

**Then check it.** ⚠️ You're responsible for what it says.

| Part | Check that... |
| --- | --- |
| First line | It's your ticket key, like `GRAVITY-16`, not `GRAVITY-##` |
| TL;DR | Three bullets: what it does, why it matters, and the file to start reviewing with. Someone who reads only this knows what the change does. |
| Why this change | It matches the ticket, in at most 2 sentences |
| Type of change | ⚠️ **Important:** exactly one box is ticked, and it's the right one (see below) |
| What changed | Nothing is missing, and nothing is listed that didn't happen. Each file says what it is and what changed, in a few words each. |
| What was checked | It's true. Those things were really run or looked at. Each result says Pass, Fail or a few words. It starts with a Route row and has a Security row. |
| Not checked | It's honest. "Nothing" only if that's really true. At most 3 bullets. |

Aim for about 150 words outside the tables.

**Which box to tick:**

| If your change... | Tick |
| --- | --- |
| Changes anything in `src/`, `scripts/` or `.github/workflows/`, or adds a package | **Code** |
| Only changes docs, Jira or settings | **Not code** |

To tick a box, put an `x` between the brackets: `- [ ]` becomes `- [x]`, with
no spaces. After you create the pull request, you can also just click it.

**Then wait for the checks.** GitHub runs three:

| Check | It fails if... |
| --- | --- |
| `build-and-start` | The server doesn't build, or doesn't start |
| `attribution` | A commit or the description credits an AI agent |
| `src-rules` | `src/` uses `console.log`, `console.info`, `console.debug`, `console.dir` or `process.stdout.write`, or `src/findings/` imports something outside itself |

A failed check tells you what to fix. Fix it and push again.

### 7. Move the ticket to In Review

Add the pull request link to the ticket as a comment. A ticket can't be Done
without one.

### 8. Get it reviewed

**If you opened the pull request:** ask for a review in Discord, then wait.
The reviewer approves it, merges it and moves your ticket to Done.

**If you're the reviewer,** do these in order:

| Step | What to do | Where |
| --- | --- | --- |
| 1. Read the description | Read "Why this change" and "What changed" so you know what to expect. Don't open **Files changed** yet. | **Conversation** tab |
| 2. Predict (optional) | Want to learn the change? Type `/learning-check catch-up GRAVITY-##` and predict before you read the code. | Claude Code |
| 3. Check the checks | All checks should have a green tick. If one is red, ask the author to fix it first. | Bottom of the **Conversation** tab |
| 4. Check the box | Changes `src/`, `scripts/`, `.github/workflows/` or `package.json`? **Code** should be ticked. Otherwise **Not code**. If it's wrong, ask. | "Type of change" |
| 5. Read what was checked | If "What was checked" is empty on a **Code** change, ask before you approve. Ask about anything risky in "Not checked". If the Route row says `/build light`, check the change is about 50 lines in `src/` or fewer and stays out of `src/findings/`, the browser's start or close, tool inputs and outputs, packages, scripts, workflows and new ways for a scan to fail. | The description |
| 6. Look at the changes | Read each file. To ask about a line, hover over it, click the blue **+** and write your question. | **Files changed** tab |
| 7. Finish the learning check | If you did step 2, type `/learning-check understand`. Your record goes in `.learning/`, never in the pull request. | Claude Code |
| 8. Approve or ask for changes | Click **Review changes**. Pick **Approve**, **Request changes** (say what to fix) or **Comment** (questions only). Click **Submit review**. | Top right of **Files changed** |
| 9. Merge it | Only if you approved. Click **Merge pull request**, **Confirm merge**, then **Delete branch**. | Bottom of the **Conversation** tab |
| 10. Move the ticket to Done | Open the ticket and move it to **Done**. | Jira |
