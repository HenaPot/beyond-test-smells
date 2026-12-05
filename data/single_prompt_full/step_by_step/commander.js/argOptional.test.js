const assert = require('assert');
const commander = require('commander');

describe('commander.Argument.prototype.argOptional', function() {
  it('should set required to false and return the instance', function() {
    const argument = new commander.Argument('[test]');
    argument.required = true; // Set initial state
    
    const result = argument.argOptional();
    
    assert.strictEqual(argument.required, false);
    assert.strictEqual(result, argument);
  });

  it('should work when required was already false', function() {
    const argument = new commander.Argument('[test]');
    argument.required = false; // Set initial state
    
    const result = argument.argOptional();
    
    assert.strictEqual(argument.required, false);
    assert.strictEqual(result, argument);
  });

  it('should be chainable', function() {
    const argument = new commander.Argument('[test]');
    
    // Test chaining by calling multiple times
    const result = argument.argOptional().argOptional();
    
    assert.strictEqual(argument.required, false);
    assert.strictEqual(result, argument);
  });

  it('should work when called on freshly created argument', function() {
    const argument = new commander.Argument('[test]');
    
    const result = argument.argOptional();
    
    assert.strictEqual(argument.required, false);
    assert.strictEqual(result, argument);
  });
});
