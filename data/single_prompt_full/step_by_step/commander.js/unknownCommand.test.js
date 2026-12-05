const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('Command.prototype.unknownCommand', function() {
  let command;
  let errorStub;

  beforeEach(function() {
    command = new commander.Command();
    errorStub = sinon.stub(command, 'error');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should report unknown command with basic message', function() {
    command.args = ['unknown'];
    command.unknownCommand();

    assert.ok(errorStub.calledOnce);
    assert.strictEqual(errorStub.firstCall.args[0], "error: unknown command 'unknown'");
    assert.deepStrictEqual(errorStub.firstCall.args[1], { code: 'commander.unknownCommand' });
  });

  it('should ignore additional args and only use first arg', function() {
    command.args = ['unknown', 'arg2', 'arg3'];
    command.unknownCommand();

    assert.ok(errorStub.calledOnce);
    assert.strictEqual(errorStub.firstCall.args[0], "error: unknown command 'unknown'");
  });

  it('should handle empty args array gracefully', function() {
    command.args = [];
    command.unknownCommand();

    assert.ok(errorStub.calledOnce);
    assert.strictEqual(errorStub.firstCall.args[0], "error: unknown command 'undefined'");
  });

  it('should include command suggestions when enabled', function() {
    command._showSuggestionAfterError = true;
    command.command('install');
    command.command('init').alias('i');
    command.args = ['instal']; // typo

    command.unknownCommand();

    assert.ok(errorStub.calledOnce);
    const errorMessage = errorStub.firstCall.args[0];
    assert.match(errorMessage, /error: unknown command 'instal'/);
    assert.match(errorMessage, /Did you mean install\?/);
  });

  it('should include aliases in suggestions', function() {
    command._showSuggestionAfterError = true;
    command.command('install');
    command.command('init').alias('i');
    command.args = ['in'];

    command.unknownCommand();

    assert.ok(errorStub.calledOnce);
    const errorMessage = errorStub.firstCall.args[0];
    assert.match(errorMessage, /error: unknown command 'in'/);
    assert.match(errorMessage, /init/);
    assert.match(errorMessage, /i \(alias\)/);
  });

  it('should not show suggestions when disabled', function() {
    command._showSuggestionAfterError = false;
    command.command('install');
    command.args = ['instal'];

    command.unknownCommand();

    assert.ok(errorStub.calledOnce);
    const errorMessage = errorStub.firstCall.args[0];
    assert.strictEqual(errorMessage, "error: unknown command 'instal'");
    assert(!errorMessage.includes('Did you mean'));
  });
});
