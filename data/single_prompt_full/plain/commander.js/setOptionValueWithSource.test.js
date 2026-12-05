const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.setOptionValueWithSource', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should store option value as property when _storeOptionsAsProperties is true', function() {
    command._storeOptionsAsProperties = true;
    const key = 'testOption';
    const value = 'testValue';
    const source = 'cli';

    const result = command.setOptionValueWithSource(key, value, source);

    assert.strictEqual(command[key], value);
    assert.strictEqual(command._optionValueSources[key], source);
    assert.strictEqual(result, command);
  });

  it('should store option value in _optionValues when _storeOptionsAsProperties is false', function() {
    command._storeOptionsAsProperties = false;
    const key = 'testOption';
    const value = 'testValue';
    const source = 'config';

    const result = command.setOptionValueWithSource(key, value, source);

    assert.strictEqual(command._optionValues[key], value);
    assert.strictEqual(command._optionValueSources[key], source);
    assert.strictEqual(result, command);
  });

  it('should overwrite existing option value when called multiple times', function() {
    command._storeOptionsAsProperties = false;
    const key = 'testOption';
    const firstValue = 'firstValue';
    const secondValue = 'secondValue';
    const source = 'default';

    command.setOptionValueWithSource(key, firstValue, source);
    const result = command.setOptionValueWithSource(key, secondValue, source);

    assert.strictEqual(command._optionValues[key], secondValue);
    assert.strictEqual(command._optionValueSources[key], source);
    assert.strictEqual(result, command);
  });

  it('should handle different source values for the same option', function() {
    command._storeOptionsAsProperties = true;
    const key = 'testOption';
    const value = 'testValue';
    const firstSource = 'cli';
    const secondSource = 'env';

    command.setOptionValueWithSource(key, value, firstSource);
    const result = command.setOptionValueWithSource(key, value, secondSource);

    assert.strictEqual(command[key], value);
    assert.strictEqual(command._optionValueSources[key], secondSource);
    assert.strictEqual(result, command);
  });
});
