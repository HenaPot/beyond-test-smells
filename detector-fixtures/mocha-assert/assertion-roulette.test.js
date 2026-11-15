// Fixture for pilot step 4a. Style: mocha-assert. Intended: Assertion Roulette: three assertions without messages.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('splits a comma separated list', function () {
    const [first, second, third] = parse('a,b,c');
    assert.strictEqual(first, 'a');
    assert.strictEqual(second, 'b');
    assert.strictEqual(third, 'c');
  });
});
