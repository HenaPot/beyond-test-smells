const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

describe('Command.prototype.optionMissingArgument', function() {
  let command;
  let errorStub;

  beforeEach(function() {
    command = new commander.Command();
    errorStub = sinon.stub(command, 'error');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should call error with correct message when option has flags', function() {
    const option = {
      flags: '--test <value>'
    };

    command.optionMissingArgument(option);

    assert.strictEqual(errorStub.calledOnce, true);
    const [message, options] = errorStub.firstCall.args;
    assert.strictEqual(message, "error: option '--test <value>' argument missing");
    assert.deepStrictEqual(options, { code: 'commander.optionMissingArgument' });
  });

  it('should handle options with multiple flags', function() {
    const option = {
      flags: '-t, --test <value>'
    };

    command.optionMissingArgument(option);

    assert.strictEqual(errorStub.calledOnce, true);
    const [message] = errorStub.firstCall.args;
    assert.strictEqual(message, "error: option '-t, --test <value>' argument missing");
  });

  it('should handle options with no flags', function() {
    const option = {
      flags: ''
    };

    command.optionMissingArgument(option);

    assert.strictEqual(errorStub.calledOnce, true);
    const [message] = errorStub.firstCall.args;
    assert.strictEqual(message, "error: option '' argument missing");
  });
});
