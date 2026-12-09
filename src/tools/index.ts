import type { McpServer } from "@modelcontextprotocol/server";
import { registerPlaceholderScan } from "./placeholder-scan.js";

// The only place tools are registered.
export function registerTools(server: McpServer): void {
  registerPlaceholderScan(server);
}
