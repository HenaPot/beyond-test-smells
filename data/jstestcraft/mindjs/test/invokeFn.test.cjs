const assert = require('assert');
const { describe, it } = require('mocha');

// Assuming these utility functions are defined elsewhere and imported
// Using mock implementations for the sake of the test
const isFunction = (fn) => typeof fn === 'function';
const isAsyncFunction = (fn) => fn.constructor.name === 'AsyncFunction';
const isPromise = (obj) => !!obj && typeof obj.then === 'function';
const isObservable = (obj) => !!obj && typeof obj.subscribe === 'function';

// Mock implementation of `invokeFn`
async function invokeFn(fn, ...args) {
  if (!isFunction(fn)) {
    return fn;
  }

  if (isAsyncFunction(fn)) {
    return await fn(...args);
  }

  const result = fn(...args);

  if (isPromise(result)) {
    return result;
  }

  if (isObservable(result)) {
    return new Promise((resolve, reject) => {
      const sub = result.subscribe(resolve, reject);
      sub.unsubscribe();
    });
  }

  return result;
}

describe('invokeFn', function() {
  it('should return the input if it is not a function', async function() {
    assert.strictEqual(await invokeFn('not a function'), 'not a function');
    assert.strictEqual(await invokeFn(null), null);
    assert.strictEqual(await invokeFn(42), 42);
  });

  it('should execute and return result of a sync function', async function() {
    const fn = (x) => x * 2;
    assert.strictEqual(await invokeFn(fn, 5), 10);
  });

  it('should await and return result of an async function', async function() {
    const asyncFn = async (x) => x * 2;
    assert.strictEqual(await invokeFn(asyncFn, 5), 10);
  });

  it('should return and resolve a promise result', async function() {
    const promiseFn = (x) => Promise.resolve(x * 2);
    const promiseResult = await invokeFn(promiseFn, 5);
    assert.strictEqual(await promiseResult, 10);
  });

  it('should subscribe to and resolve an observable result', async function() {
    const observableFn = (x) => ({
      subscribe: (resolve, reject) => {
        resolve(x * 2);
        return { unsubscribe() {} };
      },
    });
    const observableResult = await invokeFn(observableFn, 5);
    assert.strictEqual(observableResult, 10);
  });

  it('should handle and propagate errors from async functions', async function() {
    const asyncFn = async () => { throw new Error('Async Error'); };
    await assert.rejects(invokeFn(asyncFn), /Async Error/);
  });

  it('should handle and propagate errors from promises', async function() {
    const promiseFn = () => Promise.reject(new Error('Promise Error'));
    await assert.rejects(invokeFn(promiseFn), /Promise Error/);
  });

  it('should handle and propagate errors from observables', async function() {
    const observableFn = () => ({
      subscribe: (resolve, reject) => {
        reject(new Error('Observable Error'));
        return { unsubscribe() {} };
      },
    });
    await assert.rejects(invokeFn(observableFn), /Observable Error/);
  });

  it('should test all function types with edge cases', async function() {
    const edgeAsyncFn = async (arr) => arr.length;
    const edgePromiseFn = (obj) => Promise.resolve(Object.keys(obj).length);
    const edgeObservableFn = (str) => ({
      subscribe: (resolve) => {
        resolve(str.length);
        return { unsubscribe() {} };
      },
    });

    assert.strictEqual(await invokeFn(edgeAsyncFn, []), 0);
    assert.strictEqual(await invokeFn(edgePromiseFn, {}), 0);
    assert.strictEqual(await invokeFn(edgeObservableFn, ''), 0);
  });

  it('should handle large input values without errors', async function() {
    const largeFn = (x) => x + 1;
    assert.strictEqual(await invokeFn(largeFn, Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER + 1);
  });
});