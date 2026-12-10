# GRAVITY-104 · List the learning-records leak as a security risk

**Date:** 2026-12-09

**What:** `docs/security.md` has a new High row: a private learning record,
or text from one, ends up in this public repo.

**Why:** every known risk needs a row. GRAVITY-97 made this risk smaller, but
it wasn't written down.

**Security:** adds the row "A private learning record, or text copied from
one, ends up in this public repo", Partly stopped. The `.gitignore` line
doesn't cover text pasted in by hand, or `git add -f`.
