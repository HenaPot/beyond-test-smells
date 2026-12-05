const assert = require('assert');
const pull_stream = require('pull-stream');

describe('pull_stream.error', () => {
  it('should return a source function that calls back with the error', (done) => {
    const testError = new Error('Test error');
    const errorSource = pull_stream.error(testError);

    errorSource(null, (err) => {
      assert.strictEqual(err, testError);
      done();
    });
  });

  it('should ignore abort signal and still call back with the error', (done) => {
    const testError = new Error('Another test error');
    const errorSource = pull_stream.error(testError);

    errorSource(true, (err) => {
      assert.strictEqual(err, testError);
      done();
    });
  });

  it('should work with non-Error values as well', (done) => {
    const testValue = 'Not an error but still an error';
    const errorSource = pull_stream.error(testValue);

    errorSource(null, (err) => {
      assert.strictEqual(err, testValue);
      done();
    });
  });
});
