const assert = require('assert');
const commander = require('commander');
const { stripColor } = require('commander');

describe('commander.Help.prototype.displayWidth', function() {
  let help;

  beforeEach(function() {
    help = new commander.Help();
  });

  it('should return correct length for plain strings', function() {
    assert.strictEqual(help.displayWidth('hello'), 5);
    assert.strictEqual(help.displayWidth(''), 0);
    assert.strictEqual(help.displayWidth('commander'), 9);
  });

  it('should return length without ANSI color codes', function() {
    // Using common color patterns
    const coloredText = '\x1b[31mred\x1b[0m';
    const coloredText2 = '\x1b[32mgreen\x1b[0m text';
    const coloredText3 = '\x1b[1mbold\x1b[0m';

    assert.strictEqual(help.displayWidth(coloredText), 3); // "red"
    assert.strictEqual(help.displayWidth(coloredText2), 9); // "green text"
    assert.strictEqual(help.displayWidth(coloredText3), 4); // "bold"
  });

  it('should handle strings with multiple color codes', function() {
    const multiColored = '\x1b[31mr\x1b[32me\x1b[33md\x1b[0m';
    assert.strictEqual(help.displayWidth(multiColored), 3); // "red"
  });

  it('should handle strings with partial color codes', function() {
    const partialColor = '\x1b[31mincomplete';
    assert.strictEqual(help.displayWidth(partialColor), 9); // "incomplete"
  });

  it('should handle strings with non-color escape sequences', function() {
    const withOtherEscapes = '\x1b[2Jclear\x1b[H';
    assert.strictEqual(help.displayWidth(withOtherEscapes), 5); // "clear"
  });
});
