const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.boxWrap', function() {
  let help;

  before(function() {
    // Create instance with mock displayWidth (assuming 1 char = 1 width)
    help = new commander.Help();
    help.minWidthToWrap = 4;
    help.displayWidth = (str) => str.length;
  });

  it('should return original string when width < minWidthToWrap', function() {
    const input = 'This should not wrap';
    const result = help.boxWrap(input, 3);
    assert.strictEqual(result, input);
  });

  it('should return empty string unchanged', function() {
    const result = help.boxWrap('', 10);
    assert.strictEqual(result, '');
  });

  it('should preserve short lines', function() {
    const input = 'Short line';
    const result = help.boxWrap(input, 20);
    assert.strictEqual(result, input);
  });

  it('should wrap long lines at word boundaries', function() {
    const input = 'This line should wrap at spaces';
    const expected = 'This line\nshould\nwrap at\nspaces';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, expected);
  });

  it('should handle multiple lines in input', function() {
    const input = 'First line\nSecond longer line that should wrap';
    const expected = 'First line\nSecond\nlonger line\nthat should\nwrap';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, expected);
  });

  it('should handle Windows line endings', function() {
    const input = 'First line\r\nSecond line';
    const expected = 'First line\nSecond line';
    const result = help.boxWrap(input, 20);
    assert.strictEqual(result, expected);
  });

  it('should preserve empty lines', function() {
    const input = 'First line\n\nThird line';
    const expected = 'First line\n\nThird line';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, expected);
  });

  it('should trim leading spaces when wrapping', function() {
    const input = 'This    has extra spaces between words';
    const expected = 'This    has\nextra\nspaces\nbetween\nwords';
    const result = help.boxWrap(input, 10);
    assert.strictEqual(result, expected);
  });

  it('should handle exact width fits', function() {
    const input = 'abcd efgh';
    const result1 = help.boxWrap(input, 4);
    assert.strictEqual(result1, 'abcd\nefgh');
    
    const result2 = help.boxWrap(input, 5);
    assert.strictEqual(result2, 'abcd\nefgh');
  });

  it('should handle leading/trailing spaces', function() {
    const input = '  leading  trailing  ';
    const expected = '  leading  \ntrailing  ';
    const result = help.boxWrap(input, 12);
    assert.strictEqual(result, expected);
  });
});
