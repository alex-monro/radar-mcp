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
  A finished scan also carries axe-core's rule list and version as raw data.
  Violation is defined below, next to the schema it's built from.
 */
export type ScanResult =
  | { ok: true; url: string; violations: Violation[]; rules: RuleInfo[]; axeVersion: string }
  | { ok: false; url: string; failure: ScanFailure };

/*
  axe-core runs in the page's own JavaScript world, and AxeBuilder has no
  isolated-world option, so a page can replace window.axe and hand back a fake
  result. The schema below keeps a fake result to plain values on one line
  each, but a page can still fake a clean result for itself.
 */
const NO_CONTROL_CHARACTERS = /^[^\u0000-\u001f\u007f\u0085\u2028\u2029]*$/;
/*
  Any text the page wrote: no line breaks or other control characters, so it
  can't fake the layout of the reply. Used for the help text and for every
  selector string, nested ones too.
 */
const pageText = z.string().regex(NO_CONTROL_CHARACTERS);
// A selector, and every list of them, must have something in it.
const selector = pageText.min(1);
const axeResultSchema = z.object({
  violations: z.array(
    z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      impact: z.enum(["minor", "moderate", "serious", "critical"]).nullish(),
      // Checked, then ignored: the reply takes help text from axe-core's own list.
      help: pageText,
      nodes: z.array(z.object({ target: z.array(z.union([selector, z.array(selector).min(1)])).min(1) })),
    }),
  ),
});
// Built from the schema above, so it stays next to it.
export type Violation = z.infer<typeof axeResultSchema>["violations"][number];

const TIMEOUT_MS = 30_000;
// The whole scan after Chrome starts: analyze() has no time limit of its own.
const SCAN_LIMIT_MS = 60_000;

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
  Which kind of failure an error from opening the page is. Exported for
  scripts/scan.test.mjs. Playwright has one error class for this,
  errors.TimeoutError (https://playwright.dev/docs/api/class-timeouterror).
  Network errors come only as Chrome's net::ERR_ name at the start of the
  message, so the match is anchored there: an address later in the line,
  which a redirect can choose, can't fake one. Anything else is "unknown",
  which still says the scan couldn't complete.
 */
export function failureOf(error: unknown): ScanFailure {
  if (error instanceof errors.TimeoutError) return { kind: "load-timeout", seconds: TIMEOUT_MS / 1000 };
  const line = firstLine(error);
  if (line.startsWith("page.goto: Download is starting")) return { kind: "download" };
  const name = /^page\.goto: net::(ERR_[A-Z_]+)/.exec(line)?.[1];
  if (name === undefined) return { kind: "unknown" };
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

  // Closing the browser makes whatever call is waiting reject.
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    browser.close().catch(() => {});
  }, SCAN_LIMIT_MS);
  const failed = (failure: ScanFailure): ScanResult => ({
    ok: false,
    url,
    failure: timedOut ? { kind: "scan-too-long", seconds: SCAN_LIMIT_MS / 1000 } : failure,
  });

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: "load", timeout: TIMEOUT_MS });

    if (response && response.status() >= 400) {
      return { ok: false, url, failure: { kind: "http-error", status: response.status() } };
    }
    if (!isWebAddress(page.url())) return failed({ kind: "not-a-web-address" });

    let raw;
    try {
      raw = await new AxeBuilder({ page }).analyze();
    } catch {
      // The page can shape this error, so none of it is returned.
      return failed({ kind: "axe-failed" });
    }
    const parsed = axeResultSchema.safeParse(raw);
    if (!parsed.success) return failed({ kind: "result-not-trusted" });

    /*
      Playwright's address, not axe's, which the page can fake. A script on
      the page can also navigate between the check above and analyze.
     */
    const finalUrl = page.url();
    if (!isWebAddress(finalUrl)) return failed({ kind: "not-a-web-address" });

    /*
      axe-core's rule list and version, from the copy loaded in Node, cut down
      to what the reply uses. Read here, per scan, never when the file loads.
     */
    const rules = axe.getRules().map(({ ruleId, help }) => ({ ruleId, help }));
    return { ok: true, url: finalUrl, violations: parsed.data.violations, rules, axeVersion: axe.version };
  } catch (error) {
    return failed(failureOf(error));
  } finally {
    clearTimeout(timer);
    await browser.close().catch(() => {});
  }
}
