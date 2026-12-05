const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.commandsGroup', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should return empty string when no default group is set', function() {
    const result = command.commandsGroup();
    assert.strictEqual(result, '');
  });

  it('should return the set default group when called with undefined', function() {
    const expected = 'Test Group';
    command._defaultCommandGroup = expected;
    const result = command.commandsGroup();
    assert.strictEqual(result, expected);
  });

  it('should set the default command group and return the command instance', function() {
    const heading = 'New Group';
    const result = command.commandsGroup(heading);
    assert.strictEqual(command._defaultCommandGroup, heading);
    assert.strictEqual(result, command);
  });

  it('should overwrite existing default command group', function() {
    command._defaultCommandGroup = 'Old Group';
    const newHeading = 'New Group';
    command.commandsGroup(newHeading);
    assert.strictEqual(command._defaultCommandGroup, newHeading);
  });

  it('should chain multiple calls correctly', function() {
    const result = command
      .commandsGroup('Group 1')
      .commandsGroup('Group 2');
    assert.strictEqual(command._defaultCommandGroup, 'Group 2');
    assert.strictEqual(result, command);
  });
});
