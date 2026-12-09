import type { CallToolResult, McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { firstLine, scanPage, type Violation } from "../scan/index.js";

/*
  A placeholder until the team names the tool. It returns axe-core's raw
  violations, not scan_page's plain-English output. See docs/decisions.md.
 */

/*
  Only http and https. z.httpUrl() would reject http://localhost:4100
  because it has no top-level domain. https://zod.dev/api#urls
 */
const inputSchema = z.object({
  url: z
    .url({ protocol: /^https?$/ })
    .describe("The http or https address of the page to scan, for example http://localhost:3000"),
});

const CHECKED_LINE =
  "Checked by axe-core's automated rules only. Not shown: results axe-core couldn't decide. Automated checks cover only part of accessibility.";

function couldNotCheck(reason: string): CallToolResult {
  return { content: [{ type: "text", text: `Couldn't check. ${reason}` }], isError: true };
}

/*
  One violation: <id> (<impact>): "<help>", then one line per node.
  A page can fake the help text and the selectors, so each is quoted with
  JSON.stringify and can't add lines of its own.
 */
function formatViolation(violation: Violation): string {
  const impact = violation.impact ?? "impact unknown";
  const nodes = violation.nodes.map((node) => `  ${JSON.stringify(node.target)}`);
  return [`${violation.id} (${impact}): ${JSON.stringify(violation.help)}`, ...nodes].join("\n");
}

function formatViolations(address: string, violations: Violation[]): string {
  // Quoted like the selectors, so the address can't add lines of its own.
  const url = JSON.stringify(address);
  if (violations.length === 0) {
    return `axe-core found no violations on ${url}\n\n${CHECKED_LINE}`;
  }
  const count = violations.length === 1 ? "1 violation" : `${violations.length} violations`;
  return [`axe-core found ${count} on ${url}`, ...violations.map(formatViolation), CHECKED_LINE].join(
    "\n\n",
  );
}

export function registerPlaceholderScan(server: McpServer): void {
  server.registerTool(
    "placeholder_scan",
    {
      title: "Raw accessibility scan (placeholder)",
      description:
        "Opens a web page in Google Chrome and runs axe-core on it. Returns the raw violations: rule id, impact, help text and the selector of every element. Works on localhost.",
      inputSchema,
    },
    async ({ url }): Promise<CallToolResult> => {
      try {
        const result = await scanPage(url);
        if (!result.ok) return couldNotCheck(result.reason);
        return { content: [{ type: "text", text: formatViolations(result.url, result.violations) }] };
      } catch (error) {
        return couldNotCheck(firstLine(error));
      }
    },
  );
}
