const assert = require('node:assert');
const commander = require('commander');

describe('commandsGroup', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command('test');
  });

  it('should return empty string when getting before setting', function() {
    const result = command.commandsGroup();
    assert.strictEqual(result, '');
  });

  it('should set and get the heading', function() {
    const heading = 'Test Commands';
    command.commandsGroup(heading);
    const result = command.commandsGroup();
    assert.strictEqual(result, heading);
  });

  it('should allow setting empty string', function() {
    command.commandsGroup('');
    const result = command.commandsGroup();
    assert.strictEqual(result, '');
  });

  it('should return this when setting heading', function() {
    const result = command.commandsGroup('Group');
    assert.strictEqual(result, command);
  });

  it('should handle multiple set/get operations', function() {
    const heading1 = 'First Group';
    const heading2 = 'Second Group';
    
    command.commandsGroup(heading1);
    assert.strictEqual(command.commandsGroup(), heading1);
    
    command.commandsGroup(heading2);
    assert.strictEqual(command.commandsGroup(), heading2);
  });

  it('should return empty string after reset via undefined', function() {
    command.commandsGroup('Group');
    command.commandsGroup(undefined);
    assert.strictEqual(command.commandsGroup(), '');
  });
});
