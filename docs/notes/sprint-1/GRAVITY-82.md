# GRAVITY-82 · A growing list of security risks

**Date:** 2026-12-08

**What:** `docs/security.md` lists every known security risk, what we do about
it, and what each fix doesn't cover. `SECURITY.md` says how to report a problem
privately. The docs now say the agent sends what it reads to its AI company.
Each remaining fix has its own ticket.

**Why:** the tool opens pages an AI picks and sends their text back to the AI,
so much can go wrong. The team wants every risk, and every limit, written down
openly.

**New terms:** a sandbox is Chrome's wall between a web page and the rest of
the computer. Prompt injection is text on a page written to trick the AI into
doing something else.

## Decisions

- **Every fix says what it doesn't cover, and a fix that only makes a risk
  smaller is never called "stopped".** Why: AI can now be used to find and use
  security holes, so honesty about limits matters as much as the fixes.
- **Priority runs Critical, Very High, High, Medium, Low, Very Low, each with
  a written rule.** Why: it says how bad a risk is, not only when to fix it,
  and the rules stop it coming down to gut feel.
- **Status in `docs/security.md` describes `main`, not open pull requests.**
  Why: so the list never claims a fix that hasn't merged.
- **"Radar uploads nothing itself" replaces "uploads nothing".** Why: the agent
  sends what it reads, including scan results, to the company that runs its
  AI.
- **The skill, the `plan-build-review` step, the version pinning and the notes
  check moved to their own tickets (GRAVITY-84 to 87).** Why: they change
  skills, `package.json` or a workflow, so this docs ticket doesn't need
  `plan-build-review`.
- **Chrome's sandbox fix goes in its own ticket with the other browser
  settings (GRAVITY-88), not in GRAVITY-71.** Why: all four settings live in
  the same place in `src/scan/`.
