const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.formatItem', function() {
  let help;
  let helper;

  beforeEach(function() {
    help = new commander.Help();
    // Mock helper object with required methods
    helper = {
      displayWidth: (str) => str.length,
      preformatted: (str) => false,
      boxWrap: (str, width) => {
        // Simple box wrap implementation for testing
        if (str.length <= width) return str;
        return str.substring(0, width) + '\n' + str.substring(width);
      }
    };
  });

  it('should return just the indented term when no description', function() {
    const result = help.formatItem('--option', 10, undefined, helper);
    assert.strictEqual(result, '  --option');
  });

  it('should format term and description on single line when enough space', function() {
    const result = help.formatItem('--option', 10, 'description text', helper);
    assert.strictEqual(result, '  --option    description text');
  });

  it('should pad term to specified width', function() {
    const result = help.formatItem('--opt', 10, 'description', helper);
    assert.strictEqual(result, '  --opt      description');
  });

  it('should wrap description when not enough space', function() {
    help.helpWidth = 20; // Set small width to force wrapping
    const result = help.formatItem('--option', 10, 'long description that needs wrapping', helper);
    assert.strictEqual(result, '  --option    long desc\n  ription th\n  at needs w\n  rapping');
  });

  it('should not wrap preformatted descriptions', function() {
    helper.preformatted = (str) => true;
    help.helpWidth = 20; // Small width that would normally cause wrapping
    const longDescription = 'this should not be wrapped even though it is long';
    const result = help.formatItem('--option', 10, longDescription, helper);
    assert.strictEqual(result, '  --option    this should not be wrapped even though it is long');
  });

  it('should handle multi-line preformatted descriptions', function() {
    helper.preformatted = (str) => true;
    const multiLineDesc = 'line1\nline2\nline3';
    const result = help.formatItem('--option', 10, multiLineDesc, helper);
    assert.strictEqual(result, '  --option    line1\n  line2\n  line3');
  });

  it('should handle non-ASCII characters in term width calculation', function() {
    helper.displayWidth = (str) => {
      // Simulate display width where some chars are double width
      return str.split('').reduce((width, char) => width + (char === '汉' ? 2 : 1), 0);
    };
    const result = help.formatItem('--汉', 5, 'description', helper);
    // The term is 3 chars (--汉) but display width is 4 (-- plus 2 for 汉)
    // So padding should account for the extra width
    assert.strictEqual(result, '  --汉    description');
  });

  it('should respect custom helpWidth and minWidthToWrap', function() {
    help.helpWidth = 30;
    help.minWidthToWrap = 15;
    const result = help.formatItem('--option', 15, 'description that would wrap with these settings', helper);
    assert.strictEqual(result, '  --option          descripti\n  on that would\n  wrap with the\n  se settings');
  });
});
