const assert = require('assert');
const commander = require('commander');

describe('Option.implies()', function() {
  it('should set implied options when passed an object', function() {
    const option = new commander.Option('-f, --foo');
    const impliedOptions = { '--bar': true, '--baz': false };
    
    option.implies(impliedOptions);
    
    assert.deepStrictEqual(option.implied, impliedOptions);
  });

  it('should merge new implied options with existing ones', function() {
    const option = new commander.Option('-f, --foo');
    option.implied = { '--bar': true };
    const newImpliedOptions = { '--baz': false };
    
    option.implies(newImpliedOptions);
    
    assert.deepStrictEqual(option.implied, { '--bar': true, '--baz': false });
  });

  it('should convert string parameter to implied option object with true value', function() {
    const option = new commander.Option('-f, --foo');
    
    option.implies('--bar');
    
    assert.deepStrictEqual(option.implied, { '--bar': true });
  });

  it('should return the option instance for chaining', function() {
    const option = new commander.Option('-f, --foo');
    
    const result = option.implies({ '--bar': true });
    
    assert.strictEqual(result, option);
  });

  it('should handle when this.implied is initially undefined', function() {
    const option = new commander.Option('-f, --foo');
    delete option.implied;
    
    option.implies({ '--bar': true });
    
    assert.deepStrictEqual(option.implied, { '--bar': true });
  });
});
