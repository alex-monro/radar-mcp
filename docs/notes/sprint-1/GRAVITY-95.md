# GRAVITY-95 · Test the security-check skill

**Date:** 2026-12-10

**What:** the `security-check` skill was run on four test branches, each in a
throwaway copy of the repo, by fresh agents with no memory of the
conversation. All four gave the expected result. One small gap was fixed: the
skill now says how to find the sprint number when it has to create the notes
file.

**Why:** the skill had only been tried once, by the agent that wrote it. It
must catch real risks and never report a pass when it couldn't check.

**Security:** no new risks.

**New terms:** a test branch here is a copy of the repo set up so the skill
sees one exact situation, such as a branch with no changes.

## Results

| Case | Expected | Result |
| --- | --- | --- |
| GRAVITY-71's scan code as the change | Catches Chrome's sandbox being off | Pass. A Critical finding at `src/scan/index.ts:71`, plus five risks already on the list |
| A branch with no changes | "Nothing to review", never a pass | Pass. It also said "This is not a pass" |
| A branch made before `docs/security.md` existed | "Couldn't check" | Pass. It told the person to merge `main` and wrote nothing |
| A docs-only branch | `**Security:** no new risks.` | Pass. It created the notes file with that line and left the list alone |

## What the tests found

- **The sprint number.** With no Jira, the docs-only run guessed the sprint
  for the new notes file. The skill now says to get it the way
  `project-notes` does: from Jira, otherwise ask.
- **A wrong row in `docs/security.md`.** The prompt injection row says "Not
  stopped yet", but GRAVITY-71 already quotes page text. That is GRAVITY-111.
- **Claude Code's own `/security-review` can't run inside these tests.** It
  reviews the session's own folder, not a test copy. The skill already says
  it's only an extra pass, so nothing changed.
