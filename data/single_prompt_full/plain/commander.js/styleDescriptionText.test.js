const assert = require('node:assert');
const commander = require('commander');

describe('commander.Help.prototype.styleDescriptionText', function() {
  let helpInstance;

  beforeEach(function() {
    // Create a new Help instance for each test
    helpInstance = new commander.Help();
  });

  it('should return the input string unchanged', function() {
    const input = 'This is a test description';
    const result = helpInstance.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle empty string', function() {
    const input = '';
    const result = helpInstance.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle special characters', function() {
    const input = 'Description with !@#$%^&*()_+-=[]{};:\'"\\|,.<>?/~`';
    const result = helpInstance.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle multi-line strings', function() {
    const input = 'Line 1\nLine 2\nLine 3';
    const result = helpInstance.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });
});
