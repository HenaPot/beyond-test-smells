const assert = require('assert');
const commander = require('commander');
const { describe, it, beforeEach } = require('mocha');

describe('Help.prototype.styleOptionDescription', function() {
  let helpInstance;
  let originalStyleDescriptionText;

  beforeEach(function() {
    // Create a fresh Help instance for each test
    helpInstance = new commander.Help();
    
    // Save original method and replace with mock for testing
    originalStyleDescriptionText = helpInstance.styleDescriptionText;
    helpInstance.styleDescriptionText = (str) => `styled(${str})`;
  });

  afterEach(function() {
    // Restore original method after each test
    helpInstance.styleDescriptionText = originalStyleDescriptionText;
  });

  it('should style regular strings', function() {
    const input = 'sample description';
    const result = helpInstance.styleOptionDescription(input);
    assert.strictEqual(result, 'styled(sample description)');
  });

  it('should handle empty string', function() {
    const input = '';
    const result = helpInstance.styleOptionDescription(input);
    assert.strictEqual(result, 'styled()');
  });

  it('should handle strings with special characters', function() {
    const input = 'description with $pec!@l ch@rs';
    const result = helpInstance.styleOptionDescription(input);
    assert.strictEqual(result, 'styled(description with $pec!@l ch@rs)');
  });

  it('should handle undefined input by delegating to styleDescriptionText', function() {
    const result = helpInstance.styleOptionDescription(undefined);
    assert.strictEqual(result, 'styled(undefined)');
  });

  it('should handle null input by delegating to styleDescriptionText', function() {
    const result = helpInstance.styleOptionDescription(null);
    assert.strictEqual(result, 'styled(null)');
  });

  it('should handle non-string inputs by delegating to styleDescriptionText', function() {
    const numberResult = helpInstance.styleOptionDescription(123);
    assert.strictEqual(numberResult, 'styled(123)');

    const objResult = helpInstance.styleOptionDescription({ key: 'value' });
    assert.strictEqual(objResult, 'styled([object Object])');
  });

  it('should preserve the exact input string', function() {
    const input = '  leading and trailing spaces  ';
    const result = helpInstance.styleOptionDescription(input);
    assert.strictEqual(result, 'styled(  leading and trailing spaces  )');
  });
});
