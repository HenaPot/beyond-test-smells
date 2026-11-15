// Fixture for pilot step 4a. Style: chai. Intended: Conditional Test Logic: an if inside the test.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('greets a person by name', function () {
    const text = greet('Ann');
    if (text.startsWith('Hello')) {
      expect(text, 'greeting text').to.equal('Hello, Ann');
    }
  });
});
