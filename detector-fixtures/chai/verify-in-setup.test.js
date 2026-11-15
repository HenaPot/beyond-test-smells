// Fixture for pilot step 4a. Style: chai. Intended: Verify In Setup: an assertion inside beforeEach.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  let text;

  beforeEach(function () {
    text = greet('Ann');
    expect(text, 'greeting exists').to.be.ok;
  });

  it('greets a person by name', function () {
    expect(text, 'greeting text').to.equal('Hello, Ann');
  });
});
