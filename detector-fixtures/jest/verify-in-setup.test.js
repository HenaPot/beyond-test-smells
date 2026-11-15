// Fixture for pilot step 4a. Style: jest. Intended: Verify In Setup: an assertion inside beforeEach.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  let text;

  beforeEach(function () {
    text = greet('Ann');
    expect(text).toBeTruthy();
  });

  test('greets a person by name', function () {
    expect(text).toBe('Hello, Ann');
  });
});
