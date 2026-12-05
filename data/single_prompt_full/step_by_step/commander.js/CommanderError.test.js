const assert = require('assert');
const commander = require('commander');

describe('CommanderError', function() {
  it('should create an instance with correct properties', function() {
    const exitCode = 1;
    const code = 'commander.test';
    const message = 'Test error message';
    const error = new commander.CommanderError(exitCode, code, message);

    assert.strictEqual(error.exitCode, exitCode);
    assert.strictEqual(error.code, code);
    assert.strictEqual(error.message, message);
    assert.strictEqual(error.name, 'CommanderError');
    assert.strictEqual(error.nestedError, undefined);
  });

  it('should be an instance of Error and CommanderError', function() {
    const error = new commander.CommanderError(1, 'test', 'message');
    assert(error instanceof Error);
    assert(error instanceof commander.CommanderError);
  });

  it('should capture stack trace', function() {
    const error = new commander.CommanderError(1, 'test', 'message');
    assert(typeof error.stack === 'string');
    assert(error.stack.includes('CommanderError'));
  });

  it('should allow nestedError', function() {
    const nested = new Error('Nested error');
    const error = new commander.CommanderError(1, 'test', 'message');
    error.nestedError = nested;
    
    assert.strictEqual(error.nestedError, nested);
  });

  it('should handle undefined/null parameters', function() {
    const error1 = new commander.CommanderError(undefined, undefined, undefined);
    assert.strictEqual(error1.exitCode, undefined);
    assert.strictEqual(error1.code, undefined);
    assert.strictEqual(error1.message, undefined);

    const error2 = new commander.CommanderError(null, null, null);
    assert.strictEqual(error2.exitCode, null);
    assert.strictEqual(error2.code, null);
    assert.strictEqual(error2.message, null);
  });

  it('should handle non-number exitCode', function() {
    const error = new commander.CommanderError('not a number', 'test', 'message');
    assert.strictEqual(error.exitCode, 'not a number');
  });

  it('should handle non-string code/message', function() {
    const error = new commander.CommanderError(1, 123, 456);
    assert.strictEqual(error.code, 123);
    assert.strictEqual(error.message, '456');
  });
});
