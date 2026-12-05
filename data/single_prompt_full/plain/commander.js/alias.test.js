const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.alias', function() {
  let rootCommand;

  beforeEach(function() {
    // Create a fresh command instance for each test
    rootCommand = new commander.Command('root');
  });

  it('should return first alias when no argument provided', function() {
    const cmd = new commander.Command('test');
    cmd._aliases = ['alias1', 'alias2'];
    const result = cmd.alias();
    assert.strictEqual(result, 'alias1');
  });

  it('should add alias to the command', function() {
    const cmd = new commander.Command('test');
    cmd.alias('shortcut');
    assert.deepStrictEqual(cmd._aliases, ['shortcut']);
  });

  it('should add alias to last executable subcommand when subcommands exist', function() {
    const subCmd = new commander.Command('sub');
    subCmd._executableHandler = true;
    rootCommand.addCommand(subCmd);

    rootCommand.alias('shortcut');
    assert.deepStrictEqual(subCmd._aliases, ['shortcut']);
    assert.deepStrictEqual(rootCommand._aliases, []);
  });

  it('should throw error when alias matches command name', function() {
    const cmd = new commander.Command('test');
    assert.throws(
      () => cmd.alias('test'),
      /Command alias can't be the same as its name/
    );
  });

  it('should throw error when alias conflicts with existing command', function() {
    const parent = new commander.Command('parent');
    const cmd1 = new commander.Command('cmd1');
    const cmd2 = new commander.Command('cmd2');
    cmd1._aliases = ['alias1'];

    parent.addCommand(cmd1);
    parent.addCommand(cmd2);

    assert.throws(
      () => cmd2.alias('cmd1'),
      /cannot add alias 'cmd1' to command 'cmd2' as already have command 'cmd1'/
    );

    assert.throws(
      () => cmd2.alias('alias1'),
      /cannot add alias 'alias1' to command 'cmd2' as already have command 'cmd1\|alias1'/
    );
  });

  it('should return command instance for chaining', function() {
    const cmd = new commander.Command('test');
    const result = cmd.alias('shortcut');
    assert.strictEqual(result, cmd);
  });
});
