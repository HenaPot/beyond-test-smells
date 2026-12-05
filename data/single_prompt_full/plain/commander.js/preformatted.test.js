const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.preformatted', function() {
  let help;

  beforeEach(function() {
    help = new commander.Help();
  });

  it('should return true for string with newline followed by space', function() {
    const str = 'line1\n line2';
    assert.strictEqual(help.preformatted(str), true);
  });

  it('should return true for string with newline followed by tab', function() {
    const str = 'line1\n\tline2';
    assert.strictEqual(help.preformatted(str), true);
  });

  it('should return false for string with newline but no following whitespace', function() {
    const str = 'line1\nline2';
    assert.strictEqual(help.preformatted(str), false);
  });

  it('should return false for string with only newlines', function() {
    const str = 'line1\n\nline2';
    assert.strictEqual(help.preformatted(str), false);
  });

  it('should return false for string with newline followed by carriage return', function() {
    const str = 'line1\n\rline2';
    assert.strictEqual(help.preformatted(str), false);
  });

  it('should return false for string without newlines', function() {
    const str = 'single line text';
    assert.strictEqual(help.preformatted(str), false);
  });

  it('should return false for empty string', function() {
    const str = '';
    assert.strictEqual(help.preformatted(str), false);
  });
});
