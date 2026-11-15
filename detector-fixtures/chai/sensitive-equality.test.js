// Fixture for pilot step 4a. Style: chai. Intended: Sensitive Equality: equality checked through toString().
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('prints a point as text', function () {
    expect(new Point('a', 'b').toString(), 'text form').to.equal('(a, b)');
  });
});
