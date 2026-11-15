const pull_stream = require('pull-stream');
const assert = require('assert');

describe('pull_stream.once', function() {
  it('should emit the value once and then end', function(done) {
    const testValue = 'test-value';
    const source = pull_stream.once(testValue);

    source(null, function next(end, data) {
      if (end === true) {
        // Stream ended after first value
        done();
      } else if (end) {
        done(new Error('Stream errored: ' + end));
      } else {
        assert.strictEqual(data, testValue);
        // Call again to verify it ends
        source(null, next);
      }
    });
  });

  it('should handle null value correctly', function(done) {
    const source = pull_stream.once(null);

    source(null, function next(end, data) {
      if (end === true) {
        done(new Error('Stream ended immediately with null value'));
      } else if (end) {
        done(new Error('Stream errored: ' + end));
      } else {
        assert.strictEqual(data, null);
        // Call again to verify it ends
        source(null, function(end) {
          assert.strictEqual(end, true);
          done();
        });
      }
    });
  });

  it('should end immediately on subsequent calls', function(done) {
    const source = pull_stream.once('value');

    // First call gets the value
    source(null, function(end, data) {
      assert.strictEqual(data, 'value');
      
      // Second call should end
      source(null, function(end) {
        assert.strictEqual(end, true);
        done();
      });
    });
  });

  it('should call onAbort when aborted', function(done) {
    let abortCalled = false;
    const onAbort = function(err) {
      abortCalled = true;
      assert.strictEqual(err, 'abort-error');
    };

    const source = pull_stream.once('value', onAbort);

    source('abort-error', function(end) {
      assert.strictEqual(end, 'abort-error');
      assert.strictEqual(abortCalled, true);
      done();
    });
  });

  it('should handle undefined value correctly', function(done) {
    const source = pull_stream.once(undefined);

    source(null, function next(end, data) {
      if (end === true) {
        done(new Error('Stream ended immediately with undefined value'));
      } else if (end) {
        done(new Error('Stream errored: ' + end));
      } else {
        assert.strictEqual(data, undefined);
        // Call again to verify it ends
        source(null, function(end) {
          assert.strictEqual(end, true);
          done();
        });
      }
    });
  });
});
