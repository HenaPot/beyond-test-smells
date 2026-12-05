const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('Command.prototype.help', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
    // Stub the methods we want to verify
    sinon.stub(command, 'outputHelp');
    sinon.stub(command, '_exit');
    // Store original process.exitCode
    this.originalExitCode = process.exitCode;
  });

  afterEach(function() {
    // Restore stubs and original process.exitCode
    sinon.restore();
    process.exitCode = this.originalExitCode;
  });

  it('should call outputHelp with undefined when no contextOptions provided', function() {
    command.help();
    assert.ok(command.outputHelp.calledOnceWithExactly(undefined));
  });

  it('should call outputHelp with contextOptions when provided', function() {
    const contextOptions = { error: false };
    command.help(contextOptions);
    assert.ok(command.outputHelp.calledOnceWithExactly(contextOptions));
  });

  it('should exit with code 0 by default', function() {
    command.help();
    assert.ok(command._exit.calledOnceWithExactly(0, 'commander.help', '(outputHelp)'));
  });

  it('should exit with process.exitCode when set', function() {
    process.exitCode = 2;
    command.help();
    assert.ok(command._exit.calledOnceWithExactly(2, 'commander.help', '(outputHelp)'));
  });

  it('should convert string exitCode to number', function() {
    process.exitCode = '3';
    command.help();
    assert.strictEqual(command._exit.firstCall.args[0], 3);
  });

  it('should force exit code 1 when contextOptions.error is true and exitCode was 0', function() {
    const contextOptions = { error: true };
    command.help(contextOptions);
    assert.ok(command._exit.calledOnceWithExactly(1, 'commander.help', '(outputHelp)'));
  });

  it('should not change exit code when contextOptions.error is true but exitCode was non-zero', function() {
    process.exitCode = 2;
    const contextOptions = { error: true };
    command.help(contextOptions);
    assert.ok(command._exit.calledOnceWithExactly(2, 'commander.help', '(outputHelp)'));
  });

  it('should ignore contextOptions.error when contextOptions is a function', function() {
    const contextOptions = () => {};
    contextOptions.error = true;
    command.help(contextOptions);
    assert.ok(command._exit.calledOnceWithExactly(0, 'commander.help', '(outputHelp)'));
  });
});
