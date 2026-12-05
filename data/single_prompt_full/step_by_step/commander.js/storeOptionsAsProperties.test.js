const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.storeOptionsAsProperties', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command();
  });

  describe('when called on fresh command', () => {
    it('should set flag to true by default', () => {
      command.storeOptionsAsProperties();
      assert.strictEqual(command._storeOptionsAsProperties, true);
    });

    it('should set flag to true when passed true', () => {
      command.storeOptionsAsProperties(true);
      assert.strictEqual(command._storeOptionsAsProperties, true);
    });

    it('should set flag to false when passed false', () => {
      command.storeOptionsAsProperties(false);
      assert.strictEqual(command._storeOptionsAsProperties, false);
    });

    it('should coerce truthy values to true', () => {
      command.storeOptionsAsProperties('not false');
      assert.strictEqual(command._storeOptionsAsProperties, true);
    });

    it('should coerce falsy values to false', () => {
      command.storeOptionsAsProperties(0);
      assert.strictEqual(command._storeOptionsAsProperties, false);
    });

    it('should return command instance for chaining', () => {
      const result = command.storeOptionsAsProperties();
      assert.strictEqual(result, command);
    });
  });

  describe('when called after options are added', () => {
    it('should throw error', () => {
      command.option('-f, --foo');
      assert.throws(
        () => command.storeOptionsAsProperties(),
        /call .storeOptionsAsProperties\(\) before adding options/
      );
    });
  });

  describe('when called after option values are set', () => {
    it('should throw error', () => {
      command._optionValues.foo = 'bar';
      assert.throws(
        () => command.storeOptionsAsProperties(),
        /call .storeOptionsAsProperties\(\) before setting option values/
      );
    });
  });

  describe('when called with options but no values', () => {
    it('should throw error for options length check', () => {
      command.option('-f, --foo');
      command.options = []; // Hack to test just the values check
      command._optionValues.foo = 'bar';
      assert.throws(
        () => command.storeOptionsAsProperties(),
        /call .storeOptionsAsProperties\(\) before setting option values/
      );
    });
  });
});
