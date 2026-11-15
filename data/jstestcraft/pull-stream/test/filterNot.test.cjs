// Import the required modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const filterNot = require('/UT/dataset/pull-stream/throughs/filter-not.js');

// Mock dependencies
function tester(test) {
  if (typeof test !== 'function') {
    throw new TypeError('Test must be a function');
  }
  return test;
}

function filter(fn) {
  if (typeof fn !== 'function') {
    throw new TypeError('Filter must be a function');
  }
  // Assuming filter takes an array and returns a new filtered array
  return function (data) {
    if (!Array.isArray(data)) {
      throw new TypeError('Data must be an array');
    }
    return data.filter(fn);
  };
}

// Patch the dependencies
filterNot.__set__({
  tester,
  filter
});

describe('filterNot', function () {
  
  it('should return a function', function () {
    const result = filterNot(() => true);
    assert.strictEqual(typeof result, 'function');
  });

  it('should invert the filter logic', function () {
    const isEven = (n) => n % 2 === 0;
    const notEvenFilter = filterNot(isEven);
    const data = [1, 2, 3, 4];
    const result = notEvenFilter(data);
    assert.deepStrictEqual(result, [1, 3]);
  });

  it('should handle empty arrays', function () {
    const alwaysTrue = () => true;
    const notAlwaysTrueFilter = filterNot(alwaysTrue);
    const result = notAlwaysTrueFilter([]);
    assert.deepStrictEqual(result, []);
  });

  it('should throw an error if test is not a function', function () {
    assert.throws(() => filterNot(null), {
      name: 'TypeError',
      message: 'Test must be a function'
    });
  });

  it('should throw an error if filter is not a function', function () {
    const result = filterNot(() => true);
    assert.throws(() => result(null), {
      name: 'TypeError',
      message: 'Data must be an array'
    });
  });

  it('should handle non-array inputs gracefully', function () {
    const alwaysFalse = () => false;
    const notAlwaysFalseFilter = filterNot(alwaysFalse);
    assert.throws(() => notAlwaysFalseFilter({}), {
      name: 'TypeError',
      message: 'Data must be an array'
    });
  });

  it('should preserve original data type consistency', function () {
    const isString = (x) => typeof x === 'string';
    const notStringFilter = filterNot(isString);
    const data = ['1', 2, '3', 4];
    const result = notStringFilter(data);
    assert.deepStrictEqual(result, [2, 4]);
  });

  it('should handle large datasets efficiently', function () {
    const isPositive = (num) => num > 0;
    const notPositiveFilter = filterNot(isPositive);
    const largeData = Array.from({ length: 10000 }, (_, i) => i - 5000);
    const result = notPositiveFilter(largeData);
    assert.strictEqual(result.length, 5001);
  });

});