const assert = require('assert');
const commander = require('commander');

describe('CommanderError', () => {
  it('should create an instance with correct properties', () => {
    const exitCode = 1;
    const code = 'commander.test';
    const message = 'Test error message';
    const error = new commander.CommanderError(exitCode, code, message);

    assert.strictEqual(error.exitCode, exitCode);
    assert.strictEqual(error.code, code);
    assert.strictEqual(error.message, message);
    assert.strictEqual(error.name, 'CommanderError');
    assert(error.stack); // Check stack trace exists
    assert.strictEqual(error.nestedError, undefined);
  });

  it('should be an instance of Error', () => {
    const error = new commander.CommanderError(1, 'code', 'message');
    assert(error instanceof Error);
  });

  it('should capture stack trace properly', () => {
    const error = new commander.CommanderError(1, 'code', 'message');
    assert.strictEqual(typeof error.stack, 'string');
    assert(error.stack.includes('CommanderError'));
  });

  it('should allow undefined nestedError by default', () => {
    const error = new commander.CommanderError(1, 'code', 'message');
    assert.strictEqual(error.nestedError, undefined);
  });

  it('should allow setting nestedError after creation', () => {
    const innerError = new Error('inner error');
    const error = new commander.CommanderError(1, 'code', 'message');
    error.nestedError = innerError;
    assert.strictEqual(error.nestedError, innerError);
  });

  it('should handle different exit codes', () => {
    const error1 = new commander.CommanderError(0, 'code', 'message');
    assert.strictEqual(error1.exitCode, 0);

    const error2 = new commander.CommanderError(127, 'code', 'message');
    assert.strictEqual(error2.exitCode, 127);
  });

  it('should handle empty message', () => {
    const error = new commander.CommanderError(1, 'code', '');
    assert.strictEqual(error.message, '');
  });
});
