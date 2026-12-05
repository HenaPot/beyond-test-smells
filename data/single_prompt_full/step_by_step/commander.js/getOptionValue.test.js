const assert = require('node:assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('commander.Command.prototype.getOptionValue', () => {
  it('should get value from property when _storeOptionsAsProperties is true', () => {
    const cmd = new commander.Command();
    cmd._storeOptionsAsProperties = true;
    cmd.testOption = 'value1';
    
    assert.strictEqual(cmd.getOptionValue('testOption'), 'value1');
  });

  it('should get value from _optionValues when _storeOptionsAsProperties is false', () => {
    const cmd = new commander.Command();
    cmd._storeOptionsAsProperties = false;
    cmd._optionValues = { testOption: 'value2' };
    
    assert.strictEqual(cmd.getOptionValue('testOption'), 'value2');
  });

  it('should return undefined for non-existent key in property mode', () => {
    const cmd = new commander.Command();
    cmd._storeOptionsAsProperties = true;
    
    assert.strictEqual(cmd.getOptionValue('nonExistent'), undefined);
  });

  it('should return undefined for non-existent key in _optionValues mode', () => {
    const cmd = new commander.Command();
    cmd._storeOptionsAsProperties = false;
    cmd._optionValues = {};
    
    assert.strictEqual(cmd.getOptionValue('nonExistent'), undefined);
  });

  it('should handle falsy values correctly in property mode', () => {
    const cmd = new commander.Command();
    cmd._storeOptionsAsProperties = true;
    cmd.falseVal = false;
    cmd.zeroVal = 0;
    cmd.emptyStr = '';
    cmd.nullVal = null;
    cmd.undefinedVal = undefined;
    
    assert.strictEqual(cmd.getOptionValue('falseVal'), false);
    assert.strictEqual(cmd.getOptionValue('zeroVal'), 0);
    assert.strictEqual(cmd.getOptionValue('emptyStr'), '');
    assert.strictEqual(cmd.getOptionValue('nullVal'), null);
    assert.strictEqual(cmd.getOptionValue('undefinedVal'), undefined);
  });

  it('should handle falsy values correctly in _optionValues mode', () => {
    const cmd = new commander.Command();
    cmd._storeOptionsAsProperties = false;
    cmd._optionValues = {
      falseVal: false,
      zeroVal: 0,
      emptyStr: '',
      nullVal: null,
      undefinedVal: undefined
    };
    
    assert.strictEqual(cmd.getOptionValue('falseVal'), false);
    assert.strictEqual(cmd.getOptionValue('zeroVal'), 0);
    assert.strictEqual(cmd.getOptionValue('emptyStr'), '');
    assert.strictEqual(cmd.getOptionValue('nullVal'), null);
    assert.strictEqual(cmd.getOptionValue('undefinedVal'), undefined);
  });

  it('should handle empty string as key', () => {
    const cmd = new commander.Command();
    cmd._storeOptionsAsProperties = true;
    cmd[''] = 'emptyKeyValue';
    
    assert.strictEqual(cmd.getOptionValue(''), 'emptyKeyValue');
  });

  it('should return undefined for undefined key', () => {
    const cmd = new commander.Command();
    cmd._storeOptionsAsProperties = true;
    
    assert.strictEqual(cmd.getOptionValue(undefined), undefined);
  });
});
