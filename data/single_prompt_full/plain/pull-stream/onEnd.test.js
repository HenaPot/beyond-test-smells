const assert = require('assert');
const pull = require('pull-stream');
const onEnd = pull.onEnd;

describe('pull.onEnd', () => {
  it('should call the callback when the stream ends successfully', (done) => {
    let callbackCalled = false;
    
    pull(
      pull.values([1, 2, 3]),
      onEnd(() => {
        callbackCalled = true;
      }),
      pull.drain(
        () => {},
        (err) => {
          assert.ifError(err);
          assert.strictEqual(callbackCalled, true);
          done();
        }
      )
    );
  });

  it('should call the callback when the stream ends with an error', (done) => {
    const testError = new Error('Test error');
    let callbackCalled = false;
    
    pull(
      pull.values([1, 2, 3]),
      pull.through(() => { throw testError; }),
      onEnd(() => {
        callbackCalled = true;
      }),
      pull.drain(
        () => {},
        (err) => {
          assert.strictEqual(err, testError);
          assert.strictEqual(callbackCalled, true);
          done();
        }
      )
    );
  });

  it('should work with an empty stream', (done) => {
    let callbackCalled = false;
    
    pull(
      pull.values([]),
      onEnd(() => {
        callbackCalled = true;
      }),
      pull.drain(
        () => {},
        (err) => {
          assert.ifError(err);
          assert.strictEqual(callbackCalled, true);
          done();
        }
      )
    );
  });

  it('should not throw when no callback is provided', (done) => {
    assert.doesNotThrow(() => {
      pull(
        pull.values([1]),
        onEnd(),
        pull.drain(
          () => {},
          (err) => {
            assert.ifError(err);
            done();
          }
        )
      );
    });
  });
});
