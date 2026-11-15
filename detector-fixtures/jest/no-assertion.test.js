// Fixture for pilot step 4a. Style: jest. Intended: no assertion: the test calls the code but checks nothing.
const { add, greet, parse, Point } = require('../sut');

describe('fixture', function () {
  test('greets a person by name', function () {
    greet('Ann');
  });
});
