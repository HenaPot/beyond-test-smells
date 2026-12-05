const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('commander.Command.prototype.unknownOption', () => {
  let command;
  let parentCommand;

  beforeEach(() => {
    command = new commander.Command('test');
    parentCommand = new commander.Command('parent');
    command.parent = parentCommand;
    command._allowUnknownOption = false;
    command._showSuggestionAfterError = true;
    command._enablePositionalOptions = false;
    sinon.stub(command, 'error');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should throw error for unknown option by default', () => {
    command.unknownOption('--unknown');
    assert.strictEqual(command.error.calledOnce, true);
    const message = command.error.args[0][0];
    assert.match(message, /error: unknown option '--unknown'/);
  });

  it('should silently return when _allowUnknownOption is true', () => {
    command._allowUnknownOption = true;
    command.unknownOption('--unknown');
    assert.strictEqual(command.error.called, false);
  });

  it('should include suggestion for similar options', () => {
    command.option('--known', 'known option');
    command.unknownOption('--knonw');
    const message = command.error.args[0][0];
    assert.match(message, /Did you mean --known\?/);
  });

  it('should check parent command options for suggestions', () => {
    parentCommand.option('--parent-option', 'parent option');
    command.unknownOption('--parent-optin');
    const message = command.error.args[0][0];
    assert.match(message, /Did you mean --parent-option\?/);
  });

  it('should not provide suggestions when _showSuggestionAfterError is false', () => {
    command._showSuggestionAfterError = false;
    command.option('--known', 'known option');
    command.unknownOption('--knonw');
    const message = command.error.args[0][0];
    assert.doesNotMatch(message, /Did you mean/);
  });

  it('should handle short options without suggestions', () => {
    command.unknownOption('-u');
    const message = command.error.args[0][0];
    assert.match(message, /error: unknown option '-u'/);
    assert.doesNotMatch(message, /Did you mean/);
  });

  it('should handle empty string input', () => {
    command.unknownOption('');
    const message = command.error.args[0][0];
    assert.match(message, /error: unknown option ''/);
  });

  it('should throw TypeError for non-string input', () => {
    assert.throws(
      () => command.unknownOption(123),
      { name: 'TypeError' }
    );
  });
});
