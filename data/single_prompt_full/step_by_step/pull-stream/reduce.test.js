const assert = require('assert');
const pull_stream = require('pull-stream');
const reduce = pull_stream.reduce;

describe('pull-stream.reduce', function() {
  it('should reduce with initial accumulator', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const sum = (a, b) => a + b;
    
    pull_stream(
      source,
      reduce(sum, 10, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 16); // 10 + 1 + 2 + 3
        done();
      })
    );
  });

  it('should reduce without initial accumulator (first value as seed)', function(done) {
    const source = pull_stream.values([5, 10, 15]);
    const sum = (a, b) => a + b;
    
    pull_stream(
      source,
      reduce(sum, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 30); // 5 + 10 + 15
        done();
      })
    );
  });

  it('should handle empty stream with initial accumulator', function(done) {
    const source = pull_stream.values([]);
    const sum = (a, b) => a + b;
    
    pull_stream(
      source,
      reduce(sum, 42, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 42);
        done();
      })
    );
  });

  it('should handle empty stream without initial accumulator', function(done) {
    const source = pull_stream.values([]);
    const sum = (a, b) => a + b;
    
    pull_stream(
      source,
      reduce(sum, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, undefined);
        done();
      })
    );
  });

  it('should handle stream errors', function(done) {
    const source = function() {
      return function(end, cb) {
        cb(new Error('test error'));
      };
    };
    const sum = (a, b) => a + b;
    
    pull_stream(
      source,
      reduce(sum, 0, function(err, result) {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'test error');
        done();
      })
    );
  });

  it('should handle reducer errors', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const badReducer = (a, b) => {
      throw new Error('reducer error');
    };
    
    pull_stream(
      source,
      reduce(badReducer, 0, function(err, result) {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'reducer error');
        done();
      })
    );
  });

  it('should work with single value stream without accumulator', function(done) {
    const source = pull_stream.values([42]);
    const sum = (a, b) => a + b;
    
    pull_stream(
      source,
      reduce(sum, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 42);
        done();
      })
    );
  });
});
