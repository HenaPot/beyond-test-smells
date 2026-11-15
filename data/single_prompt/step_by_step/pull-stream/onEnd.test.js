const assert = require('assert');
const pull = require('pull-stream');
const onEnd = require('pull-stream/onEnd');

describe('pull-stream.onEnd', () => {
  it('should call done when stream ends successfully', (done) => {
    let called = false;
    const streamEndCb = (err) => {
      called = true;
      assert.strictEqual(err, null);
    };

    pull(
      pull.values([1, 2, 3]),
      onEnd(streamEndCb)
    );

    setTimeout(() => {
      assert(called, 'callback should be called');
      done();
    }, 20);
  });

  it('should call done with error when stream errors', (done) => {
    const testError = new Error('test error');
    const streamEndCb = (err) => {
      assert.strictEqual(err, testError);
      done();
    };

    pull(
      pull.values([1, 2, 3]),
      pull.map((n) => {
        if (n === 2) throw testError;
        return n;
      }),
      onEnd(streamEndCb)
    );
  });

  it('should work with empty streams', (done) => {
    const streamEndCb = (err) => {
      assert.strictEqual(err, null);
      done();
    };

    pull(
      pull.values([]),
      onEnd(streamEndCb)
    );
  });

  it('should handle callback throwing error', (done) => {
    const testError = new Error('callback error');
    const streamEndCb = () => {
      throw testError;
    };

    // This is testing that the stream still completes even if callback throws
    pull(
      pull.values([1]),
      onEnd(streamEndCb),
      pull.drain(null, (err) => {
        assert.strictEqual(err, testError);
        done();
      })
    );
  });

  it('should throw if done is not a function', () => {
    assert.throws(() => {
      onEnd('not a function');
    }, /TypeError: must pass function to onEnd/);
  });

  it('should discard all data', (done) => {
    let dataSeen = false;
    const streamEndCb = () => {
      assert(!dataSeen, 'should not have seen data in sink');
      done();
    };

    pull(
      pull.values([1, 2, 3]),
      pull.through(() => {
        dataSeen = true;
      }),
      onEnd(streamEndCb)
    );
  });
});
