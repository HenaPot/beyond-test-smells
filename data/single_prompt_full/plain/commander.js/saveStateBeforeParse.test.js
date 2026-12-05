const assert = require('assert');
const commander = require('commander');

describe('commander.Command.prototype.saveStateBeforeParse', function() {
  it('should save the current command state including name', function() {
    const cmd = new commander.Command();
    cmd._name = 'test-command';
    
    cmd.saveStateBeforeParse();
    
    assert.strictEqual(cmd._savedState._name, 'test-command');
  });

  it('should save the current command state with undefined name when not set', function() {
    const cmd = new commander.Command();
    
    cmd.saveStateBeforeParse();
    
    assert.strictEqual(cmd._savedState._name, undefined);
  });

  it('should save a shallow clone of optionValues', function() {
    const cmd = new commander.Command();
    cmd._optionValues = { foo: 'bar', baz: 42 };
    
    cmd.saveStateBeforeParse();
    
    assert.deepStrictEqual(cmd._savedState._optionValues, { foo: 'bar', baz: 42 });
    assert.notStrictEqual(cmd._savedState._optionValues, cmd._optionValues);
  });

  it('should handle empty optionValues', function() {
    const cmd = new commander.Command();
    cmd._optionValues = {};
    
    cmd.saveStateBeforeParse();
    
    assert.deepStrictEqual(cmd._savedState._optionValues, {});
  });

  it('should save a shallow clone of optionValueSources', function() {
    const cmd = new commander.Command();
    cmd._optionValueSources = { foo: 'config', baz: 'default' };
    
    cmd.saveStateBeforeParse();
    
    assert.deepStrictEqual(cmd._savedState._optionValueSources, { foo: 'config', baz: 'default' });
    assert.notStrictEqual(cmd._savedState._optionValueSources, cmd._optionValueSources);
  });

  it('should handle empty optionValueSources', function() {
    const cmd = new commander.Command();
    cmd._optionValueSources = {};
    
    cmd.saveStateBeforeParse();
    
    assert.deepStrictEqual(cmd._savedState._optionValueSources, {});
  });

  it('should save all state properties together', function() {
    const cmd = new commander.Command();
    cmd._name = 'test';
    cmd._optionValues = { verbose: true };
    cmd._optionValueSources = { verbose: 'default' };
    
    cmd.saveStateBeforeParse();
    
    const expectedState = {
      _name: 'test',
      _optionValues: { verbose: true },
      _optionValueSources: { verbose: 'default' }
    };
    assert.deepStrictEqual(cmd._savedState, expectedState);
  });
});
