const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.setOptionValue', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should set option value with undefined source', function() {
    const key = 'testOption';
    const value = 'testValue';

    const result = command.setOptionValue(key, value);

    // Verify the option was set correctly
    assert.strictEqual(command.getOptionValue(key), value);
    // Verify it returns the command instance for chaining
    assert.strictEqual(result, command);
  });

  it('should overwrite existing option value', function() {
    const key = 'existingOption';
    const initialValue = 'oldValue';
    const newValue = 'newValue';

    // Set initial value
    command.setOptionValue(key, initialValue);
    assert.strictEqual(command.getOptionValue(key), initialValue);

    // Overwrite with new value
    command.setOptionValue(key, newValue);
    assert.strictEqual(command.getOptionValue(key), newValue);
  });

  it('should handle different value types', function() {
    const testCases = [
      { key: 'string', value: 'text' },
      { key: 'number', value: 42 },
      { key: 'boolean', value: true },
      { key: 'object', value: { prop: 'value' } },
      { key: 'array', value: [1, 2, 3] },
      { key: 'null', value: null },
      { key: 'undefined', value: undefined }
    ];

    testCases.forEach(({ key, value }) => {
      command.setOptionValue(key, value);
      assert.deepStrictEqual(command.getOptionValue(key), value);
    });
  });

  it('should handle empty string as key', function() {
    const value = 'testValue';
    command.setOptionValue('', value);
    assert.strictEqual(command.getOptionValue(''), value);
  });
});
