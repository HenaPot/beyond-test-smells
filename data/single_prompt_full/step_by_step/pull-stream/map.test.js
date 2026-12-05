const assert = require('assert');
const pull_stream = require('pull-stream');
const { map } = pull_stream;

describe('pull_stream.map', function() {
  it('should transform values using the mapper function', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const double = map(x => x * 2);
    
    pull_stream(
      source,
      double,
      pull_stream.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 4, 6]);
        done();
      })
    );
  });

  it('should support property access when mapper is string', function(done) {
    const source = pull_stream.values([{x:1}, {x:2}, {x:3}]);
    const getX = map('x');
    
    pull_stream(
      source,
      getX,
      pull_stream.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should use identity function when no mapper provided', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const identity = map();
    
    pull_stream(
      source,
      identity,
      pull_stream.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should handle mapper throwing errors', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const badMapper = map(x => {
      if (x === 2) throw new Error('Bad value');
      return x;
    });
    
    pull_stream(
      source,
      badMapper,
      pull_stream.collect(function(err, results) {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'Bad value');
        done();
      })
    );
  });

  it('should pass through end signal', function(done) {
    const source = pull_stream.values([]); // empty stream
    const mapper = map(x => x);
    
    pull_stream(
      source,
      mapper,
      pull_stream.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should handle abort signal', function(done) {
    let aborted = false;
    const source = function(abort, cb) {
      if (abort) {
        aborted = true;
        return cb(abort);
      }
      cb(false, 1);
    };
    const mapper = map(x => x);
    
    const stream = mapper(source);
    stream(true, function(abort) {
      assert.strictEqual(aborted, true);
      assert.strictEqual(abort, true);
      done();
    });
  });
});
