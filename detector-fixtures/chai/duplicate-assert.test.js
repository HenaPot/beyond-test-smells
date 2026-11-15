// Fixture for pilot step 4a. Style: chai. Intended: Duplicate Assert: the same assertion twice.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    expect(greet('Ann'), 'greeting text').to.equal('Hello, Ann');
    expect(greet('Ann'), 'greeting text').to.equal('Hello, Ann');
  });
});
