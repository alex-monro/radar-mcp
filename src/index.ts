#!/usr/bin/env node
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createServer } from "./server.js";

// serveStdio calls createServer whenever it needs a server instance.
serveStdio(createServer, {
  onerror: (error) => console.error("Radar MCP Server error:", error),
});
console.error("Radar MCP Server running on stdio");
