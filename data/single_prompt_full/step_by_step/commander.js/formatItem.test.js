const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.formatItem', function() {
  let help;
  let mockHelper;

  beforeEach(function() {
    help = new Help();
    mockHelper = {
      displayWidth: (str) => str.length, // simple mock assuming no special chars
      preformatted: () => false,
      boxWrap: (text, width) => {
        // Simple box wrap mock that breaks at spaces when exceeding width
        const words = text.split(' ');
        let line = '';
        let result = '';
        words.forEach(word => {
          if (line.length + word.length > width) {
            result += line + '\n';
            line = word + ' ';
          } else {
            line += word + ' ';
          }
        });
        return result + line;
      }
    };
  });

  it('should return just indented term when no description', function() {
    const result = help.formatItem('--foo', 10, undefined, mockHelper);
    assert.strictEqual(result, '  --foo');
  });

  it('should format term and description with proper alignment', function() {
    const result = help.formatItem('--foo', 10, 'description text', mockHelper);
    assert.strictEqual(result, '  --foo      description text');
  });

  it('should handle multi-line wrapped descriptions', function() {
    help.helpWidth = 20;
    const longDesc = 'this is a very long description that should wrap';
    const result = help.formatItem('--foo', 10, longDesc, mockHelper);
    assert.strictEqual(result, '  --foo      this is a\n            very long\n            description\n            that should\n            wrap');
  });

  it('should not wrap preformatted descriptions', function() {
    mockHelper.preformatted = () => true;
    help.helpWidth = 20;
    const longDesc = 'this should not wrap even though its very long';
    const result = help.formatItem('--foo', 10, longDesc, mockHelper);
    assert.strictEqual(result, '  --foo      this should not wrap even though its very long');
  });

  it('should handle zero remaining width edge case', function() {
    help.helpWidth = 12; // termWidth(10) + spacer(2) + indent(2) = 14 > 12
    const result = help.formatItem('--foo', 10, 'desc', mockHelper);
    assert.strictEqual(result, '  --foo      desc');
  });

  it('should handle unicode characters in display width calculation', function() {
    mockHelper.displayWidth = (str) => {
      // Mock displayWidth to count some chars as 2 width
      return str.split('').reduce((acc, char) => acc + (char === '字' ? 2 : 1), 0);
    };
    const result = help.formatItem('--字', 5, 'description', mockHelper);
    // The 字 character should be counted as 2 width for padding
    assert.strictEqual(result, '  --字     description');
  });

  it('should preserve existing newlines in description', function() {
    const multiLineDesc = 'line1\nline2';
    const result = help.formatItem('--foo', 10, multiLineDesc, mockHelper);
    assert.strictEqual(result, '  --foo      line1\n            line2');
  });
});
