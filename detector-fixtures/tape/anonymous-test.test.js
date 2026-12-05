// Fixture for the full study. Style: tape. Intended: Anonymous Test: the test name is one word.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('works', function (t) {
  t.equal(greet('Ann'), 'Hello, Ann', 'greeting text');
  t.end();
});
