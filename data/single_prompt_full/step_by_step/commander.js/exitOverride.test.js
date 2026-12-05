const commander = require('commander');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('commander.Command.prototype.exitOverride', () => {
  it('should set default exit handler when no callback provided', () => {
    const cmd = new commander.Command();
    cmd.exitOverride();

    assert.strictEqual(typeof cmd._exitCallback, 'function');
  });

  it('should use custom callback when provided', () => {
    const cmd = new commander.Command();
    const customFn = () => {};
    cmd.exitOverride(customFn);

    assert.strictEqual(cmd._exitCallback, customFn);
  });

  it('should throw error with default handler', () => {
    const cmd = new commander.Command();
    cmd.exitOverride();

    const testError = new Error('Test error');
    assert.throws(() => cmd._exitCallback(testError), { message: 'Test error' });
  });

  it('should not throw for executeSubCommandAsync with default handler', () => {
    const cmd = new commander.Command();
    cmd.exitOverride();

    const testError = new Error('Async error');
    testError.code = 'commander.executeSubCommandAsync';
    assert.doesNotThrow(() => cmd._exitCallback(testError));
  });

  it('should return command instance for chaining', () => {
    const cmd = new commander.Command();
    const result = cmd.exitOverride();

    assert.strictEqual(result, cmd);
  });

  it('should handle null/undefined callback by using default handler', () => {
    const cmd = new commander.Command();
    cmd.exitOverride(null);

    assert.strictEqual(typeof cmd._exitCallback, 'function');
    assert.throws(() => cmd._exitCallback(new Error('Test')));
  });

  it('should throw if non-function callback provided', () => {
    const cmd = new commander.Command();
    
    assert.throws(() => cmd.exitOverride('not a function'), {
      message: /must be a function/
    });
  });
});
