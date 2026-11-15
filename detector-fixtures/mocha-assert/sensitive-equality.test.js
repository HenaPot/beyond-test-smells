// Fixture for pilot step 4a. Style: mocha-assert. Intended: Sensitive Equality: equality checked through toString().
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('prints a point as text', function () {
    assert.strictEqual(new Point('a', 'b').toString(), '(a, b)', 'text form');
  });
});
