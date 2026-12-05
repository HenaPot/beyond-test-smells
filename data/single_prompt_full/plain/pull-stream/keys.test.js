const assert = require('assert');
const pull_stream = require('pull-stream');
const { keys, values } = pull_stream;

describe('pull-stream.keys', () => {
  it('should return an empty stream for an empty object', (done) => {
    pull_stream(
      keys({}),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr, []);
        done();
      })
    );
  });

  it('should return all keys of an object in a stream', (done) => {
    const input = { a: 1, b: 2, c: 3 };
    const expected = ['a', 'b', 'c'];
    
    pull_stream(
      keys(input),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr, expected);
        done();
      })
    );
  });

  it('should handle objects with Symbol keys', (done) => {
    const sym = Symbol('test');
    const input = { [sym]: 'value', a: 1 };
    const expected = ['a']; // Note: Symbols are not included in Object.keys
    
    pull_stream(
      keys(input),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr, expected);
        done();
      })
    );
  });

  it('should work with inherited properties when enumerable', (done) => {
    const parent = { a: 1 };
    const child = Object.create(parent);
    child.b = 2;
    
    // Make 'a' enumerable in child
    Object.defineProperty(child, 'a', { enumerable: true });
    
    pull_stream(
      keys(child),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr.sort(), ['a', 'b'].sort());
        done();
      })
    );
  });

  it('should not include non-enumerable properties', (done) => {
    const obj = {};
    Object.defineProperty(obj, 'hidden', { value: 42, enumerable: false });
    
    pull_stream(
      keys(obj),
      pull_stream.collect((err, arr) => {
        assert.ifError(err);
        assert.deepStrictEqual(arr, []);
        done();
      })
    );
  });
});
