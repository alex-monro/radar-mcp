# GRAVITY-97 · Keep learning records out of this repo

**Date:** 2026-12-09

**What:** `.gitignore` now ignores `.learning/`. The README explains how to
clone the private learning records repo into that folder and check git
ignores it. `AGENTS.md` has a rule that records never go in this repo.

**Why:** every code ticket will run a learning check that writes records.
This repo is public, so the folder had to be ignored before anyone cloned
into it, or a record could be committed by mistake.

**New terms:** `.gitignore` is a file listing paths git should never track.

**Security:** this risk isn't in `docs/security.md` yet: a private learning
record committed to this public repo. The `.gitignore` line, the README check
and the `AGENTS.md` rule reduce it. They don't stop someone copying a record's
text into a note, commit or pull request by hand.

## Decisions

- **Clone the records repo inside this project, as `.learning/`.** Why: the
  agent's sandbox only lets it write inside the project folder. The team
  chose this over changing the sandbox settings.
