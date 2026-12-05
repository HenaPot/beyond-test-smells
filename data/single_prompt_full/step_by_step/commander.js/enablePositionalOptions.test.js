const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.enablePositionalOptions', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should enable positional options by default', function() {
    const result = command.enablePositionalOptions();
    assert.strictEqual(command._enablePositionalOptions, true);
    assert.strictEqual(result, command);
  });

  it('should enable positional options when true is passed', function() {
    const result = command.enablePositionalOptions(true);
    assert.strictEqual(command._enablePositionalOptions, true);
    assert.strictEqual(result, command);
  });

  it('should disable positional options when false is passed', function() {
    const result = command.enablePositionalOptions(false);
    assert.strictEqual(command._enablePositionalOptions, false);
    assert.strictEqual(result, command);
  });

  it('should enable positional options for truthy values', function() {
    command.enablePositionalOptions('truthy');
    assert.strictEqual(command._enablePositionalOptions, true);

    command.enablePositionalOptions(1);
    assert.strictEqual(command._enablePositionalOptions, true);

    command.enablePositionalOptions({});
    assert.strictEqual(command._enablePositionalOptions, true);
  });

  it('should disable positional options for falsy values', function() {
    command.enablePositionalOptions('');
    assert.strictEqual(command._enablePositionalOptions, false);

    command.enablePositionalOptions(0);
    assert.strictEqual(command._enablePositionalOptions, false);

    command.enablePositionalOptions(null);
    assert.strictEqual(command._enablePositionalOptions, false);
  });

  it('should support method chaining', function() {
    const result = command.enablePositionalOptions().enablePositionalOptions(false);
    assert.strictEqual(result, command);
  });
});
