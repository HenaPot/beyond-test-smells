const assert = require('assert');
const { isAsyncFunction } = require('/UT/dataset/mindjs/packages/common/src/utils/function.utils.js');

// Mock function to simulate 'isFunction' used in the code
const isFunction = (fn) => typeof fn === 'function';

describe('isAsyncFunction', function() {
  
  it('should return false for non-function inputs', function() {
    assert.strictEqual(isAsyncFunction(null), false);
    assert.strictEqual(isAsyncFunction(undefined), false);
    assert.strictEqual(isAsyncFunction(123), false);
    assert.strictEqual(isAsyncFunction('string'), false);
    assert.strictEqual(isAsyncFunction({}), false);
    assert.strictEqual(isAsyncFunction([]), false);
  });

  it('should return false for regular functions', function() {
    function regularFunction() {}
    assert.strictEqual(isAsyncFunction(regularFunction), false);

    const arrowFunction = () => {};
    assert.strictEqual(isAsyncFunction(arrowFunction), false);
  });

  it('should return true for async functions', function() {
    async function asyncFunction() {}
    assert.strictEqual(isAsyncFunction(asyncFunction), true);

    const asyncArrowFunction = async () => {};
    assert.strictEqual(isAsyncFunction(asyncArrowFunction), true);
  });

  it('should handle edge case of malformed functions', function() {
    // Potentially corrupted function object
    const malformedFunction = { constructor: { name: 'AsyncFunction' } };
    assert.strictEqual(isAsyncFunction(malformedFunction), false);
  });

  it('should handle functions with overridden constructor names', function() {
    function regularFunction() {}
    regularFunction.constructor.name = 'AsyncFunction';
    assert.strictEqual(isAsyncFunction(regularFunction), false);
  });

  it('should not throw errors for unexpected input types', function() {
    assert.doesNotThrow(() => isAsyncFunction(Symbol('symbol')));
    assert.doesNotThrow(() => isAsyncFunction(Buffer.from('')));
  });

});