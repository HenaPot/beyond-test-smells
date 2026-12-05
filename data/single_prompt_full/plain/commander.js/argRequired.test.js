const assert = require('assert');
const commander = require('commander');

describe('commander.Argument.prototype.argRequired', function() {
  it('should set the required property to true', function() {
    const argument = new commander.Argument('[test]');
    assert.strictEqual(argument.required, undefined, 'required should be undefined initially');
    
    const returnedValue = argument.argRequired();
    
    assert.strictEqual(argument.required, true, 'required should be true after calling argRequired');
    assert.strictEqual(returnedValue, argument, 'should return the argument instance for chaining');
  });

  it('should be chainable with other methods', function() {
    const argument = new commander.Argument('[test]');
    argument
      .argRequired()
      .default('default');
    
    assert.strictEqual(argument.required, true, 'required should be true');
    assert.strictEqual(argument.defaultValue, 'default', 'default should be set');
  });

  it('should overwrite previous required setting', function() {
    const argument = new commander.Argument('[test]');
    argument.required = false;
    
    argument.argRequired();
    
    assert.strictEqual(argument.required, true, 'required should be true even if previously set to false');
  });
});
