const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.addArgument', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command();
  });

  it('should add argument to registeredArguments', () => {
    const arg = new commander.Argument('[test]');
    command.addArgument(arg);
    assert.strictEqual(command.registeredArguments[0], arg);
  });

  it('should return this for chaining', () => {
    const arg = new commander.Argument('[test]');
    const result = command.addArgument(arg);
    assert.strictEqual(result, command);
  });

  it('should allow adding multiple arguments', () => {
    const arg1 = new commander.Argument('<arg1>');
    const arg2 = new commander.Argument('[arg2]');
    command.addArgument(arg1).addArgument(arg2);
    assert.strictEqual(command.registeredArguments.length, 2);
    assert.strictEqual(command.registeredArguments[0], arg1);
    assert.strictEqual(command.registeredArguments[1], arg2);
  });

  it('should throw when adding argument after variadic argument', () => {
    const variadicArg = new commander.Argument('[args...]');
    command.addArgument(variadicArg);
    
    assert.throws(
      () => command.addArgument(new commander.Argument('[arg]')),
      /only the last argument can be variadic/
    );
  });

  it('should throw when required argument has default value without parser', () => {
    const requiredArg = new commander.Argument('<arg>');
    requiredArg.default('default');
    
    assert.throws(
      () => command.addArgument(requiredArg),
      /a default value for a required argument is never used/
    );
  });

  it('should allow required argument with default value if has parser', () => {
    const requiredArg = new commander.Argument('<arg>');
    requiredArg.default('default').argParser(() => {});
    
    assert.doesNotThrow(() => command.addArgument(requiredArg));
  });

  it('should allow variadic argument as last argument', () => {
    const arg1 = new commander.Argument('<arg1>');
    const variadicArg = new commander.Argument('[args...]');
    command.addArgument(arg1).addArgument(variadicArg);
    
    assert.strictEqual(command.registeredArguments.length, 2);
    assert.strictEqual(command.registeredArguments[1], variadicArg);
  });
});
