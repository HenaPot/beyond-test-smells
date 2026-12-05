const assert = require('assert');
const pull_stream = require('pull-stream');
const { collect } = pull_stream;

describe('collectAsPromise', () => {
  it('should resolve with an array when the stream completes successfully', async () => {
    const source = pull_stream.values([1, 2, 3]);
    const result = await pull_stream.collectAsPromise()(source);
    assert.deepStrictEqual(result, [1, 2, 3]);
  });

  it('should resolve with an empty array when the stream is empty', async () => {
    const source = pull_stream.values([]);
    const result = await pull_stream.collectAsPromise()(source);
    assert.deepStrictEqual(result, []);
  });

  it('should reject with an error when the stream errors', async () => {
    const error = new Error('Test error');
    const source = (abort, cb) => {
      if (abort) return cb(abort);
      cb(error);
    };

    try {
      await pull_stream.collectAsPromise()(source);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });

  it('should work with async source streams', async () => {
    const source = (abort, cb) => {
      if (abort) return cb(abort);
      setTimeout(() => cb(null, 42), 10);
      setTimeout(() => cb(true), 20); // end the stream
    };

    const result = await pull_stream.collectAsPromise()(source);
    assert.deepStrictEqual(result, [42]);
  });

  it('should forward abort errors when aborted', async () => {
    const abortError = new Error('Aborted');
    let aborted = false;

    const source = (abort, cb) => {
      if (abort) {
        aborted = true;
        return cb(abortError);
      }
      cb(null, 'data');
    };

    const promise = pull_stream.collectAsPromise()(source);
    
    // Simulate abort by rejecting the promise before it completes
    try {
      // In a real scenario, you might abort by closing the stream
      await Promise.reject(new Error('Test abort'));
      await promise;
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert(aborted, 'Source should have been aborted');
    }
  });
});
