// Fixture for the full study. Style: mocha-assert. Intended: Redundant Print: the test prints its result.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    const text = greet('Ann');
    console.log(text);
    assert.strictEqual(text, 'Hello, Ann', 'greeting text');
  });
});
