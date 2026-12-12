# GRAVITY-123 · Rewrite the hard-to-read code in src/

**Date:** 2026-12-12

**What:** the code in `src/scan/`, `src/findings/` and
`src/tools/placeholder-scan.ts` now follows "Writing code" in
`CONTRIBUTING.md`: plain `if`s and loops instead of shorthand, clear names,
named constants, no casts, and comments that say why in 3 lines or fewer.
What the tool does and says is unchanged, byte for byte. `src/findings/`, the
shared core, changed, so its maintainer reviews it.

**Why:** the old code was short and clever, so anyone new could read the
syntax but not follow it, or change it safely.

**Security:** no new risks.

**New terms:** a byte-for-byte comparison runs the same inputs through the
old and new code and checks the replies are exactly the same.

## Decisions

- A one-line comment may use `//`. See [decisions.md](../../decisions.md).
- An HTTP error still skips the "took too long" check, as before, so the
  reply doesn't change. A follow-up ticket decides whether it should.
