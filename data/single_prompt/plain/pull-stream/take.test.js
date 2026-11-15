const assert = require('assert');
const pull = require('pull-stream');
const take = require('pull-stream').take;

describe('pull-stream.take', function() {
  it('should take first n items when number is provided', function(done) {
    pull(
      pull.values([1, 2, 3, 4, 5]),
      take(3),
      pull.collect(function(err, arr) {
        assert.ifError(err);
        assert.deepStrictEqual(arr, [1, 2, 3]);
        done();
      })
    );
  });

  it('should end stream when test function returns false', function(done) {
    pull(
      pull.values([1, 3, 5, 7, 9, 2, 4]),
      take(function(x) { return x % 2 === 1; }), // take odd numbers until first even
      pull.collect(function(err, arr) {
        assert.ifError(err);
        assert.deepStrictEqual(arr, [1, 3, 5, 7, 9]);
        done();
      })
    );
  });

  it('should include first failing item when last:true', function(done) {
    pull(
      pull.values([1, 3, 5, 7, 9, 2, 4]),
      take(function(x) { return x % 2 === 1; }, { last: true }),
      pull.collect(function(err, arr) {
        assert.ifError(err);
        assert.deepStrictEqual(arr, [1, 3, 5, 7, 9, 2]);
        done();
      })
    );
  });

  it('should handle empty streams', function(done) {
    pull(
      pull.values([]),
      take(5),
      pull.collect(function(err, arr) {
        assert.ifError(err);
        assert.deepStrictEqual(arr, []);
        done();
      })
    );
  });

  it('should handle immediate end', function(done) {
    const source = function(abort, cb) {
      cb(true); // end immediately
    };

    pull(
      source,
      take(5),
      pull.collect(function(err, arr) {
        assert.strictEqual(err, true);
        assert.deepStrictEqual(arr, []);
        done();
      })
    );
  });

  it('should propagate errors', function(done) {
    const source = function(abort, cb) {
      cb(new Error('test error'));
    };

    pull(
      source,
      take(5),
      pull.collect(function(err, arr) {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'test error');
        assert.deepStrictEqual(arr, []);
        done();
      })
    );
  });

  it('should handle abort correctly', function(done) {
    let aborted = false;
    const source = function(abort, cb) {
      if (abort) {
        aborted = true;
        return cb(abort);
      }
      cb(null, 1);
    };

    const stream = pull(
      source,
      take(1)
    );

    stream(null, function() {
      stream(true, function(err) {
        assert.ifError(err);
        assert(aborted);
        done();
      });
    });
  });
});
