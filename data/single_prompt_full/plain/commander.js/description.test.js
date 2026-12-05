const assert = require('assert');
const commander = require('commander');
const { Command } = commander;

describe('Command.prototype.description', function() {
  let command;

  beforeEach(function() {
    command = new Command('test');
  });

  it('should return the current description when no arguments are provided', function() {
    const testDescription = 'test description';
    command._description = testDescription;
    assert.strictEqual(command.description(), testDescription);
  });

  it('should set the description when a string is provided', function() {
    const testDescription = 'new description';
    const result = command.description(testDescription);
    assert.strictEqual(command._description, testDescription);
    assert.strictEqual(result, command); // should return the command for chaining
  });

  it('should set argsDescription when provided as second argument', function() {
    const testDescription = 'new description';
    const testArgsDescription = { arg1: 'first argument' };
    const result = command.description(testDescription, testArgsDescription);
    assert.strictEqual(command._description, testDescription);
    assert.deepStrictEqual(command._argsDescription, testArgsDescription);
    assert.strictEqual(result, command);
  });

  it('should not modify argsDescription when only description is provided', function() {
    const originalArgsDescription = { arg1: 'original' };
    command._argsDescription = originalArgsDescription;
    command.description('new description');
    assert.deepStrictEqual(command._argsDescription, originalArgsDescription);
  });

  it('should handle undefined for both arguments', function() {
    const testDescription = 'existing description';
    command._description = testDescription;
    assert.strictEqual(command.description(undefined, undefined), testDescription);
  });
});
