const assert = require('assert');
const pull_stream = require('pull-stream');
const { flatten } = pull_stream;
const { values, once, drain, collect } = pull_stream;

describe('pull-stream.flatten', function() {
  it('should flatten a stream of streams', function(done) {
    const streams = [
      values([1, 2]),
      values([3, 4]),
      values([5, 6])
    ];

    pull_stream(
      values(streams),
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3, 4, 5, 6]);
        done();
      })
    );
  });

  it('should handle empty streams', function(done) {
    pull_stream(
      values([values([]), values([1]), values([]), values([2])]),
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2]);
        done();
      })
    );
  });

  it('should handle mixed stream types', function(done) {
    pull_stream(
      values([
        values([1, 2]),
        [3, 4], // array as stream
        5,      // single value
        values([6])
      ]),
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3, 4, 5, 6]);
        done();
      })
    );
  });

  it('should propagate errors from inner streams', function(done) {
    const error = new Error('test error');
    const errorStream = function() {
      return function(abort, cb) {
        cb(error);
      };
    };

    pull_stream(
      values([values([1]), errorStream(), values([2])]),
      flatten(),
      collect(function(err, result) {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should handle immediate abort', function(done) {
    const abortError = new Error('abort');
    let aborted = false;

    const source = function(abort, cb) {
      if (abort) {
        aborted = true;
        return cb(abort);
      }
      cb(null, values([1, 2]));
    };

    const flattened = flatten()(source);

    flattened(abortError, function(err) {
      assert.strictEqual(err, abortError);
      assert(aborted, 'source should have been aborted');
      done();
    });
  });

  it('should handle abort during stream processing', function(done) {
    let innerAborted = false;
    let outerAborted = false;
    const abortError = new Error('abort');

    const inner = function(abort, cb) {
      if (abort) {
        innerAborted = true;
        return cb(abort);
      }
      cb(null, 1); // emit one value
    };

    const outer = function(abort, cb) {
      if (abort) {
        outerAborted = true;
        return cb(abort);
      }
      cb(null, inner);
    };

    const flattened = flatten()(outer);

    // First read to start the stream
    flattened(null, function(err, data) {
      assert.ifError(err);
      assert.strictEqual(data, 1);

      // Then abort
      flattened(abortError, function(err) {
        assert.strictEqual(err, abortError);
        assert(innerAborted, 'inner stream should be aborted');
        assert(outerAborted, 'outer stream should be aborted');
        done();
      });
    });
  });

  it('should handle immediate end of parent stream', function(done) {
    pull_stream(
      values([]), // empty parent stream
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });
});
