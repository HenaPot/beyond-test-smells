const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.allowUnknownOption', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command();
  });

  it('should set _allowUnknownOption to true when called with no arguments', () => {
    command.allowUnknownOption();
    assert.strictEqual(command._allowUnknownOption, true);
  });

  it('should set _allowUnknownOption to true when called with true', () => {
    command.allowUnknownOption(true);
    assert.strictEqual(command._allowUnknownOption, true);
  });

  it('should set _allowUnknownOption to false when called with false', () => {
    command.allowUnknownOption(false);
    assert.strictEqual(command._allowUnknownOption, false);
  });

  it('should coerce truthy values to true', () => {
    command.allowUnknownOption('hello');
    assert.strictEqual(command._allowUnknownOption, true);
    
    command.allowUnknownOption(1);
    assert.strictEqual(command._allowUnknownOption, true);
    
    command.allowUnknownOption({});
    assert.strictEqual(command._allowUnknownOption, true);
  });

  it('should coerce falsy values to false', () => {
    command.allowUnknownOption('');
    assert.strictEqual(command._allowUnknownOption, false);
    
    command.allowUnknownOption(0);
    assert.strictEqual(command._allowUnknownOption, false);
    
    command.allowUnknownOption(null);
    assert.strictEqual(command._allowUnknownOption, false);
  });

  it('should return the command instance for chaining', () => {
    const returnValue = command.allowUnknownOption();
    assert.strictEqual(returnValue, command);
  });
});
