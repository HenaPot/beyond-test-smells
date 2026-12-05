const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.alias', function() {
  it('should return first alias when called without arguments', function() {
    const cmd = new commander.Command('test');
    cmd._aliases = ['t1', 't2'];
    assert.strictEqual(cmd.alias(), 't1');
  });

  it('should add alias to command', function() {
    const cmd = new commander.Command('test');
    cmd.alias('t');
    assert.deepStrictEqual(cmd._aliases, ['t']);
  });

  it('should return this for chaining', function() {
    const cmd = new commander.Command('test');
    assert.strictEqual(cmd.alias('t'), cmd);
  });

  it('should add alias to last executable subcommand if present', function() {
    const cmd = new commander.Command('test');
    const subCmd = new commander.Command('sub');
    subCmd._executableHandler = true;
    cmd.addCommand(subCmd);
    cmd.alias('s');
    assert.deepStrictEqual(subCmd._aliases, ['s']);
    assert.deepStrictEqual(cmd._aliases, []);
  });

  it('should throw when alias matches command name', function() {
    const cmd = new commander.Command('test');
    assert.throws(() => cmd.alias('test'), 
      /Command alias can't be the same as its name/);
  });

  it('should throw when alias conflicts with parent command', function() {
    const parent = new commander.Command('parent');
    const conflictingCmd = new commander.Command('conflict');
    parent.addCommand(conflictingCmd);
    const cmd = new commander.Command('test');
    parent.addCommand(cmd);
    assert.throws(() => cmd.alias('conflict'), 
      /cannot add alias 'conflict' to command 'test' as already have command 'conflict'/);
  });

  it('should handle multiple aliases correctly', function() {
    const cmd = new commander.Command('test');
    cmd.alias('t1').alias('t2');
    assert.deepStrictEqual(cmd._aliases, ['t1', 't2']);
  });

  it('should work when no aliases exist (getter mode)', function() {
    const cmd = new commander.Command('test');
    cmd._aliases = [];
    assert.strictEqual(cmd.alias(), undefined);
  });

  it('should not check parent conflicts when no parent', function() {
    const cmd = new commander.Command('test');
    cmd.alias('alias-no-parent');
    assert.deepStrictEqual(cmd._aliases, ['alias-no-parent']);
  });
});
