const assert = require('assert');
const pull = require('pull-stream');
const collect = require('pull-stream').collect;

describe('pull-stream.collect', function() {
  it('should collect all items into an array', function(done) {
    pull(
      pull.values([1, 2, 3]),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3]);
        done();
      })
    );
  });

  it('should handle empty streams', function(done) {
    pull(
      pull.values([]),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle errors', function(done) {
    const testError = new Error('test error');
    pull(
      pull.values([1, 2, 3]),
      pull.asyncMap(function(item, cb) {
        process.nextTick(function() {
          cb(testError);
        });
      }),
      collect(function(err, result) {
        assert.strictEqual(err, testError);
        assert.strictEqual(result, undefined);
        done();
      })
    );
  });

  it('should collect objects of different types', function(done) {
    const input = [1, 'two', {three: 3}, [4]];
    pull(
      pull.values(input),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, input);
        done();
      })
    );
  });

  it('should maintain order of items', function(done) {
    pull(
      pull.values(['a', 'b', 'c']),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, ['a', 'b', 'c']);
        done();
      })
    );
  });
});
