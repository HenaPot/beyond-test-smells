// Fixture for the full study. Style: tape. Intended: Redundant Print: the test prints its result.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('greets a person by name', function (t) {
  const text = greet('Ann');
  console.log(text);
  t.equal(text, 'Hello, Ann', 'greeting text');
  t.end();
});
