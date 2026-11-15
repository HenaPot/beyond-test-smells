const assert = require('assert');
const pull = require('pull-stream');
const onEnd = require('pull-stream/onEnd');

describe('pull-stream.onEnd', () => {
  it('should call the callback when the stream ends successfully', (done) => {
    let called = false;

    pull(
      pull.values([1, 2, 3]),
      onEnd(() => {
        called = true;
        done();
      })
    );

    // Verify the callback wasn't called synchronously
    assert.strictEqual(called, false);
  });

  it('should call the callback when the stream ends with an error', (done) => {
    let called = false;
    const testError = new Error('Test error');

    pull(
      pull.values([1, 2, 3]),
      pull.asyncMap((data, cb) => {
        if (data === 2) return cb(testError);
        cb(null, data);
      }),
      onEnd((err) => {
        called = true;
        assert.strictEqual(err, testError);
        done();
      })
    );

    // Verify the callback wasn't called synchronously
    assert.strictEqual(called, false);
  });

  it('should work with an empty stream', (done) => {
    let called = false;

    pull(
      pull.values([]),
      onEnd(() => {
        called = true;
        done();
      })
    );

    // Verify the callback wasn't called synchronously
    assert.strictEqual(called, false);
  });

  it('should not call the callback if the stream is aborted', (done) => {
    let called = false;
    const abort = pull(
      pull.values([1, 2, 3]),
      onEnd(() => {
        called = true;
      })
    );

    abort();
    setTimeout(() => {
      assert.strictEqual(called, false);
      done();
    }, 10);
  });
});
