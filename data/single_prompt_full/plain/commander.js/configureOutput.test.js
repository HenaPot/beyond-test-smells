const assert = require('assert');
const commander = require('commander');

describe('Command.prototype.configureOutput', function() {
  let command;

  beforeEach(function() {
    command = new commander.Command();
  });

  it('should return current output configuration when called with no arguments', function() {
    const defaultConfig = command.configureOutput();
    assert.strictEqual(typeof defaultConfig, 'object');
    assert.ok('writeErr' in defaultConfig);
    assert.ok('getErrHelpWidth' in defaultConfig);
    assert.ok('getOutHelpWidth' in defaultConfig);
    assert.ok('outputError' in defaultConfig);
  });

  it('should return the command instance when called with configuration', function() {
    const result = command.configureOutput({ writeErr: () => {} });
    assert.strictEqual(result, command);
  });

  it('should merge new configuration with existing configuration', function() {
    const originalConfig = command.configureOutput();
    const customWriteErr = () => {};
    
    command.configureOutput({ writeErr: customWriteErr });
    const newConfig = command.configureOutput();
    
    assert.strictEqual(newConfig.writeErr, customWriteErr);
    assert.strictEqual(newConfig.getErrHelpWidth, originalConfig.getErrHelpWidth);
    assert.strictEqual(newConfig.getOutHelpWidth, originalConfig.getOutHelpWidth);
    assert.strictEqual(newConfig.outputError, originalConfig.outputError);
  });

  it('should not modify original configuration when merging', function() {
    const originalConfig = command.configureOutput();
    const originalWriteErr = originalConfig.writeErr;
    
    command.configureOutput({ writeErr: () => {} });
    const newConfig = command.configureOutput();
    
    assert.notStrictEqual(newConfig.writeErr, originalWriteErr);
    assert.strictEqual(originalConfig.writeErr, originalWriteErr);
  });

  it('should handle multiple configuration updates', function() {
    const firstFn = () => {};
    const secondFn = () => {};
    
    command.configureOutput({ writeErr: firstFn });
    assert.strictEqual(command.configureOutput().writeErr, firstFn);
    
    command.configureOutput({ writeErr: secondFn });
    assert.strictEqual(command.configureOutput().writeErr, secondFn);
  });
});
