// Fixture for pilot step 4a. Style: mocha-assert. Intended: Verify In Setup: an assertion inside beforeEach.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  let text;

  beforeEach(function () {
    text = greet('Ann');
    assert.ok(text, 'greeting exists');
  });

  it('greets a person by name', function () {
    assert.strictEqual(text, 'Hello, Ann', 'greeting text');
  });
});
