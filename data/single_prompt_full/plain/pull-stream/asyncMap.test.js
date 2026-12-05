const assert = require('assert');
const pull_stream = require('pull-stream');
const { describe, it } = require('mocha');

describe('asyncMap', () => {
  it('should pass through values when no map function is provided', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const noopMap = pull_stream.asyncMap();

    pull_stream(
      source,
      noopMap,
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should map values asynchronously', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const asyncDouble = pull_stream.asyncMap((n, cb) => {
      process.nextTick(() => cb(null, n * 2));
    });

    pull_stream(
      source,
      asyncDouble,
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 4, 6]);
        done();
      })
    );
  });

  it('should handle errors from the mapper', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const errorMap = pull_stream.asyncMap((n, cb) => {
      process.nextTick(() => {
        if (n === 2) cb(new Error('test error'));
        else cb(null, n);
      });
    });

    pull_stream(
      source,
      errorMap,
      pull_stream.collect((err) => {
        assert(err);
        assert.strictEqual(err.message, 'test error');
        done();
      })
    );
  });

  it('should handle source errors', (done) => {
    const source = (abort, cb) => {
      process.nextTick(() => cb(new Error('source error')));
    };
    const asyncDouble = pull_stream.asyncMap((n, cb) => {
      process.nextTick(() => cb(null, n * 2));
    });

    pull_stream(
      source,
      asyncDouble,
      pull_stream.collect((err) => {
        assert(err);
        assert.strictEqual(err.message, 'source error');
        done();
      })
    );
  });

  it('should handle abort during async operation', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    let callCount = 0;
    const slowMap = pull_stream.asyncMap((n, cb) => {
      callCount++;
      setTimeout(() => cb(null, n), 100);
    });

    const stream = pull_stream(
      source,
      slowMap,
      pull_stream.collect((err) => {
        assert.strictEqual(err, true); // our abort value
        assert.strictEqual(callCount, 1); // should only process first item
        done();
      })
    );

    // Abort after first item starts processing
    setTimeout(() => stream(true), 50);
  });

  it('should support property-based mapping', (done) => {
    const source = pull_stream.values([{x: 1}, {x: 2}, {x: 3}]);
    const propMap = pull_stream.asyncMap('x');

    pull_stream(
      source,
      propMap,
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });
});
