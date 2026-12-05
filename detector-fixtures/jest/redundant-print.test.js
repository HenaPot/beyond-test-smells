// Fixture for the full study. Style: jest. Intended: Redundant Print: the test prints its result.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('greets a person by name', function () {
    const text = greet('Ann');
    console.log(text);
    expect(text).toBe('Hello, Ann');
  });
});
