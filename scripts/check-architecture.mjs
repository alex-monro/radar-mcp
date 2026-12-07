#!/usr/bin/env node
// Checks the diagrams in docs/architecture/ against the code in src/.
// Run by the data-flow-diagrams skill before it finishes. Dev only.
//
//   node scripts/check-architecture.mjs
//
// It checks three things and exits 1 if any fails:
//   AC-1  A box for a file that exists is solid. A box marked planned is for
//         a file that doesn't exist yet.
//   AC-2  Every file in src/ is in files.md, and every arrow in files.md's
//         import diagram matches a real import, and the other way round.
//   AC-5  Every box that is a file has a link to that file in the same page,
//         and every link to a file goes somewhere real.
// It also checks every diagram has an accTitle and an accDescr, the title
// and description a screen reader reads out.
//
// The conventions it relies on are in .claude/skills/data-flow-diagrams.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";

// Paths use "/" on every system, to match Markdown links and box labels.
const { dirname, join, normalize } = posix;

// Run from the repo root, wherever the script was started from.
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const docsDir = "docs/architecture";
const filesDoc = join(docsDir, "files.md");
const problems = [];

// A node id is the path or package name in lower case, with every run of
// other characters turned into "_": src/index.ts -> src_index_ts.
const idFor = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

function walk(dir, keep) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path, keep);
    return keep(path) ? [path] : [];
  });
}

const srcFiles = walk("src", (p) => p.endsWith(".ts"));
const docs = walk(docsDir, (p) => p.endsWith(".md"));

if (docs.length === 0) {
  console.error(`No pages in ${docsDir}/. Run the skill first.`);
  process.exit(1);
}

// Read a file with Windows line endings turned into plain "\n".
const read = (file) => readFileSync(file, "utf8").replace(/\r\n?/g, "\n");

// Every import in a file: the package name, or the src/ path it points to.
// Comments are removed first. Only real import statements count, so a
// string or comment that mentions "from" or "import" is not an import.
function importsOf(file) {
  const text = read(file)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const patterns = [
    /^\s*(?:import|export)\b[^;]*?\bfrom\s*["']([^"']+)["']/gm,
    /^\s*import\s*["']([^"']+)["']/gm,
    /\bimport\(\s*["']([^"']+)["']\s*\)/g,
  ];
  const specs = patterns.flatMap((re) =>
    [...text.matchAll(re)].map((m) => m[1]),
  );
  return specs.map((spec) => {
    if (!spec.startsWith(".")) return spec;
    return normalize(join(dirname(file), spec)).replace(/\.js$/, ".ts");
  });
}

// The only arrow forms allowed: one per line, between two box ids.
const ARROW = /^\s*\w+\s*(?:-->|-\.->|<-->|<-\.->)\s*(?:\|[^|]*\|\s*)?\w+\s*$/;

// The mermaid blocks of a page, as lists of lines.
function mermaidBlocks(text) {
  return [...text.matchAll(/```mermaid\n([\s\S]*?)```/g)].map((m) =>
    m[1].split("\n"),
  );
}

// AC-1 and AC-5, page by page.
for (const doc of docs) {
  const text = read(doc);
  const links = [...text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)]
    .map((m) => m[1])
    .filter((href) => !/^[a-z]+:/i.test(href));

  for (const href of links) {
    const target = normalize(join(dirname(doc), href));
    if (!existsSync(target)) {
      problems.push(`${doc}: link to ${href} goes nowhere (AC-5)`);
    }
  }
  const linked = new Set(
    links.map((href) => normalize(join(dirname(doc), href))),
  );

  for (const lines of mermaidBlocks(text)) {
    for (const key of ["accTitle", "accDescr"]) {
      if (!lines.some((line) => line.trim().startsWith(`${key}:`))) {
        const first = lines.find((line) => line.trim().startsWith("flowchart"));
        problems.push(`${doc}: a diagram has no ${key}: line for screen readers (${first?.trim() ?? "no flowchart line"})`);
      }
    }
    for (const line of lines) {
      if (/[-=.]>|--|==|&/.test(line) && !/^\s*(classDef|linkStyle|style|accTitle|accDescr|%%)/.test(line) && !ARROW.test(line)) {
        problems.push(
          `${doc}: "${line.trim()}" is not an arrow the check can read. Use one arrow per line: a --> b, a -.-> b, a <--> b or a <-.-> b, with an optional |label|`,
        );
      }
      const box = line.match(/^\s*(\w+)\["?(src\/[^"\]\s<]+\.ts)[^\]]*\]/);
      if (!box) continue;
      const [, id, path] = box;
      if (id !== idFor(path)) {
        problems.push(`${doc}: the box for ${path} should have the id ${idFor(path)}`);
      }
      const planned = line.includes(":::planned");
      if (planned && existsSync(path)) {
        problems.push(
          `${doc}: ${path} exists now. Draw it solid, not planned (AC-1)`,
        );
      }
      if (!planned && !existsSync(path)) {
        problems.push(
          `${doc}: ${path} doesn't exist. Mark it :::planned (AC-1)`,
        );
      }
      if (!planned && !linked.has(path)) {
        problems.push(`${doc}: the box for ${path} has no link to it (AC-5)`);
      }
    }
  }
}

// AC-2, files.md only.
if (!existsSync(filesDoc)) {
  problems.push(`${filesDoc} is missing (AC-2)`);
} else {
  const text = read(filesDoc);
  for (const file of srcFiles) {
    if (!text.includes(`](../../${file})`)) {
      problems.push(`${filesDoc}: ${file} is not linked (AC-2)`);
    }
  }

  // Solid arrows (-->) between boxes are imports. Dashed arrows (-.->) are
  // planned imports and are not checked here.
  const drawn = new Set();
  for (const lines of mermaidBlocks(text)) {
    for (const line of lines) {
      const edge = line.match(/^\s*(\w+)\s*-->\s*(?:\|[^|]*\|\s*)?(\w+)\s*$/);
      if (edge) drawn.add(`${edge[1]} -> ${edge[2]}`);
    }
  }
  const real = new Set(
    srcFiles.flatMap((file) =>
      importsOf(file).map((to) => `${idFor(file)} -> ${idFor(to)}`),
    ),
  );
  for (const edge of real) {
    if (!drawn.has(edge)) {
      problems.push(`${filesDoc}: import ${edge} has no arrow (AC-2)`);
    }
  }
  for (const edge of drawn) {
    if (!real.has(edge)) {
      problems.push(
        `${filesDoc}: arrow ${edge} is not a real import. Remove it, or draw it dashed if planned (AC-2)`,
      );
    }
  }
}

if (problems.length > 0) {
  console.error(`${problems.length} problem(s):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.error(
  `OK: ${docs.length} pages, ${srcFiles.length} file(s) in src/, every box, arrow and link checks out.`,
);
