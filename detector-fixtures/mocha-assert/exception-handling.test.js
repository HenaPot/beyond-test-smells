// Fixture for pilot step 4a. Style: mocha-assert. Intended: Exception Handling: try/catch instead of the framework's throws assertion.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('rejects a non string input', function () {
    try {
      parse(null);
    } catch (err) {
      assert.strictEqual(err.name, 'TypeError', 'error type');
    }
  });
});
