# Contributing to Radar MCP

How to work on a ticket: the skills Claude uses, then every step from picking
a ticket to getting it reviewed. Not set up yet? Do sections 1 to 3 of the
[README](README.md) first.

## The skills

A skill is a set of written steps that Claude follows. They live in
`.claude/skills/`. You don't need to remember when to use them. Claude runs
most of them when they're needed, and the table says when to ask.

| Skill | What it does | When it runs |
| --- | --- | --- |
| `plan-build-review` | Plans, builds and reviews a code change | **Only when you type it.** Every ticket that changes `src/`, `scripts/` or `.github/workflows/`, or adds a package. See below. |
| `verify-change` | Builds the server and runs the checks | Inside `plan-build-review`. Otherwise, ask Claude. |
| `project-notes` | Writes your ticket's own notes file in `docs/notes/sprint-<number>/` | Inside `plan-build-review`. Otherwise, ask Claude. |
| `data-flow-diagrams` | Redraws the diagrams in `docs/architecture/` that your change touched, and checks them against the code | Inside `plan-build-review`, before every commit that changes `src/`. Otherwise, ask Claude. |
| `prior-art-check` | Researches the current docs instead of trusting memory, then reports what it found with a source for every claim | When Claude is about to pick a library or API, or build something by hand |
| `start-ticket` | Writes a ticket in the team's format, puts it in the active sprint, and can make its branch | When you ask Claude to make or start a ticket |
| `security-check` | Checks a change against [`docs/security.md`](docs/security.md), asks this project's security questions, and writes any new risks into the list | Inside `plan-build-review`, at the plan and at the review. Otherwise, type `/security-check plan` or `/security-check review`. |
| `learning-check` | Asks you to predict what a change will do before the code is written, then checks how well you understand it after, and keeps a private record in `.learning/` | Inside `plan-build-review`: predict at step 1, before you've seen a plan, and understand at step 7. Reviewing someone else's pull request? Type `/learning-check catch-up GRAVITY-##` (see [step 8](#8-get-it-reviewed)). |

### Building with the `plan-build-review` skill

⛔️ **Most of the risk in this project is in `src/`.** A scan could fail but
say the page passed, or someone could break the shared code that Radar and
Orbit will also use. This skill catches both.

**It never starts on its own.** Type `/plan-build-review GRAVITY-##`. If you
just ask Claude to "build GRAVITY-##", it skips the plan, your approval and
the review.

What happens:

1. It asks you a few questions, then writes a plan. **It builds nothing until
   you approve the plan.**
2. It builds it, checks it, and a second agent tries to break it. The
   `security-check` skill checks it against [`docs/security.md`](docs/security.md)
   at the plan and at the review.
3. It tells you what was checked and what wasn't, and gives you a pull request
   description ready to paste.

The `learning-check` skill runs inside it too: you predict what the change will
do at the start, and answer questions on the real code at the end.

It never pushes. That's your job ([step 5](#5-push-and-open-a-pull-request)).

> [!NOTE]
> Skills load when a Claude Code session starts. After you pull a new or
> changed skill, start a new session.

## Do a ticket

### Who does what

| Step | Who |
| --- | --- |
| 1. Pick a ticket | You |
| 2. Make a branch | You, or ask Claude |
| 3. Build it, check it, write the note | Claude, when you ask. You approve each step. |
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

### 3. Build it, check it, write the note

- **Changes `src/`, `scripts/` or `.github/workflows/`, or adds a package?**
  Type `/plan-build-review GRAVITY-##`.
  It does all three. See
  [Building with the `plan-build-review` skill](#building-with-the-plan-build-review-skill).
- **Docs, Jira or settings only?** Ask Claude to make the change, then ask it
  to run `project-notes`. If you forget the note, the `notes` check fails your
  pull request.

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
> Claude is told never to push. If it says no when you ask, that's expected.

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

- **Went through `/plan-build-review`?** Paste the description it gave you.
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
| What changed | Nothing is missing, and nothing is listed that didn't happen. Each file says what it is and what changed, in a few words each. The last row links the notes file. |
| What was checked | It's true. Those things were really run or looked at. Each result says Pass, Fail or a few words. |
| Not checked | It's honest. "Nothing" only if that's really true. At most 3 bullets. |

Aim for about 150 words outside the tables. Detail goes in the notes file, not here.

**Which box to tick:**

| If your change... | Tick |
| --- | --- |
| Changes anything in `src/`, `scripts/` or `.github/workflows/`, or adds a package | **Code** |
| Only changes docs, Jira or settings | **Not code** |

To tick a box, put an `x` between the brackets: `- [ ]` becomes `- [x]`, with
no spaces. After you create the pull request, you can also just click it.

**Then wait for the checks.** GitHub runs five:

| Check | It fails if... |
| --- | --- |
| `build-and-start` | The server doesn't build, or doesn't start |
| `notes` | Nothing was added to `docs/notes/` |
| `attribution` | A commit or the description credits an AI agent |
| `diagrams` | A diagram in `docs/architecture/` no longer matches the code in `src/`: a file is missing or drawn wrong, an import has no arrow, or a link goes nowhere. Ask Claude to run `data-flow-diagrams`. |
| `src-rules` | `src/` uses `console.log`, `console.info`, `console.debug` or `console.dir`, or `src/findings/` imports something outside itself |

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
| 2. Predict | Type `/learning-check catch-up GRAVITY-##` and answer the predict questions. Predict before you read the code, or there's nothing left to predict. | Claude Code |
| 3. Check the checks | All checks should have a green tick. If one is red, ask the author to fix it first. | Bottom of the **Conversation** tab |
| 4. Check the box | Changes `src/`, `scripts/`, `.github/workflows/` or `package.json`? **Code** should be ticked. Otherwise **Not code**. If it's wrong, ask. | "Type of change" |
| 5. Read what was checked | If "What was checked" is empty on a **Code** change, ask before you approve. Ask about anything risky in "Not checked". | The description |
| 6. Look at the changes | Read each file. To ask about a line, hover over it, click the blue **+** and write your question. | **Files changed** tab |
| 7. Finish the learning check | Type `/learning-check understand` and answer its questions on the code. Your record goes in `.learning/`, never in the pull request. | Claude Code |
| 8. Approve or ask for changes | Click **Review changes**. Pick **Approve**, **Request changes** (say what to fix) or **Comment** (questions only). Click **Submit review**. | Top right of **Files changed** |
| 9. Merge it | Only if you approved. Click **Merge pull request**, **Confirm merge**, then **Delete branch**. | Bottom of the **Conversation** tab |
| 10. Move the ticket to Done | Open the ticket and move it to **Done**. | Jira |
