const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.showSuggestionAfterError', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should set _showSuggestionAfterError to true when called with true', function() {
    const result = command.showSuggestionAfterError(true);
    assert.strictEqual(command._showSuggestionAfterError, true);
    assert.strictEqual(result, command);
  });

  it('should set _showSuggestionAfterError to false when called with false', function() {
    const result = command.showSuggestionAfterError(false);
    assert.strictEqual(command._showSuggestionAfterError, false);
    assert.strictEqual(result, command);
  });

  it('should default to true when called without arguments', function() {
    const result = command.showSuggestionAfterError();
    assert.strictEqual(command._showSuggestionAfterError, true);
    assert.strictEqual(result, command);
  });

  it('should coerce truthy values to true', function() {
    command.showSuggestionAfterError('non-empty string');
    assert.strictEqual(command._showSuggestionAfterError, true);

    command.showSuggestionAfterError(1);
    assert.strictEqual(command._showSuggestionAfterError, true);

    command.showSuggestionAfterError({});
    assert.strictEqual(command._showSuggestionAfterError, true);
  });

  it('should coerce falsy values to false', function() {
    command.showSuggestionAfterError('');
    assert.strictEqual(command._showSuggestionAfterError, false);

    command.showSuggestionAfterError(0);
    assert.strictEqual(command._showSuggestionAfterError, false);

    command.showSuggestionAfterError(null);
    assert.strictEqual(command._showSuggestionAfterError, false);
  });

  it('should be chainable', function() {
    const result = command
      .showSuggestionAfterError(true)
      .showSuggestionAfterError(false);
    assert.strictEqual(result, command);
  });
});
