const assert = require('node:assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.visibleArguments', function() {
  function createTestCommand() {
    const cmd = new commander.Command('test');
    // Reset these for each test
    cmd.registeredArguments = [];
    cmd._argsDescription = undefined;
    return cmd;
  }

  it('should return empty array when no arguments have descriptions', function() {
    const cmd = createTestCommand();
    const help = new Help();
    cmd.registeredArguments = [
      { name: () => 'arg1', description: '' },
      { name: () => 'arg2', description: undefined }
    ];

    const result = help.visibleArguments(cmd);
    assert.deepStrictEqual(result, []);
  });

  it('should return all arguments when any has description', function() {
    const cmd = createTestCommand();
    const help = new Help();
    const arg1 = { name: () => 'arg1', description: 'desc1' };
    const arg2 = { name: () => 'arg2', description: '' };
    cmd.registeredArguments = [arg1, arg2];

    const result = help.visibleArguments(cmd);
    assert.deepStrictEqual(result, [arg1, arg2]);
  });

  it('should apply legacy descriptions to arguments without descriptions', function() {
    const cmd = createTestCommand();
    const help = new Help();
    const arg1 = { name: () => 'arg1', description: 'existing' };
    const arg2 = { name: () => 'arg2', description: '' };
    cmd.registeredArguments = [arg1, arg2];
    cmd._argsDescription = { arg1: 'ignored', arg2: 'new' };

    help.visibleArguments(cmd);
    assert.strictEqual(arg1.description, 'existing'); // unchanged
    assert.strictEqual(arg2.description, 'new'); // updated
  });

  it('should handle empty arguments array', function() {
    const cmd = createTestCommand();
    const help = new Help();
    cmd.registeredArguments = [];

    const result = help.visibleArguments(cmd);
    assert.deepStrictEqual(result, []);
  });

  it('should not error when _argsDescription is undefined', function() {
    const cmd = createTestCommand();
    const help = new Help();
    const arg = { name: () => 'arg', description: '' };
    cmd.registeredArguments = [arg];
    cmd._argsDescription = undefined;

    assert.doesNotThrow(() => help.visibleArguments(cmd));
    assert.strictEqual(arg.description, ''); // unchanged
  });
});
