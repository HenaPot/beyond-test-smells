const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('Command.prototype.missingArgument', () => {
  let command;
  let errorStub;

  beforeEach(() => {
    command = new commander.Command();
    errorStub = sinon.stub(command, 'error');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should call error with correct message and code for missing argument', () => {
    const argName = 'filename';
    command.missingArgument(argName);

    assert.strictEqual(errorStub.callCount, 1);
    assert.deepStrictEqual(errorStub.firstCall.args, [
      `error: missing required argument '${argName}'`,
      { code: 'commander.missingArgument' }
    ]);
  });

  it('should handle different argument names correctly', () => {
    const argName = 'port';
    command.missingArgument(argName);

    assert.strictEqual(errorStub.callCount, 1);
    assert.deepStrictEqual(errorStub.firstCall.args, [
      `error: missing required argument '${argName}'`,
      { code: 'commander.missingArgument' }
    ]);
  });

  it('should pass the correct error code in options', () => {
    command.missingArgument('test');
    
    const options = errorStub.firstCall.args[1];
    assert.strictEqual(options.code, 'commander.missingArgument');
  });
});
