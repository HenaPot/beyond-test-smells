// Fixture for pilot step 4a. Style: jest. Intended: Assertion Roulette: three assertions without messages.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('splits a comma separated list', function () {
    const [first, second, third] = parse('a,b,c');
    expect(first).toBe('a');
    expect(second).toBe('b');
    expect(third).toBe('c');
  });
});
