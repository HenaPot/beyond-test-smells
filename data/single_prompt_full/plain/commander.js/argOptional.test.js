const assert = require('assert');
const commander = require('commander');

describe('commander.Argument.prototype.argOptional', function() {
  it('should set required to false', function() {
    // Create a new Argument instance
    const argument = new commander.Argument('[test]');
    
    // Verify initial state (should be undefined or true depending on implementation)
    assert.strictEqual(argument.required, undefined);
    
    // Call the method
    const returnedValue = argument.argOptional();
    
    // Verify the required property was set to false
    assert.strictEqual(argument.required, false);
    
    // Verify it returns the instance for chaining
    assert.strictEqual(returnedValue, argument);
  });

  it('should be chainable', function() {
    const argument = new commander.Argument('[test]');
    
    // Test that multiple calls can be chained
    argument
      .argOptional()
      .argOptional();
    
    assert.strictEqual(argument.required, false);
  });

  it('should override previous required setting', function() {
    const argument = new commander.Argument('[test]');
    
    // Manually set required to true first
    argument.required = true;
    assert.strictEqual(argument.required, true);
    
    // Call argOptional and verify it overrides the setting
    argument.argOptional();
    assert.strictEqual(argument.required, false);
  });
});
