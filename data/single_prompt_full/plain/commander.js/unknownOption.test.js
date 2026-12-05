const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('commander.Command.prototype.unknownOption', function() {
  let command;
  let errorStub;

  beforeEach(function() {
    command = new commander.Command();
    errorStub = sinon.stub(command, 'error');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should do nothing when _allowUnknownOption is true', function() {
    command._allowUnknownOption = true;
    command.unknownOption('--unknown');
    assert.strictEqual(errorStub.called, false);
  });

  it('should show error for unknown option', function() {
    command._allowUnknownOption = false;
    command.unknownOption('--unknown');
    assert.strictEqual(errorStub.calledOnce, true);
    assert.match(errorStub.firstCall.args[0], /error: unknown option '--unknown'/);
    assert.deepStrictEqual(errorStub.firstCall.args[1], { code: 'commander.unknownOption' });
  });

  it('should include suggestion when flag starts with -- and _showSuggestionAfterError is true', function() {
    command._allowUnknownOption = false;
    command._showSuggestionAfterError = true;
    command.option('--known', 'known option');
    
    command.unknownOption('--knonw');
    
    assert.strictEqual(errorStub.calledOnce, true);
    assert.match(errorStub.firstCall.args[0], /error: unknown option '--knonw'/);
    assert.match(errorStub.firstCall.args[0], /Did you mean --known/);
  });

  it('should check parent commands for suggestions', function() {
    const parentCommand = new commander.Command();
    parentCommand._showSuggestionAfterError = true;
    parentCommand.option('--parent-option', 'parent option');
    
    command._allowUnknownOption = false;
    command._showSuggestionAfterError = true;
    command.parent = parentCommand;
    
    command.unknownOption('--parent-optin');
    
    assert.strictEqual(errorStub.calledOnce, true);
    assert.match(errorStub.firstCall.args[0], /Did you mean --parent-option/);
  });

  it('should not show suggestion for non-double-dash flags', function() {
    command._allowUnknownOption = false;
    command._showSuggestionAfterError = true;
    command.option('-k, --known', 'known option');
    
    command.unknownOption('-u');
    
    assert.strictEqual(errorStub.calledOnce, true);
    assert.strictEqual(errorStub.firstCall.args[0], "error: unknown option '-u'");
  });

  it('should not show suggestion when _showSuggestionAfterError is false', function() {
    command._allowUnknownOption = false;
    command._showSuggestionAfterError = false;
    command.option('--known', 'known option');
    
    command.unknownOption('--knonw');
    
    assert.strictEqual(errorStub.calledOnce, true);
    assert.strictEqual(errorStub.firstCall.args[0], "error: unknown option '--knonw'");
  });
});
