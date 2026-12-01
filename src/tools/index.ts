import type { McpServer } from "@modelcontextprotocol/server";

// Every tool is registered from here and nowhere else, so one file answers
// "what does this server expose".
//
// To add a tool: create tools/<name>.ts exporting register<Name>Tool(server),
// import it here, and call it below. Keep the tool file thin. It validates its
// input and shapes the reply. The work belongs in scan/ or findings/.
export function registerTools(server: McpServer): void {
  void server;
  // No tools yet. GRAVITY-13 registers scan_page.
}
