const assert = require('assert');
const pull_stream = require('pull-stream');
const reduce = pull_stream.reduce;

describe('pull_stream.reduce', function() {
  it('should reduce values with initial accumulator', function(done) {
    const source = pull_stream.values([1, 2, 3, 4]);
    const reducer = (acc, val) => acc + val;

    pull_stream(
      source,
      reduce(reducer, 10, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 20); // 10 + 1 + 2 + 3 + 4
        done();
      })
    );
  });

  it('should reduce values without initial accumulator', function(done) {
    const source = pull_stream.values([1, 2, 3, 4]);
    const reducer = (acc, val) => (acc || 0) + val;

    pull_stream(
      source,
      reduce(reducer, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 10); // 1 + 2 + 3 + 4
        done();
      })
    );
  });

  it('should handle empty stream with initial accumulator', function(done) {
    const source = pull_stream.values([]);
    const reducer = (acc, val) => acc + val;

    pull_stream(
      source,
      reduce(reducer, 5, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 5); // initial accumulator untouched
        done();
      })
    );
  });

  it('should handle empty stream without initial accumulator', function(done) {
    const source = pull_stream.values([]);
    const reducer = (acc, val) => acc + val;

    pull_stream(
      source,
      reduce(reducer, function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, null); // no initial value and no data
        done();
      })
    );
  });

  it('should handle error from source', function(done) {
    const source = (abort, cb) => cb(new Error('test error'));
    const reducer = (acc, val) => acc + val;

    pull_stream(
      source,
      reduce(reducer, 0, function(err, result) {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'test error');
        done();
      })
    );
  });

  it('should work with curried version (2 arguments)', function(done) {
    const source = pull_stream.values([1, 2, 3]);
    const reducer = (acc, val) => (acc || 0) + val;
    const reduceFn = reduce(reducer);

    pull_stream(
      source,
      reduceFn(function(err, result) {
        assert.ifError(err);
        assert.strictEqual(result, 6); // 1 + 2 + 3
        done();
      })
    );
  });

  it('should handle complex reduction operations', function(done) {
    const source = pull_stream.values([{value: 1}, {value: 2}, {value: 3}]);
    const reducer = (acc, obj) => {
      acc = acc || {sum: 0, count: 0};
      acc.sum += obj.value;
      acc.count++;
      return acc;
    };

    pull_stream(
      source,
      reduce(reducer, function(err, result) {
        assert.ifError(err);
        assert.deepStrictEqual(result, {
          sum: 6,
          count: 3
        });
        done();
      })
    );
  });
});
