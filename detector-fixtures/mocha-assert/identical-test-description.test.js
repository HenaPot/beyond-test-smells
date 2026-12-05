// Fixture for the full study. Style: mocha-assert. Intended: Identical Test Description: two tests in the same block share one name.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    assert.strictEqual(greet('Ann'), 'Hello, Ann', 'greeting text');
  });

  it('greets a person by name', function () {
    assert.strictEqual(greet('Bob'), 'Hello, Bob', 'greeting text');
  });
});
