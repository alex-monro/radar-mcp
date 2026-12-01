#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { serveStdio } from "@modelcontextprotocol/server/stdio";

import { createServer } from "./server.js";

// True only when this file is the process entry point.
//
// Both sides are resolved through realpath because the npm bin shim that npx
// runs is a symlink to build/index.js, so a plain string compare fails there.
//
// Without this guard, a test that imports this module would attach a stdio
// transport to the test runner's own stdin and stdout.
export function isEntryPoint(argv1: string | undefined, moduleUrl: string): boolean {
  if (!argv1) return false;
  try {
    return realpathSync(argv1) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}

export function main(): void {
  serveStdio(createServer, {
    onerror: (error) => console.error("Radar MCP server error:", error),
  });

  // stderr, never stdout. stdout carries the JSON-RPC stream and any other
  // write to it corrupts the protocol. This applies to every dependency in
  // the import graph, not just our own code.
  console.error("Radar MCP server running on stdio");
}

if (isEntryPoint(process.argv[1], import.meta.url)) {
  main();
}
