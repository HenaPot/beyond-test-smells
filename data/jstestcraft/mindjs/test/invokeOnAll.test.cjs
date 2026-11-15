const assert = require('assert');
const path = require('path');
const { isArray } = require('/UT/dataset/mindjs/packages/common/src/utils/array.utils.js'); // Assuming isArray is imported from another utility
const { invokeOnAll } = require('/UT/dataset/mindjs/packages/common/src/utils/invoke.utils.js');

// Mock implementation for invokeOn to be used in tests
async function invokeOn(obj, methodName, ...args) {
  if (typeof obj[methodName] !== 'function') {
    throw new Error(`Method ${methodName} not found on object`);
  }
  return obj[methodName](...args);
}

describe('invokeOnAll', function() {
  it('should return an empty array if methodName is falsy', async function() {
    const result = await invokeOnAll([{ test: () => 1 }], null);
    assert.deepStrictEqual(result, []);
  });

  it('should return an empty array if objects is not an array', async function() {
    const result = await invokeOnAll({}, 'test');
    assert.deepStrictEqual(result, []);
  });

  it('should return an empty array if objects array is empty', async function() {
    const result = await invokeOnAll([], 'test');
    assert.deepStrictEqual(result, []);
  });

  it('should invoke method on all objects and return results', async function() {
    const objects = [
      { test: () => 1 },
      { test: () => 2 },
      { test: () => 3 },
    ];
    const result = await invokeOnAll(objects, 'test');
    assert.deepStrictEqual(result, [1, 2, 3]);
  });

  it('should filter out falsy objects and invoke method on remaining', async function() {
    const objects = [
      null,
      undefined,
      { test: () => 1 },
      false,
      { test: () => 3 },
    ];
    const result = await invokeOnAll(objects, 'test');
    assert.deepStrictEqual(result, [1, 3]);
  });

  it('should pass commonArgs to method', async function() {
    const objects = [
      {
        add: (a, b) => a + b,
      },
    ];
    const result = await invokeOnAll(objects, 'add', 5, 10);
    assert.deepStrictEqual(result, [15]);
  });

  it('should throw an error if method does not exist on an object', async function() {
    const objects = [
      { test: () => 1 },
      { notTest: () => 2 },
    ];
    await assert.rejects(
      async () => {
        await invokeOnAll(objects, 'test');
      },
      {
        name: 'Error',
        message: 'Method test not found on object',
      }
    );
  });

  it('should handle asynchronous methods correctly', async function() {
    const objects = [
      {
        async asyncMethod() {
          return new Promise((resolve) => setTimeout(() => resolve(42), 10));
        },
      },
    ];
    const result = await invokeOnAll(objects, 'asyncMethod');
    assert.deepStrictEqual(result, [42]);
  });

  it('should handle when objects is null or undefined', async function() {
    const resultWithNull = await invokeOnAll(null, 'test');
    assert.deepStrictEqual(resultWithNull, []);

    const resultWithUndefined = await invokeOnAll(undefined, 'test');
    assert.deepStrictEqual(resultWithUndefined, []);
  });
});