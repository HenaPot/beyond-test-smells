const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.take', () => {
  it('should take N items when given a number', (done) => {
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    const take3 = pull_stream.take(3);
    
    pull_stream(
      source,
      take3,
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should take items while test function returns truthy', (done) => {
    const source = pull_stream.values([1, 2, 3, 4, 5, 6]);
    const takeWhileLessThan4 = pull_stream.take(x => x < 4);
    
    pull_stream(
      source,
      takeWhileLessThan4,
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should include last item when opts.last is true', (done) => {
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    const takeUntil4WithLast = pull_stream.take(x => x < 4, { last: true });
    
    pull_stream(
      source,
      takeUntil4WithLast,
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3, 4]);
        done();
      })
    );
  });

  it('should handle empty source', (done) => {
    const source = pull_stream.values([]);
    const take3 = pull_stream.take(3);
    
    pull_stream(
      source,
      take3,
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should terminate source when done', (done) => {
    let terminated = false;
    const source = (end, cb) => {
      if (end) {
        terminated = true;
        return cb(end);
      }
      cb(null, 1);
    };
    
    const take1 = pull_stream.take(1);
    
    pull_stream(
      source,
      take1,
      pull_stream.collect((err) => {
        assert.ifError(err);
        assert.strictEqual(terminated, true);
        done();
      })
    );
  });

  it('should propagate errors', (done) => {
    const error = new Error('test error');
    const source = (end, cb) => {
      if (end) return cb(end);
      cb(error);
    };
    
    const take1 = pull_stream.take(1);
    
    pull_stream(
      source,
      take1,
      pull_stream.collect((err) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should handle end signal', (done) => {
    let ended = false;
    const source = (end, cb) => {
      if (end) {
        ended = true;
        return cb(end);
      }
      cb(null, 1);
    };
    
    const take1 = pull_stream.take(1);
    
    pull_stream(
      source,
      take1,
      (end, cb) => {
        if (end) {
          assert.strictEqual(ended, true);
          cb(end);
          done();
        } else {
          cb();
        }
      }
    );
  });
});
