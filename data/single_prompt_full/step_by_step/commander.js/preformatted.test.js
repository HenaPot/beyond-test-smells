const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.preformatted', function() {
  const help = new commander.Help();

  it('should return true for newline followed by spaces', function() {
    assert.strictEqual(help.preformatted('abc\n  def'), true);
  });

  it('should return true for newline followed by tabs', function() {
    assert.strictEqual(help.preformatted('abc\n\tdef'), true);
  });

  it('should return false for newline followed by no whitespace', function() {
    assert.strictEqual(help.preformatted('abc\ndef'), false);
  });

  it('should return false for newline followed by carriage return', function() {
    assert.strictEqual(help.preformatted('abc\n\rdef'), false);
  });

  it('should return false for newline followed by another newline', function() {
    assert.strictEqual(help.preformatted('abc\n\ndef'), false);
  });

  it('should return false for empty string', function() {
    assert.strictEqual(help.preformatted(''), false);
  });

  it('should return false for string with no newlines', function() {
    assert.strictEqual(help.preformatted('abc def'), false);
  });

  it('should return true only for lines with indentation in multi-line string', function() {
    const text = 'line1\n  line2\nline3\n\tline4\nline5';
    assert.strictEqual(help.preformatted(text), true);
  });

  it('should return false for string with only whitespace', function() {
    assert.strictEqual(help.preformatted('   '), false);
  });

  it('should return false for string with only newlines', function() {
    assert.strictEqual(help.preformatted('\n\n\n'), false);
  });
});
