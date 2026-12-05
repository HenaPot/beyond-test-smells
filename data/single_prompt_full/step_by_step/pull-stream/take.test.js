const assert = require('assert');
const pull = require('pull-stream');
const take = require('pull-stream').take;

describe('pull-stream take', function() {
  it('should take N items when given a number', function(done) {
    pull(
      pull.values([1, 2, 3, 4, 5]),
      take(3),
      pull.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should take 0 items when given 0', function(done) {
    pull(
      pull.values([1, 2, 3]),
      take(0),
      pull.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should take all items when N > stream length', function(done) {
    pull(
      pull.values([1, 2]),
      take(5),
      pull.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2]);
        done();
      })
    );
  });

  it('should take items until test function returns false', function(done) {
    pull(
      pull.values([1, 2, 3, 4, 5, 6]),
      take(function(x) { return x < 4 }),
      pull.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should include first failing item when opts.last=true', function(done) {
    pull(
      pull.values([1, 2, 3, 4, 5]),
      take(function(x) { return x < 3 }, { last: true }),
      pull.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should handle empty streams', function(done) {
    pull(
      pull.values([]),
      take(5),
      pull.collect(function(err, results) {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should propagate errors', function(done) {
    const error = new Error('test error');
    pull(
      pull.values([1, 2, 3]),
      pull.asyncMap(function(x, cb) {
        if (x === 2) return cb(error);
        cb(null, x);
      }),
      take(5),
      pull.collect(function(err) {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should handle end signal properly', function(done) {
    const stream = take(2)();
    let ended = false;
    
    stream(null, function(end, data) {
      assert(!end);
      assert.strictEqual(data, 1);
      
      stream(null, function(end, data) {
        assert(!end);
        assert.strictEqual(data, 2);
        
        stream(true, function(end, data) {
          assert(end);
          done();
        });
      });
    });
    
    // Simulate source stream
    stream.source(null, function(end, cb) {
      if (ended) return cb(true);
      if (end) {
        ended = true;
        return cb(end);
      }
      cb(null, ++ended || 1);
    });
  });
});
