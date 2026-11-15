// Mocha reporter for step 7: one JSON line per event, written straight to the file in PILOT_EVENTS.
const fs = require("fs");

module.exports = function PilotReporter(runner) {
  const write = (o) => fs.appendFileSync(process.env.PILOT_EVENTS, JSON.stringify(o) + "\n");
  const title = (t) => (t.fullTitle ? t.fullTitle() : t.title);
  runner.on("start", () => write({ event: "start" }));
  runner.on("pass", (t) => write({ event: "pass", title: title(t) }));
  runner.on("pending", (t) => write({ event: "pending", title: title(t) }));
  runner.on("fail", (t, err) => write({
    event: "fail",
    title: title(t),
    hook: t.type === "hook",
    name: err && err.name,
    code: err && err.code,
    message: String((err && err.message) || "").slice(0, 300),
  }));
  runner.on("end", () => write({ event: "end" }));
};
