const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.styleArgumentDescription', function() {
  let helpInstance;
  
  beforeEach(function() {
    // Create a new instance of Help for each test
    helpInstance = new commander.Help();
  });

  it('should return the same string when no styling is applied', function() {
    const input = 'This is a plain description';
    const result = helpInstance.styleArgumentDescription(input);
    assert.strictEqual(result, input);
  });

  it('should delegate to styleDescriptionText', function() {
    // Mock styleDescriptionText to verify delegation
    const mockText = 'mock description';
    const originalStyleDescriptionText = helpInstance.styleDescriptionText;
    
    helpInstance.styleDescriptionText = function(str) {
      assert.strictEqual(str, mockText);
      return 'styled ' + str;
    };
    
    const result = helpInstance.styleArgumentDescription(mockText);
    assert.strictEqual(result, 'styled ' + mockText);
    
    // Restore original method
    helpInstance.styleDescriptionText = originalStyleDescriptionText;
  });

  it('should handle empty string', function() {
    const result = helpInstance.styleArgumentDescription('');
    assert.strictEqual(result, '');
  });

  it('should handle special characters', function() {
    const input = 'Description with special chars: !@#$%^&*()';
    const result = helpInstance.styleArgumentDescription(input);
    assert.strictEqual(result, input);
  });

  it('should preserve whitespace', function() {
    const input = '  Description with  whitespace  ';
    const result = helpInstance.styleArgumentDescription(input);
    assert.strictEqual(result, input);
  });
});
