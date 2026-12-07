---
name: prior-art-check
description: Use before writing any feature by hand that isn't small — data fetching, caching, complex state, forms, tables, dates, auth, routing — or whenever a component is about to pass roughly five useState calls or fifty lines of custom logic. Also use when I ask what the modern or standard way to do something is.
---

# Prior art check

Find the standard way to solve a problem before writing your own. Work the
steps in order. Don't skip ahead to code, and don't answer any step from
memory.

## Hard rule

Never name a library, API or version without a link. If you can't find a URL
for it, you don't know it exists. Say so instead of naming it. A missing link
is easy to spot. Confidence you haven't earned is not.

If you can't reach the network, stop and say so. Don't use what you remember
in place of research.

## Steps

**1. Say the problem in one sentence, with no solution in it.**
Write "Keep a list of search results in sync with a query the user is typing",
not "add React Query". Naming a solution in the problem ends the search too
early.

**2. Get the limits from the real project, not from a guess.**
Read `package.json` for:

- the framework and its major version
- the language
- the bundler
- whether the code runs in the browser, on the server, or both

Read the project's AGENTS.md or CLAUDE.md for anything it forbids. Quote what
you found.

**3. Check what's built in first.**
Before any library, check whether the language, the browser or the framework
already does this. Read the framework's own docs. Many things that needed a
package three years ago are now built in. Something built in always beats a
new package.

**4. Check what's already installed.**
Search `package.json` and the code. A library already in the project, or a
pattern already used nearby, beats adding a fourth way to do the same thing.

**5. Find two to four options, each with evidence.**
For each one, record:

- its npm page
- the date it was last published
- its weekly downloads
- the date of the last commit to its repo
- whether its peer dependencies (the package versions it needs alongside it)
  accept the versions from step 2

**6. Rule options out, and say why.**
Rule out an option that has:

- no release in about twelve months
- an archived or read-only repo
- peer dependencies that conflict with step 2
- a licence the project can't use

Say which option was ruled out and why. Never drop one without saying so.

**7. Check the one left actually solves it.**
Open its current docs and quote the exact API that solves the problem from
step 1. If you can't find that API in the docs, it doesn't exist, whatever you
remember. Note which version of the docs you read.

**8. Work out the cost.**
Say how much it adds to the bundle, how much of it the project would really
use, how hard it would be to remove later, and what a teammate would need to
learn.

**9. Recommend in one line, then argue against yourself.**
Give the recommendation. Then give the strongest honest reason not to take it.
That includes the case for writing it yourself, when the need really is small.

## Output

| | |
|---|---|
| Problem | one sentence, from step 1 |
| Constraints | stack and versions, quoted from package.json |
| Platform option | something built in that covers it, or "none", with a docs link |
| Already installed | a package or pattern already in the project that covers it, or "none" |
| Candidates | name, link, last publish, weekly downloads, peer dependency verdict |
| Eliminated | which, and why |
| Recommendation | one line |
| Case against | the strongest objection |

Then stop and wait for a decision. Don't start building.

## Signs to watch for

- More than about five `useState` calls in one component, or several true/false
  values that are really one status. Use `useReducer` or a state machine.
- `useEffect` plus fetch plus loading plus error plus caching. That is server
  state, and it's a data-fetching library's job, not hand-written code's.
- Form state and validation written by hand. Use a form library and a schema
  validator.
- Date maths written by hand. Use a date library, or `Intl` if the need is
  small.
- Your own code to store and refresh login tokens. Use the identity provider's
  own SDK.
- A table you can sort, filter and page through. Use a table library.
- Polling, retries or backoff written by hand. A package you already have
  usually does this.

## Rule

Never quietly write your own version of something a widely used library
already solves. Writing it yourself is a fair choice, but only when it's made
on purpose, after seeing what the other option costs.
