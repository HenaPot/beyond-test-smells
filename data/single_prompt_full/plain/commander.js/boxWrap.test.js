const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.boxWrap', function() {
  let help;

  beforeEach(function() {
    help = new commander.Help();
    // Mock displayWidth to simplify testing (assuming each character is 1 width unit)
    help.displayWidth = (str) => str.length;
    help.minWidthToWrap = 4; // Set a consistent minimum width for testing
  });

  it('should return original string when width < minWidthToWrap', function() {
    const input = 'short text';
    const result = help.boxWrap(input, 3);
    assert.strictEqual(result, input);
  });

  it('should handle empty string', function() {
    const input = '';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, input);
  });

  it('should handle single line that fits in width', function() {
    const input = 'short text';
    const result = help.boxWrap(input, 20);
    assert.strictEqual(result, input);
  });

  it('should wrap long lines at word boundaries', function() {
    const input = 'this is a long line that needs wrapping';
    const expected = 'this is a\nlong line\nthat needs\nwrapping';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, expected);
  });

  it('should preserve multiple input lines', function() {
    const input = 'first line\nsecond line';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, input);
  });

  it('should handle lines with multiple spaces', function() {
    const input = 'extra    spaces   here';
    const expected = 'extra\nspaces\nhere';
    const result = help.boxWrap(input, 6);
    assert.strictEqual(result, expected);
  });

  it('should handle line breaks (CRLF and LF)', function() {
    const input = 'first\r\nsecond\nthird';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, input);
  });

  it('should preserve empty lines', function() {
    const input = 'first\n\nsecond';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, input);
  });

  it('should handle words longer than width', function() {
    const input = 'supercalifragilisticexpialidocious';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, input); // Doesn't break long words
  });

  it('should trim leading whitespace when breaking lines', function() {
    const input = 'first   second   third';
    const expected = 'first\nsecond\nthird'; // Should trim spaces at line breaks
    const result = help.boxWrap(input, 8);
    assert.strictEqual(result, expected);
  });
});
