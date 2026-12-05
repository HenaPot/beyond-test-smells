const assert = require('assert');
const commander = require('commander');

describe('Option.prototype.isBoolean', function() {
  it('should return true when not required, not optional, and not negate', function() {
    const option = new commander.Option('-b, --bool');
    option.required = false;
    option.optional = false;
    option.negate = false;
    
    assert.strictEqual(option.isBoolean(), true);
  });

  it('should return false when required', function() {
    const option = new commander.Option('-b, --bool');
    option.required = true;
    option.optional = false;
    option.negate = false;
    
    assert.strictEqual(option.isBoolean(), false);
  });

  it('should return false when optional', function() {
    const option = new commander.Option('-b, --bool');
    option.required = false;
    option.optional = true;
    option.negate = false;
    
    assert.strictEqual(option.isBoolean(), false);
  });

  it('should return false when negate', function() {
    const option = new commander.Option('-b, --bool');
    option.required = false;
    option.optional = false;
    option.negate = true;
    
    assert.strictEqual(option.isBoolean(), false);
  });

  it('should return false when required and optional', function() {
    const option = new commander.Option('-b, --bool');
    option.required = true;
    option.optional = true;
    option.negate = false;
    
    assert.strictEqual(option.isBoolean(), false);
  });

  it('should return false when required and negate', function() {
    const option = new commander.Option('-b, --bool');
    option.required = true;
    option.optional = false;
    option.negate = true;
    
    assert.strictEqual(option.isBoolean(), false);
  });

  it('should return false when optional and negate', function() {
    const option = new commander.Option('-b, --bool');
    option.required = false;
    option.optional = true;
    option.negate = true;
    
    assert.strictEqual(option.isBoolean(), false);
  });

  it('should return false when required, optional, and negate', function() {
    const option = new commander.Option('-b, --bool');
    option.required = true;
    option.optional = true;
    option.negate = true;
    
    assert.strictEqual(option.isBoolean(), false);
  });
});
