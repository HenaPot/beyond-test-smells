// Fixture for pilot step 4a. Style: tape. Intended: Duplicate Assert: the same assertion twice.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('greets a person by name', function (t) {
  t.equal(greet('Ann'), 'Hello, Ann', 'greeting text');
  t.equal(greet('Ann'), 'Hello, Ann', 'greeting text');
  t.end();
});
