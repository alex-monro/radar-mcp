import type { CallToolResult, McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";
import { describeScan, type Reply } from "../findings/index.js";
import { scanPage } from "../scan/index.js";

/*
  A placeholder name until the team names the tool (docs/decisions.md). This
  file checks the input, calls scan/ then findings/, and builds no result text.
 */

/*
  The protocol must be exactly http or https: "http" and "https" pass, "file"
  fails. Not z.httpUrl(), which rejects http://localhost:4100 for having no
  top-level domain. https://zod.dev/api#urls
 */
const inputSchema = z.object({
  url: z
    .url({ protocol: /^https?$/ })
    .describe("The http or https address of the page to scan, for example http://localhost:3000"),
});

// One text block. A scan that couldn't complete is marked as an error.
function toToolResult(reply: Reply): CallToolResult {
  const result: CallToolResult = { content: [{ type: "text", text: reply.text }] };
  // Only set when true: a finished scan has no error flag at all.
  if (reply.couldNotCheck) {
    result.isError = true;
  }
  return result;
}

export function registerPlaceholderScan(server: McpServer): void {
  server.registerTool(
    "placeholder_scan",
    {
      title: "Accessibility scan (placeholder)",
      description:
        "Opens a web page in Google Chrome and runs axe-core on it. Returns a short plain-English report: problems grouped by severity, each with its rule id and up to three locations, or why the scan couldn't complete. Works on localhost.",
      inputSchema,
    },
    async ({ url }): Promise<CallToolResult> => {
      try {
        return toToolResult(describeScan(await scanPage(url)));
      } catch {
        // scanPage() catches its own errors; this is only a backstop.
        return toToolResult(describeScan({ ok: false, url, failure: { kind: "unknown" } }));
      }
    },
  );
}
