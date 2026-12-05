const assert = require('assert');
const commander = require('commander');
const { Help } = commander;

describe('Help.prototype.styleArgumentTerm', function() {
  let helpInstance;
  let originalStyleArgumentText;

  beforeEach(function() {
    helpInstance = new Help();
    // Save original implementation
    originalStyleArgumentText = helpInstance.styleArgumentText;
  });

  afterEach(function() {
    // Restore original implementation
    helpInstance.styleArgumentText = originalStyleArgumentText;
  });

  it('should call styleArgumentText with same input', function() {
    const input = '--flag';
    let receivedInput;
    
    helpInstance.styleArgumentText = (str) => {
      receivedInput = str;
      return 'styled_' + str;
    };

    const result = helpInstance.styleArgumentTerm(input);
    assert.strictEqual(receivedInput, input);
    assert.strictEqual(result, 'styled_' + input);
  });

  it('should handle empty string', function() {
    helpInstance.styleArgumentText = (str) => str;
    
    const result = helpInstance.styleArgumentTerm('');
    assert.strictEqual(result, '');
  });

  it('should pass through special characters', function() {
    const input = '--weird-@#$%^&*()';
    helpInstance.styleArgumentText = (str) => str;
    
    const result = helpInstance.styleArgumentTerm(input);
    assert.strictEqual(result, input);
  });

  it('should handle long strings', function() {
    const input = 'x'.repeat(1000);
    helpInstance.styleArgumentText = (str) => str;
    
    const result = helpInstance.styleArgumentTerm(input);
    assert.strictEqual(result, input);
  });

  it('should throw when styleArgumentText throws', function() {
    helpInstance.styleArgumentText = () => {
      throw new Error('styling failed');
    };
    
    assert.throws(() => {
      helpInstance.styleArgumentTerm('test');
    }, /styling failed/);
  });

  // Note: Current implementation doesn't validate input type
  it('should pass non-string inputs to styleArgumentText', function() {
    const input = 123;
    let receivedInput;
    
    helpInstance.styleArgumentText = (str) => {
      receivedInput = str;
      return String(str);
    };

    const result = helpInstance.styleArgumentTerm(input);
    assert.strictEqual(receivedInput, input);
    assert.strictEqual(result, '123');
  });
});
