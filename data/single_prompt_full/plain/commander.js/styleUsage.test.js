const assert = require('assert');
const commander = require('commander');

// Create a test Help instance with mock styling methods
function createTestHelp() {
  const help = new commander.Help();
  help.styleOptionText = (text) => `OPTION_${text}`;
  help.styleSubcommandText = (text) => `SUBCOMMAND_${text}`;
  help.styleArgumentText = (text) => `ARGUMENT_${text}`;
  help.styleCommandText = (text) => `COMMAND_${text}`;
  return help;
}

describe('commander.Help.prototype.styleUsage', () => {
  it('should style [options] with styleOptionText', () => {
    const help = createTestHelp();
    const result = help.styleUsage('command [options]');
    assert.strictEqual(result, 'COMMAND_command OPTION_[options]');
  });

  it('should style [command] with styleSubcommandText', () => {
    const help = createTestHelp();
    const result = help.styleUsage('command [command]');
    assert.strictEqual(result, 'COMMAND_command SUBCOMMAND_[command]');
  });

  it('should style arguments (starting with [ or <) with styleArgumentText', () => {
    const help = createTestHelp();
    const result = help.styleUsage('command [arg] <arg>');
    assert.strictEqual(result, 'COMMAND_command ARGUMENT_[arg] ARGUMENT_<arg>');
  });

  it('should style regular words with styleCommandText', () => {
    const help = createTestHelp();
    const result = help.styleUsage('command subcommand');
    assert.strictEqual(result, 'COMMAND_command COMMAND_subcommand');
  });

  it('should handle mixed usage string with all types', () => {
    const help = createTestHelp();
    const result = help.styleUsage('command subcommand [options] [command] <arg>');
    assert.strictEqual(
      result,
      'COMMAND_command COMMAND_subcommand OPTION_[options] SUBCOMMAND_[command] ARGUMENT_<arg>'
    );
  });

  it('should handle empty string', () => {
    const help = createTestHelp();
    const result = help.styleUsage('');
    assert.strictEqual(result, '');
  });

  it('should preserve spaces between words', () => {
    const help = createTestHelp();
    const result = help.styleUsage('command  subcommand'); // double space
    assert.strictEqual(result, 'COMMAND_command  COMMAND_subcommand');
  });
});
