const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.through', function() {
  it('should pass data through without modification when no op is provided', function(done) {
    const input = [1, 2, 3];
    const expected = [...input];
    const actual = [];

    pull_stream(
      pull_stream.values(input),
      pull_stream.through(),
      pull_stream.collect((err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, expected);
        done();
      })
    );
  });

  it('should process data with the provided op function', function(done) {
    const input = [1, 2, 3];
    const expected = [2, 4, 6];
    const actual = [];
    let processedCount = 0;

    const double = x => {
      processedCount++;
      return x * 2;
    };

    pull_stream(
      pull_stream.values(input),
      pull_stream.through(double),
      pull_stream.collect((err, data) => {
        assert.ifError(err);
        assert.deepStrictEqual(data, input); // original data should be unchanged
        assert.strictEqual(processedCount, 3);
        done();
      })
    );
  });

  it('should call onEnd callback when stream ends normally', function(done) {
    const input = [1, 2, 3];
    let onEndCalled = false;

    pull_stream(
      pull_stream.values(input),
      pull_stream.through(null, () => {
        onEndCalled = true;
      }),
      pull_stream.collect((err) => {
        assert.ifError(err);
        assert.strictEqual(onEndCalled, true);
        done();
      })
    );
  });

  it('should call onEnd callback with error when stream aborts', function(done) {
    const input = [1, 2, 3];
    const testError = new Error('test error');
    let onEndCalledWith = null;

    const abortingSink = (read) => {
      return function (abort, cb) {
        if (abort) return cb(abort);
        read(null, function (end, data) {
          if (data === 2) return cb(testError); // abort on second value
          cb(end, data);
        });
      }
    };

    pull_stream(
      pull_stream.values(input),
      pull_stream.through(null, (err) => {
        onEndCalledWith = err;
      }),
      abortingSink,
      (err) => {
        assert.strictEqual(err, testError);
        assert.strictEqual(onEndCalledWith, testError);
        done();
      }
    );
  });

  it('should only call onEnd callback once', function(done) {
    const input = [1, 2, 3];
    let onEndCallCount = 0;

    pull_stream(
      pull_stream.values(input),
      pull_stream.through(null, () => {
        onEndCallCount++;
      }),
      pull_stream.collect((err) => {
        assert.ifError(err);
        assert.strictEqual(onEndCallCount, 1);
        done();
      })
    );
  });

  it('should handle null/undefined data values', function(done) {
    const input = [null, undefined, 0];
    let processedCount = 0;

    const op = (data) => {
      processedCount++;
      assert(data === null || data === undefined || data === 0);
    };

    pull_stream(
      pull_stream.values(input),
      pull_stream.through(op),
      pull_stream.collect((err) => {
        assert.ifError(err);
        assert.strictEqual(processedCount, 3);
        done();
      })
    );
  });
});
