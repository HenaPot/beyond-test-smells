const assert = require('assert');
const commander = require('commander');

describe('Option.prototype.env', function() {
  let Option;

  before(function() {
    // Get the Option constructor from commander
    Option = new commander.Command().createOption('test').constructor;
  });

  it('should set envVar property with valid string', function() {
    const option = new Option('--test');
    const result = option.env('TEST_VAR');
    assert.strictEqual(option.envVar, 'TEST_VAR');
    assert.strictEqual(result, option); // should return the option for chaining
  });

  it('should handle empty string input', function() {
    const option = new Option('--test');
    option.env('');
    assert.strictEqual(option.envVar, '');
  });

  it('should overwrite previous envVar value', function() {
    const option = new Option('--test');
    option.env('FIRST_VAR');
    option.env('SECOND_VAR');
    assert.strictEqual(option.envVar, 'SECOND_VAR');
  });

  it('should accept non-string values (coercion)', function() {
    const option = new Option('--test');
    // The function appears to accept any input without validation
    option.env(123);
    assert.strictEqual(option.envVar, 123);
    option.env(null);
    assert.strictEqual(option.envVar, null);
  });

  it('should maintain method chaining', function() {
    const option = new Option('--test');
    const result = option.env('CHAIN_TEST');
    assert.strictEqual(result, option);
    assert.strictEqual(result.envVar, 'CHAIN_TEST');
  });

  it('should handle long environment variable names', function() {
    const longName = 'VERY_LONG_ENVIRONMENT_VARIABLE_NAME_'.repeat(10);
    const option = new Option('--test');
    option.env(longName);
    assert.strictEqual(option.envVar, longName);
  });
});
