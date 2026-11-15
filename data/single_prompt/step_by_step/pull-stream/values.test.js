const assert = require('assert');
const pull_stream = require('pull-stream');
const values = pull_stream.values;

describe('pull-stream.values', () => {
  it('should create an ending stream when no input is provided', (done) => {
    const source = values();
    source(null, (end, data) => {
      assert.strictEqual(end, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should work with empty array', (done) => {
    const source = values([]);
    source(null, (end, data) => {
      assert.strictEqual(end, true);
      done();
    });
  });

  it('should emit array values in order', (done) => {
    const arr = [1, 'a', null, {key: 'value'}];
    const source = values(arr);
    let index = 0;

    function next() {
      source(null, (end, data) => {
        if (end) {
          assert.strictEqual(index, arr.length);
          return done();
        }
        assert.deepStrictEqual(data, arr[index++]);
        next();
      });
    }

    next();
  });

  it('should handle object by emitting values', (done) => {
    const obj = {a: 1, b: 2};
    const source = values(obj);
    const expected = Object.values(obj);
    let index = 0;

    function next() {
      source(null, (end, data) => {
        if (end) {
          assert.strictEqual(index, expected.length);
          return done();
        }
        assert.strictEqual(data, expected[index++]);
        next();
      });
    }

    next();
  });

  it('should handle abort signal', (done) => {
    let aborted = false;
    const onAbort = (err) => {
      aborted = true;
      assert.strictEqual(err.message, 'aborted');
    };

    const source = values([1, 2, 3], onAbort);
    source(new Error('aborted'), (end, data) => {
      assert(aborted, 'onAbort should be called');
      done();
    });
  });

  it('should handle sparse arrays', (done) => {
    const arr = new Array(3);
    arr[1] = 'filled';
    const source = values(arr);
    let count = 0;

    function next() {
      source(null, (end, data) => {
        if (end) {
          assert.strictEqual(count, 3);
          return done();
        }
        // First and third should be undefined
        if (count === 1) {
          assert.strictEqual(data, 'filled');
        }
        count++;
        next();
      });
    }

    next();
  });
});
