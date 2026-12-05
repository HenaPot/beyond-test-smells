const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.exitOverride', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should set custom exit callback when function provided', function() {
    const customCallback = () => {};
    command.exitOverride(customCallback);
    assert.strictEqual(command._exitCallback, customCallback);
  });

  it('should return command instance for chaining', function() {
    const result = command.exitOverride();
    assert.strictEqual(result, command);
  });

  it('should set default callback that throws when no function provided', function() {
    command.exitOverride();
    assert.strictEqual(typeof command._exitCallback, 'function');

    const testError = new Error('Test error');
    assert.throws(() => command._exitCallback(testError), testError);
  });

  it('should not throw for commander.executeSubCommandAsync error code', function() {
    command.exitOverride();
    const asyncError = new Error('Async command error');
    asyncError.code = 'commander.executeSubCommandAsync';

    assert.doesNotThrow(() => command._exitCallback(asyncError));
  });

  it('should throw for other error codes when using default callback', function() {
    command.exitOverride();
    const otherError = new Error('Other error');
    otherError.code = 'other.code';

    assert.throws(() => command._exitCallback(otherError), otherError);
  });

  it('should use custom callback when provided', function() {
    let callbackCalled = false;
    const customCallback = () => {
      callbackCalled = true;
    };
    command.exitOverride(customCallback);
    command._exitCallback();
    assert.strictEqual(callbackCalled, true);
  });
});
