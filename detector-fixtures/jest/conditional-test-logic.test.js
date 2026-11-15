// Fixture for pilot step 4a. Style: jest. Intended: Conditional Test Logic: an if inside the test.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('greets a person by name', function () {
    const text = greet('Ann');
    if (text.startsWith('Hello')) {
      expect(text).toBe('Hello, Ann');
    }
  });
});
