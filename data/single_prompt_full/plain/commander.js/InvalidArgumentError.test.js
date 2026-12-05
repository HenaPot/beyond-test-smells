const assert = require('assert');
const commander = require('commander');

describe('InvalidArgumentError', () => {
  it('should be an instance of Error', () => {
    const error = new commander.InvalidArgumentError();
    assert(error instanceof Error);
  });

  it('should be an instance of CommanderError', () => {
    const error = new commander.InvalidArgumentError();
    assert(error instanceof commander.CommanderError);
  });

  it('should have correct error code and name', () => {
    const error = new commander.InvalidArgumentError();
    assert.strictEqual(error.code, 'commander.invalidArgument');
    assert.strictEqual(error.name, 'InvalidArgumentError');
  });

  it('should have exit code 1', () => {
    const error = new commander.InvalidArgumentError();
    assert.strictEqual(error.exitCode, 1);
  });

  it('should accept and display a custom message', () => {
    const message = 'Custom error message';
    const error = new commander.InvalidArgumentError(message);
    assert.strictEqual(error.message, message);
  });

  it('should have a stack trace', () => {
    const error = new commander.InvalidArgumentError();
    assert(typeof error.stack === 'string');
    assert(error.stack.includes('InvalidArgumentError'));
  });

  it('should work without a message parameter', () => {
    const error = new commander.InvalidArgumentError();
    assert.strictEqual(error.message, '');
  });
});
