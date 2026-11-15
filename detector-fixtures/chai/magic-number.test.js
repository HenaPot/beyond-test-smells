// Fixture for pilot step 4a. Style: chai. Intended: Magic Number: an unexplained number (42) in an assertion.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('adds two numbers together', function () {
    expect(add(20, 22), 'sum').to.equal(42);
  });
});
