const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.getOptionValue', function() {
  let command;

  beforeEach(function() {
    // Create a fresh command instance for each test
    command = new commander.Command();
  });

  it('should return option value from properties when _storeOptionsAsProperties is true', function() {
    // Setup
    command._storeOptionsAsProperties = true;
    command.testOption = 'testValue';

    // Test
    const result = command.getOptionValue('testOption');

    // Verify
    assert.strictEqual(result, 'testValue');
  });

  it('should return undefined when _storeOptionsAsProperties is true and property does not exist', function() {
    // Setup
    command._storeOptionsAsProperties = true;

    // Test
    const result = command.getOptionValue('nonExistentOption');

    // Verify
    assert.strictEqual(result, undefined);
  });

  it('should return option value from _optionValues when _storeOptionsAsProperties is false', function() {
    // Setup
    command._storeOptionsAsProperties = false;
    command._optionValues = { testOption: 'testValue' };

    // Test
    const result = command.getOptionValue('testOption');

    // Verify
    assert.strictEqual(result, 'testValue');
  });

  it('should return undefined when _storeOptionsAsProperties is false and option does not exist', function() {
    // Setup
    command._storeOptionsAsProperties = false;
    command._optionValues = {};

    // Test
    const result = command.getOptionValue('nonExistentOption');

    // Verify
    assert.strictEqual(result, undefined);
  });

  it('should handle null option values correctly', function() {
    // Test both storage modes
    command._storeOptionsAsProperties = true;
    command.testOption = null;
    assert.strictEqual(command.getOptionValue('testOption'), null);

    command._storeOptionsAsProperties = false;
    command._optionValues = { testOption: null };
    assert.strictEqual(command.getOptionValue('testOption'), null);
  });
});
