const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.optionsGroup', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should return empty string when no default group is set', function() {
    const result = command.optionsGroup();
    assert.strictEqual(result, '');
  });

  it('should set and return the default option group heading', function() {
    const heading = 'Common Options';
    const result = command.optionsGroup(heading);
    
    assert.strictEqual(result, command); // Should return the command instance for chaining
    assert.strictEqual(command.optionsGroup(), heading); // Should return the set heading
  });

  it('should return the current default group without modifying it', function() {
    const heading = 'Advanced Options';
    command.optionsGroup(heading);
    
    const result = command.optionsGroup();
    assert.strictEqual(result, heading);
  });

  it('should allow changing the default option group', function() {
    const firstHeading = 'First Group';
    const secondHeading = 'Second Group';
    
    command.optionsGroup(firstHeading);
    assert.strictEqual(command.optionsGroup(), firstHeading);
    
    command.optionsGroup(secondHeading);
    assert.strictEqual(command.optionsGroup(), secondHeading);
  });

  it('should handle undefined parameter correctly', function() {
    command.optionsGroup('Some Options');
    const result = command.optionsGroup(undefined);
    
    assert.strictEqual(result, 'Some Options');
  });
});
