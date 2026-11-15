// test/error.test.js

const assert = require('assert');
const path = require('path');

// Assuming the module exports a function InvalidArgumentError
const { InvalidArgumentError } = require('/UT/dataset/commander.js/lib/error.js');

describe('InvalidArgumentError', function () {

  it('should be a function', function () {
    assert.strictEqual(typeof InvalidArgumentError, 'function');
  });

  it('should create an error with a message', function () {
    const message = 'Invalid argument provided';
    const error = new InvalidArgumentError(message);
    assert.strictEqual(error.message, message);
    assert.strictEqual(error.name, 'InvalidArgumentError');
  });
  
  it('should inherit from Error', function () {
    const error = new InvalidArgumentError('test');
    assert.ok(error instanceof Error);
  });

  it('should handle edge cases: null message', function () {
    const error = new InvalidArgumentError(null);
    assert.strictEqual(error.message, 'null');
  });

  it('should handle edge cases: undefined message', function () {
    const error = new InvalidArgumentError(undefined);
    assert.strictEqual(error.message, 'undefined');
  });

  it('should handle edge cases: empty string message', function () {
    const error = new InvalidArgumentError('');
    assert.strictEqual(error.message, '');
  });

  it('should handle non-string types', function () {
    const numError = new InvalidArgumentError(123);
    assert.strictEqual(numError.message, '123');

    const objError = new InvalidArgumentError({ key: 'value' });
    assert.strictEqual(objError.message, '[object Object]');

    const arrayError = new InvalidArgumentError([1, 2, 3]);
    assert.strictEqual(arrayError.message, '1,2,3');
  });

  it('should throw if error is explicitly thrown', function () {
    const message = 'Explicit throw';
    assert.throws(() => { throw new InvalidArgumentError(message); }, {
      name: 'InvalidArgumentError',
      message: message
    });
  });

  // Tests for robustness against injection attacks (as much as possible within the scope of an error)
  it('should not execute code: command injection', function () {
    const message = 'Test; rm -rf /';
    const error = new InvalidArgumentError(message);
    assert.strictEqual(error.message, message);
  });

  it('should not modify path: path traversal', function () {
    const message = '../../../etc/passwd';
    const error = new InvalidArgumentError(message);
    assert.strictEqual(error.message, message);
  });
  
  it('should create a stack trace', function () {
    const error = new InvalidArgumentError('Stack trace test');
    assert.ok(error.stack.includes('InvalidArgumentError: Stack trace test'));
  });
});