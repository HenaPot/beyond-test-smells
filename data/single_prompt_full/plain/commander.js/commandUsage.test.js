const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.commandUsage', function() {
  it('should return basic command usage with just name and usage', function() {
    const cmd = new commander.Command('test');
    cmd.usage('[options]');
    const help = new commander.Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'test [options]');
  });

  it('should include alias when present', function() {
    const cmd = new commander.Command('test');
    cmd.alias('t');
    cmd.usage('[options]');
    const help = new commander.Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'test|t [options]');
  });

  it('should include ancestor command names', function() {
    const parentCmd = new commander.Command('parent');
    const childCmd = new commander.Command('child');
    parentCmd.addCommand(childCmd);
    childCmd.usage('[args]');
    const help = new commander.Help();
    const result = help.commandUsage(childCmd);
    assert.strictEqual(result, 'parent child [args]');
  });

  it('should handle multiple levels of ancestors', function() {
    const grandparentCmd = new commander.Command('grandparent');
    const parentCmd = new commander.Command('parent');
    const childCmd = new commander.Command('child');
    grandparentCmd.addCommand(parentCmd);
    parentCmd.addCommand(childCmd);
    childCmd.usage('[files...]');
    const help = new commander.Help();
    const result = help.commandUsage(childCmd);
    assert.strictEqual(result, 'grandparent parent child [files...]');
  });

  it('should combine all elements correctly', function() {
    const grandparentCmd = new commander.Command('grandparent');
    const parentCmd = new commander.Command('parent');
    const childCmd = new commander.Command('child');
    childCmd.alias('c');
    grandparentCmd.addCommand(parentCmd);
    parentCmd.addCommand(childCmd);
    childCmd.usage('<arg1> [arg2]');
    const help = new commander.Help();
    const result = help.commandUsage(childCmd);
    assert.strictEqual(result, 'grandparent parent child|c <arg1> [arg2]');
  });

  it('should work with empty usage string', function() {
    const cmd = new commander.Command('test');
    cmd.usage('');
    const help = new commander.Help();
    const result = help.commandUsage(cmd);
    assert.strictEqual(result, 'test ');
  });
});
