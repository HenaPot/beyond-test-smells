// Import the necessary modules
const assert = require('assert');
const path = require('path');

// Assuming `isFunction` is defined in the same module
const { isArrowFunction } = require('/UT/dataset/mindjs/packages/common/src/utils/function.utils.js');

// Mock `isFunction` for test purposes
function mockIsFunction(fn) {
  return typeof fn === 'function';
}

// Overwrite `isFunction` to be our mock
const utils = require('/UT/dataset/mindjs/packages/common/src/utils/function.utils.js');
utils.isFunction = mockIsFunction;

describe('isArrowFunction', function () {
  // Test cases for valid arrow functions
  it('should return true for an arrow function', function () {
    const arrowFn = () => {};
    assert.strictEqual(isArrowFunction(arrowFn), true);
  });

  // Test cases for regular function
  it('should return false for a regular function', function () {
    function regularFn() {}
    assert.strictEqual(isArrowFunction(regularFn), false);
  });

  // Test cases for invalid inputs
  it('should return false for non-function inputs', function () {
    assert.strictEqual(isArrowFunction(null), false);
    assert.strictEqual(isArrowFunction(undefined), false);
    assert.strictEqual(isArrowFunction(123), false);
    assert.strictEqual(isArrowFunction('string'), false);
    assert.strictEqual(isArrowFunction({}), false);
    assert.strictEqual(isArrowFunction([]), false);
  });

  // Test cases for function syntax that doesn't have a prototype
  it('should return false for async functions', function () {
    async function asyncFn() {}
    assert.strictEqual(isArrowFunction(asyncFn), false);
  });

  // Test if isFunction mock behaves correctly
  it('should correctly identify a function using the mock', function () {
    function testFunction() {}
    assert.strictEqual(mockIsFunction(testFunction), true);
    assert.strictEqual(mockIsFunction('not a function'), false);
  });
});