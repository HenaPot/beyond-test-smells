const assert = require('assert');
const pull_stream = require('pull-stream');
const asyncMap = pull_stream.asyncMap;

describe('pull-stream.asyncMap', () => {
  it('should map values asynchronously', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const mapper = (x, cb) => process.nextTick(() => cb(null, x * 2));
    
    pull_stream(
      source,
      asyncMap(mapper),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 4, 6]);
        done();
      })
    );
  });

  it('should handle empty source', (done) => {
    const source = pull_stream.values([]);
    const mapper = (x, cb) => process.nextTick(() => cb(null, x));
    
    pull_stream(
      source,
      asyncMap(mapper),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should propagate mapper errors', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const mapper = (x, cb) => process.nextTick(() => cb(new Error('mapper error')));
    
    pull_stream(
      source,
      asyncMap(mapper),
      pull_stream.collect((err) => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'mapper error');
        done();
      })
    );
  });

  it('should propagate source errors', (done) => {
    const source = (abort, cb) => cb(new Error('source error'));
    const mapper = (x, cb) => process.nextTick(() => cb(null, x));
    
    pull_stream(
      source,
      asyncMap(mapper),
      pull_stream.collect((err) => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'source error');
        done();
      })
    );
  });

  it('should handle immediate abort', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const mapper = (x, cb) => process.nextTick(() => cb(null, x));
    const abortError = new Error('aborted');
    
    pull_stream(
      source,
      asyncMap(mapper),
      pull_stream.collect((err) => {
        assert.strictEqual(err, abortError);
        done();
      })
    )(abortError);
  });

  it('should handle abort during async operation', (done) => {
    let mapped = false;
    const source = pull_stream.values([1]);
    const mapper = (x, cb) => setTimeout(() => {
      mapped = true;
      cb(null, x);
    }, 50);
    const abortError = new Error('aborted');
    
    const stream = pull_stream(
      source,
      asyncMap(mapper),
      pull_stream.collect((err) => {
        assert.strictEqual(err, abortError);
        assert.strictEqual(mapped, false, 'should not complete mapping after abort');
        done();
      })
    );
    
    // Give mapper time to start but not complete
    setTimeout(() => stream(abortError), 10);
  });

  it('should process one item at a time', (done) => {
    const items = [1, 2, 3];
    const source = pull_stream.values(items);
    let active = 0;
    
    const mapper = (x, cb) => {
      active++;
      assert.strictEqual(active, 1, 'only one async operation should be active');
      process.nextTick(() => {
        active--;
        cb(null, x);
      });
    };
    
    pull_stream(
      source,
      asyncMap(mapper),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, items);
        done();
      })
    );
  });

  it('should return identity function when no mapper provided', () => {
    const result = asyncMap();
    assert.strictEqual(result, pull_stream.through);
  });
});
