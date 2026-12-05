const commander = require('commander');
const assert = require('assert');

describe('commander.Command.prototype.showHelpAfterError', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
  });

  it('should set _showHelpAfterError to true when called with true', function() {
    const result = command.showHelpAfterError(true);
    assert.strictEqual(command._showHelpAfterError, true);
    assert.strictEqual(result, command);
  });

  it('should set _showHelpAfterError to false when called with false', function() {
    const result = command.showHelpAfterError(false);
    assert.strictEqual(command._showHelpAfterError, false);
    assert.strictEqual(result, command);
  });

  it('should set _showHelpAfterError to string when called with string', function() {
    const helpText = 'Custom help message';
    const result = command.showHelpAfterError(helpText);
    assert.strictEqual(command._showHelpAfterError, helpText);
    assert.strictEqual(result, command);
  });

  it('should default to true when called with no arguments', function() {
    const result = command.showHelpAfterError();
    assert.strictEqual(command._showHelpAfterError, true);
    assert.strictEqual(result, command);
  });

  it('should coerce truthy non-boolean/string to true', function() {
    const result = command.showHelpAfterError({});
    assert.strictEqual(command._showHelpAfterError, true);
    assert.strictEqual(result, command);
  });

  it('should coerce falsy values to false except strings', function() {
    command.showHelpAfterError(0);
    assert.strictEqual(command._showHelpAfterError, false);
    
    command.showHelpAfterError(null);
    assert.strictEqual(command._showHelpAfterError, false);
    
    command.showHelpAfterError('');
    assert.strictEqual(command._showHelpAfterError, '');
  });

  it('should maintain method chaining', function() {
    const result = command
      .showHelpAfterError(true)
      .showHelpAfterError(false);
    assert.strictEqual(result, command);
  });
});
