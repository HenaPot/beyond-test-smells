const assert = require('node:assert');
const commander = require('commander');

describe('Option.prototype.hideHelp', function() {
  it('should hide help when called with no arguments', function() {
    const option = new commander.Option('-t, --test');
    const result = option.hideHelp();
    
    assert.strictEqual(option.hidden, true);
    assert.strictEqual(result, option);
  });

  it('should hide help when called with true', function() {
    const option = new commander.Option('-t, --test');
    const result = option.hideHelp(true);
    
    assert.strictEqual(option.hidden, true);
    assert.strictEqual(result, option);
  });

  it('should show help when called with false', function() {
    const option = new commander.Option('-t, --test');
    const result = option.hideHelp(false);
    
    assert.strictEqual(option.hidden, false);
    assert.strictEqual(result, option);
  });

  it('should coerce truthy values to true', function() {
    const option = new commander.Option('-t, --test');
    option.hideHelp('truthy');
    
    assert.strictEqual(option.hidden, true);
  });

  it('should coerce falsy values to false', function() {
    const option = new commander.Option('-t, --test');
    option.hideHelp('');
    
    assert.strictEqual(option.hidden, false);
  });

  it('should handle null/undefined inputs', function() {
    const option1 = new commander.Option('-t, --test');
    option1.hideHelp(null);
    assert.strictEqual(option1.hidden, false);
    
    const option2 = new commander.Option('-t, --test');
    option2.hideHelp(undefined);
    assert.strictEqual(option2.hidden, false);
  });

  it('should maintain method chaining', function() {
    const option = new commander.Option('-t, --test');
    const result = option.hideHelp(true);
    
    assert.strictEqual(result, option);
  });
});
