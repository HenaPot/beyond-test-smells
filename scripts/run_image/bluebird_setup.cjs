const path = require("path");

let currentTime = 0;
let currentId = 0;
const timers = {};

function checkTimers() {
  for (const key of Object.keys(timers)) {
    const timer = timers[key];
    if (!timer) continue;
    if (currentTime >= timer.started + timer.time) {
      if (timer.interval) timer.started = currentTime;
      else delete timers[key];
      if (timer.domain) timer.domain.enter();
      timer.fn();
      if (timer.domain) timer.domain.exit();
    }
  }
}

function addTimer(fn, time, interval, least) {
  const id = currentId++;
  time = (+time || 0) | 0;
  timers[id] = { fn, time: Math.max(time, least), started: currentTime, interval, domain: process.domain };
  return id;
}

function clearTimer(id) {
  delete timers[id];
}

(function timerLoop() {
  currentTime += 10;
  try {
    checkTimers();
  } finally {
    setImmediate(timerLoop);
  }
})();

global.oldSetTimeout = global.setTimeout;
global.oldClearTimeout = global.clearTimeout;
global.setTimeout = (fn, time) => addTimer(fn, time, false, 11);
global.clearTimeout = clearTimer;
global.setInterval = (fn, time) => addTimer(fn, time, true, 0);
global.clearInterval = clearTimer;

delete Error.__BluebirdErrorTypes__;
const adapter = require(path.resolve("js/debug/bluebird.js"));
global.adapter = adapter;
global.Promise = adapter;
adapter.defer = adapter.pending = function () {
  const ret = {};
  ret.promise = new adapter(function (resolve, reject) {
    ret.resolve = ret.fulfill = resolve;
    ret.reject = reject;
  });
  return ret;
};
adapter.config({ cancellation: true });
adapter.config({ longStackTraces: false });
adapter.config({ longStackTraces: true });
