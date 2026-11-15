const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.collect', function() {
  it('should collect empty stream into empty array', function(done) {
    pull_stream(
      pull_stream.values([]),
      pull_stream.collect(function(err, arr) {
        assert.ifError(err);
        assert.deepStrictEqual(arr, []);
        done();
      })
    );
  });

  it('should collect single item stream', function(done) {
    pull_stream(
      pull_stream.values([42]),
      pull_stream.collect(function(err, arr) {
        assert.ifError(err);
        assert.deepStrictEqual(arr, [42]);
        done();
      })
    );
  });

  it('should collect multiple items in order', function(done) {
    pull_stream(
      pull_stream.values([1, 2, 3]),
      pull_stream.collect(function(err, arr) {
        assert.ifError(err);
        assert.deepStrictEqual(arr, [1, 2, 3]);
        done();
      })
    );
  });

  it('should propagate stream errors', function(done) {
    const testError = new Error('test error');
    pull_stream(
      pull_stream.values([1, 2]),
      pull_stream.map(function(x) {
        if (x === 2) throw testError;
        return x;
      }),
      pull_stream.collect(function(err, arr) {
        assert.strictEqual(err, testError);
        assert.strictEqual(arr, undefined);
        done();
      })
    );
  });

  it('should throw if callback is not provided', function() {
    assert.throws(
      () => pull_stream.collect(),
      /TypeError:.*callback.*function/
    );
  });

  it('should call callback exactly once', function(done) {
    let callCount = 0;
    pull_stream(
      pull_stream.values([1, 2, 3]),
      pull_stream.collect(function(err, arr) {
        callCount++;
        assert.ifError(err);
        assert.deepStrictEqual(arr, [1, 2, 3]);
        setTimeout(() => {
          assert.strictEqual(callCount, 1);
          done();
        }, 10);
      })
    );
  });
});
