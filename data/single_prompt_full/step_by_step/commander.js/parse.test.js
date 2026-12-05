const assert = require('node:assert');
const commander = require('commander');

describe('commander.Command.prototype.parse', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
    // Setup a simple command for testing
    command
      .name('test')
      .option('-f, --flag', 'a flag')
      .option('-v, --value <val>', 'a value');
  });

  it('should parse array arguments and return command instance', function() {
    const args = ['--flag', '--value', 'test'];
    const result = command.parse(args);
    
    assert.strictEqual(result, command);
    assert.strictEqual(command.opts().flag, true);
    assert.strictEqual(command.opts().value, 'test');
  });

  it('should parse string arguments when passed as array', function() {
    const args = ['--flag', '--value=string'];
    const result = command.parse(args);
    
    assert.strictEqual(command.opts().flag, true);
    assert.strictEqual(command.opts().value, 'string');
  });

  it('should handle empty arguments array', function() {
    const result = command.parse([]);
    
    assert.strictEqual(result, command);
    assert.strictEqual(command.opts().flag, undefined);
  });

  it('should handle undefined argv', function() {
    const result = command.parse(undefined);
    
    assert.strictEqual(result, command);
    assert.strictEqual(command.opts().flag, undefined);
  });

  it('should process arguments according to parseOptions', function() {
    const args = ['--flag', '--value', 'test'];
    const result = command.parse(args, { from: 'user' });
    
    assert.strictEqual(result, command);
    assert.strictEqual(command.opts().flag, true);
  });

  it('should handle special characters in arguments', function() {
    const specialValue = 'test@123!$%^&*()';
    const args = ['--value', specialValue];
    command.parse(args);
    
    assert.strictEqual(command.opts().value, specialValue);
  });

  it('should throw when required option is missing', function() {
    command.requiredOption('-r, --required <val>', 'required option');
    assert.throws(
      () => command.parse([]),
      { message: /required option/ }
    );
  });

  it('should handle help flag without throwing', function() {
    const args = ['--help'];
    assert.doesNotThrow(() => command.parse(args));
  });

  it('should maintain command object state between parses', function() {
    command.parse(['--flag']);
    assert.strictEqual(command.opts().flag, true);
    
    command.parse([]);
    assert.strictEqual(command.opts().flag, undefined);
  });
});
