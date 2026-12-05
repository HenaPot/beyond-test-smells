const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.CancellationError.prototype.constructor$.isError', function() {
  it('should return true for CancellationError instance', function() {
    const err = new bluebird.CancellationError();
    assert.strictEqual(
      bluebird.CancellationError.prototype.constructor$.isError(err),
      true
    );
  });

  it('should return true for regular Error instance', function() {
    const err = new Error('test');
    assert.strictEqual(
      bluebird.CancellationError.prototype.constructor$.isError(err),
      true
    );
  });

  it('should return false for non-error objects', function() {
    assert.strictEqual(
      bluebird.CancellationError.prototype.constructor$.isError({}),
      false
    );
    assert.strictEqual(
      bluebird.CancellationError.prototype.constructor$.isError('error'),
      false
    );
    assert.strictEqual(
      bluebird.CancellationError.prototype.constructor$.isError(123),
      false
    );
  });

  it('should return false for null and undefined', function() {
    assert.strictEqual(
      bluebird.CancellationError.prototype.constructor$.isError(null),
      false
    );
    assert.strictEqual(
      bluebird.CancellationError.prototype.constructor$.isError(undefined),
      false
    );
  });

  it('should return true for custom error types extending Error', function() {
    class CustomError extends Error {}
    const err = new CustomError();
    assert.strictEqual(
      bluebird.CancellationError.prototype.constructor$.isError(err),
      true
    );
  });
});
