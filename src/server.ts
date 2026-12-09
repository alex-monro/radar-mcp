import { McpServer } from "@modelcontextprotocol/server";
import { registerTools } from "./tools/index.js";

/*
  Build a server instance and register its tools. serveStdio calls this
  whenever it needs an instance, so every call must return a fresh one.
  Nothing here may start a browser: the client waits for the first reply.
 */
export function createServer(): McpServer {
  const server = new McpServer({
    name: "radar",
    version: "1.0.0",
  });

  registerTools(server);

  return server;
}
