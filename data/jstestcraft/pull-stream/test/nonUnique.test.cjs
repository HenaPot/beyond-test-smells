// Import necessary modules
const assert = require('assert');
const path = require('path');

// Absolute path import based on the given project path
const nonUnique = require('/UT/dataset/pull-stream/throughs/non-unique.js');

// Mock the `unique` function to control its behavior in the tests
function mockUnique(field, returnNonUnique) {
  if (typeof field !== 'string') {
    throw new TypeError('Expected a string field');
  }
  return returnNonUnique ? `non-unique-${field}` : `unique-${field}`;
}

// Rewire nonUnique to use the mockUnique instead of the real unique function
const originalUnique = require.cache[require.resolve('/UT/dataset/pull-stream/throughs/non-unique.js')].exports.unique;
require.cache[require.resolve('/UT/dataset/pull-stream/throughs/non-unique.js')].exports.unique = mockUnique;

// Test suite for nonUnique function
describe('nonUnique', function () {

  after(function () {
    // Restore the original unique function after all tests
    require.cache[require.resolve('/UT/dataset/pull-stream/throughs/non-unique.js')].exports.unique = originalUnique;
  });

  // Test for standard input
  it('should return a non-unique field string', function () {
    const result = nonUnique('testField');
    assert.strictEqual(result, 'non-unique-testField');
  });

  // Test for empty string input
  it('should handle an empty string field', function () {
    const result = nonUnique('');
    assert.strictEqual(result, 'non-unique-');
  });

  // Test for null input
  it('should throw error for null field', function () {
    assert.throws(() => {
      nonUnique(null);
    }, TypeError, 'Expected a string field');
  });

  // Test for undefined input
  it('should throw error for undefined field', function () {
    assert.throws(() => {
      nonUnique(undefined);
    }, TypeError, 'Expected a string field');
  });

  // Test for non-string input
  it('should throw error for non-string field', function () {
    assert.throws(() => {
      nonUnique(12345);
    }, TypeError, 'Expected a string field');
  });

  // Test for large string input
  it('should handle a large string field', function () {
    const largeString = 'a'.repeat(10000);
    const result = nonUnique(largeString);
    assert.strictEqual(result, `non-unique-${largeString}`);
  });

  // Test for potential security vulnerability - Path Traversal
  it('should handle path traversal strings safely', function () {
    const traversalString = '../../etc/passwd';
    const result = nonUnique(traversalString);
    assert.strictEqual(result, `non-unique-${traversalString}`);
  });

  // Test for potential ReDoS vulnerability with regex
  it('should handle regex DoS safely', function () {
    const regexDosString = 'a'.repeat(1000000);
    const result = nonUnique(regexDosString);
    assert.strictEqual(result, `non-unique-${regexDosString}`);
  });
});