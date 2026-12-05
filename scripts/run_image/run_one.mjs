// Step 7: runs one test in the container and prints its status (pass/fail/error/cant_run/pending) last.
// Usage: node run_one.mjs <project> <relative path> <mocha|tape|tap|jest|qunit|jasmine> [runner args]   (code on stdin)

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.env.PILOT_ROOT || "/UT/dataset";
const REPORTER = fileURLToPath(new URL("./reporter.cjs", import.meta.url));
const FALLBACK = fileURLToPath(new URL("./fallback/node_modules", import.meta.url));
const HARD_TIMEOUT_MS = 60000;

const firstError = (text) => {
  const lines = text.replace(/\u001b\[[0-9;]*m/g, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const hit = lines.find((l) => /error TS\d+/.test(l)) ||
    lines.find((l) => /Cannot find module|SyntaxError|ReferenceError|TypeError|Error:/.test(l));
  return (hit || lines[0] || "no output").replace(/^Exception during run: /, "").slice(0, 200);
};

const isAssertion = (e) => /AssertionError/.test(e.name || "") || e.code === "ERR_ASSERTION" ||
  /^(Uncaught )?AssertionError/.test(e.message || "");

export function classifyMocha(events, exitCode, timedOut, stderr) {
  const pass = events.filter((e) => e.event === "pass").length;
  const pending = events.filter((e) => e.event === "pending").length;
  const fails = events.filter((e) => e.event === "fail");
  const ended = events.some((e) => e.event === "end");
  const counts = { n_tests: pass + pending + fails.length, n_passed: pass, n_failed: fails.length };
  if (timedOut) return { status: "error", detail: "hang: killed after 60 s", ...counts };
  const real = fails.find((e) => !e.hook && !isAssertion(e) && !/[Tt]imeout of \d+ms/.test(e.message));
  const hook = fails.find((e) => e.hook);
  const timeout = fails.find((e) => /[Tt]imeout of \d+ms/.test(e.message));
  if (hook) return { status: "error", detail: `hook failed: ${hook.message}`.slice(0, 200), ...counts };
  if (real) return { status: "error", detail: `${real.name || "error"}: ${real.message}`.slice(0, 200), ...counts };
  if (timeout) return { status: "error", detail: "test timeout", ...counts };
  if (fails.length) return { status: "fail", detail: fails[0].message.slice(0, 200), ...counts };
  if (!ended) {
    return events.some((e) => e.event === "start")
      ? { status: "error", detail: `crashed during the run: ${firstError(stderr)}`, ...counts }
      : { status: "cant_run", detail: firstError(stderr), ...counts };
  }
  if (counts.n_tests === 0) return { status: "cant_run", detail: "no test found", ...counts };
  if (pass === 0 && pending) return { status: "pending", detail: "", ...counts };
  return { status: "pass", detail: "", ...counts };
}

export function classifyTape(stdout, exitCode, timedOut, stderr) {
  const lines = stdout.split(/\r?\n/);
  const ok = lines.filter((l) => /^ok \d+/.test(l)).length;
  const notOk = lines.filter((l) => /^not ok \d+/.test(l));
  const counts = { n_tests: ok + notOk.length, n_passed: ok, n_failed: notOk.length };
  const started = lines.some((l) => /^# /.test(l));
  if (timedOut) return { status: "error", detail: "hang: killed after 60 s", ...counts };
  const unended = notOk.find((l) => /exited without ending|plan != count|\.end\(\) (already )?called/.test(l));
  if (unended) return { status: "error", detail: unended.slice(0, 200), ...counts };
  if (notOk.length) return { status: "fail", detail: notOk[0].slice(0, 200), ...counts };
  if (exitCode !== 0) {
    return started || ok
      ? { status: "error", detail: `crashed: ${firstError(stderr)}`, ...counts }
      : { status: "cant_run", detail: firstError(stderr), ...counts };
  }
  if (!started) return { status: "cant_run", detail: "no test found", ...counts };
  return { status: "pass", detail: ok ? "" : "no assertion ran", ...counts };
}

export function classifyJest(report, exitCode, timedOut, stderr) {
  const suite = report?.testResults?.[0];
  const tests = suite?.assertionResults || [];
  const pass = tests.filter((t) => t.status === "passed").length;
  const pending = tests.filter((t) => t.status === "pending" || t.status === "todo").length;
  const fails = tests.filter((t) => t.status === "failed");
  const counts = { n_tests: tests.length, n_passed: pass, n_failed: fails.length };
  const firstLine = (s) => String(s || "").replace(/\u001b\[[0-9;]*m/g, "").split("\n").map((l) => l.trim())
    .filter(Boolean)[0] || "";
  if (timedOut) return { status: "error", detail: "hang: killed after 60 s", ...counts };
  if (!suite) return { status: "cant_run", detail: firstError(stderr), ...counts };
  if (!tests.length) {
    return { status: "cant_run", detail: (firstLine(suite.message) || "no test found").slice(0, 200), ...counts };
  }
  const isFail = (t) => (t.failureDetails || []).some((d) => d && (d.matcherResult || /AssertionError/.test(d.name || "")))
    || /AssertionError|expect\(/.test((t.failureMessages || []).join("\n"));
  const timeout = fails.find((t) => /Exceeded timeout/.test((t.failureMessages || []).join("\n")));
  const real = fails.find((t) => !isFail(t) && !/Exceeded timeout/.test((t.failureMessages || []).join("\n")));
  if (real) return { status: "error", detail: firstLine(real.failureMessages[0]).slice(0, 200), ...counts };
  if (timeout) return { status: "error", detail: "test timeout", ...counts };
  if (fails.length) return { status: "fail", detail: firstLine(fails[0].failureMessages[0]).slice(0, 200), ...counts };
  if (pass === 0 && pending) return { status: "pending", detail: "", ...counts };
  return { status: "pass", detail: "", ...counts };
}

export function classifyJasmine(stdout, exitCode, timedOut, stderr) {
  const text = stdout.replace(/\u001b\[[0-9;]*m/g, "");
  const m = text.match(/(\d+) tests?, (\d+) assertions?, (\d+) failures?(?:, (\d+) skipped)?/);
  const n = m ? Number(m[1]) : 0, failed = m ? Number(m[3]) : 0, skipped = m?.[4] ? Number(m[4]) : 0;
  const counts = { n_tests: n, n_passed: Math.max(0, n - failed - skipped), n_failed: failed };
  if (timedOut) return { status: "error", detail: "hang: killed after 60 s", ...counts };
  if (!m) return { status: "cant_run", detail: exitCode === 0 ? "no test found" : firstError(`${stderr}\n${text}`), ...counts };
  const messages = [...text.matchAll(/Message:\s*\n\s*(.+)/g)].map((x) => x[1].trim());
  const timeout = messages.find((x) => /timed out after/.test(x));
  const real = messages.find((x) => !/^Expected /.test(x) && !/timed out after/.test(x));
  if (real) return { status: "error", detail: real.slice(0, 200), ...counts };
  if (timeout) return { status: "error", detail: "test timeout", ...counts };
  if (failed) return { status: "fail", detail: (messages[0] || "").slice(0, 200), ...counts };
  if (n === 0) return { status: "cant_run", detail: "no test found", ...counts };
  if (n === skipped) return { status: "pending", detail: "", ...counts };
  return { status: "pass", detail: "", ...counts };
}

function run(project, rel, framework, extra, code) {
  const cwd = path.join(ROOT, project);
  const file = path.join(cwd, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, code);

  const eventsFile = path.join(os.tmpdir(), `pilot-events-${process.pid}.jsonl`);
  const env = { ...process.env, PILOT_EVENTS: eventsFile,
    NODE_OPTIONS: [process.env.NODE_OPTIONS, "--no-experimental-strip-types"].filter(Boolean).join(" ") };
  const bin = (name) => path.join(cwd, "node_modules", ".bin", process.platform === "win32" ? `${name}.cmd` : name);
  const own = (name) => fs.existsSync(path.join(cwd, "node_modules", name, "package.json"));
  const jestReport = path.join(os.tmpdir(), `pilot-jest-${process.pid}.json`);
  const node = framework === "tape" || framework === "tap";
  let cmd;
  if (node) {
    cmd = [process.execPath, [file]];
  } else if (framework === "jest") {
    cmd = [bin("jest"), ["--ci", "--watchman=false", "--coverage=false", "--forceExit", "--testMatch", `**/${rel}`,
      "--json", "--outputFile", jestReport]];
  } else if (framework === "qunit" || framework === "jasmine") {
    if (framework === "jasmine") {
      const shim = path.join(os.tmpdir(), "util-print.cjs");
      fs.writeFileSync(shim, 'const u = require("util"); if (!u.print) u.print = (...a) => process.stdout.write(a.join(""));\n');
      env.NODE_OPTIONS = `${env.NODE_OPTIONS} --require ${shim}`;
    }
    cmd = [bin(framework === "qunit" ? "qunit" : "jasmine-node"), [...extra, rel]];
  } else {
    const modules = own("mocha") ? path.join(cwd, "node_modules") : FALLBACK;
    const major = Number(JSON.parse(fs.readFileSync(path.join(modules, "mocha", "package.json"), "utf8")).version.split(".")[0]);
    env.NODE_PATH = [process.env.NODE_PATH, FALLBACK].filter(Boolean).join(path.delimiter);
    const ts = /\.[cm]?tsx?$/.test(rel)
      ? ["--require", own("ts-node") ? "ts-node/register" : path.join(FALLBACK, "ts-node", "register")] : [];
    if (ts.length) env.TS_NODE_TRANSPILE_ONLY = "true";
    if (ts.length && !fs.existsSync(path.join(cwd, "tsconfig.json"))) {
      env.TS_NODE_COMPILER_OPTIONS = JSON.stringify({ module: "commonjs", moduleResolution: "node" });
    }
    cmd = [own("mocha") ? bin("mocha") : path.join(FALLBACK, ".bin", "mocha"),
      [...ts, ...(major >= 4 ? ["--exit"] : []), "--reporter", REPORTER, ...extra, rel]];
  }
  const r = spawnSync(cmd[0], cmd[1], { cwd, env, encoding: "utf8", timeout: HARD_TIMEOUT_MS, killSignal: "SIGKILL",
    maxBuffer: 20 * 1024 * 1024, shell: process.platform === "win32" && !node });
  const stdout = r.stdout || "", stderr = (r.stderr || "") + (r.error && r.error.code !== "ETIMEDOUT" ? String(r.error) : "");
  const timedOut = r.error?.code === "ETIMEDOUT";

  let result;
  if (node || framework === "qunit") {
    result = classifyTape(stdout, r.status, timedOut, stderr);
  } else if (framework === "jasmine") {
    result = classifyJasmine(stdout, r.status, timedOut, stderr);
  } else if (framework === "jest") {
    let report = null;
    try { report = JSON.parse(fs.readFileSync(jestReport, "utf8")); } catch { /* no report: jest didn't start */ }
    result = classifyJest(report, r.status, timedOut, stderr);
  } else {
    const events = fs.existsSync(eventsFile)
      ? fs.readFileSync(eventsFile, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
    result = classifyMocha(events, r.status, timedOut, stderr);
  }
  return { stdout, stderr, result: { ...result, exit_code: r.status } };
}

const [project, rel, framework, ...extra] = process.argv.slice(2);
const { stdout, stderr, result } = run(project, rel, framework, extra, fs.readFileSync(0, "utf8"));
process.stdout.write(`${stdout}\n--- stderr ---\n${stderr}\n@@RESULT@@ ${JSON.stringify(result)}\n`);
