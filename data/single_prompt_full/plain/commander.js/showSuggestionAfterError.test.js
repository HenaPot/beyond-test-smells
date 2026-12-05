const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.showSuggestionAfterError', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should set _showSuggestionAfterError to true when called with true', function() {
    command.showSuggestionAfterError(true);
    assert.strictEqual(command._showSuggestionAfterError, true);
  });

  it('should set _showSuggestionAfterError to true when called with no argument', function() {
    command.showSuggestionAfterError();
    assert.strictEqual(command._showSuggestionAfterError, true);
  });

  it('should set _showSuggestionAfterError to true when called with truthy value', function() {
    command.showSuggestionAfterError('anything');
    assert.strictEqual(command._showSuggestionAfterError, true);
  });

  it('should set _showSuggestionAfterError to false when called with false', function() {
    command.showSuggestionAfterError(false);
    assert.strictEqual(command._showSuggestionAfterError, false);
  });

  it('should set _showSuggestionAfterError to false when called with falsy value', function() {
    command.showSuggestionAfterError(0);
    assert.strictEqual(command._showSuggestionAfterError, false);
  });

  it('should return the command instance for chaining', function() {
    const returnValue = command.showSuggestionAfterError();
    assert.strictEqual(returnValue, command);
  });
});
