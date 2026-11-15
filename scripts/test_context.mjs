// Step 5 helper: the code Pass A shows for a sampled test (the test and its setup) and the names it calls.
// Usage: node scripts/test_context.mjs <items.json> <out.json>

import fs from "node:fs";
import { classifyCall, isRequireTape, parse } from "./extract_tests.mjs";

const SKIP_KEYS = new Set(["loc", "start", "end", "extra", "leadingComments", "trailingComments", "innerComments"]);

function context(code, file, start, end) {
  const ast = parse(code, file);
  const source = code.split(/\r?\n/);
  const tapeNames = new Set();
  const remove = []; // [first, last] line ranges
  const calls = [];  // [line, name, inTest]
  let found = false;

  function walk(node, parent) {
    if (!node || typeof node.type !== "string") return;
    if (node.type === "VariableDeclarator" && node.id.type === "Identifier" && isRequireTape(node.init)) {
      tapeNames.add(node.id.name);
    }
    if (node.type === "CallExpression") {
      const { kind } = classifyCall(node, tapeNames);
      const s = node.loc.start.line, e = node.loc.end.line;
      if (kind === "test" && s === start && e === end) found = true;
      const holdsTest = s <= start && e >= end;
      const insideTest = s >= start && e <= end;
      if (kind && !holdsTest && !insideTest) {
        const stmt = parent?.type === "ExpressionStatement" ? parent : node;
        // comments just above it go too (only ones that start their own line, so no kept code is lost)
        const comments = (stmt.leadingComments || [])
          .filter((c) => source[c.loc.start.line - 1].slice(0, c.loc.start.column).trim() === "")
          .map((c) => c.loc.start.line);
        remove.push([Math.min(stmt.loc.start.line, ...comments), stmt.loc.end.line]);
        return; // nothing inside a removed block is shown
      }
    }
    if (node.type === "CallExpression" || node.type === "NewExpression") {
      const s = node.loc.start.line, e = node.loc.end.line;
      const insideTest = s >= start && e <= end;
      const callee = node.callee;
      const name = callee.type === "Identifier" ? callee.name
        : callee.type === "MemberExpression" && !callee.computed ? callee.property?.name : null;
      if (name) calls.push([s, name, insideTest]);
    }
    for (const [key, value] of Object.entries(node)) {
      if (SKIP_KEYS.has(key)) continue;
      if (Array.isArray(value)) value.forEach((v) => walk(v, node));
      else if (value && typeof value === "object") walk(value, node);
    }
  }
  walk(ast.program, null);
  if (!found) throw new Error(`no test call on lines ${start}-${end}`);

  const dropped = new Set();
  for (const [s, e] of remove) for (let i = s; i <= e; i++) dropped.add(i);
  const kept = [];
  source.forEach((line, i) => {
    if (dropped.has(i + 1)) return;
    if (line.trim() === "" && (kept.length === 0 || kept[kept.length - 1].trim() === "")) return;
    kept.push(line);
  });
  while (kept.length && kept[kept.length - 1].trim() === "") kept.pop();

  const shown = calls.filter(([line]) => !dropped.has(line));
  const ordered = [...shown.filter((c) => c[2]), ...shown.filter((c) => !c[2])].map((c) => c[1]);
  return { code: kept.join("\n"), calls: [...new Set(ordered)] };
}

const [itemsPath, outPath] = process.argv.slice(2);
if (!itemsPath || !outPath) {
  console.error("usage: node scripts/test_context.mjs <items.json> <out.json>");
  process.exit(1);
}
const out = [];
for (const it of JSON.parse(fs.readFileSync(itemsPath, "utf8"))) {
  try {
    out.push({ key: it.key, ...context(fs.readFileSync(it.path, "utf8"), it.path, it.start_line, it.end_line) });
  } catch (e) {
    out.push({ key: it.key, code: "", calls: [], error: e.message.split("\n")[0] });
  }
}
fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
