/*
  The shared core: plain data in, reply text out. It imports nothing outside
  this folder, so Radar and Orbit can share it (AGENTS.md, "Where code goes").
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
// The severity groups, worst first. A caller may pass any impact: one not listed here is shown as unrated.
const SEVERITIES: readonly string[] = ["critical", "serious", "moderate", "minor"];
// The group for a missing impact, or one not on SEVERITIES. It always comes last.
const UNRATED = "unrated";
const MAX_LOCATIONS = 3;
const MAX_LOCATION_LENGTH = 100;
const MAX_ADDRESS_LENGTH = 200;
// A location inside a frame or shadow DOM has one selector per step; this keeps the steps apart.
const TARGET_SEPARATOR = " | ";
// The one location of a problem found on the whole page.
const PAGE_LEVEL_TARGET = "html";
// HTTP statuses run from 100 to 599. Anything else isn't shown.
const LOWEST_HTTP_STATUS = 100;
const HIGHEST_HTTP_STATUS = 599;
/*
  Line breaks and other invisible characters, like "\n" or "\u2028". Escaped
  here even if the caller forgot to refuse them. The g flag is needed: replace
  changes every match, not just the first.
 */
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f\u0085\u2028\u2029]/g;
// The major and minor version at the start: "4.14.1" gives "4.14". Anything after it is dropped.
const MAJOR_MINOR_VERSION = /^\d+\.\d+/;

/*
  Writes each control character as its %-code, so "\n" becomes "%0A" and text
  can never start a new line of the reply. encodeURIComponent is a global:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent
 */
function escapeControlCharacters(text: string): string {
  return text.replace(CONTROL_CHARACTERS, (character) => encodeURIComponent(character));
}

// Counted in code points, so an emoji is never split in half.
function shortenTo(text: string, maxCodePoints: number): string {
  const characters = Array.from(text);
  if (characters.length <= maxCodePoints) return text;
  return `${characters.slice(0, maxCodePoints).join("")} (cut)`;
}

function addressLine(url: string): string {
  return shortenTo(escapeControlCharacters(url), MAX_ADDRESS_LENGTH);
}

function locationText(target: Target): string {
  const parts = target.flat();
  const joined = parts.join(TARGET_SEPARATOR);
  const escaped = escapeControlCharacters(joined);
  return shortenTo(escaped, MAX_LOCATION_LENGTH);
}

// A problem found once, on the whole page: its one location is the html element.
function isPageLevel(violation: Violation): boolean {
  if (violation.nodes.length !== 1) return false;
  const parts = violation.nodes[0].target.flat();
  const joined = parts.join(TARGET_SEPARATOR);
  return joined === PAGE_LEVEL_TARGET;
}

// Plain comparison, not locale-aware, so the order is the same on every computer.
function compareRuleIds(a: Violation, b: Violation): number {
  if (a.id < b.id) return -1;
  if (a.id > b.id) return 1;
  return 0;
}

// Problems that aren't page-level first, most locations first, then by rule id.
function compareProblems(a: Violation, b: Violation): number {
  if (isPageLevel(a) && !isPageLevel(b)) return 1;
  if (isPageLevel(b) && !isPageLevel(a)) return -1;
  const moreLocationsFirst = b.nodes.length - a.nodes.length;
  if (moreLocationsFirst !== 0) return moreLocationsFirst;
  return compareRuleIds(a, b);
}

// The typeof check stops a number or an object from a faked result reaching includes.
function severityOf(violation: Violation): string {
  const impact = violation.impact;
  if (typeof impact === "string" && SEVERITIES.includes(impact)) return impact;
  return UNRATED;
}

interface SeverityGroup {
  severity: string;
  violations: Violation[];
}

// Only groups with problems, worst first, then unrated.
function groupBySeverity(violations: readonly Violation[]): SeverityGroup[] {
  const groups: SeverityGroup[] = [];
  for (const severity of [...SEVERITIES, UNRATED]) {
    // filter makes a copy, so the caller's list isn't sorted in place.
    const inGroup = violations.filter((violation) => severityOf(violation) === severity);
    inGroup.sort(compareProblems);
    if (inGroup.length > 0) groups.push({ severity, violations: inGroup });
  }
  return groups;
}

// The rule's own noun reads better than "location", e.g. "3 images flagged".
function countLine(violation: Violation): string {
  if (isPageLevel(violation)) return "Page-level finding";
  let singular = "location";
  let plural = "locations";
  const words = RULE_WORDS.get(violation.id);
  if (words !== undefined) {
    singular = words.one;
    plural = words.many;
  }
  const count = violation.nodes.length;
  const noun = count === 1 ? singular : plural;
  return `${count} ${noun} flagged`;
}

function locationLines(violation: Violation): string[] {
  const nodes = violation.nodes;
  if (nodes.length === 0) return [];
  const shown = nodes.slice(0, MAX_LOCATIONS).map((node) => locationText(node.target));
  const hidden = nodes.length - shown.length;

  let label;
  if (nodes.length === 1) {
    label = "Location:";
  } else if (hidden > 0) {
    label = "Example locations:";
  } else {
    label = "Locations:";
  }

  const lines = [label, ...shown];
  if (hidden > 0) {
    const noun = hidden === 1 ? "location" : "locations";
    lines.push(`${hidden} additional ${noun} not shown.`);
  }
  return lines;
}

/*
  One problem: number and title, the count line with the rule id, the
  sentence (only for the 21 hand-written rules), then the locations.
 */
function problemBlock(number: number, violation: Violation, help: string): string[] {
  let title = help;
  let sentence: readonly string[] = [];
  const words = RULE_WORDS.get(violation.id);
  if (words !== undefined) {
    title = words.title;
    sentence = words.sentence;
  }

  const heading = [`${number}. ${title}`, INDENT + countLine(violation) + DOT + violation.id];
  const sentenceLines = sentence.map((line) => INDENT + line);
  const locations = locationLines(violation).map((line) => INDENT + line);

  // Skipping empty parts stops two blank lines in a row when a rule has no sentence.
  const lines: string[] = [];
  for (const part of [heading, sentenceLines, locations]) {
    if (part.length === 0) continue;
    if (lines.length > 0) lines.push("");
    lines.push(...part);
  }
  return lines;
}

// The link pattern for the rule help pages, from axe-core's own version. Text after the version can't reach the reply.
function ruleLinkLine(axeVersion: unknown): string[] {
  if (typeof axeVersion !== "string") return [];
  const match = MAJOR_MINOR_VERSION.exec(axeVersion);
  if (match === null) return [];
  return [`${RULE_LINK}${match[0]}/<rule id>`];
}

// Problems found: the summary, then each group, then ABOUT THIS SCAN.
function problemsText(
  url: string,
  violations: readonly Violation[],
  rules: ReadonlyMap<string, RuleInfo>,
  axeVersion: unknown,
): Reply {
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
      /*
        describeScan has already checked every id, so this can't happen. It is
        here instead of a cast, and if it ever runs it is couldn't-complete.
       */
      const rule = rules.get(violation.id);
      if (rule === undefined) return couldNotCompleteReply(url, { kind: "rule-not-on-list" });
      lines.push(...problemBlock(number, violation, rule.help), "");
    }
  }
  lines.push(...ABOUT_START, ...ruleLinkLine(axeVersion), ...ABOUT_END);
  return { text: lines.join("\n"), couldNotCheck: false };
}

// A status is shown only if it is a real HTTP status.
function isStatus(value: unknown): boolean {
  if (typeof value !== "number") return false;
  return Number.isInteger(value) && value >= LOWEST_HTTP_STATUS && value <= HIGHEST_HTTP_STATUS;
}

// Seconds are shown only if they are a whole number above 0.
function isSeconds(value: unknown): boolean {
  if (typeof value !== "number") return false;
  return Number.isInteger(value) && value > 0;
}

const SOMETHING_WENT_WRONG: [string, string] = [
  "Something went wrong while opening or checking the page.",
  "Check that the page opens in a browser, then scan again.",
];

/*
  The Reason and the Next step for each kind of failure. An unknown kind, no
  failure, or a number that isn't plain gets "something went wrong": still
  couldn't complete, never a pass.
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
function couldNotCompleteReply(url: string, failure: Failure | undefined): Reply {
  const [reason, nextStep] = failureWords(failure);
  const text = [
    FAILED_HEADER,
    addressLine(url),
    "",
    `Reason: ${reason}`,
    "",
    `Next step: ${nextStep}`,
    "",
    FAILED_END,
  ];
  return { text: text.join("\n"), couldNotCheck: true };
}

/*
  The whole reply for one scan. The no-problems template only comes from a
  scan that finished, with a rule list, and no violations. Anything doubtful
  gives the couldn't-complete template.
 */
export function describeScan(outcome: ScanOutcome): Reply {
  if (!outcome.ok) return couldNotCompleteReply(outcome.url, outcome.failure);
  if (outcome.rules.length === 0) return couldNotCompleteReply(outcome.url, { kind: "empty-rule-list" });

  // A Map, so an id such as "constructor" can't match a built-in property.
  const rules = new Map(outcome.rules.map((rule) => [rule.ruleId, rule]));
  // Each rule once: a real axe-core run never names the same rule twice.
  const seen = new Set<string>();
  for (const violation of outcome.violations) {
    if (!rules.has(violation.id)) return couldNotCompleteReply(outcome.url, { kind: "rule-not-on-list" });
    if (seen.has(violation.id)) return couldNotCompleteReply(outcome.url, { kind: "rule-not-on-list" });
    seen.add(violation.id);
  }

  if (outcome.violations.length === 0) {
    return { text: [HEADER, addressLine(outcome.url), "", ...CLEAN].join("\n"), couldNotCheck: false };
  }
  return problemsText(outcome.url, outcome.violations, rules, outcome.axeVersion);
}
