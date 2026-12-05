const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.addHelpOption', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should set the help option with standard format', function() {
    const option = '-h, --help';
    const result = command.addHelpOption(option);

    assert.strictEqual(command._helpOption, option);
    assert.strictEqual(result, command);
  });

  it('should work with only short flag', function() {
    const option = '-h';
    command.addHelpOption(option);

    assert.strictEqual(command._helpOption, option);
  });

  it('should work with only long flag', function() {
    const option = '--help';
    command.addHelpOption(option);

    assert.strictEqual(command._helpOption, option);
  });

  it('should handle option with whitespace', function() {
    const option = '  -h, --help  ';
    command.addHelpOption(option);

    assert.strictEqual(command._helpOption, option.trim());
  });

  it('should allow empty string option', function() {
    const option = '';
    command.addHelpOption(option);

    assert.strictEqual(command._helpOption, option);
  });

  it('should allow undefined option and set empty string', function() {
    command.addHelpOption();

    assert.strictEqual(command._helpOption, '');
  });

  it('should return command instance for chaining', function() {
    const result = command.addHelpOption('-h');

    assert.strictEqual(result, command);
  });

  it('should overwrite previous help option', function() {
    command.addHelpOption('-h');
    command.addHelpOption('--help');

    assert.strictEqual(command._helpOption, '--help');
  });
});
