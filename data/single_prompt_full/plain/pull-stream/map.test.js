const assert = require('assert');
const pull_stream = require('pull-stream');
const map = pull_stream.map;

describe('pull-stream.map', function() {
  it('should return identity function when no mapper is provided', function() {
    const result = map();
    assert.strictEqual(result, pull_stream.id, 'should return identity function');
  });

  it('should map values using a function mapper', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const mapper = x => x * 2;
    const stream = map(mapper)(source);

    pull_stream.collect(stream, function(err, results) {
      assert.ifError(err);
      assert.deepStrictEqual(results, [2, 4, 6]);
      done();
    });
  });

  it('should map values using a string property mapper', function(done) {
    const source = pull_stream.values([{val: 1}, {val: 2}, {val: 3}]);
    const stream = map('val')(source);

    pull_stream.collect(stream, function(err, results) {
      assert.ifError(err);
      assert.deepStrictEqual(results, [1, 2, 3]);
      done();
    });
  });

  it('should handle errors in mapper function', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const error = new Error('test error');
    const mapper = x => {
      if (x === 2) throw error;
      return x;
    };
    const stream = map(mapper)(source);

    pull_stream.collect(stream, function(err, results) {
      assert.strictEqual(err, error);
      assert.strictEqual(results, undefined);
      done();
    });
  });

  it('should pass through end signal', function(done) {
    const source = pull_stream.values([]);
    const mapper = x => x;
    const stream = map(mapper)(source);

    pull_stream.collect(stream, function(err, results) {
      assert.ifError(err);
      assert.deepStrictEqual(results, []);
      done();
    });
  });

  it('should handle abort signal', function(done) {
    let aborted = false;
    const source = function(abort, cb) {
      if (abort) {
        aborted = true;
        return cb(abort);
      }
      cb(null, 1);
    };
    const mapper = x => x;
    const stream = map(mapper)(source);

    const abortError = new Error('abort test');
    stream(abortError, function(err) {
      assert.strictEqual(err, abortError);
      assert(aborted, 'source should have been aborted');
      done();
    });
  });
});
