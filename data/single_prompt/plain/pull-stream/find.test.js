const assert = require('assert');
const pull_stream = require('pull-stream');
const { Readable } = require('stream');

describe('pull_stream.find', () => {
  it('should find the first matching item in the stream', (done) => {
    const source = pull_stream.values([1, 2, 3, 4, 5]);
    const testFn = (x) => x > 3;

    pull_stream(
      source,
      pull_stream.find(testFn, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 4);
        done();
      })
    );
  });

  it('should return null if no items match', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const testFn = (x) => x > 5;

    pull_stream(
      source,
      pull_stream.find(testFn, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should handle errors in the stream', (done) => {
    const error = new Error('Test error');
    const source = (abort, cb) => cb(error);

    pull_stream(
      source,
      pull_stream.find(() => true, (err, result) => {
        assert.strictEqual(err, error);
        assert.strictEqual(result, null);
        done();
      })
    );
  });

  it('should work with string property shorthand', (done) => {
    const source = pull_stream.values([
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
      { id: 3, name: 'Charlie' }
    ]);

    pull_stream(
      source,
      pull_stream.find('name', (err, result) => {
        assert.ifError(err);
        assert.deepStrictEqual(result, { id: 1, name: 'Alice' });
        done();
      })
    );
  });

  it('should stop the stream after finding a match', (done) => {
    let count = 0;
    const source = (abort, cb) => {
      if (count >= 5) return cb(true);
      cb(null, count++);
    };

    pull_stream(
      source,
      pull_stream.find((x) => x === 2, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 2);
        assert.strictEqual(count, 3); // Should stop after finding 2 (0,1,2)
        done();
      })
    );
  });

  it('should use the test function as callback if only one argument is provided', (done) => {
    const source = pull_stream.values([1, 2, 3]);
    const testFn = (x) => x === 2;

    pull_stream(
      source,
      pull_stream.find(testFn, (err, result) => {
        assert.ifError(err);
        assert.strictEqual(result, 2);
        done();
      })
    );
  });
});
