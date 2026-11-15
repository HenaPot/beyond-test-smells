// Fixture for pilot step 4a. Style: tape. Intended: Assertion Roulette: three assertions without messages.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('splits a comma separated list', function (t) {
  const [first, second, third] = parse('a,b,c');
  t.equal(first, 'a');
  t.equal(second, 'b');
  t.equal(third, 'c');
  t.end();
});
