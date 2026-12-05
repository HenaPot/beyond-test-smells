const assert = require('assert');
const commander = require('commander');

describe('Help.prototype.styleSubcommandDescription', function() {
  let helpInstance;
  
  beforeEach(function() {
    // Create a mock Help instance with stubbed styleDescriptionText
    helpInstance = new commander.Help();
    helpInstance.styleDescriptionText = (str) => `styled:${str}`;
  });

  it('should style normal string descriptions', function() {
    const input = 'install packages';
    const result = helpInstance.styleSubcommandDescription(input);
    assert.strictEqual(result, `styled:${input}`);
  });

  it('should handle empty strings', function() {
    const input = '';
    const result = helpInstance.styleSubcommandDescription(input);
    assert.strictEqual(result, 'styled:');
  });

  it('should pass through non-string values', function() {
    // Note: This depends on styleDescriptionText's behavior
    // We're testing that it gets passed through, not transformed to string
    const input = 123;
    helpInstance.styleDescriptionText = (str) => str; // return as-is for this test
    const result = helpInstance.styleSubcommandDescription(input);
    assert.strictEqual(result, input);
  });

  it('should preserve special characters', function() {
    const input = 'command --flag=true (multiple lines)';
    const result = helpInstance.styleSubcommandDescription(input);
    assert.strictEqual(result, `styled:${input}`);
  });

  it('should handle very long strings', function() {
    const input = 'a'.repeat(10000);
    const result = helpInstance.styleSubcommandDescription(input);
    assert.strictEqual(result, `styled:${input}`);
    assert.strictEqual(result.length, input.length + 'styled:'.length);
  });
});
