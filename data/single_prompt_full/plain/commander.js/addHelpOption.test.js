const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.addHelpOption', function() {
  beforeEach(function() {
    // Create a new Command instance for each test
    this.command = new commander.Command('test');
  });

  it('should set the _helpOption property', function() {
    const option = '-h, --help';
    this.command.addHelpOption(option);
    assert.strictEqual(this.command._helpOption, option);
  });

  it('should return the command instance for chaining', function() {
    const option = '--help';
    const result = this.command.addHelpOption(option);
    assert.strictEqual(result, this.command);
  });

  it('should initialize an option group with the help option', function() {
    const option = '-h, --help';
    this.command.addHelpOption(option);
    
    // Verify the option was added to the command
    assert.strictEqual(this_command.options.length, 1);
    const addedOption = this.command.options[0];
    assert.strictEqual(addedOption.flags, option);
    assert.strictEqual(addedOption.description, 'display help for command');
    assert.strictEqual(addedOption.required, false);
  });

  it('should overwrite the existing help option when called multiple times', function() {
    const firstOption = '-h, --help';
    const secondOption = '--help';
    
    this.command.addHelpOption(firstOption);
    assert.strictEqual(this.command._helpOption, firstOption);
    assert.strictEqual(this.command.options.length, 1);
    
    this.command.addHelpOption(secondOption);
    assert.strictEqual(this.command._helpOption, secondOption);
    assert.strictEqual(this.command.options.length, 1); // Should still only have one option
  });
});
