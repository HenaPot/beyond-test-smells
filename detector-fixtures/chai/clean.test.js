// Fixture for pilot step 4a. Style: chai. Intended: no smell: one assertion with a message, a string value, no logic.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    expect(greet('Ann'), 'greeting text').to.equal('Hello, Ann');
  });
});
