// Fixture for pilot step 4a. Style: mocha-assert. Intended: Magic Number: an unexplained number (42) in an assertion.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('adds two numbers together', function () {
    assert.strictEqual(add(20, 22), 42, 'sum');
  });
});
