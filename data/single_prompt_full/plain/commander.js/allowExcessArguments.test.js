const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.allowExcessArguments', function() {
  it('should set _allowExcessArguments to true when called with no arguments', function() {
    const cmd = new commander.Command();
    cmd.allowExcessArguments();
    assert.strictEqual(cmd._allowExcessArguments, true);
  });

  it('should set _allowExcessArguments to true when called with true', function() {
    const cmd = new commander.Command();
    cmd.allowExcessArguments(true);
    assert.strictEqual(cmd._allowExcessArguments, true);
  });

  it('should set _allowExcessArguments to false when called with false', function() {
    const cmd = new commander.Command();
    cmd.allowExcessArguments(false);
    assert.strictEqual(cmd._allowExcessArguments, false);
  });

  it('should set _allowExcessArguments to false when called with falsy values', function() {
    const cmd = new commander.Command();
    cmd.allowExcessArguments(0);
    assert.strictEqual(cmd._allowExcessArguments, false);
    
    cmd.allowExcessArguments('');
    assert.strictEqual(cmd._allowExcessArguments, false);
    
    cmd.allowExcessArguments(null);
    assert.strictEqual(cmd._allowExcessArguments, false);
    
    cmd.allowExcessArguments(undefined);
    assert.strictEqual(cmd._allowExcessArguments, false);
  });

  it('should set _allowExcessArguments to true when called with truthy values', function() {
    const cmd = new commander.Command();
    cmd.allowExcessArguments(1);
    assert.strictEqual(cmd._allowExcessArguments, true);
    
    cmd.allowExcessArguments('test');
    assert.strictEqual(cmd._allowExcessArguments, true);
    
    cmd.allowExcessArguments({});
    assert.strictEqual(cmd._allowExcessArguments, true);
  });

  it('should return the command instance for chaining', function() {
    const cmd = new commander.Command();
    const returned = cmd.allowExcessArguments();
    assert.strictEqual(returned, cmd);
  });
});
