# GRAVITY-110 · Make learning-check write the records as they now are

**Date:** 2026-12-10

**What:** the `learning-check` skill now writes the private learning records in
their new layout. The code map gets a **Not asked** mark. Each person's page
gets a **Next up** box that's rewritten after every record. Records are named
after the ticket and the person. Their answers are labelled apart from the
correct ones.

**Why:** the records were hard to read and spread over too many pages, and the
map's **—** meant two different things. The records were changed first, so the
skill had to catch up.

## Decisions

- **Every record is named `<KEY-##>-<name>.md`, the builder's too.** Why: with
  only catch-up records carrying a name, you couldn't tell whose a file was.
- **A person's answers and the correct answers are labelled apart.** Why:
  readers couldn't tell which words were the person's and which were the
  right answer.
