const assert = require('assert');
const pull_stream = require('pull-stream');
const keys = pull_stream.keys;

describe('pull_stream.keys', () => {
  it('should return a stream of keys from an object', (done) => {
    const testObj = { a: 1, b: 2, c: 3 };
    const expectedKeys = ['a', 'b', 'c'];
    const result = [];

    pull_stream(
      keys(testObj),
      pull_stream.collect((err, actualKeys) => {
        assert.ifError(err);
        assert.deepStrictEqual(actualKeys.sort(), expectedKeys.sort());
        done();
      })
    );
  });

  it('should return an empty stream for an empty object', (done) => {
    pull_stream(
      keys({}),
      pull_stream.collect((err, keys) => {
        assert.ifError(err);
        assert.strictEqual(keys.length, 0);
        done();
      })
    );
  });

  it('should handle objects with inherited properties', (done) => {
    function TestClass() {
      this.ownProp = 'value';
    }
    TestClass.prototype.inheritedProp = 'inherited';

    const instance = new TestClass();
    const expectedKeys = ['ownProp'];
    const result = [];

    pull_stream(
      keys(instance),
      pull_stream.collect((err, actualKeys) => {
        assert.ifError(err);
        assert.deepStrictEqual(actualKeys, expectedKeys);
        done();
      })
    );
  });

  it('should not include non-enumerable properties', (done) => {
    const obj = {};
    Object.defineProperty(obj, 'hidden', {
      value: 'secret',
      enumerable: false
    });

    pull_stream(
      keys(obj),
      pull_stream.collect((err, keys) => {
        assert.ifError(err);
        assert.strictEqual(keys.length, 0);
        done();
      })
    );
  });
});
