// Fixture for pilot step 4a. Style: jest. Intended: Sensitive Equality: equality checked through toString().
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('prints a point as text', function () {
    expect(new Point('a', 'b').toString()).toBe('(a, b)');
  });
});
