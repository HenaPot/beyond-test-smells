const assert = require('assert');
const { isFunction } = require('/UT/dataset/mindjs/packages/common/src/utils/type.utils.js'); // Assuming `isFunction` is being imported from some utility file.
const invokeOn = require('/UT/dataset/mindjs/packages/common/src/utils/invoke.utils.js');

describe('invokeOn', () => {
  it('should return undefined when obj is null or undefined', async () => {
    assert.strictEqual(await invokeOn(null, 'someMethod'), undefined);
    assert.strictEqual(await invokeOn(undefined, 'someMethod'), undefined);
  });

  it('should return undefined when methodName is null or undefined', async () => {
    const obj = {
      validMethod: () => {}
    };
    assert.strictEqual(await invokeOn(obj, null), undefined);
    assert.strictEqual(await invokeOn(obj, undefined), undefined);
  });

  it('should invoke obj[methodName] without arguments if it is a function', async () => {
    const obj = {
      noArgsMethod: () => 'called'
    };
    assert.strictEqual(await invokeOn(obj, 'noArgsMethod'), 'called');
  });

  it('should invoke obj[methodName] with arguments if it is a function', async () => {
    const obj = {
      sum: (a, b) => a + b
    };
    assert.strictEqual(await invokeOn(obj, 'sum', 5, 10), 15);
  });

  it('should return obj[methodName] if it is not a function', async () => {
    const obj = {
      property: 'value'
    };
    assert.strictEqual(await invokeOn(obj, 'property'), 'value');
  });

  it('should handle edge cases with different types of args', async () => {
    const obj = {
      checkArgs: (...args) => args
    };
    const result = await invokeOn(obj, 'checkArgs', null, undefined, '', 0, -Infinity, NaN);
    assert.deepStrictEqual(result, [null, undefined, '', 0, -Infinity, NaN]);
  });

  it('should handle very large/small numbers', async () => {
    const obj = {
      multiply: (a, b) => a * b
    };
    assert.strictEqual(await invokeOn(obj, 'multiply', 1e+308, 1e+308), Infinity);
    assert.strictEqual(await invokeOn(obj, 'multiply', 1e-308, 1e-308), 0);
  });

  it('should handle method name as a non-string type coercion', async () => {
    const obj = {
      123: () => 'numeric method name'
    };
    assert.strictEqual(await invokeOn(obj, 123), 'numeric method name');
  });

  it('should handle objects with custom toString methods as method names', async () => {
    const customKey = {
      toString: () => 'customMethod'
    };
    const obj = {
      customMethod: () => 'called custom method'
    };
    assert.strictEqual(await invokeOn(obj, customKey), 'called custom method');
  });
  
  it('should return undefined for methods that are undefined', async () => {
    const obj = {};
    assert.strictEqual(await invokeOn(obj, 'undefinedMethod'), undefined);
  });

  it('should correctly handle method invocation within try-catch block', async () => {
    const obj = {
      throwError: () => { throw new Error('test error'); }
    };

    try {
      await invokeOn(obj, 'throwError');
      assert.fail('Error was not thrown');
    } catch (err) {
      assert.strictEqual(err.message, 'test error');
    }
  });

  // Assuming isFunction's behavior, adding edge cases
  it('should correctly identify non-function properties', async () => {
    const obj = {
      notAFunction: 'not callable'
    };
    
    const result = await invokeOn(obj, 'notAFunction');
    assert.strictEqual(result, 'not callable');
  });

  // Async methods
  it('should correctly handle async method invocation', async () => {
    const obj = {
      async asyncMethod(a, b) {
        return a + b;
      }
    };
    
    const result = await invokeOn(obj, 'asyncMethod', 2, 3);
    assert.strictEqual(result, 5);
  });
});