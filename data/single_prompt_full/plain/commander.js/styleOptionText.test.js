const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.styleOptionText', function() {
  it('should return the input string unchanged', function() {
    const help = new commander.Help();
    const input = '--option <value>';
    const result = help.styleOptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle empty string input', function() {
    const help = new commander.Help();
    const input = '';
    const result = help.styleOptionText(input);
    assert.strictEqual(result, input);
  });

  it('should handle string with special characters', function() {
    const help = new commander.Help();
    const input = '--option [value...]';
    const result = help.styleOptionText(input);
    assert.strictEqual(result, input);
  });

  it('should return the same string for multiple calls', function() {
    const help = new commander.Help();
    const input = '--verbose';
    const result1 = help.styleOptionText(input);
    const result2 = help.styleOptionText(input);
    assert.strictEqual(result1, input);
    assert.strictEqual(result2, input);
  });
});
