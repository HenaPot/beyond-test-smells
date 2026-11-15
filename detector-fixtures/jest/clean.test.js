// Fixture for pilot step 4a. Style: jest. Intended: no smell: one assertion with a message, a string value, no logic.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('greets a person by name', function () {
    expect(greet('Ann')).toBe('Hello, Ann');
  });
});
