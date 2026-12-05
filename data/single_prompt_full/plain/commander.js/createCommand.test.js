const assert = require('assert');
const commander = require('commander');
const { Command } = commander;

describe('commander.createCommand', function() {
  it('should return a new Command instance', function() {
    const cmd = commander.createCommand('test');
    assert(cmd instanceof Command, 'Should return an instance of Command');
  });

  it('should set the command name correctly', function() {
    const cmdName = 'my-command';
    const cmd = commander.createCommand(cmdName);
    assert.strictEqual(cmd.name(), cmdName, 'Command name should match input');
  });

  it('should handle empty string as command name', function() {
    const cmd = commander.createCommand('');
    assert.strictEqual(cmd.name(), '', 'Empty command name should be preserved');
  });

  it('should handle undefined as command name', function() {
    const cmd = commander.createCommand();
    assert.strictEqual(cmd.name(), '', 'Undefined command name should default to empty string');
  });

  it('should create distinct command instances', function() {
    const cmd1 = commander.createCommand('cmd1');
    const cmd2 = commander.createCommand('cmd2');
    assert.notStrictEqual(cmd1, cmd2, 'Each call should create a new Command instance');
  });

  it('should have all expected Command methods', function() {
    const cmd = commander.createCommand('test');
    assert.strictEqual(typeof cmd.description, 'function', 'Should have description method');
    assert.strictEqual(typeof cmd.action, 'function', 'Should have action method');
    assert.strictEqual(typeof cmd.option, 'function', 'Should have option method');
    assert.strictEqual(typeof cmd.parse, 'function', 'Should have parse method');
  });
});
