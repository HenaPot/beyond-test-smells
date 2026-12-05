const assert = require('assert');
const pull_stream = require('pull-stream');
const { flatten } = pull_stream;
const { values, drain, collect, once } = pull_stream;

describe('pull-stream.flatten', function() {
  it('should flatten a stream of streams into a single stream', function(done) {
    const source = values([
      values([1, 2]),
      values([3, 4]),
      values([5, 6])
    ]);
    
    pull_stream(
      source,
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3, 4, 5, 6]);
        done();
      })
    );
  });

  it('should handle empty streams', function(done) {
    const source = values([
      values([]),
      values([]),
      values([])
    ]);
    
    pull_stream(
      source,
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, []);
        done();
      })
    );
  });

  it('should handle mixed empty and non-empty streams', function(done) {
    const source = values([
      values([1, 2]),
      values([]),
      values([3, 4])
    ]);
    
    pull_stream(
      source,
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3, 4]);
        done();
      })
    );
  });

  it('should handle single values as streams', function(done) {
    const source = values([
      once(1),
      once(2),
      values([3, 4])
    ]);
    
    pull_stream(
      source,
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3, 4]);
        done();
      })
    );
  });

  it('should handle abort correctly', function(done) {
    const source = values([
      values([1, 2]),
      values([3, 4]),
      values([5, 6])
    ]);
    
    const flattened = flatten()(source);
    
    // Read first two values
    flattened(null, function(err, data1) {
      assert.ifError(err);
      assert.strictEqual(data1, 1);
      
      flattened(null, function(err, data2) {
        assert.ifError(err);
        assert.strictEqual(data2, 2);
        
        // Then abort
        flattened(true, function(err) {
          assert.ok(err);
          done();
        });
      });
    });
  });

  it('should propagate errors from inner streams', function(done) {
    const error = new Error('test error');
    const source = values([
      values([1, 2]),
      (function() {
        return function(abort, cb) {
          cb(error);
        };
      })(),
      values([3, 4])
    ]);
    
    pull_stream(
      source,
      flatten(),
      drain(null, function(err) {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should handle end of stream of streams', function(done) {
    const source = values([
      values([1, 2]),
      values([3, 4])
    ]);
    
    pull_stream(
      source,
      flatten(),
      collect(function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, [1, 2, 3, 4]);
        done();
      })
    );
  });
});
