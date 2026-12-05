// Fixture for the full study. Style: jest. Intended: Identical Test Description: two tests in the same block share one name.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('greets a person by name', function () {
    expect(greet('Ann')).toBe('Hello, Ann');
  });

  test('greets a person by name', function () {
    expect(greet('Bob')).toBe('Hello, Bob');
  });
});
