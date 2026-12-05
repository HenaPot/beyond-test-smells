const assert = require('node:assert');
const commander = require('commander');

describe('commander.Option.prototype.env', function() {
  it('should set envVar property and return the instance', function() {
    const option = new commander.Option('-t, --test');
    
    // Test that envVar is initially undefined
    assert.strictEqual(option.envVar, undefined);
    
    // Call env() and verify it sets the property and returns the instance
    const result = option.env('TEST_VAR');
    assert.strictEqual(option.envVar, 'TEST_VAR');
    assert.strictEqual(result, option);
  });

  it('should overwrite existing envVar property', function() {
    const option = new commander.Option('-t, --test');
    option.envVar = 'OLD_VAR';
    
    option.env('NEW_VAR');
    assert.strictEqual(option.envVar, 'NEW_VAR');
  });

  it('should handle empty string as envVar name', function() {
    const option = new commander.Option('-t, --test');
    
    option.env('');
    assert.strictEqual(option.envVar, '');
  });
});
