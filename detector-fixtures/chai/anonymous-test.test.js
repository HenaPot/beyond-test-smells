// Fixture for the full study. Style: chai. Intended: Anonymous Test: the test name is one word.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('works', function () {
    expect(greet('Ann'), 'greeting text').to.equal('Hello, Ann');
  });
});
