const assert = require('assert');
const pull = require('pull-stream');
const collect = require('pull-stream').collect;

describe('pull-stream.collect', function() {
  it('should collect values from a synchronous stream', function(done) {
    pull(
      pull.values([1, 2, 3]),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3]);
        done();
      })
    );
  });

  it('should handle an empty stream', function(done) {
    pull(
      pull.values([]),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should collect values including null and undefined', function(done) {
    pull(
      pull.values([null, undefined, 0, false, '']),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [null, undefined, 0, false, '']);
        done();
      })
    );
  });

  it('should propagate stream errors to callback', function(done) {
    const testError = new Error('test error');
    pull(
      pull.values([1, 2, 3]),
      pull.asyncMap(function(data, cb) {
        if (data === 2) return cb(testError);
        cb(null, data);
      }),
      collect(function(err, result) {
        assert.strictEqual(err, testError);
        assert.ok(Array.isArray(result)); // might have partial results
        done();
      })
    );
  });

  it('should handle asynchronous streams', function(done) {
    pull(
      pull.infinite(function() {
        return Math.random();
      }),
      pull.take(5),
      collect(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result.length, 5);
        done();
      })
    );
  });

  it('should throw if callback is not a function', function() {
    assert.throws(
      () => collect(null),
      TypeError
    );
    assert.throws(
      () => collect(123),
      TypeError
    );
    assert.throws(
      () => collect('not a function'),
      TypeError
    );
  });

  it('should handle stream that never ends (with timeout)', function(done) {
    this.timeout(100); // short timeout for test
    
    let called = false;
    pull(
      pull.infinite(() => 1),
      collect(function() {
        called = true;
      })
    );

    // Verify callback wasn't called immediately
    setTimeout(() => {
      assert.strictEqual(called, false);
      done();
    }, 50);
  });
});
