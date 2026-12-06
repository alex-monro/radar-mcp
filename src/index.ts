#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";

// Build a server instance and register its tools. serveStdio calls this
// whenever it needs an instance, so every call must return a fresh one.
function createServer() {
  const server = new McpServer({
    name: "radar",
    version: "1.0.0",
  });

  // Tools get registered here.

  return server;
}

serveStdio(createServer, {
  onerror: (error) => console.error("Radar MCP Server error:", error),
});
console.error("Radar MCP Server running on stdio");

const x: number = "oops";