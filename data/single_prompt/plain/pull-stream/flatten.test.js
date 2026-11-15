const assert = require('assert');
const pull = require('pull-stream');
const { flatten } = require('pull-stream');

describe('pull-stream.flatten', () => {
  it('should flatten a stream of streams into a single stream', (done) => {
    const source = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
        done();
      })
    );
  });

  it('should handle empty streams', (done) => {
    const source = [
      [],
      [],
      []
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should handle mixed empty and non-empty streams', (done) => {
    const source = [
      [1, 2],
      [],
      [3, 4]
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3, 4]);
        done();
      })
    );
  });

  it('should handle stream of values', (done) => {
    const source = [
      pull.values([1, 2]),
      pull.values([3, 4])
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3, 4]);
        done();
      })
    );
  });

  it('should propagate errors from inner streams', (done) => {
    const source = [
      [1, 2],
      (abort, cb) => cb(new Error('test error')),
      [3, 4]
    ];

    pull(
      pull.values(source),
      flatten(),
      pull.collect((err, results) => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'test error');
        done();
      })
    );
  });

  it('should handle abort correctly', (done) => {
    const source = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]
    ];

    const flattened = flatten()(pull.values(source));

    // Read first two items
    let count = 0;
    function readNext() {
      flattened(null, (err, data) => {
        if (err) {
          done(err);
          return;
        }

        if (count === 0) {
          assert.strictEqual(data, 1);
          count++;
          readNext();
        } else if (count === 1) {
          assert.strictEqual(data, 2);
          count++;
          // Now abort
          flattened(true, (abortErr) => {
            assert.ifError(abortErr);
            done();
          });
        }
      });
    }

    readNext();
  });

  it('should handle single values in streams', (done) => {
    const source = [
      [1],
      [2],
      [3]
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
});
