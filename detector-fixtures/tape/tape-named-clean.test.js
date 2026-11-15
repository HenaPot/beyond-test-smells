// Fixture for pilot step 4a. Style: tape, called as tape(...) like most pull-stream tests (added after the probe). Intended: no smell: one assertion with a message, a string value, no logic.
const tape = require('tape');
const { add, greet, parse, Point } = require('../sut');

tape('greets a person by name', function (t) {
  t.equal(greet('Ann'), 'Hello, Ann', 'greeting text');
  t.end();
});
