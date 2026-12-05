const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.getOptionValueSource', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
    // Setup initial state with some values
    command._optionValueSources = {
      foo: 'config',
      bar: 'env',
      '': 'cli',
      'numeric-key': 'default'
    };
  });

  it('should return value for existing key', function() {
    assert.strictEqual(command.getOptionValueSource('foo'), 'config');
    assert.strictEqual(command.getOptionValueSource('bar'), 'env');
  });

  it('should return undefined for non-existent key', function() {
    assert.strictEqual(command.getOptionValueSource('nonexistent'), undefined);
  });

  it('should handle empty string key', function() {
    assert.strictEqual(command.getOptionValueSource(''), 'cli');
  });

  it('should handle numeric-looking key', function() {
    assert.strictEqual(command.getOptionValueSource('numeric-key'), 'default');
  });

  it('should return undefined when key is undefined', function() {
    assert.strictEqual(command.getOptionValueSource(undefined), undefined);
  });

  it('should return undefined when key is null', function() {
    assert.strictEqual(command.getOptionValueSource(null), undefined);
  });

  it('should work when _optionValueSources is empty', function() {
    command._optionValueSources = {};
    assert.strictEqual(command.getOptionValueSource('foo'), undefined);
  });

  it('should work when _optionValueSources is undefined', function() {
    command._optionValueSources = undefined;
    assert.strictEqual(command.getOptionValueSource('foo'), undefined);
  });
});
