const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.combineFlagAndOptionalValue', function() {
  it('should set _combineFlagAndOptionalValue to true when called with true', function() {
    const cmd = new commander.Command();
    cmd.combineFlagAndOptionalValue(true);
    assert.strictEqual(cmd._combineFlagAndOptionalValue, true);
  });

  it('should set _combineFlagAndOptionalValue to true when called without arguments', function() {
    const cmd = new commander.Command();
    cmd.combineFlagAndOptionalValue();
    assert.strictEqual(cmd._combineFlagAndOptionalValue, true);
  });

  it('should set _combineFlagAndOptionalValue to false when called with false', function() {
    const cmd = new commander.Command();
    cmd.combineFlagAndOptionalValue(false);
    assert.strictEqual(cmd._combineFlagAndOptionalValue, false);
  });

  it('should return the command instance for chaining', function() {
    const cmd = new commander.Command();
    const returnValue = cmd.combineFlagAndOptionalValue();
    assert.strictEqual(returnValue, cmd);
  });

  it('should coerce truthy values to true', function() {
    const cmd = new commander.Command();
    cmd.combineFlagAndOptionalValue('any truthy value');
    assert.strictEqual(cmd._combineFlagAndOptionalValue, true);
  });

  it('should coerce falsy values to false', function() {
    const cmd = new commander.Command();
    cmd.combineFlagAndOptionalValue(0);
    assert.strictEqual(cmd._combineFlagAndOptionalValue, false);
  });
});
