// GRAVITY-31. Guards the one architectural rule this project has.
//
// src/findings/ is the shared core. The Radar web app and the Orbit extension
// will consume the same code later, so it must not import the MCP SDK,
// Playwright, axe-core, or a node builtin. It takes axe results as plain data
// and returns text.
//
// Seven real MCP repositories were checked for eslint-plugin-boundaries and
// dependency-cruiser and none of them use either. The one project that does
// enforce direction uses a lint rule scoped by file glob. This script is the
// same idea with no new dependency: a rule a check enforces is a rule, a rule
// in a comment is a suggestion.
//
// Run: npm run check:boundaries

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const CORE = "src/findings";

const FORBIDDEN = [
  [/@modelcontextprotocol\//, "the core must not know it is used by an MCP server"],
  [/["']playwright/, "the core must not drive a browser"],
  [/@axe-core\//, "the core takes axe results as data, it does not run axe"],
  [/["']node:/, "the core has to run in a browser extension too"],
  [/\.\.\/(scan|tools)\//, "imports point into the core, never out of it"],
];

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else if (name.endsWith(".ts")) out.push(path);
  }
  return out;
}

let files;
try {
  files = walk(CORE);
} catch {
  console.log(`${CORE}/ does not exist yet, nothing to check.`);
  process.exit(0);
}

const problems = [];

for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (!/^\s*(import|export)\b.*\bfrom\b|require\(/.test(line)) return;
    for (const [pattern, why] of FORBIDDEN) {
      if (pattern.test(line)) {
        problems.push(`${file}:${i + 1}  ${line.trim()}\n    ${why}`);
      }
    }
  });
}

if (problems.length > 0) {
  console.error(`Boundary violations in ${CORE}/\n`);
  for (const problem of problems) console.error(`${problem}\n`);
  process.exit(1);
}

console.log(`${CORE}/ is clean. ${files.length} file(s) checked.`);
