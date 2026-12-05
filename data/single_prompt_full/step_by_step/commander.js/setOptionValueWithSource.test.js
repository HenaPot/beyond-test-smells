const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.setOptionValueWithSource', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
    // Initialize required internal properties
    command._optionValues = {};
    command._optionValueSources = {};
  });

  describe('when _storeOptionsAsProperties is false', function() {
    beforeEach(function() {
      command._storeOptionsAsProperties = false;
    });

    it('should store value in _optionValues', function() {
      command.setOptionValueWithSource('debug', true, 'cli');
      assert.strictEqual(command._optionValues.debug, true);
    });

    it('should store source in _optionValueSources', function() {
      command.setOptionValueWithSource('port', 3000, 'config');
      assert.strictEqual(command._optionValueSources.port, 'config');
    });

    it('should return the command instance for chaining', function() {
      const result = command.setOptionValueWithSource('verbose', false, 'default');
      assert.strictEqual(result, command);
    });

    it('should handle null and undefined values', function() {
      command.setOptionValueWithSource('nullValue', null, 'cli');
      command.setOptionValueWithSource('undefinedValue', undefined, 'default');
      assert.strictEqual(command._optionValues.nullValue, null);
      assert.strictEqual(command._optionValues.undefinedValue, undefined);
    });

    it('should overwrite existing values', function() {
      command.setOptionValueWithSource('timeout', 1000, 'default');
      command.setOptionValueWithSource('timeout', 2000, 'cli');
      assert.strictEqual(command._optionValues.timeout, 2000);
      assert.strictEqual(command._optionValueSources.timeout, 'cli');
    });
  });

  describe('when _storeOptionsAsProperties is true', function() {
    beforeEach(function() {
      command._storeOptionsAsProperties = true;
    });

    it('should store value directly on the command object', function() {
      command.setOptionValueWithSource('silent', true, 'env');
      assert.strictEqual(command.silent, true);
    });

    it('should still store source in _optionValueSources', function() {
      command.setOptionValueWithSource('color', 'blue', 'config');
      assert.strictEqual(command._optionValueSources.color, 'config');
    });

    it('should handle numeric keys', function() {
      command.setOptionValueWithSource('1', 'one', 'cli');
      assert.strictEqual(command['1'], 'one');
      assert.strictEqual(command._optionValueSources['1'], 'cli');
    });

    it('should handle symbol keys', function() {
      const sym = Symbol('test');
      command.setOptionValueWithSource(sym, 'symbol-value', 'default');
      assert.strictEqual(command[sym], 'symbol-value');
      assert.strictEqual(command._optionValueSources[sym], 'default');
    });
  });
});
