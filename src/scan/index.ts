import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import * as z from "zod";

/*
  axe-core runs in the page's own JavaScript world, and AxeBuilder has no
  isolated-world option, so a page can replace window.axe and hand back a fake
  result. The schema below keeps a fake result to plain, quotable values, but
  a page can still fake a clean result for itself.
 */
const NO_CONTROL_CHARACTERS = /^[^\u0000-\u001f\u007f\u0085\u2028\u2029]*$/;
const axeResultSchema = z.object({
  violations: z.array(
    z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      impact: z.enum(["minor", "moderate", "serious", "critical"]).nullish(),
      help: z.string().regex(NO_CONTROL_CHARACTERS),
      nodes: z.array(z.object({ target: z.array(z.union([z.string(), z.array(z.string())])) })),
    }),
  ),
});
export type Violation = z.infer<typeof axeResultSchema>["violations"][number];

/*
  A scan either finished on an http or https page, or it couldn't run.
  "Couldn't run" is a value, never an empty list, so it can't read as a pass.
 */
export type ScanResult =
  | { ok: true; url: string; violations: Violation[] }
  | { ok: false; reason: string };

const TIMEOUT_MS = 30_000;
// The whole scan after Chrome starts: analyze() has no time limit of its own.
const SCAN_LIMIT_MS = 60_000;

// The first line of an error's message. Playwright adds a call log after it.
export function firstLine(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.split("\n")[0].trim();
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

function notWebAddress(address: string): ScanResult {
  return {
    ok: false,
    reason: `The page ended up at ${JSON.stringify(address)}, which is not an http or https address, so it was not scanned.`,
  };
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
  } catch (error) {
    /*
      Playwright's later lines suggest `npx playwright install chrome`, which
      overwrites the person's Chrome. Only the first line is kept, and it is
      dropped too if it carries that advice.
     */
    const detail = firstLine(error);
    const safeDetail = /playwright install/i.test(detail) ? "" : ` ${detail}`;
    return {
      ok: false,
      reason: `Google Chrome was not found or would not start. Install Google Chrome and scan again.${safeDetail}`,
    };
  }

  // Closing the browser makes whatever call is waiting reject.
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    browser.close().catch(() => {});
  }, SCAN_LIMIT_MS);
  const stopped = `The scan took longer than ${SCAN_LIMIT_MS / 1000} seconds, so it was stopped.`;
  const failed = (reason: string): ScanResult => ({ ok: false, reason: timedOut ? stopped : reason });

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: "load", timeout: TIMEOUT_MS });

    if (response && response.status() >= 400) {
      return { ok: false, reason: `The page answered with HTTP status ${response.status()}.` };
    }
    if (!isWebAddress(page.url())) return notWebAddress(page.url());

    let raw;
    try {
      raw = await new AxeBuilder({ page }).analyze();
    } catch {
      // The page can shape this error, so none of its text is returned.
      return failed("axe-core could not finish on this page.");
    }
    const parsed = axeResultSchema.safeParse(raw);
    if (!parsed.success) {
      return failed("axe-core's result was not in the expected shape, so it can't be trusted.");
    }

    /*
      Playwright's address, not axe's, which the page can fake. A script on
      the page can also navigate between the check above and analyze.
     */
    const finalUrl = page.url();
    if (!isWebAddress(finalUrl)) return notWebAddress(finalUrl);

    return { ok: true, url: finalUrl, violations: parsed.data.violations };
  } catch (error) {
    return failed(firstLine(error));
  } finally {
    clearTimeout(timer);
    await browser.close().catch(() => {});
  }
}
