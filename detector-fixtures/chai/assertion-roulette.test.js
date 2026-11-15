// Fixture for pilot step 4a. Style: chai. Intended: Assertion Roulette: three assertions without messages.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('splits a comma separated list', function () {
    const [first, second, third] = parse('a,b,c');
    expect(first).to.equal('a');
    expect(second).to.equal('b');
    expect(third).to.equal('c');
  });
});
