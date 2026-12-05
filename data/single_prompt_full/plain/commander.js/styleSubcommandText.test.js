const assert = require('assert');
const commander = require('commander');

describe('Help.prototype.styleSubcommandText', function() {
  let helpInstance;

  beforeEach(function() {
    // Create a new Help instance before each test
    helpInstance = new commander.Help();
  });

  it('should return the input string unchanged', function() {
    const input = 'test subcommand';
    const result = helpInstance.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle empty string', function() {
    const input = '';
    const result = helpInstance.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle strings with special characters', function() {
    const input = 'sub-command --option <value>';
    const result = helpInstance.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle whitespace-only strings', function() {
    const input = '   \t\n';
    const result = helpInstance.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should return the exact same object reference', function() {
    const input = 'some subcommand text';
    const result = helpInstance.styleSubcommandText(input);
    assert.strictEqual(result, input); // Tests both value and reference
  });
});
