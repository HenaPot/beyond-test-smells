// Fixture for the full study. Style: tape. Intended: Overcommented Test: six comments inside the test.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('greets a person by name', function (t) {
  // pick a name
  // the name is a plain string
  // call the function under test
  // it should put Hello in front
  // followed by a comma
  // and then the name
  t.equal(greet('Ann'), 'Hello, Ann', 'greeting text');
  t.end();
});
