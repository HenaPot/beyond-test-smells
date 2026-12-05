const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.styleCommandDescription', () => {
  let helpInstance;

  beforeEach(() => {
    // Create a new Help instance for each test
    helpInstance = new commander.Help();
  });

  it('should return the input string when no styling is applied', () => {
    const input = 'This is a command description';
    const result = helpInstance.styleCommandDescription(input);
    assert.strictEqual(result, input);
  });

  it('should return an empty string when input is empty', () => {
    const result = helpInstance.styleCommandDescription('');
    assert.strictEqual(result, '');
  });

  it('should return the styled text when styleDescriptionText is customized', () => {
    // Mock the styleDescriptionText method to add styling
    helpInstance.styleDescriptionText = (str) => `[styled] ${str}`;
    
    const input = 'Test description';
    const result = helpInstance.styleCommandDescription(input);
    assert.strictEqual(result, '[styled] Test description');
  });

  it('should handle special characters in the description', () => {
    const input = 'Description with special chars: !@#$%^&*()';
    const result = helpInstance.styleCommandDescription(input);
    assert.strictEqual(result, input);
  });

  it('should handle multi-line descriptions', () => {
    const input = 'Line 1\nLine 2\nLine 3';
    const result = helpInstance.styleCommandDescription(input);
    assert.strictEqual(result, input);
  });
});
