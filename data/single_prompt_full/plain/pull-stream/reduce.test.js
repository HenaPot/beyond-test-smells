const assert = require('assert');
const pull_stream = require('pull-stream');
const { reduce } = pull_stream;

describe('pull_stream.reduce', () => {
  it('should reduce values synchronously with initial accumulator', (done) => {
    const source = pull_stream.values([1, 2, 3, 4]);
    const reducer = (acc, val) => (acc || 0) + val;

    pull_stream(
      source,
      reduce(reducer, 0, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 10);
        done();
      })
    );
  });

  it('should reduce values synchronously without initial accumulator', (done) => {
    const source = pull_stream.values([1, 2, 3, 4]);
    const reducer = (acc, val) => (acc || 0) + val;

    pull_stream(
      source,
      reduce(reducer, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 10);
        done();
      })
    );
  });

  it('should handle empty stream with initial accumulator', (done) => {
    const source = pull_stream.values([]);
    const reducer = (acc, val) => (acc || 0) + val;

    pull_stream(
      source,
      reduce(reducer, 42, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 42);
        done();
      })
    );
  });

  it('should handle empty stream without initial accumulator', (done) => {
    const source = pull_stream.values([]);
    const reducer = (acc, val) => (acc || 0) + val;

    pull_stream(
      source,
      reduce(reducer, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should propagate errors', (done) => {
    const source = (abort, cb) => cb(new Error('test error'));
    const reducer = (acc, val) => (acc || 0) + val;

    pull_stream(
      source,
      reduce(reducer, 0, (err, result) => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'test error');
        done();
      })
    );
  });

  it('should work with curried version (2 arguments)', (done) => {
    const source = pull_stream.values([1, 2, 3, 4]);
    const reducer = (acc, val) => (acc || 0) + val;
    const reduceFn = reduce(reducer);

    pull_stream(
      source,
      reduceFn((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 10);
        done();
      })
    );
  });

  it('should work with object accumulation', (done) => {
    const source = pull_stream.values([
      { type: 'a', value: 1 },
      { type: 'b', value: 2 },
      { type: 'a', value: 3 }
    ]);
    const reducer = (acc, val) => {
      acc = acc || { a: 0, b: 0 };
      acc[val.type] += val.value;
      return acc;
    };

    pull_stream(
      source,
      reduce(reducer, null, (err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, { a: 4, b: 2 });
        done();
      })
    );
  });
});
