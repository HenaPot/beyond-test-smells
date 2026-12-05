const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.addCommand', function() {
  let parentCommand;

  beforeEach(function() {
    parentCommand = new commander.Command('parent');
  });

  it('should successfully add a named subcommand', function() {
    const subCommand = new commander.Command('sub');
    const result = parentCommand.addCommand(subCommand);

    assert.strictEqual(result, parentCommand);
    assert.strictEqual(subCommand.parent, parentCommand);
    assert(parentCommand.commands.includes(subCommand));
  });

  it('should throw when adding unnamed command', function() {
    const unnamedCommand = new commander.Command();
    assert.throws(
      () => parentCommand.addCommand(unnamedCommand),
      /Command passed to .addCommand\(\) must have a name/
    );
  });

  it('should set as default command when opts.isDefault is true', function() {
    const subCommand = new commander.Command('sub');
    parentCommand.addCommand(subCommand, { isDefault: true });

    assert.strictEqual(parentCommand._defaultCommandName, 'sub');
  });

  it('should mark command as hidden when opts.noHelp is true', function() {
    const subCommand = new commander.Command('sub');
    parentCommand.addCommand(subCommand, { noHelp: true });

    assert.strictEqual(subCommand._hidden, true);
  });

  it('should mark command as hidden when opts.hidden is true', function() {
    const subCommand = new commander.Command('sub');
    parentCommand.addCommand(subCommand, { hidden: true });

    assert.strictEqual(subCommand._hidden, true);
  });

  it('should handle multiple subcommands correctly', function() {
    const sub1 = new commander.Command('sub1');
    const sub2 = new commander.Command('sub2');
    parentCommand.addCommand(sub1);
    parentCommand.addCommand(sub2);

    assert.strictEqual(parentCommand.commands.length, 2);
    assert(parentCommand.commands.includes(sub1));
    assert(parentCommand.commands.includes(sub2));
  });

  it('should return parent command for chaining', function() {
    const subCommand = new commander.Command('sub');
    const result = parentCommand.addCommand(subCommand);

    assert.strictEqual(result, parentCommand);
  });

  it('should maintain parent-child relationship', function() {
    const subCommand = new commander.Command('sub');
    parentCommand.addCommand(subCommand);

    assert.strictEqual(subCommand.parent, parentCommand);
  });
});
