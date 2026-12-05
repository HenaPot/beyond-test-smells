const assert = require('assert');
const commander = require('commander');
const sinon = require('sinon');

// Helper function to create a test command instance
function createTestCommand() {
  const cmd = new commander.Command();
  cmd.command('known');
  cmd.command('other').alias('o');
  return cmd;
}

describe('Command.prototype.unknownCommand', () => {
  let cmd;
  let errorStub;

  beforeEach(() => {
    cmd = createTestCommand();
    errorStub = sinon.stub(cmd, 'error');
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should report unknown command with no suggestion when disabled', () => {
    cmd._showSuggestionAfterError = false;
    cmd.args = ['unknown'];

    cmd.unknownCommand();

    assert.strictEqual(errorStub.calledOnce, true);
    const [message, options] = errorStub.args[0];
    assert.strictEqual(message, "error: unknown command 'unknown'");
    assert.deepStrictEqual(options, { code: 'commander.unknownCommand' });
  });

  it('should report unknown command with suggestion when enabled', () => {
    cmd._showSuggestionAfterError = true;
    cmd.args = ['knwon']; // Intentional typo

    cmd.unknownCommand();

    assert.strictEqual(errorStub.calledOnce, true);
    const [message, options] = errorStub.args[0];
    assert.match(message, /error: unknown command 'knwon'/);
    assert.match(message, /Did you mean known\?/);
    assert.deepStrictEqual(options, { code: 'commander.unknownCommand' });
  });

  it('should suggest alias when similar to unknown command', () => {
    cmd._showSuggestionAfterError = true;
    cmd.args = ['ohter']; // Intentional typo similar to 'o' alias

    cmd.unknownCommand();

    assert.strictEqual(errorStub.calledOnce, true);
    const [message] = errorStub.args[0];
    assert.match(message, /Did you mean o\?/);
  });

  it('should handle empty args gracefully', () => {
    cmd._showSuggestionAfterError = true;
    cmd.args = [];

    cmd.unknownCommand();

    assert.strictEqual(errorStub.calledOnce, true);
    const [message] = errorStub.args[0];
    assert.match(message, /error: unknown command ''/);
  });

  it('should not suggest when no similar commands found', () => {
    cmd._showSuggestionAfterError = true;
    cmd.args = ['completelydifferent'];

    cmd.unknownCommand();

    assert.strictEqual(errorStub.calledOnce, true);
    const [message] = errorStub.args[0];
    assert.strictEqual(message, "error: unknown command 'completelydifferent'");
  });
});
