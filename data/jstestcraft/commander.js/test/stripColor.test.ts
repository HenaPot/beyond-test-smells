// File: /UT/dataset/commander.js/test/help.spec.js

const assert = require('assert');
const stripColor = require('/UT/dataset/commander.js/lib/help.js').stripColor;

describe('stripColor', function() {
  
  it('should remove ANSI color codes from a string', function() {
    const input = '\x1b[31mThis is red\x1b[0m and this is normal';
    const expectedOutput = 'This is red and this is normal';
    assert.strictEqual(stripColor(input), expectedOutput);
  });

  it('should handle strings without ANSI codes gracefully', function() {
    const input = 'No color codes here!';
    assert.strictEqual(stripColor(input), input);
  });

  it('should return an empty string when input is an empty string', function() {
    assert.strictEqual(stripColor(''), '');
  });

  it('should handle null input without throwing', function() {
    assert.strictEqual(stripColor(null), 'null');
  });

  it('should handle undefined input without throwing', function() {
    assert.strictEqual(stripColor(undefined), 'undefined');
  });

  it('should handle strings with only ANSI codes', function() {
    const input = '\x1b[31m\x1b[0m';
    assert.strictEqual(stripColor(input), '');
  });

  it('should handle multiple ANSI codes in a single string', function() {
    const input = 'Normal \x1b[32mGreen\x1b[0m Normal \x1b[1mBold\x1b[0m';
    const expectedOutput = 'Normal Green Normal Bold';
    assert.strictEqual(stripColor(input), expectedOutput);
  });

  it('should not throw error for numeric input', function() {
    assert.strictEqual(stripColor(12345), '12345');
  });

  it('should handle large strings efficiently', function() {
    const input = '\x1b[31m'.repeat(1000) + 'Normal text' + '\x1b[0m'.repeat(1000);
    const expectedOutput = 'Normal text';
    assert.strictEqual(stripColor(input), expectedOutput);
  });

  it('should not allow injection attacks via input', function() {
    const input = 'Hello\x1b[m; echo vulnerable';
    const expectedOutput = 'Hello; echo vulnerable';
    assert.strictEqual(stripColor(input), expectedOutput);
  });
  
});