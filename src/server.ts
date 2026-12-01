import { McpServer } from "@modelcontextprotocol/server";

import { registerTools } from "./tools/index.js";
import { VERSION } from "./version.js";

// Build a fully registered server. serveStdio calls this whenever it needs an
// instance, so it must return a fresh one every time.
//
// Nothing in here, or anything it imports, may open a browser or touch the
// network at module load. An MCP client spawns the server and waits on the
// initialize handshake, so work done this early shows up to the user as the
// server simply never starting.
export function createServer(): McpServer {
  const server = new McpServer({
    name: "radar",
    version: VERSION,
  });

  registerTools(server);

  return server;
}
