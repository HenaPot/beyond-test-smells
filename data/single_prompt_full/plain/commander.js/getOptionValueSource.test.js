const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.getOptionValueSource', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should return undefined when option value source is not set', function() {
    const result = command.getOptionValueSource('nonexistent');
    assert.strictEqual(result, undefined);
  });

  it('should return the correct value source for an existing option', function() {
    const key = 'testOption';
    const expectedSource = 'config';
    command._optionValueSources = { [key]: expectedSource };

    const result = command.getOptionValueSource(key);
    assert.strictEqual(result, expectedSource);
  });

  it('should work with different types of keys', function() {
    const stringKey = 'stringKey';
    const symbolKey = Symbol('symbolKey');
    const numberKey = 42;

    command._optionValueSources = {
      [stringKey]: 'env',
      [symbolKey]: 'cli',
      [numberKey]: 'default'
    };

    assert.strictEqual(command.getOptionValueSource(stringKey), 'env');
    assert.strictEqual(command.getOptionValueSource(symbolKey), 'cli');
    assert.strictEqual(command.getOptionValueSource(numberKey), 'default');
  });

  it('should not be affected by prototype pollution', function() {
    // Simulate prototype pollution attempt
    Object.prototype.polluted = 'polluted';

    const result = command.getOptionValueSource('polluted');
    assert.strictEqual(result, undefined);

    // Clean up
    delete Object.prototype.polluted;
  });
});
