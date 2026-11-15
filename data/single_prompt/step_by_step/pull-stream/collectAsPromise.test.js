const assert = require('assert');
const pull_stream = require('pull-stream');
const { collectAsPromise } = pull_stream;

describe('collectAsPromise', () => {
  it('should resolve with array for successful stream', async () => {
    const source = pull_stream.values([1, 2, 3]);
    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, [1, 2, 3]);
    assert(Array.isArray(result));
  });

  it('should reject when stream errors', async () => {
    const error = new Error('test error');
    const source = (abort, cb) => cb(error);
    
    await assert.rejects(
      collectAsPromise()(source),
      error
    );
  });

  it('should resolve with empty array for empty stream', async () => {
    const source = pull_stream.values([]);
    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, []);
  });

  it('should handle multiple async values', async () => {
    let count = 0;
    const source = (abort, cb) => {
      if (count >= 3) return cb(true); // end
      process.nextTick(() => cb(null, count++));
    };

    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, [0, 1, 2]);
  });

  it('should immediately reject if source is null', async () => {
    await assert.rejects(
      collectAsPromise()(null),
      { name: 'TypeError' } // Expect some kind of error
    );
  });

  it('should handle a source that ends synchronously', async () => {
    const source = (abort, cb) => cb(true); // end immediately
    const result = await collectAsPromise()(source);
    assert.deepStrictEqual(result, []);
  });

  it('should prioritize error over data if both provided', async () => {
    const error = new Error('test');
    const source = (abort, cb) => cb(error, 'data');
    
    await assert.rejects(
      collectAsPromise()(source),
      error
    );
  });
});
