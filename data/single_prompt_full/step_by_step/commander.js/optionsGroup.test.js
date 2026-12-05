const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.optionsGroup', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should return empty string when no default group set', function() {
    assert.strictEqual(command.optionsGroup(), '');
  });

  it('should return the set heading when default group is set', function() {
    command.optionsGroup('Test Group');
    assert.strictEqual(command.optionsGroup(), 'Test Group');
  });

  it('should be chainable when setting the group', function() {
    assert.strictEqual(command.optionsGroup('Group'), command);
  });

  it('should store and return the set value', function() {
    const heading = 'New Group';
    command.optionsGroup(heading);
    assert.strictEqual(command.optionsGroup(), heading);
  });

  it('should handle undefined input same as no argument', function() {
    command.optionsGroup(undefined);
    assert.strictEqual(command.optionsGroup(), '');
  });

  it('should handle null input by storing it', function() {
    command.optionsGroup(null);
    assert.strictEqual(command.optionsGroup(), null);
  });

  it('should accept and store non-string values', function() {
    const numberInput = 123;
    command.optionsGroup(numberInput);
    assert.strictEqual(command.optionsGroup(), numberInput);

    const objectInput = { key: 'value' };
    command.optionsGroup(objectInput);
    assert.deepStrictEqual(command.optionsGroup(), objectInput);
  });

  it('should maintain separate state for different command instances', function() {
    const command2 = new commander.Command();
    command.optionsGroup('First');
    command2.optionsGroup('Second');
    
    assert.strictEqual(command.optionsGroup(), 'First');
    assert.strictEqual(command2.optionsGroup(), 'Second');
  });
});
