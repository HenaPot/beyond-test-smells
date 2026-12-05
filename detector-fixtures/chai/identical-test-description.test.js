// Fixture for the full study. Style: chai. Intended: Identical Test Description: two tests in the same block share one name.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    expect(greet('Ann'), 'greeting text').to.equal('Hello, Ann');
  });

  it('greets a person by name', function () {
    expect(greet('Bob'), 'greeting text').to.equal('Hello, Bob');
  });
});
