// Fixture for the full study. Style: mocha-assert. Intended: Overcommented Test: six comments inside the test.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    // pick a name
    // the name is a plain string
    // call the function under test
    // it should put Hello in front
    // followed by a comma
    // and then the name
    assert.strictEqual(greet('Ann'), 'Hello, Ann', 'greeting text');
  });
});
