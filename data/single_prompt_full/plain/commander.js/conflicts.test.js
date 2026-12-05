const assert = require('assert');
const commander = require('commander');

describe('Option.prototype.conflicts', function() {
  it('should add single conflict to empty conflictsWith array', function() {
    const option = new commander.Option('-a, --alpha');
    option.conflictsWith = [];
    const result = option.conflicts('--beta');
    
    assert.strictEqual(result, option);
    assert.deepStrictEqual(option.conflictsWith, ['--beta']);
  });

  it('should add multiple conflicts to empty conflictsWith array', function() {
    const option = new commander.Option('-a, --alpha');
    option.conflictsWith = [];
    const result = option.conflicts(['--beta', '--gamma']);
    
    assert.strictEqual(result, option);
    assert.deepStrictEqual(option.conflictsWith, ['--beta', '--gamma']);
  });

  it('should append conflicts to existing conflictsWith array', function() {
    const option = new commander.Option('-a, --alpha');
    option.conflictsWith = ['--beta'];
    const result = option.conflicts('--gamma');
    
    assert.strictEqual(result, option);
    assert.deepStrictEqual(option.conflictsWith, ['--beta', '--gamma']);
  });

  it('should handle string and array inputs', function() {
    const option = new commander.Option('-a, --alpha');
    option.conflictsWith = [];
    const result1 = option.conflicts('--beta');
    const result2 = option.conflicts(['--gamma', '--delta']);
    
    assert.strictEqual(result2, option);
    assert.deepStrictEqual(option.conflictsWith, ['--beta', '--gamma', '--delta']);
  });

  it('should return the option instance for chaining', function() {
    const option = new commander.Option('-a, --alpha');
    const result = option.conflicts('--beta');
    
    assert.strictEqual(result, option);
  });
});
