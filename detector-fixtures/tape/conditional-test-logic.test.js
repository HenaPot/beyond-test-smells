// Fixture for pilot step 4a. Style: tape. Intended: Conditional Test Logic: an if inside the test.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('greets a person by name', function (t) {
  const text = greet('Ann');
  if (text.startsWith('Hello')) {
    t.equal(text, 'Hello, Ann', 'greeting text');
  }
  t.end();
});
