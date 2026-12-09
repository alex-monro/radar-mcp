# Reporting a security problem

Found a security problem in Radar MCP? Please tell us privately, not in a
public issue. This repo is public, so anyone can read an issue, including
people who would use the problem before we've fixed it.

## How to report it

Use GitHub's private reporting
([how it works](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)):

1. Open the repo's page on GitHub.
2. Open the **Security and quality** tab. If you can't see it, it's in the
   **⋯** menu.
3. Click **Report a vulnerability**.
4. Say what the problem is, how to make it happen, and what it could harm.
5. Click **Submit report**. Only the maintainers can see it.

If there's no **Report a vulnerability** button, open an issue that says only
"I have a security problem to report privately". Put no details in it. The
maintainer will get in touch.

## What happens next

- Every report becomes a ticket. That ticket's first step is to add or update
  its row in [`docs/security.md`](docs/security.md).
- We tell you when it's fixed, and credit you if you'd like.

## Before you report

[`docs/security.md`](docs/security.md) lists every risk we already know of,
what we do about each one, and what each fix doesn't cover. If your problem
is there but the row is wrong or missing something, please still report it.

## Which versions

Radar MCP hasn't had a release yet. Report problems against the `main`
branch.
