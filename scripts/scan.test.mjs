/*
   Tests for failureOf() in src/scan/, which turns an error from opening a
   page into a kind of failure. Dev only, never shipped. Run with `npm test`.

   Imports the built scan/ code, which loads Playwright but starts no browser.
   The error lines are the ones Playwright 1.65.1 and Google Chrome gave on
   2026-12-10. Uses Node's own test runner: https://nodejs.org/api/test.html
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { errors } from "playwright";
import { failureOf } from "../build/scan/index.js";

test("AC-30: a Playwright timeout is a load timeout of 30 seconds", () => {
  assert.deepEqual(failureOf(new errors.TimeoutError("page.goto: Timeout 30000ms exceeded.")), {
    kind: "load-timeout",
    seconds: 30,
  });
});

test("AC-30: Chrome's network errors each get their kind", () => {
  const cases = [
    ["page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:4399/", "nothing-answered"],
    ["page.goto: net::ERR_NAME_NOT_RESOLVED at http://nothing-here.invalid/", "address-not-found"],
    ["page.goto: net::ERR_CERT_AUTHORITY_INVALID at https://localhost:4301/", "certificate-not-trusted"],
    ["page.goto: net::ERR_CERT_DATE_INVALID at https://localhost:4301/", "certificate-not-trusted"],
    ["page.goto: net::ERR_TOO_MANY_REDIRECTS at http://localhost:4300/loop", "too-many-redirects"],
    ["page.goto: net::ERR_UNSAFE_REDIRECT at http://localhost:4302/", "not-a-web-address"],
    ["page.goto: net::ERR_SSL_PROTOCOL_ERROR at https://localhost:4303/", "no-secure-connection"],
    ["page.goto: Download is starting", "download"],
  ];
  for (const [line, kind] of cases) {
    assert.deepEqual(failureOf(new Error(`${line}\nCall log:\n  - navigating`)), { kind }, line);
  }
});

test("AC-30: anything else is unknown, and the match is anchored", () => {
  const cases = [
    new Error("page.goto: net::ERR_CONNECTION_RESET at http://localhost:4100/"),
    new Error("page.goto: net::ERR_FAILED at http://localhost:4100/net::ERR_CONNECTION_REFUSED"),
    "x",
    new Error("Target page, context or browser has been closed"),
    new Error("x page.goto: net::ERR_CONNECTION_REFUSED"),
  ];
  for (const error of cases) assert.deepEqual(failureOf(error), { kind: "unknown" }, String(error));
});
