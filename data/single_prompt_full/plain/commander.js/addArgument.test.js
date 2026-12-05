const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.addArgument', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command();
  });

  it('should add a non-variadic argument successfully', () => {
    const argument = { name: () => 'testArg' };
    const result = command.addArgument(argument);

    assert.strictEqual(result, command);
    assert.strictEqual(command.registeredArguments.length, 1);
    assert.strictEqual(command.registeredArguments[0], argument);
  });

  it('should throw when adding argument after variadic argument', () => {
    const variadicArg = { name: () => 'variadicArg', variadic: true };
    command.addArgument(variadicArg);

    assert.throws(
      () => command.addArgument({ name: () => 'nextArg' }),
      {
        name: 'Error',
        message: "only the last argument can be variadic 'variadicArg'"
      }
    );
  });

  it('should allow adding variadic argument as last argument', () => {
    const normalArg = { name: () => 'normalArg' };
    const variadicArg = { name: () => 'variadicArg', variadic: true };

    command.addArgument(normalArg);
    const result = command.addArgument(variadicArg);

    assert.strictEqual(result, command);
    assert.strictEqual(command.registeredArguments.length, 2);
    assert.strictEqual(command.registeredArguments[1], variadicArg);
  });

  it('should throw when required argument has defaultValue but no parseArg', () => {
    const arg = {
      name: () => 'testArg',
      required: true,
      defaultValue: 'default'
    };

    assert.throws(
      () => command.addArgument(arg),
      {
        name: 'Error',
        message: "a default value for a required argument is never used: 'testArg'"
      }
    );
  });

  it('should allow required argument with defaultValue when parseArg exists', () => {
    const arg = {
      name: () => 'testArg',
      required: true,
      defaultValue: 'default',
      parseArg: () => {}
    };

    const result = command.addArgument(arg);

    assert.strictEqual(result, command);
    assert.strictEqual(command.registeredArguments.length, 1);
    assert.strictEqual(command.registeredArguments[0], arg);
  });

  it('should allow non-required argument with defaultValue', () => {
    const arg = {
      name: () => 'testArg',
      required: false,
      defaultValue: 'default'
    };

    const result = command.addArgument(arg);

    assert.strictEqual(result, command);
    assert.strictEqual(command.registeredArguments.length, 1);
    assert.strictEqual(command.registeredArguments[0], arg);
  });
});
