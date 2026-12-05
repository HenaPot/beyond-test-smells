const assert = require('node:assert');
const commander = require('commander');

describe('commander.Command.prototype.saveStateBeforeParse', () => {
  it('should save current state with name and empty options by default', () => {
    const cmd = new commander.Command();
    cmd.saveStateBeforeParse();

    assert.ok(cmd._savedState);
    assert.strictEqual(cmd._savedState._name, undefined);
    assert.deepStrictEqual(cmd._savedState._optionValues, {});
    assert.deepStrictEqual(cmd._savedState._optionValueSources, {});
  });

  it('should save the command name when specified', () => {
    const cmd = new commander.Command('test-name');
    cmd.saveStateBeforeParse();

    assert.strictEqual(cmd._savedState._name, 'test-name');
  });

  it('should shallow clone option values and sources', () => {
    const cmd = new commander.Command();
    cmd.option('--flag');
    cmd.option('--no-negate');
    cmd.option('--value <val>');

    // Set some values before saving state
    cmd._optionValues = { flag: true, negate: false, value: 'initial' };
    cmd._optionValueSources = { flag: 'default', negate: 'default', value: 'cli' };

    cmd.saveStateBeforeParse();

    // Verify values are cloned
    assert.deepStrictEqual(cmd._savedState._optionValues, {
      flag: true,
      negate: false,
      value: 'initial'
    });
    assert.deepStrictEqual(cmd._savedState._optionValueSources, {
      flag: 'default',
      negate: 'default',
      value: 'cli'
    });

    // Verify clones are independent
    cmd._savedState._optionValues.flag = false;
    cmd._savedState._optionValueSources.value = 'changed';
    assert.strictEqual(cmd._optionValues.flag, true);
    assert.strictEqual(cmd._optionValueSources.value, 'cli');
  });

  it('should handle empty option values and sources', () => {
    const cmd = new commander.Command();
    cmd._optionValues = {};
    cmd._optionValueSources = {};
    
    cmd.saveStateBeforeParse();

    assert.deepStrictEqual(cmd._savedState._optionValues, {});
    assert.deepStrictEqual(cmd._savedState._optionValueSources, {});
  });

  it('should preserve false values for negated options', () => {
    const cmd = new commander.Command();
    cmd._optionValues = { negate: false };
    cmd._optionValueSources = { negate: 'default' };

    cmd.saveStateBeforeParse();

    assert.strictEqual(cmd._savedState._optionValues.negate, false);
  });
});
