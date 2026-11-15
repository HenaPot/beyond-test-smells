// Fixture for pilot step 4a. Style: mocha-assert. Intended: no smell: one assertion with a message, a string value, no logic.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    assert.strictEqual(greet('Ann'), 'Hello, Ann', 'greeting text');
  });
});
