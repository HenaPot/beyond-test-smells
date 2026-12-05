const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.arguments', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command('test');
  });

  it('should add single argument', () => {
    const result = command.arguments('<arg1>');
    assert.strictEqual(result, command);
    assert.strictEqual(command._args.length, 1);
    assert.strictEqual(command._args[0].name(), 'arg1');
  });

  it('should add multiple space-separated arguments', () => {
    command.arguments('<arg1> <arg2>');
    assert.strictEqual(command._args.length, 2);
    assert.strictEqual(command._args[0].name(), 'arg1');
    assert.strictEqual(command._args[1].name(), 'arg2');
  });

  it('should handle multiple spaces between arguments', () => {
    command.arguments('<arg1>    <arg2>');
    assert.strictEqual(command._args.length, 2);
    assert.strictEqual(command._args[0].name(), 'arg1');
    assert.strictEqual(command._args[1].name(), 'arg2');
  });

  it('should trim leading and trailing spaces', () => {
    command.arguments('  <arg1> <arg2>  ');
    assert.strictEqual(command._args.length, 2);
    assert.strictEqual(command._args[0].name(), 'arg1');
    assert.strictEqual(command._args[1].name(), 'arg2');
  });

  it('should return command instance for chaining', () => {
    const result = command.arguments('<arg1>');
    assert.strictEqual(result, command);
  });

  it('should throw on non-string input', () => {
    assert.throws(() => command.arguments(null), /must be a string/);
    assert.throws(() => command.arguments(123), /must be a string/);
    assert.throws(() => command.arguments({}), /must be a string/);
  });

  it('should handle empty string input', () => {
    command.arguments('');
    assert.strictEqual(command._args.length, 0);
  });

  it('should handle string with only spaces', () => {
    command.arguments('    ');
    assert.strictEqual(command._args.length, 0);
  });

  it('should handle special characters in argument names', () => {
    command.arguments('<arg-1> <arg_2>');
    assert.strictEqual(command._args.length, 2);
    assert.strictEqual(command._args[0].name(), 'arg-1');
    assert.strictEqual(command._args[1].name(), 'arg_2');
  });
});
