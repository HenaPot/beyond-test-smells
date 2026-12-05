const assert = require('assert');
const commander = require('commander');

describe('commander.createCommand', function() {
  it('should create a command with valid string name', function() {
    const commandName = 'test-command';
    const command = commander.createCommand(commandName);
    
    assert.strictEqual(command.name(), commandName);
    assert(command instanceof commander.Command);
  });

  it('should create a command with empty string name', function() {
    const command = commander.createCommand('');
    assert.strictEqual(command.name(), '');
    assert(command instanceof commander.Command);
  });

  it('should create a command with special characters in name', function() {
    const specialName = 'command@test!123';
    const command = commander.createCommand(specialName);
    assert.strictEqual(command.name(), specialName);
  });

  it('should create a command with long name', function() {
    const longName = 'a'.repeat(1000);
    const command = commander.createCommand(longName);
    assert.strictEqual(command.name(), longName);
  });

  it('should throw when name is not a string (number)', function() {
    assert.throws(() => {
      commander.createCommand(123);
    }, /must be a string/);
  });

  it('should throw when name is not a string (object)', function() {
    assert.throws(() => {
      commander.createCommand({});
    }, /must be a string/);
  });

  it('should throw when name is not a string (null)', function() {
    assert.throws(() => {
      commander.createCommand(null);
    }, /must be a string/);
  });

  it('should throw when name is not a string (undefined)', function() {
    assert.throws(() => {
      commander.createCommand(undefined);
    }, /must be a string/);
  });
});
