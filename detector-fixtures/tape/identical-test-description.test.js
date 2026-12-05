// Fixture for the full study. Style: tape. Intended: Identical Test Description: two tests in the same block share one name.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('greets a person by name', function (t) {
  t.equal(greet('Ann'), 'Hello, Ann', 'greeting text');
  t.end();
});

test('greets a person by name', function (t) {
  t.equal(greet('Bob'), 'Hello, Bob', 'greeting text');
  t.end();
});
