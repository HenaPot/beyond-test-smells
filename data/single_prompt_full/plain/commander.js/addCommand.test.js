const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.addCommand', function() {
  let parentCommand;
  let childCommand;

  beforeEach(function() {
    parentCommand = new commander.Command();
    childCommand = new commander.Command();
  });

  it('should throw an error when adding a command without a name', function() {
    assert.throws(
      () => parentCommand.addCommand(childCommand),
      Error,
      'Command passed to .addCommand() must have a name\n- specify the name in Command constructor or using .name()'
    );
  });

  it('should successfully add a named command', function() {
    childCommand.name('child');
    const result = parentCommand.addCommand(childCommand);
    
    assert.strictEqual(result, parentCommand, 'should return parent command for chaining');
    assert.strictEqual(childCommand.parent, parentCommand, 'should set parent reference');
    assert(parentCommand.commands.includes(childCommand), 'should add command to parent');
  });

  it('should set default command name when opts.isDefault is true', function() {
    childCommand.name('child');
    parentCommand.addCommand(childCommand, { isDefault: true });
    
    assert.strictEqual(parentCommand._defaultCommandName, 'child');
  });

  it('should hide command when opts.noHelp is true', function() {
    childCommand.name('child');
    parentCommand.addCommand(childCommand, { noHelp: true });
    
    assert(childCommand._hidden);
  });

  it('should hide command when opts.hidden is true', function() {
    childCommand.name('child');
    parentCommand.addCommand(childCommand, { hidden: true });
    
    assert(childCommand._hidden);
  });

  it('should call _checkForBrokenPassThrough on the child command', function() {
    childCommand.name('child');
    let called = false;
    childCommand._checkForBrokenPassThrough = () => called = true;
    
    parentCommand.addCommand(childCommand);
    assert(called, '_checkForBrokenPassThrough should be called');
  });

  it('should not modify hidden status when no opts specified', function() {
    childCommand.name('child');
    parentCommand.addCommand(childCommand);
    
    assert.strictEqual(childCommand._hidden, undefined);
  });
});
