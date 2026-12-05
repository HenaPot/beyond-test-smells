const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.missingArgument', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
    // Mock the error function to capture the output
    command.error = (message, options) => {
      throw { message, options };
    };
  });

  it('should throw error with correct message for normal argument name', function() {
    const argName = 'filename';
    try {
      command.missingArgument(argName);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, `error: missing required argument '${argName}'`);
      assert.strictEqual(err.options.code, 'commander.missingArgument');
    }
  });

  it('should handle empty string as argument name', function() {
    const argName = '';
    try {
      command.missingArgument(argName);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, `error: missing required argument '${argName}'`);
      assert.strictEqual(err.options.code, 'commander.missingArgument');
    }
  });

  it('should handle numeric argument name', function() {
    const argName = '123';
    try {
      command.missingArgument(argName);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, `error: missing required argument '${argName}'`);
      assert.strictEqual(err.options.code, 'commander.missingArgument');
    }
  });

  it('should handle special characters in argument name', function() {
    const argName = 'file-name';
    try {
      command.missingArgument(argName);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, `error: missing required argument '${argName}'`);
      assert.strictEqual(err.options.code, 'commander.missingArgument');
    }
  });

  it('should maintain consistent error code', function() {
    const argName = 'test';
    try {
      command.missingArgument(argName);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.options.code, 'commander.missingArgument');
    }
  });

  it('should handle long argument names', function() {
    const argName = 'a'.repeat(1000);
    try {
      command.missingArgument(argName);
      assert.fail('Expected error to be thrown');
    } catch (err) {
      assert.strictEqual(err.message, `error: missing required argument '${argName}'`);
      assert.strictEqual(err.options.code, 'commander.missingArgument');
    }
  });
});
