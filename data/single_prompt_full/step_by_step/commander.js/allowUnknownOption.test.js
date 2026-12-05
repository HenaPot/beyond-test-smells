const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.allowUnknownOption', () => {
  it('should default to true when no argument is provided', () => {
    const cmd = new commander.Command();
    const result = cmd.allowUnknownOption();
    assert.strictEqual(cmd._allowUnknownOption, true);
    assert.strictEqual(result, cmd);
  });

  it('should set to true when explicitly passed true', () => {
    const cmd = new commander.Command();
    const result = cmd.allowUnknownOption(true);
    assert.strictEqual(cmd._allowUnknownOption, true);
    assert.strictEqual(result, cmd);
  });

  it('should set to false when explicitly passed false', () => {
    const cmd = new commander.Command();
    const result = cmd.allowUnknownOption(false);
    assert.strictEqual(cmd._allowUnknownOption, false);
    assert.strictEqual(result, cmd);
  });

  it('should coerce truthy values to true', () => {
    const cmd = new commander.Command();
    const values = [1, 'true', {}, []];
    values.forEach(value => {
      cmd.allowUnknownOption(value);
      assert.strictEqual(cmd._allowUnknownOption, true);
    });
  });

  it('should coerce falsy values to false', () => {
    const cmd = new commander.Command();
    const values = [0, '', null, undefined, NaN];
    values.forEach(value => {
      cmd.allowUnknownOption(value);
      assert.strictEqual(cmd._allowUnknownOption, false);
    });
  });

  it('should maintain method chaining', () => {
    const cmd = new commander.Command();
    const result = cmd.allowUnknownOption(false);
    assert.strictEqual(result, cmd);
  });

  it('should work when called multiple times', () => {
    const cmd = new commander.Command();
    cmd.allowUnknownOption(true);
    assert.strictEqual(cmd._allowUnknownOption, true);
    cmd.allowUnknownOption(false);
    assert.strictEqual(cmd._allowUnknownOption, false);
  });
});
