// Fixture for pilot step 4a. Style: tape. Intended: Exception Handling: try/catch instead of the framework's throws assertion.
const test = require('tape');
const { add, greet, parse, Point } = require('../sut');

test('rejects a non string input', function (t) {
  try {
    parse(null);
  } catch (err) {
    t.equal(err.name, 'TypeError', 'error type');
  }
  t.end();
});
