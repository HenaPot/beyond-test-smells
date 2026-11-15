const pull_stream = require('pull-stream');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('pull_stream.collectAsPromise', () => {
  it('should resolve with an array when the stream completes successfully', async () => {
    const source = pull_stream.values([1, 2, 3]);
    const promise = pull_stream.collectAsPromise()(source);
    
    const result = await promise;
    assert.deepStrictEqual(result, [1, 2, 3]);
  });

  it('should resolve with an empty array when the stream is empty', async () => {
    const source = pull_stream.values([]);
    const promise = pull_stream.collectAsPromise()(source);
    
    const result = await promise;
    assert.deepStrictEqual(result, []);
  });

  it('should reject when the stream emits an error', async () => {
    const error = new Error('Test error');
    const source = (abort, cb) => {
      cb(error);
    };
    const promise = pull_stream.collectAsPromise()(source);
    
    await assert.rejects(promise, error);
  });

  it('should work with async pull streams', async () => {
    const source = pull_stream.asyncMap((data, cb) => {
      process.nextTick(() => cb(null, data * 2));
    }, pull_stream.values([1, 2, 3]));
    
    const result = await pull_stream.collectAsPromise()(source);
    assert.deepStrictEqual(result, [2, 4, 6]);
  });

  it('should preserve the order of stream values', async () => {
    const source = pull_stream.asyncMap((data, cb) => {
      // Simulate async operations with different delays
      const delay = data === 2 ? 20 : 10;
      setTimeout(() => cb(null, data), delay);
    }, pull_stream.values([1, 2, 3]));
    
    const result = await pull_stream.collectAsPromise()(source);
    assert.deepStrictEqual(result, [1, 2, 3]);
  });
});
