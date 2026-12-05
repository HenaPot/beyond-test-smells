// Fixture for the full study. Style: chai. Intended: Overcommented Test: six comments inside the test.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    // pick a name
    // the name is a plain string
    // call the function under test
    // it should put Hello in front
    // followed by a comma
    // and then the name
    expect(greet('Ann'), 'greeting text').to.equal('Hello, Ann');
  });
});
