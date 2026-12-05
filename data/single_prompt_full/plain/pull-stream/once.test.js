const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.once', function() {
  it('should emit the value once when called without abort', function(done) {
    const expected = 'test value';
    const source = pull_stream.once(expected);
    
    source(null, function(err, value) {
      assert.ifError(err);
      assert.strictEqual(value, expected);
      
      // Second call should emit end signal
      source(null, function(err, value) {
        assert.strictEqual(err, true);
        assert.strictEqual(value, undefined);
        done();
      });
    });
  });

  it('should handle null value by emitting end signal immediately', function(done) {
    const source = pull_stream.once(null);
    
    source(null, function(err, value) {
      assert.ifError(err);
      assert.strictEqual(value, null);
      
      // Second call should emit end signal
      source(null, function(err, value) {
        assert.strictEqual(err, true);
        assert.strictEqual(value, undefined);
        done();
      });
    });
  });

  it('should handle undefined value by emitting end signal immediately', function(done) {
    const source = pull_stream.once(undefined);
    
    source(null, function(err, value) {
      assert.strictEqual(err, true);
      assert.strictEqual(value, undefined);
      done();
    });
  });

  it('should call onAbort callback when aborted', function(done) {
    let abortCalled = false;
    const onAbort = function(err) {
      abortCalled = true;
      assert.strictEqual(err, 'abort reason');
      done();
    };
    
    const source = pull_stream.once('value', onAbort);
    source('abort reason', function(err) {
      assert.strictEqual(err, 'abort reason');
      assert(abortCalled, 'onAbort should have been called');
    });
  });

  it('should not emit value when aborted', function(done) {
    const source = pull_stream.once('value');
    
    source('abort reason', function(err) {
      assert.strictEqual(err, 'abort reason');
      
      // Try to read after abort - should not get the value
      source(null, function(err, value) {
        assert.strictEqual(err, true);
        assert.strictEqual(value, undefined);
        done();
      });
    });
  });
});
