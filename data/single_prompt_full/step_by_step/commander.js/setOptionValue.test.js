const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.setOptionValue', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command('test');
    // Add some options for testing
    command
      .option('-f, --flag', 'a flag')
      .option('-s, --string <value>', 'a string')
      .option('-n, --number <n>', 'a number', parseInt);
  });

  it('should set value for existing option and return command instance', () => {
    const result = command.setOptionValue('flag', true);
    assert.strictEqual(result, command);
    assert.strictEqual(command.opts().flag, true);
  });

  it('should set string value for string option', () => {
    command.setOptionValue('string', 'test');
    assert.strictEqual(command.opts().string, 'test');
  });

  it('should set number value for number option', () => {
    command.setOptionValue('number', 42);
    assert.strictEqual(command.opts().number, 42);
  });

  it('should overwrite existing option value', () => {
    command.setOptionValue('string', 'first');
    command.setOptionValue('string', 'second');
    assert.strictEqual(command.opts().string, 'second');
  });

  it('should handle setting undefined value', () => {
    command.setOptionValue('string', 'defined');
    command.setOptionValue('string', undefined);
    assert.strictEqual(command.opts().string, undefined);
  });

  it('should throw or ignore when setting non-existent option', () => {
    assert.throws(() => {
      command.setOptionValue('nonexistent', 'value');
    }, /no such option/);
  });

  it('should throw when key is not a string', () => {
    assert.throws(() => {
      command.setOptionValue(null, 'value');
    }, /key must be a string/);
  });
});
