# GRAVITY-125 · Match learning-check to the grouped records layout

**Date:** 2026-12-12

**What:** the `learning-check` skill now writes the records layout the
private records repo uses today. Person pages are grouped by project, Review
next has a From column and holds only Wrong or Partly, there is a "What
you've reviewed" list, and records have a header table and a four-part Study
next. A new `/learning-check check-up GRAVITY-##` goes over one ticket again.

**Why:** the shared records layout changed from the other project, so this
repo's skill would have written pages in the old shape.

## Decisions

- A Right takes a concept off Review next, and `check-up` asks again. See
  [decisions.md](../../decisions.md).
