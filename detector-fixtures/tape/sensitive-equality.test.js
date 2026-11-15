// Fixture for pilot step 4a. Style: tape. Intended: Sensitive Equality: equality checked through toString().
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('prints a point as text', function (t) {
  t.equal(new Point('a', 'b').toString(), '(a, b)', 'text form');
  t.end();
});
