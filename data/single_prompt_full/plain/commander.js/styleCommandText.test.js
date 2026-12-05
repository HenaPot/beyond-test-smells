const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.styleCommandText', function() {
  let helpInstance;

  beforeEach(function() {
    // Create a new instance of Help for each test
    helpInstance = new commander.Help();
  });

  it('should return the input string unchanged', function() {
    const input = 'test command string';
    const result = helpInstance.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle empty string', function() {
    const input = '';
    const result = helpInstance.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle strings with special characters', function() {
    const input = 'command --option="value" <required>';
    const result = helpInstance.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle multi-line strings', function() {
    const input = 'command\nsubcommand\n--option';
    const result = helpInstance.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should return the same reference for identical inputs', function() {
    const input = 'same input';
    const result1 = helpInstance.styleCommandText(input);
    const result2 = helpInstance.styleCommandText(input);
    assert.strictEqual(result1, result2);
  });
});
