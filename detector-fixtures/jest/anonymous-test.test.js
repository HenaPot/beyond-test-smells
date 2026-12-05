// Fixture for the full study. Style: jest. Intended: Anonymous Test: the test name is one word.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('works', function () {
    expect(greet('Ann')).toBe('Hello, Ann');
  });
});
