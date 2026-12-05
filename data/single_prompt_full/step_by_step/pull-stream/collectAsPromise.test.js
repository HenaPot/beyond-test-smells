const assert = require('assert');
const pull_stream = require('pull-stream');
const { collectAsPromise } = pull_stream;

describe('collectAsPromise', () => {
  it('should collect values from a successful stream', async () => {
    const source = pull_stream.values([1, 2, 3]);
    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, [1, 2, 3]);
  });

  it('should resolve with empty array for empty stream', async () => {
    const source = pull_stream.values([]);
    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, []);
  });

  it('should reject when stream errors', async () => {
    const error = new Error('test error');
    const source = (abort, cb) => {
      cb(error);
    };

    try {
      await collectAsPromise()(source);
      assert.fail('should have thrown');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });

  it('should handle asynchronous streams', async () => {
    const source = pull_stream.asyncMap((data, cb) => {
      setTimeout(() => cb(null, data * 2), 10);
    }, pull_stream.values([1, 2, 3]));

    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, [2, 4, 6]);
  });

  it('should handle null/undefined values in stream', async () => {
    const source = pull_stream.values([null, undefined, 0]);
    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, [null, undefined, 0]);
  });

  it('should preserve order of values', async () => {
    const source = pull_stream.values(['a', 'b', 'c']);
    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, ['a', 'b', 'c']);
  });

  it('should reject if source is not a function', async () => {
    try {
      await collectAsPromise()(null);
      assert.fail('should have thrown');
    } catch (err) {
      assert(err instanceof Error);
    }
  });
});
