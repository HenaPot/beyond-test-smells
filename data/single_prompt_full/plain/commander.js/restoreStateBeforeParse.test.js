const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.restoreStateBeforeParse', () => {
  let command;

  beforeEach(() => {
    command = new commander.Command();
    // Store initial state for testing
    command._savedState = {
      _name: 'originalName',
      _optionValues: { originalOption: 'originalValue' },
      _optionValueSources: { originalOption: 'config' }
    };
  });

  it('should throw error when storeOptionsAsProperties is true', () => {
    command._storeOptionsAsProperties = true;
    assert.throws(
      () => command.restoreStateBeforeParse(),
      Error,
      'Can not call parse again when storeOptionsAsProperties is true.'
    );
  });

  it('should restore name from saved state', () => {
    command._name = 'modifiedName';
    command.restoreStateBeforeParse();
    assert.strictEqual(command._name, 'originalName');
  });

  it('should reset scriptPath to null', () => {
    command._scriptPath = 'some/path';
    command.restoreStateBeforeParse();
    assert.strictEqual(command._scriptPath, null);
  });

  it('should clear rawArgs array', () => {
    command.rawArgs = ['arg1', 'arg2'];
    command.restoreStateBeforeParse();
    assert.deepStrictEqual(command.rawArgs, []);
  });

  it('should restore optionValues from saved state', () => {
    command._optionValues = { modifiedOption: 'modifiedValue' };
    command.restoreStateBeforeParse();
    assert.deepStrictEqual(command._optionValues, { originalOption: 'originalValue' });
  });

  it('should restore optionValueSources from saved state', () => {
    command._optionValueSources = { modifiedOption: 'env' };
    command.restoreStateBeforeParse();
    assert.deepStrictEqual(command._optionValueSources, { originalOption: 'config' });
  });

  it('should clear args array', () => {
    command.args = ['arg1', 'arg2'];
    command.restoreStateBeforeParse();
    assert.deepStrictEqual(command.args, []);
  });

  it('should clear processedArgs array', () => {
    command.processedArgs = ['processed1', 'processed2'];
    command.restoreStateBeforeParse();
    assert.deepStrictEqual(command.processedArgs, []);
  });

  it('should not affect saved state', () => {
    const originalSavedState = { ...command._savedState };
    command.restoreStateBeforeParse();
    assert.deepStrictEqual(command._savedState, originalSavedState);
  });
});
