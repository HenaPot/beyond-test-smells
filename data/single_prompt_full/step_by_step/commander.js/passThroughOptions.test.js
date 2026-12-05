const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.passThroughOptions', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
    // Mock the internal validation check
    command._checkForBrokenPassThrough = function() {
      this._validationCalled = true;
    };
  });

  it('should set passThrough to true by default', function() {
    const result = command.passThroughOptions();
    assert.strictEqual(command._passThroughOptions, true);
    assert.strictEqual(command._validationCalled, true);
    assert.strictEqual(result, command);
  });

  it('should set passThrough to true when called with true', function() {
    const result = command.passThroughOptions(true);
    assert.strictEqual(command._passThroughOptions, true);
    assert.strictEqual(command._validationCalled, true);
    assert.strictEqual(result, command);
  });

  it('should set passThrough to false when called with false', function() {
    const result = command.passThroughOptions(false);
    assert.strictEqual(command._passThroughOptions, false);
    assert.strictEqual(command._validationCalled, true);
    assert.strictEqual(result, command);
  });

  it('should convert truthy values to true', function() {
    command.passThroughOptions('hello');
    assert.strictEqual(command._passThroughOptions, true);

    command.passThroughOptions(1);
    assert.strictEqual(command._passThroughOptions, true);

    command.passThroughOptions({});
    assert.strictEqual(command._passThroughOptions, true);
  });

  it('should convert falsy values to false', function() {
    command.passThroughOptions('');
    assert.strictEqual(command._passThroughOptions, false);

    command.passThroughOptions(0);
    assert.strictEqual(command._passThroughOptions, false);

    command.passThroughOptions(null);
    assert.strictEqual(command._passThroughOptions, false);

    command.passThroughOptions(undefined);
    assert.strictEqual(command._passThroughOptions, false);
  });

  it('should return the command instance for chaining', function() {
    const result = command.passThroughOptions(false);
    assert.strictEqual(result, command);
  });

  it('should call _checkForBrokenPassThrough', function() {
    command.passThroughOptions();
    assert.strictEqual(command._validationCalled, true);
  });
});
