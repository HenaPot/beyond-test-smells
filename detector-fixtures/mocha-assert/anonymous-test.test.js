// Fixture for the full study. Style: mocha-assert. Intended: Anonymous Test: the test name is one word.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('works', function () {
    assert.strictEqual(greet('Ann'), 'Hello, Ann', 'greeting text');
  });
});
