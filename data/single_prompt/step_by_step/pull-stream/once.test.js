const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.once', () => {
  it('should emit the value once then end', (done) => {
    const expected = 'test value';
    const source = pull_stream.once(expected);

    source(null, (err, data) => {
      assert.ifError(err);
      assert.strictEqual(data, expected);

      // Subsequent read should end
      source(null, (err, data) => {
        assert.strictEqual(err, true);
        assert.strictEqual(data, undefined);
        done();
      });
    });
  });

  it('should handle falsy values correctly', (done) => {
    const source = pull_stream.once(0);
    
    source(null, (err, data) => {
      assert.ifError(err);
      assert.strictEqual(data, 0);
      
      source(null, (err, data) => {
        assert.strictEqual(err, true);
        done();
      });
    });
  });

  it('should end immediately for null/undefined value', (done) => {
    const source = pull_stream.once(null);
    
    source(null, (err, data) => {
      assert.strictEqual(err, true);
      assert.strictEqual(data, undefined);
      done();
    });
  });

  it('should call onAbort when aborted', (done) => {
    const abortError = new Error('aborted');
    let abortCalled = false;
    
    const onAbort = (err) => {
      abortCalled = true;
      assert.strictEqual(err, abortError);
    };

    const source = pull_stream.once('value', onAbort);
    source(abortError, (err) => {
      assert.strictEqual(err, abortError);
      assert(abortCalled, 'onAbort should be called');
      done();
    });
  });

  it('should not throw when aborted without onAbort callback', (done) => {
    const source = pull_stream.once('value');
    
    assert.doesNotThrow(() => {
      source(new Error('abort'), (err) => {
        assert(err);
        done();
      });
    });
  });
});
