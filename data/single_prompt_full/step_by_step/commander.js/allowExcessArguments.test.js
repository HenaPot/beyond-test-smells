const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.allowExcessArguments', function() {
  it('should default to true when called with no arguments', function() {
    const cmd = new commander.Command();
    const result = cmd.allowExcessArguments();
    assert.strictEqual(cmd._allowExcessArguments, true);
    assert.strictEqual(result, cmd);
  });

  it('should set to true when passed true', function() {
    const cmd = new commander.Command();
    const result = cmd.allowExcessArguments(true);
    assert.strictEqual(cmd._allowExcessArguments, true);
    assert.strictEqual(result, cmd);
  });

  it('should set to false when passed false', function() {
    const cmd = new commander.Command();
    const result = cmd.allowExcessArguments(false);
    assert.strictEqual(cmd._allowExcessArguments, false);
    assert.strictEqual(result, cmd);
  });

  it('should coerce truthy values to true', function() {
    const cmd = new commander.Command();
    cmd.allowExcessArguments(1);
    assert.strictEqual(cmd._allowExcessArguments, true);
    
    cmd.allowExcessArguments('string');
    assert.strictEqual(cmd._allowExcessArguments, true);
  });

  it('should coerce falsy values to false', function() {
    const cmd = new commander.Command();
    cmd.allowExcessArguments(0);
    assert.strictEqual(cmd._allowExcessArguments, false);
    
    cmd.allowExcessArguments('');
    assert.strictEqual(cmd._allowExcessArguments, false);
    
    cmd.allowExcessArguments(null);
    assert.strictEqual(cmd._allowExcessArguments, false);
  });

  it('should support method chaining', function() {
    const cmd = new commander.Command();
    const result = cmd.allowExcessArguments(false).allowExcessArguments(true);
    assert.strictEqual(result, cmd);
    assert.strictEqual(cmd._allowExcessArguments, true);
  });
});
