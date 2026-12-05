const assert = require('assert');
const pull_stream = require('pull-stream');
const { test } = require('node:test'); // Only needed if tester is not defined elsewhere

describe('pull_stream.filterNot', () => {
  it('should filter out values that pass the test', (done) => {
    const isEven = x => x % 2 === 0;
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    const filtered = pull_stream.filterNot(isEven);
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, [1, 3, 5]);
      done();
    });

    pull_stream(source, filtered, sink);
  });

  it('should work with a predicate function', (done) => {
    const greaterThanTen = x => x > 10;
    const source = pull_stream.values([5, 15, 8, 20, 3]);
    const filtered = pull_stream.filterNot(greaterThanTen);
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, [5, 8, 3]);
      done();
    });

    pull_stream(source, filtered, sink);
  });

  it('should pass through all values when test always returns false', (done) => {
    const alwaysFalse = () => false;
    const source = pull_stream.values(['a', 'b', 'c']);
    const filtered = pull_stream.filterNot(alwaysFalse);
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, ['a', 'b', 'c']);
      done();
    });

    pull_stream(source, filtered, sink);
  });

  it('should filter out all values when test always returns true', (done) => {
    const alwaysTrue = () => true;
    const source = pull_stream.values([1, 2, 3]);
    const filtered = pull_stream.filterNot(alwaysTrue);
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, []);
      done();
    });

    pull_stream(source, filtered, sink);
  });

  it('should handle empty streams', (done) => {
    const isTruthy = x => !!x;
    const source = pull_stream.values([]);
    const filtered = pull_stream.filterNot(isTruthy);
    const sink = pull_stream.collect((err, result) => {
      assert.ifError(err);
      assert.deepStrictEqual(result, []);
      done();
    });

    pull_stream(source, filtered, sink);
  });
});
