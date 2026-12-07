---
name: prior-art-check
description: Use before choosing or naming any library, API, option, version or pattern, and before writing by hand anything a package might already do, such as waiting around Playwright, managing a browser, reshaping axe-core results or checking tool input. Also use when someone asks what the standard or modern way to do something is.
---

# Prior art check

## Start here: you don't know

Assume everything you remember about libraries, APIs and versions is wrong or
out of date. They change all the time, and this project's packages change
often. Your memory is not a source.

So don't answer from memory. Research first, then report what you found, with
proof.

## How to research

Work these in order.

1. **Say the problem in one sentence.** Leave the solution out. Write "Wait
   until a page has finished loading before scanning it", not "add a retry
   loop".
2. **Read the project.** Check `package.json` for what is installed and which
   versions. Check `AGENTS.md` for anything ruled out. Search the code for
   something that already does this.
3. **Read the current docs.** Use the official docs or repo for the version in
   `package.json`. Not a blog post, and not memory.
4. **Find the exact thing.** Quote the API, option or command from the docs
   that solves the problem. If it isn't in the docs, treat it as not existing.
5. **If it means a new package,** check when it last released and that it works
   with the versions in `package.json`.

If you can't reach the network, stop and say so.

## Rules

- Never name a library, API, option or version without a link to where you
  read it.
- If you can't find something, say "I couldn't find it". Never guess.
- Keep what you checked apart from what you assumed.

## The report

The person reading it may be new to this. Teach as you go. Explain every term
in one plain sentence the first time it appears, and keep sentences short.

Use these sections, in this order.

**1. The problem.** The one sentence from step 1.

**2. What I found.** A few short paragraphs in plain words. What the standard
way is, how it works, and why it fits this project. Write it so the reader
could explain it to a teammate.

**3. Claims.** Every factual claim the report makes, one row each.

| Claim | Status | Source |
| --- | --- | --- |
| Playwright waits for an element before clicking it | Checked | [link](https://playwright.dev/docs/actionability), quote: "..." |
| The project uses Playwright 1.x | From the project | `package.json`, line ... |
| axe-core finds the same problems in installed Chrome as in Playwright's Chromium | Not checked | Not in the docs. Needs a test on both |

Status is one of:

- **Checked:** you read it in the source just now. Give the link and a short
  quote.
- **From the project:** you read it in this repo. Give the file and line.
- **Not checked:** you believe it but didn't confirm it. Say why.

**4. Recommendation.** One line. Then the strongest reason not to take it.

**5. To learn more.** One to three links worth reading next, each with one line
on what the reader will get from it.

Then stop and wait for a decision. Don't start building.
