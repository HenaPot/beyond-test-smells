// Fixture for pilot step 4a. Style: jest. Intended: Magic Number: an unexplained number (42) in an assertion.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('adds two numbers together', function () {
    expect(add(20, 22)).toBe(42);
  });
});
