// Fixture for the full study. Style: chai. Intended: Redundant Print: the test prints its result.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    const text = greet('Ann');
    console.log(text);
    expect(text, 'greeting text').to.equal('Hello, Ann');
  });
});
