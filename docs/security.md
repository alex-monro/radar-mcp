# Security

Every security risk we know of, what we do about it, and how far that goes.

Radar MCP opens a web address an AI agent gives it, in a real browser, and
sends what it finds back to the agent. A hostile page can try to steer the
agent, and a steered agent can choose where the browser goes. This list keeps
track of what can go wrong.

**Being open about limits matters as much as the fixes.** AI can now be used to
find and use security holes. So every row says plainly what its fix covers and
what it doesn't. A fix that only makes a risk smaller is never called
"stopped".

## How this list grows

- **Every code ticket checks this list.** The plan names the rows the change
  adds, changes or stops. The review checks that against the code. A new risk
  gets a row with all seven columns, an honest limit, and a source in
  [Sources](#sources).
- **Every security problem becomes a ticket, however it's found.** That covers
  a Dependabot alert, a private report, a reviewer, or anyone else. The
  ticket's first step is to add or update its row here.
- **Update the status of any row your change affects.** Status describes
  `main`, not open pull requests.
- **Keep the table sorted by priority.** Within a priority, put the most
  harmful risk first.

**Partly automatic.** At full depth, `/build` runs the `security-check` skill at
the plan and at the review, where a dedicated security reviewer agent checks
the change (GRAVITY-84, GRAVITY-85). At light depth, which can't touch the
browser, packages, scripts, workflows or `src/findings/`, the `reviewer` agent asks the
same questions. The pull request's "What was checked" table
has a Security row, but nothing fails a pull request that leaves it out.

## The columns

- **Priority** is how bad the risk is and how soon to deal with it. One of:
  - **Critical:** in the code today, and lets a page reach past the browser
    onto the computer.
  - **Very High:** in the code today, and lets a page harm the person's files
    or other machines, or turn the AI against them.
  - **High:** serious harm, but the fix is already being built, or it's cheap
    and could be lost any day.
  - **Medium:** must be fixed before the first public release on npm.
  - **Low:** leads to a wrong answer, wasted time or a local side effect, but
    not harm to the computer.
  - **Very Low:** already mostly stopped, or belongs to a feature that isn't
    built yet.
- **Risk** is what could go wrong, in plain words: who or what does it, and
  what it harms.
- **How we stop it** is the fix: the setting, code, check or rule that deals
  with the risk.
- **Status** is where `main` is today. One of: stopped, partly stopped, not
  stopped yet, not checked, can't be stopped. "Not checked" means we can't see
  whether the fix is on, and says who can. "Can't be stopped" means no fix of
  ours can close the risk, so the row says what we do to make it smaller.
- **How far the fix goes** is what the fix can do once it's built. One of:
  - **fully:** the fix closes the risk as described.
  - **partly:** it makes the risk harder or smaller, but doesn't close it.
  - **can't be stopped by us:** only the agent, Chrome or the person can.
- **What it covers and what it doesn't** is the honest limit of the fix.
  Every row needs one.
- **Where** is the test, check, file or ticket that does it.

## The list

| Priority | Risk | How we stop it | Status | How far the fix goes | What it covers and what it doesn't | Where |
| --- | --- | --- | --- | --- | --- | --- |
| Critical | Chrome runs with its sandbox off. The sandbox is Chrome's wall between a web page and your computer. Playwright turns it off unless asked not to, and the scan code from GRAVITY-71 doesn't ask. | Set `chromiumSandbox: true` when Chrome starts. | Not stopped yet | Fully | Turns Chrome's normal protection back on. Doesn't protect against a bug in Chrome nobody has fixed yet. For that we rely on the person keeping Chrome updated. | GRAVITY-88 |
| Very High | The AI is steered into scanning an internal address (your router, the company intranet, the cloud address `169.254.169.254`), or into sending data out inside an address such as `https://evil.example/?data=SECRET` | Scan only `localhost`, `127.0.0.1` and `[::1]`, enforced in the server with the URL parser. Any other address, and any redirect away from those, gets "couldn't check" and a pointer to the Radar site for live pages. | Not stopped yet | Fully, for addresses off your computer | Decided on 2026-12-10: live pages go to the Radar site, not this tool. Stops a scan opening your router, the intranet, the cloud address or an attacker's address. Doesn't stop the AI scanning another service on your own computer, such as a database admin page on another port. A page on your localhost can still reach anything, because it's your own code. | GRAVITY-89 |
| Very High | A page hides instructions in its text to trick the AI (prompt injection) | Keep page text on its own lines, cut it short, refuse control characters, and say it was copied from the page. Take each problem's help text from axe-core's own rule list, read in Node, not from the page. Accept only rule ids on that list. Cap the length of selectors. | Partly stopped | Partly | GRAVITY-71 quoted selectors and the address. GRAVITY-74 takes each problem's title and sentence from Radar's own approved words, or its help text from axe-core's own rule list read in Node, so the page writes none of that text. It accepts only rule ids on that list, each once, and otherwise says the scan couldn't complete. It refuses selectors containing line breaks and the other control characters it lists (U+0000 to U+001F, U+007F, U+0085, U+2028, U+2029), so a selector can't start a new line of the reply, and cuts each location to at most 100 characters. Selectors are no longer quoted, for readability: each sits on its own line, and the ABOUT THIS SCAN section says locations are CSS selectors copied from the scanned page. Selectors are still written by the page: ids and class names have no length limit in axe-core, and attribute values under 31 characters, alt text included, can appear in one. So up to 100 characters of page text per location still reach the AI, unquoted, where they can read like plain sentences. Invisible characters the check doesn't list, such as right-to-left controls and zero-width spaces, pass through. The address is cut at 200 characters and control characters in it are written as %-codes, but after a redirect the page chooses it. Playwright's error text no longer reaches the reply. Nobody knows a complete fix for prompt injection (OWASP). The last line of defence is the agent asking the person before risky actions. | `src/scan/index.ts`, `src/findings/`, GRAVITY-74, GRAVITY-113: what's left of page text reaching the AI unquoted |
| Very High | A page attacks the computer through downloads, permissions or background scripts | Turn downloads off (`acceptDownloads: false`, which defaults to on). Grant no permissions, such as camera or location. Block service workers (`serviceWorkers: 'block'`). | Not stopped yet | Fully, for those three paths | Covers only downloads, permissions and service workers. Other attacks on the browser are covered by the sandbox row. | GRAVITY-88 |
| High | The scan sees your logged-in browser, with your cookies and accounts | Start a fresh, empty browser profile for every scan, never your own. Playwright makes a temporary profile and deletes it when the browser closes. Test that no cookies come through. | Stopped | Fully | Covers your own Chrome's cookies, saved logins and extensions. Doesn't cover a local site that logs you in by itself, or a dev server that trusts any request from your own computer. | GRAVITY-71 |
| High | A page sends the AI to a bad address, or redirects to a file on your computer | Only open `http` and `https` addresses. After the page loads, check where it really ended up. If that isn't `http` or `https`, return "Couldn't check". | Stopped | Fully | Covers `file:`, `javascript:`, `data:` and other non-web addresses, both at the start and after redirects. Doesn't decide which web addresses are safe. That's the "internal address" row above. | GRAVITY-71 |
| High | A password or key gets committed to the repo. The repo is public, so anyone can read it the moment it's pushed. | GitHub secret scanning and push protection block it. | Not checked: Alex to confirm it's on | Partly | Catches the kinds of key GitHub knows how to spot. A password in a format of our own can still get through. Only repo admins can see whether it's on. On 2026-12-08 Mike, who has push rights but not admin, got no answer from GitHub's settings API. Back to Very Low once Alex confirms. | GitHub settings, GRAVITY-83 |
| High | A private learning record, or text copied from one, ends up in this public repo, where anyone can read it | `.gitignore` ignores `.learning/`, the folder the records are cloned into. The README has a `git check-ignore .learning` step after cloning. An `AGENTS.md` rule says records and their contents never go in this repo. | Partly stopped | Partly | Covers committing the folder by mistake with `git add`. Doesn't cover pasting a record's text into a note, commit or pull request by hand, or forcing it in with `git add -f`. Nothing checks for that yet. | `.gitignore`, README section 3, `AGENTS.md` (GRAVITY-97) |
| High | Someone finds a security hole and has no private way to tell us, so they post it in a public issue where attackers read it before we've fixed it | `SECURITY.md` says how to report privately. Alex turns on GitHub's private vulnerability reporting, which only admins can. | Not stopped yet | Partly | Gives people a private way to report. Doesn't make them use it, and doesn't fix the hole: every report still becomes a ticket and a row here. The repo is public, so anyone can read the code and look for holes. | `SECURITY.md` (GRAVITY-82), GRAVITY-83 |
| High | Someone takes our package name on npm before we do | Claim `radar-mcp` on npm early. It was unclaimed on 2026-12-08. | Not stopped yet | Partly | Stops someone taking our exact name. Doesn't stop lookalike names such as `radar-mcp-server`. | GRAVITY-90 |
| High | Someone publishes a fake version of our package with a stolen npm token | Publish only from GitHub Actions with npm trusted publishing. Turn on "Require two-factor authentication and disallow tokens". Provenance, a signed record of which commit built the package, then comes automatically. | Not stopped yet | Fully, for stolen tokens | There's no long-lived token left to steal. Doesn't stop bad code that gets reviewed and merged into `main`. | GRAVITY-91 |
| Medium | A new risk gets into the code and nobody writes it down, so this list goes out of date | At full depth, `build` runs the `security-check` skill at the plan and at the review, with its own security reviewer agent. At light depth, the `reviewer` agent asks the same questions. Every route a risk comes in by leads to a ticket and a row (see [How this list grows](#how-this-list-grows)). Each pull request's "What was checked" table has a Security row. | Partly stopped | Partly | Covers risks found while building, and those reported by Dependabot, a person or a reviewer. Doesn't catch a risk nobody notices. Nothing checks that the Security row is there or right: that's the human reviewer's job. Since 2026-12-16, small changes get one combined reviewer and no check at the plan. | GRAVITY-84, GRAVITY-85 |
| Medium | People who install our package get package versions we never tested | Pin our packages to the exact versions we tested. Also ship `npm-shrinkwrap.json`, a lockfile that npm publishes with the package. Pinning only `package.json` fixes our own packages, but the packages they depend on can still change. `package-lock.json` is not used by people who install us. Dependabot tells us when a safer version comes out. | Not stopped yet | Fully, for surprise updates | People get exactly the versions we tested. If one of those has a flaw, they get the flaw too until we release again. npm advises against shrinkwrap for libraries, but it fits a tool people install and run, like ours. Since GRAVITY-74, `axe-core` and `@axe-core/playwright` are pinned exactly to 4.14.1. Everything else, including the packages those two depend on, can still change until the rest of this fix ships. | GRAVITY-86 |
| Medium | A package we use has a known security hole | Dependabot alerts warn us. | Not stopped yet | Partly | Covers holes that are already known and reported. An alert doesn't fix anything: a person has to update and release. Unknown holes aren't covered. | GRAVITY-83 |
| Medium | Our GitHub checks are attacked through a changed Action or an over-powered token | Pin every Action to a full commit SHA (today all use tags like `@v7`). Set `permissions: contents: read` in every workflow (none do today). Keep using `pull_request`, never `pull_request_target`. | Partly stopped | Fully, for those paths | The trigger is already right. Doesn't protect against a GitHub account with merge rights being taken over. | `.github/workflows/`, GRAVITY-92 |
| Medium | Page text reaches the company that runs the AI | Can't be stopped, because the agent has to read the result. Say so honestly in the docs instead of "nothing is uploaded". Send as little as we can: never return axe-core's `html` field or the page's text. Make screenshots opt-in when they arrive. | Can't be stopped | Can't be stopped by us | Sending less cuts what leaves the computer, but every result is about the page, and it all goes to the AI's company. Since GRAVITY-74 the reply carries rule ids, impact, selectors and the address from the page. Titles, sentences and help text come from Radar or axe-core's own list. axe-core's `html` and `failureSummary` fields are never returned, and neither is Playwright's error text, which can hold an address the page chose. | GRAVITY-82 |
| Low | A page fakes a clean result. axe-core runs inside the page, so the page can replace it and report "no problems". | Run axe-core in an "isolated world": a separate copy of JavaScript that sees the page's elements but none of the page's scripts. `@axe-core/playwright` doesn't offer this, so we build it with Chrome's DevTools Protocol. | Not stopped yet | Partly | Stops the page's scripts swapping or changing axe-core. Doesn't stop a page changing its own elements while it's scanned, for example hiding problems. It's more of our own code to keep secure. | GRAVITY-93 |
| Low | A page or many scans use up the computer: a page that never finishes, a huge page, huge output, many scans at once | A time limit on each scan. A limit on how many scans run at once. A cap on output size. The MCP spec says servers must rate limit tool calls. | Partly stopped | Fully | GRAVITY-71 adds a 60-second time limit. GRAVITY-74 shows at most three locations per problem, each cut to at most 100 characters and shown one per line, and one problem per axe-core rule. The limit on scans at once and an overall output cap don't exist yet, and axe-core's result isn't limited in size before it's checked. Protects the person's own computer, nothing beyond that. | GRAVITY-71, GRAVITY-74, GRAVITY-94 |
| Low | A scan changes things on your dev server | Can't be stopped by us. Say so in the docs. Every scan uses a fresh profile, so it's never logged in. | Can't be stopped | Can't be stopped by us | A scan loads the page and runs its scripts. If loading `/logout` or `/reset-db` changes something, the scan changes it too. The fresh profile limits the harm to what a logged-out visitor can do. | GRAVITY-82 |
| Very Low | Something prints to the output the server uses to talk to the agent, and the server breaks | The `src-rules` check fails any pull request that does it. | Partly stopped | Partly | Catches `console.log`, `console.info`, `console.debug` and `console.dir` in `src/`. Doesn't catch `process.stdout.write`, or a package we use printing to stdout. | `scripts/check-src.sh` |
| Very Low | An agent follows a bad instruction in a ticket, or pushes code | Ticket text is untrusted input. Agents never push. A check rejects agent attribution in git history. | Partly stopped | Partly | These are rules in `AGENTS.md`. Only the attribution rule is enforced by code. The rest rely on the agent and the person. | `AGENTS.md`, `scripts/check-attribution.sh` |
| Very Low | Features after V1 bring new risks: the keyboard test pressing "Delete" or "Pay", a local results viewer open to other websites through DNS rebinding, requests to support logins | Each of those tickets adds its rows here before it's built. | Not stopped yet | Partly | A process step, not code. It works only if the ticket is written with it. | Each future ticket |

Scans open `localhost` only. Scanning your own local site is the whole point
of the tool, and a live page belongs on the Radar site. The risk left is
opening a local address the person didn't mean to.

## Sources

- Playwright's `chromiumSandbox` defaults to off:
  [launch options](https://playwright.dev/docs/api/class-browsertype#browser-type-launch).
  Confirmed in Playwright 1.65.1's own code, which adds `--no-sandbox` unless
  it's `true`.
- `acceptDownloads` defaults to on, and `serviceWorkers` defaults to "allow":
  [newContext options](https://playwright.dev/docs/api/class-browser#browser-new-context).
- Request interception misses service workers, and WebSockets need
  `routeWebSocket`:
  [BrowserContext.route](https://playwright.dev/docs/api/class-browsercontext#browser-context-route).
- Servers must rate limit tools and clean their output, and tool annotations
  are untrusted:
  [MCP tools spec](https://modelcontextprotocol.io/specification/latest/server/tools).
- Blocking private addresses, DNS rebinding, and not writing our own address
  checks:
  [MCP security best practices](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices).
- No complete fix for prompt injection:
  [OWASP LLM01](https://genai.owasp.org/llmrisk/llm01-prompt-injection/).
- Running axe-core in an isolated world: prior art in
  [iris #501](https://github.com/frankbria/iris/pull/501) and
  [browser-valet #43](https://github.com/ThilinaTLM/browser-valet/pull/43).
  These are other projects, not official docs.
- axe-core's rule list and help text load in Node: tested on 2026-12-08 with
  [`axe.getRules()`](https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#api-name-axegetrules)
  in axe-core 4.14.1, which returned 105 rules.
- `npm-shrinkwrap.json` is published with the package, and npm advises against
  it for libraries:
  [npm docs](https://docs.npmjs.com/cli/v11/configuring-npm/npm-shrinkwrap-json).
- Trusted publishing, automatic provenance, and "disallow tokens":
  [npm trusted publishers](https://docs.npmjs.com/trusted-publishers).
- Pin Actions to commit SHAs, keep token permissions minimal, and avoid
  `pull_request_target`:
  [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use).
- `.gitignore` only affects untracked files, and `git add -f` adds an ignored
  file anyway: [gitignore](https://git-scm.com/docs/gitignore) and
  [git add](https://git-scm.com/docs/git-add).
- Running axe-core in an isolated world uses Chrome's
  [DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/).
- Dependabot alerts warn of known holes in packages we use:
  [about Dependabot alerts](https://docs.github.com/en/code-security/dependabot/dependabot-alerts/about-dependabot-alerts).
- Secret scanning and push protection:
  [about secret scanning](https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning)
  and [about push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection).
- GitHub only shows a repo's security settings to admins: checked on
  2026-12-08. For a user with push rights but not admin,
  `gh api repos/alex-monro/radar-mcp` returned no `security_and_analysis`.
- Not checked yet: whether Chrome skips a proxy for localhost by default (the
  Chromium docs page returned an error), and whether Chrome's
  [Local Network Access](https://developer.chrome.com/blog/local-network-access)
  rules apply to automated scans.
