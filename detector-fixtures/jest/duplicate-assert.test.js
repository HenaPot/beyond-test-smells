// Fixture for pilot step 4a. Style: jest. Intended: Duplicate Assert: the same assertion twice.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('greets a person by name', function () {
    expect(greet('Ann')).toBe('Hello, Ann');
    expect(greet('Ann')).toBe('Hello, Ann');
  });
});
