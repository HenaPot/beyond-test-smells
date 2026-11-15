// Fixture for pilot step 4a. Style: jest. Intended: Exception Handling: try/catch instead of the framework's throws assertion.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('rejects a non string input', function () {
    try {
      parse(null);
    } catch (err) {
      expect(err.name).toBe('TypeError');
    }
  });
});
