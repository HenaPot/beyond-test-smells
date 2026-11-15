// Fixture for pilot step 4a. Style: tape. Intended: Magic Number: an unexplained number (42) in an assertion.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('adds two numbers together', function (t) {
  t.equal(add(20, 22), 42, 'sum');
  t.end();
});
