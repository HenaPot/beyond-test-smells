// Fixture for pilot step 4a. Style: chai should. Intended: no smell: one assertion, a string value.
const chai = require('chai');
chai.should();
const { greet, parse } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    greet('Ann').should.equal('Hello, Ann');
  });
});
