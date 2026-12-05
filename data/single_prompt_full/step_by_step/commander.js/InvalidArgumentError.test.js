const assert = require('assert');
const commander = require('commander');

describe('InvalidArgumentError', function() {
  it('should create an error with default values when no message provided', function() {
    const error = new commander.InvalidArgumentError();
    assert.strictEqual(error.message, undefined);
    assert.strictEqual(error.code, 'commander.invalidArgument');
    assert.strictEqual(error.exitCode, 1);
  });

  it('should store the provided message', function() {
    const testMessage = 'Test error message';
    const error = new commander.InvalidArgumentError(testMessage);
    assert.strictEqual(error.message, testMessage);
  });

  it('should be instance of Error and InvalidArgumentError', function() {
    const error = new commander.InvalidArgumentError();
    assert(error instanceof Error);
    assert(error instanceof commander.InvalidArgumentError);
  });

  it('should have correct error properties', function() {
    const error = new commander.InvalidArgumentError();
    assert.strictEqual(error.name, 'InvalidArgumentError');
    assert.strictEqual(error.code, 'commander.invalidArgument');
    assert.strictEqual(error.exitCode, 1);
  });

  it('should have a stack trace', function() {
    const error = new commander.InvalidArgumentError();
    assert(typeof error.stack === 'string');
    assert(error.stack.includes('InvalidArgumentError'));
  });

  it('should have correct error name', function() {
    const error = new commander.InvalidArgumentError();
    assert.strictEqual(error.name, 'InvalidArgumentError');
  });
});
