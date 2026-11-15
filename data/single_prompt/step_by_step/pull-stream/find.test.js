const assert = require('assert');
const pull = require('pull-stream');
const find = require('pull-stream').find;

describe('pull-stream find', function() {
  it('should find item using test function', function(done) {
    pull(
      pull.values([1, 2, 3, 4]),
      find(function(x) { return x > 2; }, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 3);
        done();
      })
    );
  });

  it('should find item using property name', function(done) {
    pull(
      pull.values([{a:1}, {a:2}, {a:3}]),
      find('a', function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, {a:1});
        done();
      })
    );
  });

  it('should return first truthy item when no test provided', function(done) {
    pull(
      pull.values([null, false, 0, 'found', 'another']),
      find(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 'found');
        done();
      })
    );
  });

  it('should handle callback as first argument', function(done) {
    pull(
      pull.values([false, true, false]),
      find(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, true);
        done();
      })
    );
  });

  it('should handle stream end without match', function(done) {
    pull(
      pull.values([1, 2, 3]),
      find(function(x) { return x > 5; }, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should handle stream error', function(done) {
    const testError = new Error('test error');
    pull(
      pull.values([1, 2, 3]),
      pull.asyncMap(function(x, cb) {
        if (x === 3) return cb(testError);
        cb(null, x);
      }),
      find(function(x) { return x > 1; }, function(err, result) {
        assert.strictEqual(err, testError);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should stop stream after finding match', function(done) {
    let count = 0;
    pull(
      pull.values([1, 2, 3, 4]),
      pull.through(function(x) { count++; }),
      find(function(x) { return x === 2; }, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 2);
        assert.strictEqual(count, 2); // Should stop after 2
        done();
      })
    );
  });

  it('should handle stream ending with true (pull-stream end signal)', function(done) {
    pull(
      pull.values([]),
      find(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, null);
        done();
      })
    );
  });
});
