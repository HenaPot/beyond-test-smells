const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.commandUsage', function() {
  it('should return basic command usage with just name and usage', function() {
    const cmd = new commander.Command('test');
    cmd.usage('args');
    const help = new Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'test args');
  });

  it('should include alias when present', function() {
    const cmd = new commander.Command('test');
    cmd.alias('t');
    cmd.usage('args');
    const help = new Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'test|t args');
  });

  it('should include parent command name when present', function() {
    const parent = new commander.Command('parent');
    const cmd = parent.command('test');
    cmd.usage('args');
    const help = new Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'parent test args');
  });

  it('should include multiple parent commands in hierarchy', function() {
    const grandparent = new commander.Command('grandparent');
    const parent = grandparent.command('parent');
    const cmd = parent.command('test');
    cmd.usage('args');
    const help = new Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'grandparent parent test args');
  });

  it('should handle both parent and alias', function() {
    const parent = new commander.Command('parent');
    const cmd = parent.command('test');
    cmd.alias('t');
    cmd.usage('args');
    const help = new Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'parent test|t args');
  });

  it('should handle empty usage string', function() {
    const cmd = new commander.Command('test');
    cmd.usage('');
    const help = new Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'test ');
  });

  it('should throw when command is missing', function() {
    const help = new Help();
    assert.throws(() => help.commandUsage(), /^TypeError: Cannot read property '_name' of undefined$/);
  });

  it('should handle command with missing _aliases property', function() {
    const cmd = { _name: 'test', usage: () => 'args' };
    const help = new Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'test args');
  });
});
