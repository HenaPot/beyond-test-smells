const assert = require('assert');
const pull_stream = require('pull-stream');
const { drain } = pull_stream;

describe('pull-stream.find', () => {
  it('should find first matching item with function test', (done) => {
    const source = pull_stream.values([1, 2, 3, 4]);
    pull_stream(
      source,
      pull_stream.find((x) => x > 2, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 3);
        done();
      })
    );
  });

  it('should find first matching item with property name', (done) => {
    const source = pull_stream.values([{id: 1}, {id: 2}, {id: 3}]);
    pull_stream(
      source,
      pull_stream.find('id', (err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, {id: 1});
        done();
      })
    );
  });

  it('should return null if no items match', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    pull_stream(
      source,
      pull_stream.find((x) => x > 5, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should handle empty stream', (done) => {
    const source = pull_stream.values([]);
    pull_stream(
      source,
      pull_stream.find((x) => true, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should stop stream after first match', (done) => {
    const source = pull_stream.values([1, 2, 3, 4]);
    let seen = [];
    pull_stream(
      source,
      pull_stream.through((x) => seen.push(x)),
      pull_stream.find((x) => x === 2, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 2);
        assert.deepStrictEqual(seen, [1, 2]);
        done();
      })
    );
  });

  it('should handle error case', (done) => {
    const source = (abort, cb) => cb(new Error('test error'));
    pull_stream(
      source,
      pull_stream.find((x) => true, (err, result) => {
        assert(err instanceof Error);
        assert.strictEqual(err.message, 'test error');
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should work with test as only callback', (done) => {
    const source = pull_stream.values([false, true, false]);
    pull_stream(
      source,
      pull_stream.find((err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, true);
        done();
      })
    );
  });
});
