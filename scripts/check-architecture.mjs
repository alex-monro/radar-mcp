#!/usr/bin/env node
// Checks the diagrams in docs/architecture/ against the code in src/.
// Run by the data-flow-diagrams skill before it finishes, and by the
// `diagrams` pull request check. Dev only.
//
//   node scripts/check-architecture.mjs
//
// It checks three things and exits 1 if any fails:
//   AC-1  A box for a file or folder that exists is solid. A box marked
//         planned is for one that doesn't exist yet. A folder counts as
//         existing once it holds a file other than .gitkeep.
//   AC-2  Every file in src/ has a box and a link in files.md, and every
//         arrow in files.md matches a real import, and the other way round.
//   AC-5  Every solid box has a link to its file or folder in the same page,
//         and every link goes somewhere real.
// It also checks every diagram has an accTitle and an accDescr for screen
// readers, and that both ends of every arrow are boxes in that diagram.
//
// Anything it can't read fails rather than being skipped: a fence that isn't
// exactly ```mermaid, a src/ box that isn't id["src/..."], an unknown arrow,
// a link that isn't [text](path), a file in src/ that isn't .ts or a page
// that isn't .md, an import() or require() without one plain string, an empty
// src/, and a files.md with no diagram. .DS_Store files are ignored.
// Conventions: .claude/skills/data-flow-diagrams.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";

// Paths use "/" on every system, to match Markdown links and box labels.
const { basename, dirname, join, normalize } = posix;

// Run from the repo root, wherever the script was started from.
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const docsDir = "docs/architecture";
const filesDoc = join(docsDir, "files.md");
const problems = [];

// A node id is the path or package name in lower case, with every run of
// other characters turned into "_": src/index.ts -> src_index_ts.
const idFor = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

function walk(dir) {
  // macOS Finder writes .DS_Store into folders it opens. It isn't ours.
  return readdirSync(dir).filter((name) => name !== ".DS_Store").flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

// A check that read nothing is not a pass.
if (!existsSync("src")) {
  console.error("No src/ folder, so there is nothing to check the diagrams against.");
  process.exit(1);
}
const docsAll = existsSync(docsDir) ? walk(docsDir) : [];
const docs = docsAll.filter((p) => p.endsWith(".md"));
if (docs.length === 0) {
  console.error(`No pages in ${docsDir}/. Run the data-flow-diagrams skill first.`);
  process.exit(1);
}

const srcAll = walk("src");
const srcFiles = srcAll.filter((p) => p.endsWith(".ts"));
if (srcFiles.length === 0) problems.push("No .ts files in src/. Nothing to check");
// AGENTS.md says src/ holds only .ts files. The check reads imports from
// .ts files only, so any other file would be skipped without a word.
for (const file of srcAll) {
  if (!file.endsWith(".ts") && basename(file) !== ".gitkeep") problems.push(`${file} is not a .ts file. The check can't read it. Rename it to .ts, or move it out of src/`);
}

// The check reads .md pages only, so any other file would be skipped.
for (const file of docsAll) {
  if (!file.endsWith(".md")) problems.push(`${file} is not a .md page. The check can't read it. Rename it to .md, or move it out of ${docsDir}/`);
}

// Read a file with Windows line endings turned into plain "\n".
const read = (file) => readFileSync(file, "utf8").replace(/\r\n?/g, "\n");

// Strings are matched first and kept, so a "/*" or "//" inside a string
// can't hide the code after it. Comments outside strings are removed.
const STRIP = /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;
// Import statements start a line or follow a ";" or "}". A string that
// only mentions "import" is not at any of these, so it doesn't count.
const STATIC = [
  /(?:^|[;}])\s*(?:import|export)\b[^;]*?\bfrom\s*["']([^"']+)["']/gm,
  /(?:^|[;}])\s*import\s*["']([^"']+)["']/gm,
];
// import(...) and require(...), with no space before "(", must take one plain
// string or a template with no ${...}. Anything else is a name it can't know.
const CALL = /\b(?:import|require)\(\s*([^)]*)\)?/g;
const PLAIN = /^(?:"([^"]*)"|'([^']*)'|`([^`$]*)`)\s*$/;

// Every import in a file: the package name, or the src/ path it points to.
function importsOf(file) {
  const text = read(file).replace(STRIP, (_, str) => str ?? "");
  const specs = STATIC.flatMap((re) =>
    [...text.matchAll(re)].map((m) => m[1]),
  );
  for (const m of text.matchAll(CALL)) {
    const plain = m[1].trim().match(PLAIN);
    if (plain) specs.push(plain[1] ?? plain[2] ?? plain[3]);
    else problems.push(`${file}: "${m[0].trim()}" is an import the check can't read. Give import() or require() one plain string, like import("./x.js")`);
  }
  return specs.map((spec) => {
    if (!spec.startsWith(".")) return spec;
    return normalize(join(dirname(file), spec)).replace(/\.js$/, ".ts");
  });
}

// The only arrow forms allowed: one per line, between two box ids.
const ARROW = /^\s*(\w+)\s*(-->|-\.->|<-->|<-\.->)\s*(?:\|[^|]*\|\s*)?(\w+)\s*$/;
// A box for our code: a rectangle whose label starts with the src/ path.
// A path ending in "/" is a folder.
const BOX = /^\s*(\w+)\["?(src\/[^"\]<\s]*)/;
// A line that defines an id: a box of any shape, or a subgraph.
const DEFINES = /^\s*(?:subgraph\s+(\w+)|(\w+)\s*[[({>])/;

// The mermaid blocks of a page, as lists of lines. Read line by line, so a
// fence the check doesn't know is reported, not skipped.
function mermaidBlocks(doc, lines) {
  const blocks = [];
  let block = null;
  lines.forEach((line, i) => {
    if (block) {
      if (line.trim() === "```") {
        blocks.push(block);
        block = null;
      } else block.push(line);
    } else if (line === "```mermaid") block = [];
    // Not anchored, so a diagram in a > quote or a - list is caught too.
    else if (/(`{3,}|~{3,})\s*mermaid/i.test(line)) {
      problems.push(`${doc}:${i + 1}: "${line}" is not a mermaid fence the check can read. Open every diagram with exactly \`\`\`mermaid on its own line`);
    }
  });
  if (block) problems.push(`${doc}: a mermaid block has no closing \`\`\`. End it with a line of three backticks`);
  return blocks;
}

// What files.md holds, for the AC-2 checks after the loop.
const files = { blocks: 0, linked: new Set(), boxes: new Set() };
const drawn = new Set();
const dashed = new Set();

// AC-1 and AC-5, page by page.
for (const doc of docs) {
  const text = read(doc);
  const lines = text.split("\n");

  // Links must be plain [text](path), so none is skipped. A title, <angle
  // brackets> or a reference-style [x]: path would hide a broken one.
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/\]\(/g)) {
      if (!/^[^)\s<>]+\)/.test(line.slice(m.index + 2))) problems.push(`${doc}:${i + 1}: a link the check can't read. Write links as [text](path), with no title or <angle brackets>`);
    }
    if (/\b(?:href|src)\s*=/i.test(line)) problems.push(`${doc}:${i + 1}: an HTML link the check can't read. Write links as [text](path)`);
    if (/^\s*\[[^\]]+\]:\s*\S/.test(line)) problems.push(`${doc}:${i + 1}: "${line.trim()}" is a reference-style link the check can't read. Write links as [text](path)`);
  });
  const links = [...text.matchAll(/\]\(([^)\s<>#]+)(?:#[^)\s<>]*)?\)/g)]
    .map((m) => m[1])
    .filter((href) => !/^[a-z]+:/i.test(href));
  for (const href of links) {
    const target = normalize(join(dirname(doc), href));
    if (!existsSync(target)) problems.push(`${doc}: link to ${href} goes nowhere (AC-5)`);
  }
  // Without a trailing "/", so a folder box src/scan/ matches ../../src/scan.
  const linked = new Set(
    links.map((href) => normalize(join(dirname(doc), href)).replace(/\/$/, "")),
  );

  const blocks = mermaidBlocks(doc, lines);
  if (doc === filesDoc) Object.assign(files, { blocks: blocks.length, linked });

  for (const block of blocks) {
    for (const key of ["accTitle", "accDescr"]) {
      if (!block.some((line) => new RegExp(`^\\s*${key}:\\s*\\S`).test(line))) {
        const first = block.find((line) => line.trim().startsWith("flowchart"));
        problems.push(`${doc}: a diagram has no ${key}: line with text, for screen readers (${first?.trim() ?? "no flowchart line"})`);
      }
    }
    const defined = new Set(
      block.map((line) => line.match(DEFINES)).filter(Boolean).map((m) => m[1] ?? m[2]),
    );

    const pathed = new Set(block.map((line) => line.match(BOX)?.[1]).filter(Boolean));
    for (const line of block) {
      const arrow = line.match(ARROW);
      if (arrow) {
        const [, from, form, to] = arrow;
        for (const end of [from, to]) {
          if (!defined.has(end)) problems.push(`${doc}: "${line.trim()}" is an arrow to ${end}, which has no box in this diagram. Draw the box, or fix the id`);
        }
        if (doc !== filesDoc) continue;
        // In files.md an arrow is an import, and an import goes one way.
        if (form.startsWith("<")) problems.push(`${filesDoc}: "${line.trim()}" points both ways, but imports go one way. Use --> (AC-2)`);
        if (form === "-->") drawn.add(`${from} -> ${to}`);
        if (form === "-.->") dashed.add(`${from} -> ${to}`);
        continue;
      }
      if (/[-=.]>|--|==|&/.test(line) && !/^\s*((classDef|linkStyle|style)\s|(accTitle|accDescr):|%%)/.test(line)) {
        problems.push(`${doc}: "${line.trim()}" is not an arrow the check can read. Use one arrow per line: a --> b, a -.-> b, a <--> b or a <-.-> b, with an optional |label|`);
        continue;
      }
      // A src_ id with no path (bare, :::code, @{...}, class) is never checked.
      const cls = line.match(/^\s*class\s+([\w,]+)/);
      const ids = cls ? cls[1].split(",") : [line.match(/^\s*(?:subgraph\s+)?(\w+)/)?.[1]];
      if (!line.includes("src/") && ids.some((id) => id?.startsWith("src_") && !(cls && pathed.has(id)))) {
        problems.push(`${doc}: "${line.trim()}" is a box for our code with no path. Write its label as the path: id["src/..."]`);
        continue;
      }
      if (!line.includes("src/") || /^\s*(accTitle:|accDescr:|%%)/.test(line)) continue;

      const box = line.match(BOX);
      if (!box) {
        problems.push(`${doc}: "${line.trim()}" is not a box the check can read. Draw a file or folder as id["src/..."]`);
        continue;
      }
      const [, id, path] = box;
      const folder = path.endsWith("/");
      if (id !== idFor(path)) problems.push(`${doc}: the box for ${path} should have the id ${idFor(path)}`);
      if (!folder && existsSync(path) && statSync(path).isDirectory()) {
        problems.push(`${doc}: ${path} is a folder. Write it with a "/" at the end: ${path}/`);
        continue;
      }
      // A folder holding only .gitkeep has no code yet, so it is planned.
      const built = folder
        ? srcAll.some((f) => f.startsWith(path) && basename(f) !== ".gitkeep")
        : existsSync(path);
      const planned = line.includes(":::planned");
      if (planned && built) problems.push(`${doc}: ${path} exists now. Draw it solid, not planned (AC-1)`);
      if (!planned && !built) {
        const missing = folder ? "has no files yet" : "doesn't exist";
        problems.push(`${doc}: ${path} ${missing}. Mark it :::planned (AC-1)`);
      }
      if (!planned && !linked.has(path.replace(/\/$/, ""))) problems.push(`${doc}: the box for ${path} has no link to it. Add one under the diagram (AC-5)`);
      if (doc === filesDoc && !planned && !folder) files.boxes.add(path);
    }
  }
}

// AC-2, files.md only. real holds the file-to-file imports. A folder
// arrow stands for them all: src/tools/ -> src/scan/ is real once any file
// under src/tools/ imports any file under src/scan/. Same for a package.
const foldersOf = (path) =>
  path.split("/").slice(1, -1).map((_, i, parts) => `src/${parts.slice(0, i + 1).join("/")}/`);
const real = new Set();
const realFolder = new Set();
for (const file of srcFiles) {
  for (const to of importsOf(file)) {
    real.add(`${idFor(file)} -> ${idFor(to)}`);
    const ends = to.startsWith("src/") ? [to, ...foldersOf(to)] : [to];
    for (const from of [file, ...foldersOf(file)]) {
      for (const end of ends) {
        if (from !== file || end !== to) realFolder.add(`${idFor(from)} -> ${idFor(end)}`);
      }
    }
  }
}
if (!docs.includes(filesDoc)) {
  problems.push(`${filesDoc} is missing. Run the data-flow-diagrams skill to draw it (AC-2)`);
} else {
  if (files.blocks === 0) problems.push(`${filesDoc} has no mermaid diagram, so no import was checked. Draw the import diagram (AC-2)`);
  for (const file of srcFiles) {
    if (!files.linked.has(file)) problems.push(`${filesDoc}: ${file} is not linked. Add [${file}](../../${file}) to the table (AC-2)`);
    if (!files.boxes.has(file)) problems.push(`${filesDoc}: ${file} has no box. Draw ${idFor(file)}["${file}"]:::code (AC-2)`);
  }

  // Solid arrows (-->) are imports. Dashed arrows (-.->) are planned
  // imports, so a dashed arrow that is now a real import is out of date.
  for (const edge of real) {
    if (dashed.has(edge)) {
      problems.push(`${filesDoc}: dashed arrow ${edge} is a real import now. Draw it solid: --> (AC-2)`);
    } else if (!drawn.has(edge)) {
      problems.push(`${filesDoc}: import ${edge} has no arrow (AC-2)`);
    }
  }
  for (const edge of realFolder) {
    if (dashed.has(edge)) problems.push(`${filesDoc}: dashed arrow ${edge} stands for a real import now. Draw it solid: --> (AC-2)`);
  }
  for (const edge of drawn) {
    if (!real.has(edge) && !realFolder.has(edge)) problems.push(`${filesDoc}: arrow ${edge} is not a real import. Remove it, or draw it dashed if planned (AC-2)`);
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
