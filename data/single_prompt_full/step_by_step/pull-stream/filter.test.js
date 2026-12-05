const assert = require('assert');
const pull_stream = require('pull-stream');
const { filter } = pull_stream;

describe('pull-stream.filter', () => {
  it('should filter values using a function predicate', (done) => {
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    const isEven = (x) => x % 2 === 0;
    const filtered = pull_stream(
      source,
      filter(isEven),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [2, 4]);
        done();
      })
    );
  });

  it('should filter values using a regex', (done) => {
    const source = pull_stream.values(['foo', 'bar', 'baz']);
    const filtered = pull_stream(
      source,
      filter(/^b/),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, ['bar', 'baz']);
        done();
      })
    );
  });

  it('should handle empty streams', (done) => {
    const source = pull_stream.values([]);
    const isEven = (x) => x % 2 === 0;
    const filtered = pull_stream(
      source,
      filter(isEven),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should pass through stream end', (done) => {
    const source = pull_stream.values([1]);
    let ended = false;
    const testStream = filter(() => false)(source);
    testStream(null, function (end) {
      ended = true;
      assert.equal(end, true);
      done();
    });
  });

  it('should handle errors from test function', (done) => {
    const source = pull_stream.values([1]);
    const testStream = filter(() => {
      throw new Error('test error');
    })(source);
    testStream(null, function (err) {
      assert(err instanceof Error);
      assert.equal(err.message, 'test error');
      done();
    });
  });

  it('should handle null/undefined values', (done) => {
    const source = pull_stream.values([null, undefined, 0, false]);
    const testStream = filter((x) => x !== undefined)(source);
    pull_stream(
      testStream,
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [null, 0, false]);
        done();
      })
    );
  });

  it('should throw for invalid test parameter', () => {
    assert.throws(() => {
      filter(123);
    }, /function or regex/);
  });
});
