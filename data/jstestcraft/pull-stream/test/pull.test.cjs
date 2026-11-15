// Import the required modules
const assert = require('assert');
const pull = require('/UT/dataset/pull-stream/pull.js');

// Mocha test suite for the pull function
describe('pull', function() {
  
  it('should return a function when first argument is a function with arity 1', function() {
    const fn = () => {};
    const result = pull(fn);
    assert.strictEqual(typeof result, 'function');
  });

  it('should throw a TypeError when the returned function is called multiple times', function() {
    const fn = () => {};
    const result = pull(fn);

    assert.throws(() => result(() => {}), TypeError, "partial sink should only be called once!");
    assert.throws(() => result(() => {}), TypeError, "partial sink should only be called once!");
  });

  it('should return the correct function chain for multiple arguments', function() {
    const readFn = (data) => data;

    const fn1 = (read) => (end, cb) => read(end, (err, data) => cb(err, data + 1));
    const fn2 = (read) => (end, cb) => read(end, (err, data) => cb(err, data * 2));

    const result = pull(readFn, fn1, fn2);
    const sink = (source) => {
      let results = [];
      source(null, function next(end, data) {
        if (end) {
          assert.deepStrictEqual(results, [2, 4, 6]);
          return;
        }
        results.push(data);
        source(null, next);
      });
    };

    sink(result);
  });

  it('should handle empty arguments gracefully', function() {
    const result = pull();
    assert.strictEqual(result, undefined);
  });

  it('should handle object with sink and source methods', function() {
    const source = () => {};
    const obj = {
      sink: (read) => read(null, () => {}),
      source: () => source
    };

    const result = pull(source, obj);
    assert.strictEqual(result, source);
  });

  it('should handle non-function or non-object arguments', function() {
    const result = pull(42, 'test', true);
    assert.strictEqual(result, 42);
  });

  it('should prioritize common case of small number of pulls', function() {
    const fn = () => {};
    const spy = [];

    const mockPull = (read, ...args) => {
      spy.push(args);
      return function () {};
    };

    const result = pull(fn);
    const originalPull = global.pull;
    global.pull = mockPull;
    result(fn);
    global.pull = originalPull;

    assert.deepStrictEqual(spy, [[fn, fn]]);
  });

  it('should handle large number of arguments', function() {
    const fn = (read) => (end, cb) => cb(end, null);
    const args = new Array(10).fill(fn);

    const result = pull(...args);
    assert.strictEqual(typeof result, 'function');
  });

  it('should process source as function when it has source method', function() {
    const sourceFn = () => {};
    const sourceObj = {
      source: sourceFn
    };

    const result = pull(sourceObj);
    assert.strictEqual(result, sourceFn);
  });

  it('should process invalid type gracefully', function() {
    const result = pull(null, undefined, NaN, {}, []);
    assert.strictEqual(result, null);
  });
});