/*
  The shared core: plain data in, text out. Every word of a scan's reply is
  written here: the three templates (problems found, no problems found, and
  a scan that couldn't complete), with every Reason and Next step.

  This folder imports nothing outside itself: no MCP SDK, no Playwright, no
  axe-core, no Node built-ins, nothing from scan/ or tools/. Radar and Orbit
  will share this code, so it can't know what is using it. The types below are
  written by hand for that reason, and only mirror scan/'s.

  What the caller must pass: impact is minor, moderate, serious, critical or
  missing (anything else is shown as unrated), and a failure is a kind from
  ScanFailure. This file still writes control characters in the address and
  in locations as %-codes, so a caller that forgets to refuse them can't break
  the layout.
 */
import { RULE_WORDS } from "./rules.js";

// axe-core's node.target: one selector, or a list of them for frames and shadow DOM.
export type Target = (string | string[])[];

/*
  One problem as axe-core reports it. There is no help field on purpose:
  the page can write that, so it can't be read here even by mistake.
 */
export interface Violation {
  id: string;
  impact?: string | null;
  nodes: { target: Target }[];
}

// One rule from axe-core's own list, which the page can't touch.
export interface RuleInfo {
  ruleId: string;
  help: string;
}

// Why a scan couldn't complete: the same kinds as src/scan/'s ScanFailure.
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

// ScanFailure plus the two failures only this file can notice.
export type Failure = ScanFailure | { kind: "rule-not-on-list" } | { kind: "empty-rule-list" };

export type ScanOutcome =
  | { ok: true; url: string; violations: Violation[]; rules: RuleInfo[]; axeVersion?: string }
  | { ok: false; url: string; failure: ScanFailure };

// The reply's text, and whether it is a "couldn't complete" error.
export interface Reply {
  text: string;
  couldNotCheck: boolean;
}

// The fixed lines below are the user's own, word for word.
const HEADER = "RADAR scanned this site for accessibility issues.";

const CLEAN = [
  "No accessibility issues were detected by the automated checks.",
  "",
  "This does not mean the site is fully accessible. Manual review",
  "is still needed.",
  "",
  "ABOUT THIS SCAN",
  "",
  "Checks are powered by axe-core. Automated checks cover only part",
  "of accessibility. Results requiring manual review are not included",
  "in this report.",
];

// The ABOUT section for problems found, in two parts: the rule-link line goes between them.
const ABOUT_START = [
  "ABOUT THIS SCAN",
  "",
  "Findings and severity ratings come from axe-core's automated",
  "rules, including best-practice checks.",
  "Locations are CSS selectors copied from the scanned page.",
];
const ABOUT_END = [
  "",
  "Automated checks cover only part of accessibility. Results requiring",
  "manual review are not included in this report.",
];

const FAILED_HEADER = "RADAR couldn't complete the accessibility scan.";
const FAILED_END = "An incomplete scan does not mean there are no accessibility issues.";

const RULE_LINK = "More about each rule: https://dequeuniversity.com/rules/axe/";

// A middle dot with a space each side.
const DOT = " \u00b7 ";
const INDENT = "   ";
// The severity groups, worst first. Anything else goes in "unrated", last.
const SEVERITIES: readonly string[] = ["critical", "serious", "moderate", "minor"];
const MAX_LOCATIONS = 3;
const MAX_LOCATION_LENGTH = 100;
const MAX_ADDRESS_LENGTH = 200;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f\u0085\u2028\u2029]/g;

/*
  Writes each control character as its %-code, so text from the page or a
  caller can never start a new line of the reply. encodeURIComponent is a
  JavaScript global, not an import:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent
 */
function oneLine(text: string): string {
  return text.replace(CONTROL_CHARACTERS, encodeURIComponent);
}

// Keeps at most max characters, counted as code points, then " (cut)".
function cut(text: string, max: number): string {
  const characters = Array.from(text);
  return characters.length > max ? `${characters.slice(0, max).join("")} (cut)` : text;
}

function addressLine(url: string): string {
  return cut(oneLine(url), MAX_ADDRESS_LENGTH);
}

// A frame or shadow DOM path is shown in order, its parts joined with " | ".
function locationText(target: Target): string {
  return cut(oneLine(target.flat().join(" | ")), MAX_LOCATION_LENGTH);
}

// A problem found once, on the whole page: its one location is the html element.
function isPageLevel(violation: Violation): boolean {
  return violation.nodes.length === 1 && violation.nodes[0].target.flat().join(" | ") === "html";
}

// Plain comparison, not locale-aware, so the order is the same on every computer.
function byId(a: Violation, b: Violation): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/*
  Problems that aren't page-level first, most locations first, ties by rule
  id A to Z. Then page-level findings, by rule id A to Z.
 */
function compare(a: Violation, b: Violation): number {
  const pageLevel = Number(isPageLevel(a)) - Number(isPageLevel(b));
  if (pageLevel !== 0) return pageLevel;
  return b.nodes.length - a.nodes.length || byId(a, b);
}

/*
  The problems grouped by severity, worst first, then "unrated" for a missing
  or unknown impact. Only groups with problems. filter makes a copy, so the
  caller's list isn't sorted in place.
 */
function groupBySeverity(violations: readonly Violation[]): { severity: string; violations: Violation[] }[] {
  return [...SEVERITIES, "unrated"]
    .map((severity) => ({
      severity,
      violations: violations
        .filter((violation) =>
          severity === "unrated"
            ? !SEVERITIES.includes(violation.impact ?? "")
            : violation.impact === severity,
        )
        .sort(compare),
    }))
    .filter((group) => group.violations.length > 0);
}

// "Page-level finding", or how many were flagged, with the rule's own noun.
function countLine(violation: Violation): string {
  if (isPageLevel(violation)) return "Page-level finding";
  const words = RULE_WORDS.get(violation.id);
  const count = violation.nodes.length;
  const noun = count === 1 ? (words?.one ?? "location") : (words?.many ?? "locations");
  return `${count} ${noun} flagged`;
}

function locationLines(violation: Violation): string[] {
  const { nodes } = violation;
  if (nodes.length === 0) return [];
  const shown = nodes.slice(0, MAX_LOCATIONS).map((node) => locationText(node.target));
  const hidden = nodes.length - shown.length;
  const label = nodes.length === 1 ? "Location:" : hidden > 0 ? "Example locations:" : "Locations:";
  const more = hidden === 0 ? [] : [`${hidden} additional ${hidden === 1 ? "location" : "locations"} not shown.`];
  return [label, ...shown, ...more];
}

/*
  One problem: number and title, the count line with the rule id, the
  sentence (only for the 21 hand-written rules), then the locations. Parts
  are separated by one blank line, and an empty part is left out.
 */
function problemBlock(number: number, violation: Violation, rule: RuleInfo): string[] {
  const words = RULE_WORDS.get(violation.id);
  const parts = [
    [`${number}. ${words?.title ?? rule.help}`, INDENT + countLine(violation) + DOT + violation.id],
    (words?.sentence ?? []).map((line) => INDENT + line),
    locationLines(violation).map((line) => INDENT + line),
  ].filter((part) => part.length > 0);
  return parts.flatMap((part, index) => (index === 0 ? part : ["", ...part]));
}

// The link pattern for the rule help pages, from axe-core's own version.
function ruleLinkLine(axeVersion: unknown): string[] {
  const version = typeof axeVersion === "string" ? /^\d+\.\d+/.exec(axeVersion)?.[0] : undefined;
  return version === undefined ? [] : [`${RULE_LINK}${version}/<rule id>`];
}

// Problems found: the summary, then each group, then ABOUT THIS SCAN.
function problemsText(
  url: string,
  violations: readonly Violation[],
  rules: ReadonlyMap<string, RuleInfo>,
  axeVersion: unknown,
): string {
  const groups = groupBySeverity(violations);
  const lines = [
    HEADER,
    addressLine(url),
    "",
    violations.length === 1 ? "1 issue type found" : `${violations.length} issue types found`,
    groups.map((group) => `${group.violations.length} ${group.severity}`).join(DOT),
    "",
  ];
  let number = 0;
  for (const group of groups) {
    lines.push(group.severity.toUpperCase(), "");
    for (const violation of group.violations) {
      number += 1;
      // describeScan has already checked that every id is on the list.
      const rule = rules.get(violation.id) as RuleInfo;
      lines.push(...problemBlock(number, violation, rule), "");
    }
  }
  lines.push(...ABOUT_START, ...ruleLinkLine(axeVersion), ...ABOUT_END);
  return lines.join("\n");
}

// A status is shown only if it is a real HTTP status, and seconds only if positive.
function isStatus(value: unknown): boolean {
  return Number.isInteger(value) && (value as number) >= 100 && (value as number) <= 599;
}
function isSeconds(value: unknown): boolean {
  return Number.isInteger(value) && (value as number) > 0;
}

const SOMETHING_WENT_WRONG: [string, string] = [
  "Something went wrong while opening or checking the page.",
  "Check that the page opens in a browser, then scan again.",
];

/*
  The Reason and the Next step for each kind of failure. Any kind not listed,
  or none, or a number that isn't plain, gets the "something went wrong"
  words: still couldn't complete, never a pass.
 */
function failureWords(failure: Failure | undefined): [string, string] {
  switch (failure?.kind) {
    case "browser-not-started":
      return [
        "Google Chrome was not found or would not start.",
        "Check that Google Chrome is installed and opens, then scan again.",
      ];
    case "nothing-answered":
      return ["Nothing answered at this address.", "Start the dev server and scan again."];
    case "address-not-found":
      return [
        "The server name in this address could not be found.",
        "Check that the address is spelled right, then scan again.",
      ];
    case "certificate-not-trusted":
      return [
        "The browser did not trust the page's security certificate, so it did not open the page.",
        "If this is your own dev server, scan its http address instead.",
      ];
    case "too-many-redirects":
      return [
        "The page kept redirecting and never settled on one address.",
        "Check the page's redirects, then scan again.",
      ];
    case "download":
      return ["This address starts a file download instead of showing a page.", "Scan the address of a web page instead."];
    case "not-a-web-address":
      return [
        "The page sent the browser to an address that is not a web page, so it was not scanned.",
        "Check what the page does when it loads, such as a redirect, then scan again.",
      ];
    case "http-error":
      if (!isStatus(failure.status)) return SOMETHING_WENT_WRONG;
      return [
        `The page answered with an error (HTTP status ${String(failure.status)}).`,
        "Check that the address is right and the page opens in a browser, then scan again.",
      ];
    case "load-timeout":
      if (!isSeconds(failure.seconds)) return SOMETHING_WENT_WRONG;
      return [
        `The page did not finish loading within ${String(failure.seconds)} seconds.`,
        "Check that the page loads in a browser, then scan again.",
      ];
    case "scan-too-long":
      if (!isSeconds(failure.seconds)) return SOMETHING_WENT_WRONG;
      return [
        `The scan took longer than ${String(failure.seconds)} seconds, so it was stopped.`,
        "Check whether a script on the page keeps it busy, then scan again.",
      ];
    case "axe-failed":
      return [
        "The accessibility checker, axe-core, could not finish on this page.",
        "Check the browser console for errors on the page, then scan again.",
      ];
    case "result-not-trusted":
      return [
        "axe-core's results were not in the expected form, so they can't be trusted.",
        "Scan again. If it happens again, look for a script on the page that changes axe-core, or for hidden characters in element ids or class names.",
      ];
    case "rule-not-on-list":
      return [
        "axe-core's results named a rule it doesn't have, or the same rule twice, so they can't be trusted.",
        "Scan again. If it happens again, look for a script on the page that changes axe-core, or run npm ci and npm run build in the radar-mcp folder.",
      ];
    case "empty-rule-list":
      return [
        "axe-core's list of rules could not be read, so the results could not be matched.",
        "Run npm ci and npm run build in the radar-mcp folder, then scan again.",
      ];
    case "no-secure-connection":
      return [
        "The page did not answer with a secure (https) connection.",
        "If this is your own dev server, scan its http address instead.",
      ];
    default:
      return SOMETHING_WENT_WRONG;
  }
}

// The scan couldn't complete: always an error, never a pass.
function failed(url: string, failure: Failure | undefined): Reply {
  const [reason, nextStep] = failureWords(failure);
  const text = [FAILED_HEADER, addressLine(url), "", `Reason: ${reason}`, "", `Next step: ${nextStep}`, "", FAILED_END];
  return { text: text.join("\n"), couldNotCheck: true };
}

/*
  The whole reply for one scan. A scan that couldn't complete, an empty rule
  list, or a result that names a rule not on the list, or one rule twice,
  gives the couldn't-complete template. The no-problems template only comes
  from a scan that finished, with a rule list, and no violations.
 */
export function describeScan(outcome: ScanOutcome): Reply {
  if (!outcome.ok) return failed(outcome.url, outcome.failure);
  if (outcome.rules.length === 0) return failed(outcome.url, { kind: "empty-rule-list" });

  // A Map, so an id such as "constructor" can't match a built-in property.
  const rules = new Map(outcome.rules.map((rule) => [rule.ruleId, rule]));
  const seen = new Set<string>();
  for (const violation of outcome.violations) {
    if (!rules.has(violation.id) || seen.has(violation.id)) return failed(outcome.url, { kind: "rule-not-on-list" });
    seen.add(violation.id);
  }

  if (outcome.violations.length === 0) {
    return { text: [HEADER, addressLine(outcome.url), "", ...CLEAN].join("\n"), couldNotCheck: false };
  }
  return { text: problemsText(outcome.url, outcome.violations, rules, outcome.axeVersion), couldNotCheck: false };
}
