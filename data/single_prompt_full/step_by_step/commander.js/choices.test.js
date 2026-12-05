const commander = require('commander');
const assert = require('assert');
const { InvalidArgumentError } = commander;

describe('Option.prototype.choices', function() {
  it('should accept valid choices', function() {
    const option = new commander.Option('-f, --fruit <type>');
    option.choices(['apple', 'banana']);
    
    // Test valid choice
    assert.strictEqual(option.parseArg('apple', undefined), 'apple');
    assert.strictEqual(option.parseArg('banana', undefined), 'banana');
  });

  it('should reject invalid choices with error', function() {
    const option = new commander.Option('-f, --fruit <type>');
    option.choices(['apple', 'banana']);
    
    assert.throws(
      () => option.parseArg('orange', undefined),
      { 
        name: 'InvalidArgumentError',
        message: 'Allowed choices are apple, banana.'
      }
    );
  });

  it('should work with variadic options', function() {
    const option = new commander.Option('-f, --fruit <types...>');
    option.choices(['apple', 'banana']).variadic();
    
    // Test valid variadic input
    const result = option.parseArg('apple', ['banana']);
    assert.deepStrictEqual(result, ['banana', 'apple']);
  });

  it('should handle empty choices array', function() {
    const option = new commander.Option('-f, --fruit <type>');
    option.choices([]);
    
    assert.throws(
      () => option.parseArg('anything', undefined),
      { message: 'Allowed choices are .' } // Empty list
    );
  });

  it('should return this for method chaining', function() {
    const option = new commander.Option('-f, --fruit <type>');
    const returned = option.choices(['apple']);
    
    assert.strictEqual(returned, option);
  });

  it('should handle duplicate values in choices', function() {
    const option = new commander.Option('-f, --fruit <type>');
    option.choices(['apple', 'apple']);
    
    // Should work with duplicate in choices
    assert.strictEqual(option.parseArg('apple', undefined), 'apple');
    assert.throws(
      () => option.parseArg('banana', undefined),
      { message: 'Allowed choices are apple, apple.' }
    );
  });

  it('should handle empty string in choices', function() {
    const option = new commander.Option('-f, --fruit <type>');
    option.choices(['apple', '']);
    
    assert.strictEqual(option.parseArg('', undefined), '');
    assert.strictEqual(option.parseArg('apple', undefined), 'apple');
  });
});
