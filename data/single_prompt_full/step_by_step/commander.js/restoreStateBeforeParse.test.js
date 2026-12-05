const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.restoreStateBeforeParse', function() {
  it('should throw error when storeOptionsAsProperties is true', function() {
    const cmd = new commander.Command();
    cmd.storeOptionsAsProperties(true);
    assert.throws(
      () => cmd.restoreStateBeforeParse(),
      Error,
      'Can not call parse again when storeOptionsAsProperties is true'
    );
  });

  it('should restore _name from saved state', function() {
    const cmd = new commander.Command();
    const originalName = 'originalName';
    cmd._name = originalName;
    cmd._savedState = { _name: originalName, _optionValues: {}, _optionValueSources: {} };
    
    cmd._name = 'changedName';
    cmd.restoreStateBeforeParse();
    assert.strictEqual(cmd._name, originalName);
  });

  it('should clear parsing-related properties', function() {
    const cmd = new commander.Command();
    cmd._savedState = { _name: 'test', _optionValues: {}, _optionValueSources: {} };
    
    // Set some parsing state
    cmd._scriptPath = '/path/to/script';
    cmd.rawArgs = ['arg1', 'arg2'];
    cmd.args = ['parsedArg'];
    cmd.processedArgs = ['processedArg'];
    
    cmd.restoreStateBeforeParse();
    
    assert.strictEqual(cmd._scriptPath, null);
    assert.deepStrictEqual(cmd.rawArgs, []);
    assert.deepStrictEqual(cmd.args, []);
    assert.deepStrictEqual(cmd.processedArgs, []);
  });

  it('should restore option values and sources from saved state', function() {
    const cmd = new commander.Command();
    const savedOptionValues = { opt1: 'value1' };
    const savedOptionSources = { opt1: 'config' };
    cmd._savedState = { 
      _name: 'test', 
      _optionValues: savedOptionValues, 
      _optionValueSources: savedOptionSources 
    };
    
    // Modify current state
    cmd._optionValues = { opt1: 'changed' };
    cmd._optionValueSources = { opt1: 'changedSource' };
    
    cmd.restoreStateBeforeParse();
    
    assert.deepStrictEqual(cmd._optionValues, savedOptionValues);
    assert.deepStrictEqual(cmd._optionValueSources, savedOptionSources);
  });

  it('should work when called multiple times', function() {
    const cmd = new commander.Command();
    const savedState = { 
      _name: 'test', 
      _optionValues: { opt: 'val' }, 
      _optionValueSources: { opt: 'config' } 
    };
    cmd._savedState = savedState;
    
    // First call
    cmd.restoreStateBeforeParse();
    assert.deepStrictEqual(cmd._optionValues, savedState._optionValues);
    
    // Modify and call again
    cmd._optionValues.opt = 'changed';
    cmd.restoreStateBeforeParse();
    assert.deepStrictEqual(cmd._optionValues, savedState._optionValues);
  });

  it('should work even with empty saved state', function() {
    const cmd = new commander.Command();
    cmd._savedState = { _name: undefined, _optionValues: {}, _optionValueSources: {} };
    
    assert.doesNotThrow(() => cmd.restoreStateBeforeParse());
    assert.strictEqual(cmd._name, undefined);
    assert.deepStrictEqual(cmd._optionValues, {});
  });
});
