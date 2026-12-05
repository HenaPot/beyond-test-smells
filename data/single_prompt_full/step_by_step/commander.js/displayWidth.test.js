const assert = require('assert');
const commander = require('commander');
const { Help } = commander;

describe('commander.Help.prototype.displayWidth', function() {
  let help;

  beforeEach(function() {
    help = new Help();
  });

  it('should return correct length for plain string', function() {
    assert.strictEqual(help.displayWidth('hello'), 5);
    assert.strictEqual(help.displayWidth('commander'), 9);
  });

  it('should strip ANSI color codes before calculating length', function() {
    const colored = '\x1b[31mred\x1b[0m';
    assert.strictEqual(help.displayWidth(colored), 3);
  });

  it('should handle empty string', function() {
    assert.strictEqual(help.displayWidth(''), 0);
  });

  it('should handle strings with only color codes', function() {
    const onlyColor = '\x1b[31m\x1b[0m';
    assert.strictEqual(help.displayWidth(onlyColor), 0);
  });

  it('should count Unicode characters correctly', function() {
    assert.strictEqual(help.displayWidth(' café'), 5); // space + 4 letters
    assert.strictEqual(help.displayWidth('👍'), 1); // thumbs-up emoji
  });

  it('should handle combined Unicode graphemes', function() {
    const family = '👨‍👩‍👧‍👦'; // family emoji (7 code points combined as 1 grapheme)
    assert.strictEqual(help.displayWidth(family), 1);
  });

  it('should return 0 for null or undefined', function() {
    assert.strictEqual(help.displayWidth(null), 0);
    assert.strictEqual(help.displayWidth(undefined), 0);
  });

  it('should convert non-string inputs to strings', function() {
    assert.strictEqual(help.displayWidth(123), 3);
    assert.strictEqual(help.displayWidth(true), 4);
  });
});
