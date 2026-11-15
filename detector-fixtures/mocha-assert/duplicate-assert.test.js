// Fixture for pilot step 4a. Style: mocha-assert. Intended: Duplicate Assert: the same assertion twice.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    assert.strictEqual(greet('Ann'), 'Hello, Ann', 'greeting text');
    assert.strictEqual(greet('Ann'), 'Hello, Ann', 'greeting text');
  });
});
