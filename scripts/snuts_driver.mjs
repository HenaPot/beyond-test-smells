// SNUTS.js driver: runs SNUTS's own analysis on a list of files (--patched: with snuts-patch/ laid over it).
// Usage: node scripts/snuts_driver.mjs [--patched] [--flags flags.csv] <manifest.json> <out.csv>

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const BASE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const patched = args.includes("--patched");
const flagsAt = args.indexOf("--flags");
const flagsPath = flagsAt >= 0 ? args[flagsAt + 1] : null;
const [manifestPath, outPath] = args.filter((a, i) => a !== "--patched" && (flagsAt < 0 || (i !== flagsAt && i !== flagsAt + 1)));
if (!manifestPath || !outPath) {
  console.error("usage: node snuts_driver.mjs [--patched] [--flags <flags.csv>] <manifest.json> <out.csv>");
  process.exit(1);
}

function buildPatched() {
  const snuts = path.join(BASE, "snuts");
  const dest = path.join(BASE, "output", "snuts-patched");
  fs.rmSync(path.join(dest, "src"), { recursive: true, force: true });
  fs.cpSync(path.join(snuts, "src"), path.join(dest, "src"), { recursive: true });
  fs.copyFileSync(path.join(snuts, "package.json"), path.join(dest, "package.json"));
  const overlay = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const from = path.join(dir, entry.name);
      if (entry.isDirectory()) overlay(from);
      else if (!entry.name.endsWith(".orig.js")) {
        fs.copyFileSync(from, path.join(dest, path.relative(path.join(BASE, "snuts-patch"), from)));
      }
    }
  };
  overlay(path.join(BASE, "snuts-patch", "src"));
  if (!fs.existsSync(path.join(dest, "node_modules"))) {
    fs.symlinkSync(path.join(snuts, "node_modules"), path.join(dest, "node_modules"), "junction");
  }
  return path.join(dest, "src");
}

const srcRoot = patched ? buildPatched() : path.join(BASE, "snuts", "src");
const tool = patched ? "snuts_patched" : "snuts";
const { default: analyzeService } = await import(
  pathToFileURL(path.join(srcRoot, "services", "analyze.service.js")).href);

const items = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const header = [
  "file_id", "source", "project", "module", "framework", "strategy", "run",
  "tool", "smell_type", "smell_count", "it_count", "describe_count",
  "parse_ok", "note",
];
const lines = [header.join(",")];
const flagLines = [["file_id", "tool", "smell_type", "start_line", "end_line"].join(",")];

let ok = 0, failed = 0;
for (const it of items) {
  let rows, warnings, parseOk = true, note = "";
  try {
    const res = await analyzeService.analyzeFile(it.path, true);
    rows = res.rows || [];
    warnings = res.warnings || [];
    if (rows.length === 0) {
      parseOk = false;
      note = warnings.map((w) => w.code).join("|") || "no_rows";
    }
  } catch (e) {
    parseOk = false;
    note = "exception:" + (e?.message || "unknown");
    rows = [];
  }

  if (rows.length === 0) {
    // still emit a marker row so every file is accounted for
    lines.push([
      it.file_id, it.source, it.project, it.module, it.framework,
      it.strategy ?? "", it.run ?? "", tool, "PARSE_FAILED", 0, 0, 0,
      parseOk, note,
    ].map(csvCell).join(","));
    failed++;
    continue;
  }

  ok++;
  const itCount = rows[0].itCount ?? 0;
  const describeCount = rows[0].describeCount ?? 0;
  for (const r of rows) {
    lines.push([
      it.file_id, it.source, it.project, it.module, it.framework,
      it.strategy ?? "", it.run ?? "", tool,
      r.type, (r.smells ? r.smells.length : 0), itCount, describeCount,
      true, "",
    ].map(csvCell).join(","));
    for (const s of r.smells || []) {
      flagLines.push([it.file_id, tool, r.type, s.startLine ?? s.start?.line ?? "",
        s.endLine ?? s.end?.line ?? ""].map(csvCell).join(","));
    }
  }
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join("\n") + "\n");
if (flagsPath) fs.writeFileSync(flagsPath, flagLines.join("\n") + "\n");
console.error(`${patched ? "SNUTS (patched)" : "SNUTS"}: analyzed ${ok} files OK, ${failed} failed/empty -> ${outPath}`);
