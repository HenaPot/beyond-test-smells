// Fixture for pilot step 4a. Style: mocha-assert. Intended: Conditional Test Logic: an if inside the test.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    const text = greet('Ann');
    if (text.startsWith('Hello')) {
      assert.strictEqual(text, 'Hello, Ann', 'greeting text');
    }
  });
});
