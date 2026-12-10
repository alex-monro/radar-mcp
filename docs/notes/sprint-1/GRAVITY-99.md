# GRAVITY-99 · Add the learning-check skill

**Date:** 2026-12-09

**What:** a new `learning-check` skill. Before the code is written, the person
predicts what it will do. After, they answer questions on the real code. The
skill keeps a private record of both, and updates their concepts, the records
table and the code map.

**Why:** the team must understand the code the AI writes, not just ship it.

**Security:** no row changes. The skill writes only inside `.learning/`, and
stops if that folder is missing or not ignored by git. That supports the row
"A private learning record, or text copied from one, ends up in this public
repo" (GRAVITY-104).

## Decisions

- **Two commands: `predict` and `understand`.** Why: the two parts happen at
  different times, with the coding in between, so the record is saved after
  the first part and finished in the second.
- **Code questions count toward a person's concepts.** Why: they have no
  "how sure" rating, so the help needed stands in: alone is ✅, with a hint
  is 🟡, explained is ❌.
