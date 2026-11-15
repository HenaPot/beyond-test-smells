// Fixture for pilot step 4a. Style: mocha-assert. Intended: no assertion: the test calls the code but checks nothing.
const assert = require('assert');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    greet('Ann');
  });
});
