const commander = require('commander');
const assert = require('assert');
const { stub } = require('sinon');

describe('Command.prototype.optionMissingArgument', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should throw error with correct message for short option', function() {
    const option = { flags: '-f' };
    const errorStub = stub(command, 'error');
    
    command.optionMissingArgument(option);
    
    assert.strictEqual(errorStub.calledOnce, true);
    const [message, options] = errorStub.firstCall.args;
    assert.strictEqual(message, `error: option '${option.flags}' argument missing`);
    assert.deepStrictEqual(options, { code: 'commander.optionMissingArgument' });
  });

  it('should throw error with correct message for long option', function() {
    const option = { flags: '--file' };
    const errorStub = stub(command, 'error');
    
    command.optionMissingArgument(option);
    
    assert.strictEqual(errorStub.calledOnce, true);
    const [message] = errorStub.firstCall.args;
    assert.strictEqual(message, `error: option '${option.flags}' argument missing`);
  });

  it('should throw error with correct code', function() {
    const option = { flags: '-f, --file' };
    const errorStub = stub(command, 'error');
    
    command.optionMissingArgument(option);
    
    assert.strictEqual(errorStub.calledOnce, true);
    const [, options] = errorStub.firstCall.args;
    assert.strictEqual(options.code, 'commander.optionMissingArgument');
  });

  it('should handle empty flags', function() {
    const option = { flags: '' };
    const errorStub = stub(command, 'error');
    
    command.optionMissingArgument(option);
    
    assert.strictEqual(errorStub.calledOnce, true);
    const [message] = errorStub.firstCall.args;
    assert.strictEqual(message, `error: option '' argument missing`);
  });

  it('should handle special characters in flags', function() {
    const option = { flags: '-@, --weird-option' };
    const errorStub = stub(command, 'error');
    
    command.optionMissingArgument(option);
    
    assert.strictEqual(errorStub.calledOnce, true);
    const [message] = errorStub.firstCall.args;
    assert.strictEqual(message, `error: option '${option.flags}' argument missing`);
  });
});
