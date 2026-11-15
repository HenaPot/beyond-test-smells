const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.empty', () => {
  it('should return a function', () => {
    const source = pull_stream.empty();
    assert.strictEqual(typeof source, 'function');
  });

  it('should immediately end the stream (call cb with true)', (done) => {
    const source = pull_stream.empty();
    source(null, (end) => {
      assert.strictEqual(end, true);
      done();
    });
  });

  it('should end the stream regardless of abort signal', (done) => {
    const source = pull_stream.empty();
    source(true, (end) => {
      assert.strictEqual(end, true);
      done();
    });
  });

  it('should consistently end the stream on multiple calls', (done) => {
    const source = pull_stream.empty();
    let callCount = 0;

    source(null, (end) => {
      assert.strictEqual(end, true);
      callCount++;
    });

    source(null, (end) => {
      assert.strictEqual(end, true);
      callCount++;
      assert.strictEqual(callCount, 2);
      done();
    });
  });

  it('should ignore the abort parameter completely', (done) => {
    const source = pull_stream.empty();
    
    // Test with different abort values
    const testAbortValues = [true, false, null, undefined, 'abort', 42];
    let testsCompleted = 0;

    testAbortValues.forEach(abort => {
      source(abort, (end) => {
        assert.strictEqual(end, true);
        testsCompleted++;
        if (testsCompleted === testAbortValues.length) {
          done();
        }
      });
    });
  });
});
