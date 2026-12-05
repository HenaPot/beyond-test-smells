const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.passThroughOptions', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should set _passThroughOptions to true when called with true', function() {
    command.passThroughOptions(true);
    assert.strictEqual(command._passThroughOptions, true);
  });

  it('should set _passThroughOptions to true when called without arguments', function() {
    command.passThroughOptions();
    assert.strictEqual(command._passThroughOptions, true);
  });

  it('should set _passThroughOptions to false when called with false', function() {
    command.passThroughOptions(false);
    assert.strictEqual(command._passThroughOptions, false);
  });

  it('should convert truthy values to true', function() {
    command.passThroughOptions('truthy');
    assert.strictEqual(command._passThroughOptions, true);
  });

  it('should convert falsy values to false', function() {
    command.passThroughOptions(0);
    assert.strictEqual(command._passThroughOptions, false);
  });

  it('should return the command instance for chaining', function() {
    const returnValue = command.passThroughOptions();
    assert.strictEqual(returnValue, command);
  });

  it('should call _checkForBrokenPassThrough', function() {
    let called = false;
    command._checkForBrokenPassThrough = () => { called = true; };
    command.passThroughOptions();
    assert.strictEqual(called, true);
  });
});
