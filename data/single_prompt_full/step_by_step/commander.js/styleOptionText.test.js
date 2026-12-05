const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.styleOptionText', function() {
  let helpInstance;

  before(function() {
    // Create an instance of Help to test
    const command = new commander.Command();
    helpInstance = new command.createHelp();
  });

  it('should return the same string for basic input', function() {
    const input = '--verbose';
    const result = helpInstance.styleOptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle empty string', function() {
    const input = '';
    const result = helpInstance.styleOptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle strings with special characters', function() {
    const input = '--file <path> [optional]';
    const result = helpInstance.styleOptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle long option descriptions', function() {
    const input = '--very-long-option-name-with-many-characters-and-hyphens';
    const result = helpInstance.styleOptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle strings with formatting characters', function() {
    const input = '--color \x1b[31mred\x1b[0m';
    const result = helpInstance.styleOptionText(input);
    assert.strictEqual(result, input);
  });
});
