// Step 3: one row per test block in the study's files -> output/<study>/tests_index.csv; one per file -> files_index.csv.
// Usage: node scripts/extract_tests.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import parser from "../snuts/node_modules/@babel/parser/lib/index.js";

const BASE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RESULTS = path.join(BASE, "output", process.env.STUDY || "pilot");
const FRAME = path.join(RESULTS, "work", "frame_manifest.json");

export const TEST_FNS = new Set(["it", "test", "specify", "xit", "xtest", "xspecify", "tape"]);
export const SUITE_FNS = new Set(["describe", "context", "suite", "xdescribe", "xcontext"]);
const MODIFIERS = new Set(["only", "skip", "todo"]);
const LOOPS = new Set(["ForStatement", "ForInStatement", "ForOfStatement", "WhileStatement", "DoWhileStatement"]);
const SKIP_KEYS = new Set(["loc", "start", "end", "extra", "leadingComments", "trailingComments", "innerComments"]);

function readCsv(file) {
  const text = fs.readFileSync(file, "utf8");
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// file_id / module -> target, built from the rows of targets.csv in the study's projects
function targetMaps(projects) {
  const targets = readCsv(path.join(RESULTS, "targets.csv")).filter((r) => projects.has(r.project));
  const tp = new Map(), jt = new Map(), named = new Map();
  for (const r of targets) {
    for (const p of r.tp_access_paths.split(";")) tp.set(`${r.project}|${p}`, r.target);
    for (const f of r.jt_test_files.split(";").filter(Boolean)) {
      jt.set(`jstestcraft__${r.project}__${f.replaceAll("/", "__")}`, r.target);
    }
    named.set(`${r.project}|${r.target}`, r.target);
  }
  return { targetOf(it) {
    if (it.source === "testpilot") return tp.get(`${it.project}|${it.module}`) ?? "";
    if (it.source === "jstestcraft") return jt.get(it.file_id) ?? "";
    if (it.source.startsWith("single_")) return named.get(`${it.project}|${it.module}`) ?? "";
    return "";
  } };
}

export function isRequireTape(node) {
  return node?.type === "CallExpression" && node.callee.type === "Identifier" &&
    node.callee.name === "require" && node.arguments[0]?.value === "tape";
}

// "it", "it.only", "t.test", "require('tape')" ... or null if this call isn't a test/suite call
export function calleeName(callee, tapeNames) {
  if (callee.type === "Identifier") return callee.name;
  if (isRequireTape(callee)) return "tape";
  if (callee.type === "MemberExpression" && !callee.computed && callee.object.type === "Identifier") {
    const obj = callee.object.name, prop = callee.property.name;
    if ((TEST_FNS.has(obj) || SUITE_FNS.has(obj) || tapeNames.has(obj)) && MODIFIERS.has(prop)) return `${obj}.${prop}`;
    if (prop === "test") return `${obj}.test`;
  }
  return null;
}

function title(arg, code) {
  if (!arg) return "";
  if (arg.type === "StringLiteral") return arg.value;
  if (arg.type === "TemplateLiteral" && arg.expressions.length === 0) return arg.quasis[0].value.cooked;
  return code.slice(arg.start, arg.end).slice(0, 120);
}

export const isFn = (n) => n && (n.type === "FunctionExpression" || n.type === "ArrowFunctionExpression");

export function classifyCall(node, tapeNames) {
  const name = calleeName(node.callee, tapeNames);
  const base = name?.split(".")[0];
  const hasFn = node.arguments.some(isFn);
  const stub = !hasFn && node.arguments.length === 1 && TEST_FNS.has(base) &&
    ["StringLiteral", "TemplateLiteral"].includes(node.arguments[0].type);
  if (name && (stub || (hasFn && (TEST_FNS.has(base) || tapeNames.has(base) || name.endsWith(".test"))))) {
    return { kind: "test", name, stub };
  }
  if (name && hasFn && SUITE_FNS.has(base)) return { kind: "suite", name, stub: false };
  return { kind: null, name, stub: false };
}

function extract(code, file) {
  const ast = parse(code, file);
  const tapeNames = new Set();
  const tests = [];

  function walk(node, suites, dynamic) {
    if (!node || typeof node.type !== "string") return;
    if (node.type === "VariableDeclarator" && node.id.type === "Identifier" && isRequireTape(node.init)) {
      tapeNames.add(node.id.name);
    }
    if (LOOPS.has(node.type)) dynamic = true;
    if (node.type === "CallExpression") {
      const { kind, name, stub } = classifyCall(node, tapeNames);
      if (kind === "test") {
        tests.push({
          test_name: title(node.arguments[0], code),
          describe_path: suites.join(" > "),
          kind: name,
          start_line: node.loc.start.line,
          end_line: node.loc.end.line,
          skipped: Number(name.endsWith(".skip") || name.endsWith(".todo") || /^x/.test(name)),
          dynamic: Number(dynamic),
          pending: Number(stub),
        });
      } else if (kind === "suite") {
        suites = [...suites, title(node.arguments[0], code)];
      }
      // a callback passed to forEach/map runs once per element
      const prop = node.callee.type === "MemberExpression" ? node.callee.property?.name : "";
      if (prop === "forEach" || prop === "map") {
        walk(node.callee, suites, dynamic);
        for (const a of node.arguments) walk(a, suites, true);
        return;
      }
    }
    for (const [key, value] of Object.entries(node)) {
      if (SKIP_KEYS.has(key)) continue;
      if (Array.isArray(value)) value.forEach((v) => walk(v, suites, dynamic));
      else if (value && typeof value === "object") walk(value, suites, dynamic);
    }
  }

  walk(ast.program, [], false);
  return tests;
}

export function parse(code, file) {
  return parser.parse(code, {
    sourceType: "unambiguous",
    plugins: path.extname(file) === ".ts" ? ["typescript"] : ["jsx"],
    allowReturnOutsideFunction: true,
    allowAwaitOutsideFunction: true,
  });
}

// Run only when called as a script (test_context.mjs imports the rules above).
if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) main();

function main() {
if (!fs.existsSync(FRAME)) throw new Error(`${FRAME} is missing: run python scripts/run_all.py --study <study> --from tests`);
const items = JSON.parse(fs.readFileSync(FRAME, "utf8"));
const { targetOf } = targetMaps(new Set(items.map((it) => it.project)));

const header = ["test_id", "file_id", "source", "project", "framework", "target", "test_name",
  "describe_path", "kind", "start_line", "end_line", "skipped", "dynamic", "pending"];
const lines = [header.join(",")];
const fileLines = [["file_id", "source", "project", "framework", "tests", "status", "error", "null_snippet",
  "tp_status", "tp_origin", "tp_error"].join(",")];
const fileRow = (it, n, status, error) => fileLines.push([it.file_id, it.source, it.project, it.framework, n, status,
  error, it.null_snippet ?? "", it.tp_status ?? "", it.tp_origin ?? "", it.tp_error ?? ""].map(csvCell).join(","));
const counts = new Map();

for (const it of items) {
  const key = `${it.source}|${it.project}`;
  const c = counts.get(key) ?? [0, 0, 0, 0];
  counts.set(key, c);
  c[0]++;
  let tests;
  try {
    tests = extract(fs.readFileSync(it.path, "utf8"), it.path);
  } catch (e) {
    c[3]++;
    fileRow(it, 0, "unparsed", e.message.split("\n")[0]);
    continue;
  }
  fileRow(it, tests.length, tests.length ? "ok" : "no test", "");
  if (tests.length === 0) c[2]++;
  c[1] += tests.length;
  const target = targetOf(it);
  tests.forEach((t, i) => {
    lines.push([`${it.file_id}#${i + 1}`, it.file_id, it.source, it.project, it.framework, target,
      t.test_name, t.describe_path, t.kind, t.start_line, t.end_line, t.skipped, t.dynamic, t.pending]
      .map(csvCell).join(","));
  });
}

fs.mkdirSync(RESULTS, { recursive: true });
fs.writeFileSync(path.join(RESULTS, "tests_index.csv"), lines.join("\n") + "\n");
fs.writeFileSync(path.join(RESULTS, "files_index.csv"), fileLines.join("\n") + "\n");

console.log("source        project               files  tests  no-test  unparsed");
for (const [key, [files, tests, empty, bad]] of [...counts].sort()) {
  const [source, project] = key.split("|");
  console.log(`${source.padEnd(13)} ${project.padEnd(20)} ${String(files).padStart(6)} ${String(tests).padStart(6)} ${String(empty).padStart(8)} ${String(bad).padStart(9)}`);
}
const unparsed = [...counts.values()].reduce((n, c) => n + c[3], 0);
console.log(`total: ${lines.length - 1} tests in ${items.length} files, ${unparsed} unparsed`);
console.log(`-> ${path.join(RESULTS, "tests_index.csv")}, ${path.join(RESULTS, "files_index.csv")}`);
}
