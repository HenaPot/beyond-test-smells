const assert = require('assert');
const commander = require('commander');

describe('Help.prototype.styleDescriptionText', function() {
  let help;

  beforeEach(function() {
    help = new commander.Help();
  });

  it('should return empty string unchanged', function() {
    const result = help.styleDescriptionText('');
    assert.strictEqual(result, '');
  });

  it('should return plain text unchanged', function() {
    const input = 'This is a plain text description';
    const result = help.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should return whitespace-only string unchanged', function() {
    const input = '   \t\n';
    const result = help.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should return string with special characters unchanged', function() {
    const input = 'Description with !@#$%^&*()_+-=[]{}\\|;:\'",.<>/?';
    const result = help.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should return string with potential formatting unchanged', function() {
    const input = 'Words with *stars* or _underscores_';
    const result = help.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should return ANSI-formatted string unchanged', function() {
    const input = '\x1b[31mRed Text\x1b[0m';
    const result = help.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should pass through non-string inputs (current behavior)', function() {
    const input = 12345;
    const result = help.styleDescriptionText(input);
    assert.strictEqual(result, input);
  });

  it('should pass through object inputs (current behavior)', function() {
    const input = { key: 'value' };
    const result = help.styleDescriptionText(input);
    assert.deepStrictEqual(result, input);
  });
});
