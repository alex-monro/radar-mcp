import { chromium, errors } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
/*
  axe-core itself, loaded in Node, for its own rule list and version. The page
  can't touch this copy. https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#api-name-axegetrules
 */
import axe from "axe-core";
import * as z from "zod";

// One rule from axe-core's own list, read in Node, not from the page.
export type RuleInfo = { ruleId: string; help: string };

/*
  Why a scan couldn't complete: a kind, plus plain numbers where they help.
  No text from Playwright or the page. src/findings/ writes the words, and
  keeps its own copy of this type, which must list the same kinds.
 */
export type ScanFailure =
  | { kind: "browser-not-started" }
  | { kind: "nothing-answered" }
  | { kind: "address-not-found" }
  | { kind: "certificate-not-trusted" }
  | { kind: "too-many-redirects" }
  | { kind: "download" }
  | { kind: "not-a-web-address" }
  | { kind: "http-error"; status: number }
  | { kind: "load-timeout"; seconds: number }
  | { kind: "scan-too-long"; seconds: number }
  | { kind: "axe-failed" }
  | { kind: "result-not-trusted" }
  | { kind: "unknown" }
  | { kind: "no-secure-connection" };

/*
  A scan either finished on an http or https page, or it couldn't complete.
  A failure is a value, never an empty list, so it can't read as a pass.
  Violation is defined below, next to the schema it's built from.
 */
export type ScanResult =
  | { ok: true; url: string; violations: Violation[]; rules: RuleInfo[]; axeVersion: string }
  | { ok: false; url: string; failure: ScanFailure };

/*
  axe-core runs in the page's own JavaScript, so a page can hand back a fake
  result. These pieces keep a fake to plain one-line values, but can't stop a
  fake clean result. See docs/decisions.md (2026-12-07) and docs/security.md.
 */
// Text with no line breaks or other invisible characters: "#main" passes, "#a\nb" fails.
const NO_CONTROL_CHARACTERS = /^[^\u0000-\u001f\u007f\u0085\u2028\u2029]*$/;
// Any text the page wrote, so it can't fake the layout of the reply.
const pageText = z.string().regex(NO_CONTROL_CHARACTERS);
// A selector must have something in it.
const selector = pageText.min(1);
// A rule id: lowercase letters, digits and dashes. "image-alt" passes, "Image Alt" fails.
const RULE_ID = /^[a-z0-9-]+$/;
const IMPACTS = ["minor", "moderate", "serious", "critical"] as const;
// One selector, or a list of them for a frame or shadow DOM. A list can't be empty.
const targetPart = z.union([selector, z.array(selector).min(1)]);
const target = z.array(targetPart).min(1);
const nodeSchema = z.object({ target });
const violationSchema = z.object({
  id: z.string().regex(RULE_ID),
  impact: z.enum(IMPACTS).nullish(),
  // Checked, then ignored: the reply takes help text from axe-core's own list.
  help: pageText,
  nodes: z.array(nodeSchema),
});
const axeResultSchema = z.object({ violations: z.array(violationSchema) });
// Built from the schema above, so it stays next to it.
export type Violation = z.infer<typeof violationSchema>;

const TIMEOUT_SECONDS = 30;
const TIMEOUT_MS = TIMEOUT_SECONDS * 1000;
// The whole scan after Chrome starts: analyze() has no time limit of its own.
const SCAN_LIMIT_SECONDS = 60;
const SCAN_LIMIT_MS = SCAN_LIMIT_SECONDS * 1000;
// Any HTTP status from 400 up is an error page.
const FIRST_HTTP_ERROR_STATUS = 400;

// The first line of an error's message. Playwright adds a call log after it.
function firstLine(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.split("\n")[0].trim();
}

// Chrome's network error names, as Playwright puts them in page.goto's message.
const NET_FAILURES = new Map<string, ScanFailure>([
  ["ERR_CONNECTION_REFUSED", { kind: "nothing-answered" }],
  ["ERR_NAME_NOT_RESOLVED", { kind: "address-not-found" }],
  ["ERR_TOO_MANY_REDIRECTS", { kind: "too-many-redirects" }],
  ["ERR_UNSAFE_REDIRECT", { kind: "not-a-web-address" }],
  ["ERR_SSL_PROTOCOL_ERROR", { kind: "no-secure-connection" }],
]);

/*
  Chrome's error name: "page.goto: net::ERR_CONNECTION_REFUSED at http://x/"
  gives "ERR_CONNECTION_REFUSED". Anchored at the start, so an address later
  in the line, which a redirect can choose, can't fake one.
 */
const NET_ERROR_NAME = /^page\.goto: net::(ERR_[A-Z_]+)/;

/*
  Which kind of failure an error from opening the page is. Exported for
  scripts/scan.test.mjs. Anything not known is "unknown": still couldn't complete.
 */
export function failureOf(error: unknown): ScanFailure {
  // Playwright's one error class for this: https://playwright.dev/docs/api/class-timeouterror
  if (error instanceof errors.TimeoutError) return { kind: "load-timeout", seconds: TIMEOUT_SECONDS };
  const line = firstLine(error);
  if (line.startsWith("page.goto: Download is starting")) return { kind: "download" };
  const match = NET_ERROR_NAME.exec(line);
  if (match === null) return { kind: "unknown" };
  const name = match[1];
  if (name.startsWith("ERR_CERT_")) return { kind: "certificate-not-trusted" };
  return NET_FAILURES.get(name) ?? { kind: "unknown" };
}

// True only for http: and https: addresses.
function isWebAddress(address: string): boolean {
  try {
    const { protocol } = new URL(address);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

// axe-core's rule list, from the copy in Node, cut down to what the reply uses.
function readRuleList(): RuleInfo[] {
  return axe.getRules().map(({ ruleId, help }) => ({ ruleId, help }));
}

/*
  Open the address in the person's installed Google Chrome with a fresh,
  empty profile, run axe-core on it, and close the browser whatever happens.
  The browser starts here and nowhere else, so loading this file starts nothing.
 */
export async function scanPage(url: string): Promise<ScanResult> {
  let browser;
  try {
    /*
      No userDataDir: Playwright makes a temporary profile and deletes it
      on close. https://playwright.dev/docs/api/class-browsertype#browser-type-launch
     */
    browser = await chromium.launch({ channel: "chrome", timeout: TIMEOUT_MS });
  } catch {
    /*
      Nothing of the error is kept: its later lines suggest a Playwright
      install command that would overwrite the person's Chrome.
     */
    return { ok: false, url, failure: { kind: "browser-not-started" } };
  }

  // Set by the timer, so failedScan() can report any later failure as scan-too-long.
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    // Closing makes the waiting call reject. If close itself fails, there is nothing left to do.
    browser.close().catch(() => {});
  }, SCAN_LIMIT_MS);

  function failedScan(failure: ScanFailure): ScanResult {
    if (timedOut) return { ok: false, url, failure: { kind: "scan-too-long", seconds: SCAN_LIMIT_SECONDS } };
    return { ok: false, url, failure };
  }

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: "load", timeout: TIMEOUT_MS });

    /*
      Not through failedScan(), so a late timer still gives "HTTP error". Left as
      it was on purpose, because this change keeps behaviour the same, and
      GRAVITY-124 decides. Both replies are couldn't-complete.
     */
    if (response && response.status() >= FIRST_HTTP_ERROR_STATUS) {
      return { ok: false, url, failure: { kind: "http-error", status: response.status() } };
    }
    if (!isWebAddress(page.url())) return failedScan({ kind: "not-a-web-address" });

    let raw;
    try {
      raw = await new AxeBuilder({ page }).analyze();
    } catch {
      // The page can shape this error, so none of it is returned.
      return failedScan({ kind: "axe-failed" });
    }
    const parsed = axeResultSchema.safeParse(raw);
    if (!parsed.success) return failedScan({ kind: "result-not-trusted" });

    /*
      Playwright's address, not axe's, which the page can fake. A script on
      the page can also navigate between the check above and analyze.
     */
    const finalUrl = page.url();
    if (!isWebAddress(finalUrl)) return failedScan({ kind: "not-a-web-address" });

    // Read here, per scan, never when the file loads.
    const rules = readRuleList();
    return { ok: true, url: finalUrl, violations: parsed.data.violations, rules, axeVersion: axe.version };
  } catch (error) {
    return failedScan(failureOf(error));
  } finally {
    clearTimeout(timer);
    // The timer may already have closed it: nothing to do.
    await browser.close().catch(() => {});
  }
}
