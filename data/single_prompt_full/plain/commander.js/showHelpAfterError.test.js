const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.showHelpAfterError', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should set _showHelpAfterError to true when called with no arguments', function() {
    command.showHelpAfterError();
    assert.strictEqual(command._showHelpAfterError, true);
  });

  it('should set _showHelpAfterError to true when called with true', function() {
    command.showHelpAfterError(true);
    assert.strictEqual(command._showHelpAfterError, true);
  });

  it('should set _showHelpAfterError to false when called with false', function() {
    command.showHelpAfterError(false);
    assert.strictEqual(command._showHelpAfterError, false);
  });

  it('should set _showHelpAfterError to a string when called with a string', function() {
    const helpText = 'Custom help message';
    command.showHelpAfterError(helpText);
    assert.strictEqual(command._showHelpAfterError, helpText);
  });

  it('should return the command instance for chaining', function() {
    const result = command.showHelpAfterError();
    assert.strictEqual(result, command);
  });

  it('should handle truthy non-boolean values', function() {
    command.showHelpAfterError('truthy string');
    assert.strictEqual(command._showHelpAfterError, 'truthy string');
    
    command.showHelpAfterError(1);
    assert.strictEqual(command._showHelpAfterError, true);
  });

  it('should handle falsy non-boolean values', function() {
    command.showHelpAfterError('');
    assert.strictEqual(command._showHelpAfterError, false);
    
    command.showHelpAfterError(0);
    assert.strictEqual(command._showHelpAfterError, false);
    
    command.showHelpAfterError(null);
    assert.strictEqual(command._showHelpAfterError, false);
  });
});
