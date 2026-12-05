const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.description', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
  });

  it('should return undefined description when not set', function() {
    assert.strictEqual(command.description(), undefined);
  });

  it('should return current description when getting', function() {
    const testDesc = 'test description';
    command._description = testDesc;
    assert.strictEqual(command.description(), testDesc);
  });

  it('should set description and return command object', function() {
    const testDesc = 'new description';
    const result = command.description(testDesc);
    assert.strictEqual(command._description, testDesc);
    assert.strictEqual(result, command);
  });

  it('should set description to empty string', function() {
    command.description('');
    assert.strictEqual(command._description, '');
  });

  it('should set description when passed non-string value', function() {
    const testValue = 12345;
    command.description(testValue);
    assert.strictEqual(command._description, String(testValue));
  });

  it('should set both description and argsDescription', function() {
    const testDesc = 'main description';
    const testArgsDesc = { arg1: 'arg1 description' };
    const result = command.description(testDesc, testArgsDesc);
    
    assert.strictEqual(command._description, testDesc);
    assert.deepStrictEqual(command._argsDescription, testArgsDesc);
    assert.strictEqual(result, command);
  });

  it('should not set argsDescription when only description provided', function() {
    command.description('test');
    assert.strictEqual(command._argsDescription, undefined);
  });

  it('should not modify argsDescription when setting only description', function() {
    const initialArgsDesc = { arg1: 'initial' };
    command._argsDescription = initialArgsDesc;
    command.description('new description');
    assert.deepStrictEqual(command._argsDescription, initialArgsDesc);
  });

  it('should handle undefined argsDescription', function() {
    command.description('test', undefined);
    assert.strictEqual(command._argsDescription, undefined);
  });
});
