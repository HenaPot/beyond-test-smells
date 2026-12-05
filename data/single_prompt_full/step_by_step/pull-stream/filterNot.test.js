const assert = require('assert');
const pull_stream = require('pull-stream');
const { filterNot } = pull_stream;

describe('filterNot', () => {
  it('should exclude items that pass the test function', (done) => {
    const isEven = x => x % 2 === 0;
    pull_stream(
      pull_stream.values([1, 2, 3, 4, 5]),
      filterNot(isEven),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 3, 5]);
        done();
      })
    );
  });

  it('should include items that fail the test function', (done) => {
    const isLong = s => s.length > 3;
    pull_stream(
      pull_stream.values(['a', 'ab', 'abc', 'abcd']),
      filterNot(isLong),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, ['a', 'ab', 'abc']);
        done();
      })
    );
  });

  it('should work with primitive test values (strict equality)', (done) => {
    pull_stream(
      pull_stream.values([null, undefined, 0, '', false, true, 'test']),
      filterNot(null),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [undefined, 0, '', false, true, 'test']);
        done();
      })
    );
  });

  it('should handle empty streams', (done) => {
    pull_stream(
      pull_stream.values([]),
      filterNot(() => true),
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, []);
        done();
      })
    );
  });

  it('should propagate errors from test function', (done) => {
    const error = new Error('Test error');
    pull_stream(
      pull_stream.values([1, 2, 3]),
      filterNot(() => { throw error; }),
      pull_stream.collect((err) => {
        assert.strictEqual(err, error);
        done();
      })
    );
  });

  it('should handle falsy test functions as always passing', (done) => {
    pull_stream(
      pull_stream.values([1, 2, 3]),
      filterNot(null), // No test function
      pull_stream.collect((err, results) => {
        assert.ifError(err);
        assert.deepStrictEqual(results, [1, 2, 3]);
        done();
      })
    );
  });
});
