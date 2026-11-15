const assert = require('assert');
const pull_stream = require('pull-stream');
const { map } = pull_stream;

describe('pull-stream.map', () => {
  it('should map values using provided function', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const mapper = x => x * 2;
    const mapped = pull_stream(
      source,
      map(mapper),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 4, 6]);
        done();
      })
    );
  });

  it('should use property access when mapper is string', (done) => {
    const source = pull_stream.values([{x:1}, {x:2}, {x:3}]);
    const mapped = pull_stream(
      source,
      map('x'),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });

  it('should use identity function when no mapper provided', (done) => {
    const source = pull_stream.values(['a', 'b', 'c']);
    const mapped = pull_stream(
      source,
      map(),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, ['a', 'b', 'c']);
        done();
      })
    );
  });

  it('should propagate errors from mapper', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const mapper = x => {
      if (x === 2) throw new Error('test error');
      return x;
    };
    const mapped = pull_stream(
      source,
      map(mapper),
      pull_stream.collect((err, results) => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'test error');
        done();
      })
    );
  });

  it('should handle empty stream', (done) => {
    const source = pull_stream.values([]);
    const mapper = x => x * 2;
    const mapped = pull_stream(
      source,
      map(mapper),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should propagate abort signal', (done) => {
    let aborted = false;
    const source = (abort, cb) => {
      if (abort) {
        aborted = true;
        return cb(abort);
      }
      cb(null, 1);
    };
    const mapper = x => x;
    const mapped = pull_stream(
      source,
      map(mapper),
      pull_stream.drain(null, (err) => {
        assert(err === true); // our abort value
        assert(aborted);
        done();
      })
    );
    
    mapped(true, () => {}); // send abort
  });

  it('should handle undefined/null values', (done) => {
    const source = pull_stream.values([undefined, null, 0]);
    const mapper = x => x == null ? 'default' : x;
    const mapped = pull_stream(
      source,
      map(mapper),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, ['default', 'default', 0]);
        done();
      })
    );
  });
});
