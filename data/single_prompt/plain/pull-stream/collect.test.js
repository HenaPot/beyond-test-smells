const assert = require('assert');
const pull = require('pull-stream');
const collect = require('pull-stream').collect;

describe('pull-stream.collect', function() {
  it('should collect values into an array', function(done) {
    const source = pull.values([1, 2, 3]);
    const sink = collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, [1, 2, 3]);
      done();
    });

    pull(source, sink);
  });

  it('should handle empty streams', function(done) {
    const source = pull.values([]);
    const sink = collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, []);
      done();
    });

    pull(source, sink);
  });

  it('should pass through errors', function(done) {
    const source = pull(
      pull.values([1, 2, 3]),
      pull.through(null, function(err) {
        // This will trigger an error in the stream
        if (!err) return done(new Error('Expected error was not thrown'));
      })
    );

    const sink = collect(function(err, result) {
      assert(err instanceof Error);
      assert.strictEqual(result, undefined);
      done();
    });

    pull(source, sink);
  });

  it('should maintain order of items', function(done) {
    const source = pull.values(['a', 'b', 'c']);
    const sink = collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, ['a', 'b', 'c']);
      done();
    });

    pull(source, sink);
  });

  it('should handle multiple data types', function(done) {
    const mixedData = [1, 'two', {three: 3}, [4]];
    const source = pull.values(mixedData);
    const sink = collect(function(err, result) {
      assert.ifError(err);
      assert.deepStrictEqual(result, mixedData);
      done();
    });

    pull(source, sink);
  });
});
