const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.once', () => {
  it('should provide the value on first call', (done) => {
    const source = pull_stream.once('test');
    
    source(null, (err, value) => {
      assert.ifError(err);
      assert.equal(value, 'test');
      done();
    });
  });

  it('should end stream on second call', (done) => {
    const source = pull_stream.once('test');
    
    // First call gets value
    source(null, (err, value) => {
      assert.ifError(err);
      assert.equal(value, 'test');
      
      // Second call should end
      source(null, (err, value) => {
        assert.equal(err, true);
        assert.equal(value, undefined);
        done();
      });
    });
  });

  it('should handle abort with callback', (done) => {
    let abortCalled = false;
    const onAbort = (err) => {
      abortCalled = true;
      assert.equal(err, 'abort error');
    };
    
    const source = pull_stream.once('test', onAbort);
    source('abort error', (err) => {
      assert.equal(err, 'abort error');
      assert(abortCalled, 'onAbort should be called');
      done();
    });
  });

  it('should handle abort without callback', (done) => {
    const source = pull_stream.once('test');
    source('abort error', (err) => {
      assert.equal(err, 'abort error');
      done();
    });
  });

  it('should work with falsy values', () => {
    const testCases = [0, false, null, undefined, ''];
    
    testCases.forEach((testValue) => {
      const source = pull_stream.once(testValue);
      source(null, (err, value) => {
        assert.ifError(err);
        assert.strictEqual(value, testValue);
      });
    });
  });

  it('should handle undefined value case', (done) => {
    const source = pull_stream.once(undefined);
    
    // First call gets undefined
    source(null, (err, value) => {
      assert.ifError(err);
      assert.strictEqual(value, undefined);
      
      // Second call should end
      source(null, (err) => {
        assert.equal(err, true);
        done();
      });
    });
  });
});
