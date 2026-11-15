const assert = require('assert');
const pull_stream = require('pull-stream');
const { Readable } = require('stream');

describe('pull_stream.reduce', () => {
  // Helper to create pull-stream source from array
  function arrayToPullSource(arr) {
    return (end, cb) => {
      if (end) return cb(end);
      if (arr.length === 0) return cb(true);
      cb(null, arr.shift());
    };
  }

  it('should reduce numbers with sum and initial value', (done) => {
    const source = arrayToPullSource([1, 2, 3, 4]);
    const sum = (a, b) => a + b;

    pull_stream.reduce(sum, 10, (err, result) => {
      assert.ifError(err);
      assert.strictEqual(result, 20);
      done();
    })(source);
  });

  it('should reduce numbers with sum using first value as initial', (done) => {
    const source = arrayToPullSource([1, 2, 3, 4]);
    const sum = (a, b) => a + b;

    pull_stream.reduce(sum, (err, result) => {
      assert.ifError(err);
      assert.strictEqual(result, 10);
      done();
    })(source);
  });

  it('should handle empty stream with initial value', (done) => {
    const source = arrayToPullSource([]);
    const sum = (a, b) => a + b;

    pull_stream.reduce(sum, 5, (err, result) => {
      assert.ifError(err);
      assert.strictEqual(result, 5);
      done();
    })(source);
  });

  it('should handle empty stream without initial value', (done) => {
    const source = arrayToPullSource([]);
    const sum = (a, b) => a + b;

    pull_stream.reduce(sum, (err, result) => {
      assert.ifError(err);
      assert.strictEqual(result, null);
      done();
    })(source);
  });

  it('should propagate errors', (done) => {
    const error = new Error('test error');
    const source = (end, cb) => cb(error);

    pull_stream.reduce((a, b) => a + b, 0, (err, result) => {
      assert.strictEqual(err, error);
      assert.strictEqual(result, undefined);
      done();
    })(source);
  });

  it('should handle string concatenation', (done) => {
    const source = arrayToPullSource(['a', 'b', 'c']);
    const concat = (a, b) => (a || '') + b;

    pull_stream.reduce(concat, 'start:', (err, result) => {
      assert.ifError(err);
      assert.strictEqual(result, 'start:abc');
      done();
    })(source);
  });

  it('should handle single value stream without initial', (done) => {
    const source = arrayToPullSource([42]);
    const identity = (a, b) => b;

    pull_stream.reduce(identity, (err, result) => {
      assert.ifError(err);
      assert.strictEqual(result, 42);
      done();
    })(source);
  });

  it('should handle null/undefined values in stream', (done) => {
    const source = arrayToPullSource([null, undefined, 3]);
    const sum = (a, b) => (a || 0) + (b || 0);

    pull_stream.reduce(sum, 1, (err, result) => {
      assert.ifError(err);
      assert.strictEqual(result, 4); // 1 + null(0) + undefined(0) + 3
      done();
    })(source);
  });
});
