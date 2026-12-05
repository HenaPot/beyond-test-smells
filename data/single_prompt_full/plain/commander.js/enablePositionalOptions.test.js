const assert = require('node:assert');
const commander = require('commander');

describe('commander.Command.prototype.enablePositionalOptions', function() {
  it('should enable positional options when called with true or no argument', function() {
    const cmd = new commander.Command();
    
    // Test with no argument (defaults to true)
    const result1 = cmd.enablePositionalOptions();
    assert.strictEqual(cmd._enablePositionalOptions, true);
    assert.strictEqual(result1, cmd); // Should return command for chaining
    
    // Test with true
    const result2 = cmd.enablePositionalOptions(true);
    assert.strictEqual(cmd._enablePositionalOptions, true);
    assert.strictEqual(result2, cmd);
  });

  it('should disable positional options when called with false', function() {
    const cmd = new commander.Command();
    
    const result = cmd.enablePositionalOptions(false);
    assert.strictEqual(cmd._enablePositionalOptions, false);
    assert.strictEqual(result, cmd); // Should return command for chaining
  });

  it('should handle truthy/falsy values correctly', function() {
    const cmd = new commander.Command();
    
    // Test with truthy values
    cmd.enablePositionalOptions('foo');
    assert.strictEqual(cmd._enablePositionalOptions, true);
    
    cmd.enablePositionalOptions(1);
    assert.strictEqual(cmd._enablePositionalOptions, true);
    
    cmd.enablePositionalOptions({});
    assert.strictEqual(cmd._enablePositionalOptions, true);
    
    // Test with falsy values
    cmd.enablePositionalOptions('');
    assert.strictEqual(cmd._enablePositionalOptions, false);
    
    cmd.enablePositionalOptions(0);
    assert.strictEqual(cmd._enablePositionalOptions, false);
    
    cmd.enablePositionalOptions(null);
    assert.strictEqual(cmd._enablePositionalOptions, false);
  });

  it('should not affect other command instances', function() {
    const cmd1 = new commander.Command();
    const cmd2 = new commander.Command();
    
    cmd1.enablePositionalOptions(true);
    cmd2.enablePositionalOptions(false);
    
    assert.strictEqual(cmd1._enablePositionalOptions, true);
    assert.strictEqual(cmd2._enablePositionalOptions, false);
  });
});
