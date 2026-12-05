const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.combineFlagAndOptionalValue', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should default to true when no parameter', function() {
    command.combineFlagAndOptionalValue();
    assert.strictEqual(command._combineFlagAndOptionalValue, true);
  });

  it('should set to true when true', function() {
    command.combineFlagAndOptionalValue(true);
    assert.strictEqual(command._combineFlagAndOptionalValue, true);
  });

  it('should set to false when false', function() {
    command.combineFlagAndOptionalValue(false);
    assert.strictEqual(command._combineFlagAndOptionalValue, false);
  });

  it('should convert truthy values to true', function() {
    command.combineFlagAndOptionalValue('truthy');
    assert.strictEqual(command._combineFlagAndOptionalValue, true);
    
    command.combineFlagAndOptionalValue(1);
    assert.strictEqual(command._combineFlagAndOptionalValue, true);
  });

  it('should convert falsy values to false', function() {
    command.combineFlagAndOptionalValue('');
    assert.strictEqual(command._combineFlagAndOptionalValue, false);
    
    command.combineFlagAndOptionalValue(0);
    assert.strictEqual(command._combineFlagAndOptionalValue, false);
    
    command.combineFlagAndOptionalValue(null);
    assert.strictEqual(command._combineFlagAndOptionalValue, false);
  });

  it('should return this for chaining', function() {
    const returnValue = command.combineFlagAndOptionalValue();
    assert.strictEqual(returnValue, command);
  });
});
