const assert = require('assert');
const clampNumber = require('/UT/dataset/github-readme-stats/src/common/utils.js');

// Test Suite for clampNumber function
describe('clampNumber', function() {

  // Test valid inputs
  it('should return the number itself if it is within the min and max range', function() {
    assert.strictEqual(clampNumber(5, 1, 10), 5);
    assert.strictEqual(clampNumber(10, 1, 10), 10);
    assert.strictEqual(clampNumber(1, 1, 10), 1);
  });

  // Test inputs outside of range
  it('should return the min value if the number is less than min', function() {
    assert.strictEqual(clampNumber(-5, 1, 10), 1);
  });

  it('should return the max value if the number is greater than max', function() {
    assert.strictEqual(clampNumber(15, 1, 10), 10);
  });

  // Test invalid number inputs
  it('should return the min if the number is NaN', function() {
    assert.strictEqual(clampNumber(NaN, 1, 10), 1);
    assert.strictEqual(clampNumber('not-a-number', 1, 10), 1);
  });

  // Test edge cases
  it('should handle boundary conditions correctly', function() {
    assert.strictEqual(clampNumber(Infinity, 1, 10), 10);
    assert.strictEqual(clampNumber(-Infinity, 1, 10), 1);
    assert.strictEqual(clampNumber(0, 1, 10), 1); // off-by-one, should return min
  });

  // Test unexpected data types
  it('should handle different types gracefully', function() {
    assert.strictEqual(clampNumber(null, 1, 10), 1);
    assert.strictEqual(clampNumber(undefined, 1, 10), 1);
    assert.strictEqual(clampNumber({}, 1, 10), 1);
    assert.strictEqual(clampNumber([], 1, 10), 1);
  });

  // Test strings as inputs for number
  it('should correctly clamp numeric strings', function() {
    assert.strictEqual(clampNumber('5', 1, 10), 5);
    assert.strictEqual(clampNumber('15', 1, 10), 10);
    assert.strictEqual(clampNumber('0', 1, 10), 1);
  });

  // Test large numbers
  it('should handle very large numbers correctly', function() {
    assert.strictEqual(clampNumber(1e10, 1, 10), 10);
    assert.strictEqual(clampNumber(-1e10, 1, 10), 1);
  });

  // Test small numbers
  it('should handle very small numbers correctly', function() {
    assert.strictEqual(clampNumber(1e-10, 1, 10), 1);
  });

  // Test error scenarios - no need to check here as the logic doesn't throw errors directly
  // Note: Additional error handling scenarios would be needed if the implementation had error throws
  
});