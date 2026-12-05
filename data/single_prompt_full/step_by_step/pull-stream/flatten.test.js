const assert = require('assert');
const pull = require('pull-stream');
const flatten = require('pull-stream').flatten;

describe('pull-stream flatten', () => {
  it('flattens a stream of streams into single stream', (done) => {
    const source = [
      pull.values([1, 2]),
      pull.values([3, 4]),
      pull.values([5])
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3, 4, 5]);
        done();
      })
    );
  });

  it('handles empty streams', (done) => {
    const source = [
      pull.values([]),
      pull.values([1]),
      pull.values([]),
      pull.values([2, 3])
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('handles mixed stream/non-stream values', (done) => {
    const source = [
      1,
      pull.values([2, 3]),
      'hello',
      pull.values([4])
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3, 'hello', 4]);
        done();
      })
    );
  });

  it('propagates errors from inner streams', (done) => {
    const error = new Error('test error');
    const source = [
      pull.values([1, 2]),
      pull.error(error),
      pull.values([3, 4])
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('handles abort from consumer', (done) => {
    const source = pull(
      pull.values([
        pull.values([1, 2, 3]),
        pull.values([4, 5, 6])
      ]),
      flatten()
    );

    let count = 0;
    source(null, function next(abort, cb) {
      if (abort) return cb(abort);
      count++;
      if (count === 3) { // abort after reading 2 items
        return source(true, function(err) {
          assert.ifError(err);
          done();
        });
      }
      cb(null, function(err, data) {
        assert.ifError(err);
        next(null, cb);
      });
    });
  });

  it('handles empty input stream', (done) => {
    pull(
      pull.values([]),
      flatten(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });
});
