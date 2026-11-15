// Fixture for pilot step 4a. Style: tape. Intended: no assertion: the test calls the code but checks nothing.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('greets a person by name', function (t) {
  greet('Ann');
  t.end();
});
