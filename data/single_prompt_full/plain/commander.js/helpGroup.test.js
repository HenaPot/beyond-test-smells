const assert = require('node:assert');
const commander = require('commander');

describe('commander.Command.prototype.helpGroup', () => {
  let command;

  beforeEach(() => {
    // Create a fresh command instance for each test
    command = new commander.Command();
  });

  it('should return empty string when no group heading is set', () => {
    const result = command.helpGroup();
    assert.strictEqual(result, '');
  });

  it('should set and get the help group heading', () => {
    const heading = 'Custom Group';
    const result = command.helpGroup(heading);
    
    // Verify fluent interface returns the command instance
    assert.strictEqual(result, command);
    
    // Verify the heading was set
    const retrievedHeading = command.helpGroup();
    assert.strictEqual(retrievedHeading, heading);
  });

  it('should overwrite existing help group heading', () => {
    const initialHeading = 'Initial Group';
    const newHeading = 'New Group';
    
    command.helpGroup(initialHeading);
    command.helpGroup(newHeading);
    
    const retrievedHeading = command.helpGroup();
    assert.strictEqual(retrievedHeading, newHeading);
  });

  it('should return empty string when heading is explicitly set to undefined', () => {
    command.helpGroup('Some Group');
    command.helpGroup(undefined);
    
    const result = command.helpGroup();
    assert.strictEqual(result, '');
  });

  it('should maintain chainability when setting the heading', () => {
    const result = command.helpGroup('Group').helpGroup('Another Group');
    assert.strictEqual(result, command);
  });
});
