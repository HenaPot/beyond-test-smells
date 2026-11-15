// Fixture for pilot step 4a. Style: chai should. Intended: Assertion Roulette: three assertions without messages.
const chai = require('chai');
chai.should();
const { greet, parse } = require('../sut');

describe('fixture', function () {
  it('splits a comma separated list', function () {
    const [first, second, third] = parse('a,b,c');
    first.should.equal('a');
    second.should.equal('b');
    third.should.equal('c');
  });
});
