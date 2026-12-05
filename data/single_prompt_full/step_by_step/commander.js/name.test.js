const assert = require('node:assert');
const commander = require('commander');

describe('commander.Command.prototype.name', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should return undefined name when no name set', function() {
    assert.strictEqual(command.name(), undefined);
  });

  it('should return set name when called without argument', function() {
    const testName = 'test-command';
    command._name = testName;
    assert.strictEqual(command.name(), testName);
  });

  it('should set name and return command instance', function() {
    const testName = 'test-command';
    const result = command.name(testName);
    assert.strictEqual(command._name, testName);
    assert.strictEqual(result, command);
  });

  it('should handle empty string as name', function() {
    const result = command.name('');
    assert.strictEqual(command._name, '');
    assert.strictEqual(result, command);
  });

  it('should allow non-string values as name', function() {
    const testValue = 123;
    const result = command.name(testValue);
    assert.strictEqual(command._name, testValue);
    assert.strictEqual(result, command);
  });

  it('should treat null/undefined argument differently than no argument', function() {
    // null/undefined argument should still be set as the name (not trigger getter)
    let result = command.name(null);
    assert.strictEqual(command._name, null);
    assert.strictEqual(result, command);

    result = command.name(undefined);
    assert.strictEqual(command._name, undefined);
    assert.strictEqual(result, command);
  });

  it('should maintain state between set and get operations', function() {
    const testName = 'test-command';
    command.name(testName);
    assert.strictEqual(command.name(), testName);
  });
});
