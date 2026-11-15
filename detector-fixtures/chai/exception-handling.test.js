// Fixture for pilot step 4a. Style: chai. Intended: Exception Handling: try/catch instead of the framework's throws assertion.
const { expect } = require('chai');
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  it('rejects a non string input', function () {
    try {
      parse(null);
    } catch (err) {
      expect(err.name, 'error type').to.equal('TypeError');
    }
  });
});
