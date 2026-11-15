const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.error', function() {
  it('should return a source function that calls back with the error', function(done) {
    const testError = new Error('Test error');
    const errorSource = pull_stream.error(testError);

    // The source function should call back with the error immediately
    errorSource(null, function(err, data) {
      assert.strictEqual(err, testError, 'should pass through the error');
      assert.strictEqual(data, undefined, 'should not pass any data');
      done();
    });
  });

  it('should ignore abort signal and still call back with the error', function(done) {
    const testError = new Error('Another test error');
    const errorSource = pull_stream.error(testError);

    // Even with abort=true, it should still call back with the error
    errorSource(true, function(err, data) {
      assert.strictEqual(err, testError, 'should pass through the error despite abort');
      assert.strictEqual(data, undefined, 'should not pass any data');
      done();
    });
  });

  it('should work with non-Error values as errors', function(done) {
    const nonError = 'This is not an Error object';
    const errorSource = pull_stream.error(nonError);

    errorSource(null, function(err, data) {
      assert.strictEqual(err, nonError, 'should pass through non-Error values');
      assert.strictEqual(data, undefined, 'should not pass any data');
      done();
    });
  });

  it('should return a function that can be called multiple times with same error', function(done) {
    const testError = new Error('Multi-call test');
    const errorSource = pull_stream.error(testError);
    let callCount = 0;

    function callback(err, data) {
      callCount++;
      assert.strictEqual(err, testError);
      assert.strictEqual(data, undefined);

      if (callCount === 2) {
        done();
      }
    }

    // Call multiple times
    errorSource(null, callback);
    errorSource(null, callback);
  });
});
