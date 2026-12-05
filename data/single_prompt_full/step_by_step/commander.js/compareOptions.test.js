const assert = require('assert');
const commander = require('commander');

describe('Help.prototype.compareOptions', function() {
  const Help = commander.Help.prototype;

  it('should compare using short option when present', function() {
    const optionA = { short: '-a', long: '--alpha' };
    const optionB = { short: '-b', long: '--bravo' };
    assert.strictEqual(Help.compareOptions(optionA, optionB) < 0, true);
    assert.strictEqual(Help.compareOptions(optionB, optionA) > 0, true);
  });

  it('should fall back to long option when short is missing', function() {
    const optionA = { long: '--alpha' };
    const optionB = { long: '--bravo' };
    assert.strictEqual(Help.compareOptions(optionA, optionB) < 0, true);
  });

  it('should strip leading hyphens before comparison', function() {
    const optionA = { short: '-a' };
    const optionB = { long: '--aardvark' };
    assert.strictEqual(Help.compareOptions(optionA, optionB), 0);
  });

  it('should handle mixed short and long options', function() {
    const optionA = { short: '-b' };
    const optionB = { long: '--alpha' };
    assert.strictEqual(Help.compareOptions(optionA, optionB) > 0, true);
  });

  it('should return 0 for equal options', function() {
    const optionA = { short: '-a' };
    const optionB = { short: '-a' };
    const optionC = { long: '--alpha' };
    const optionD = { long: '--alpha' };
    assert.strictEqual(Help.compareOptions(optionA, optionB), 0);
    assert.strictEqual(Help.compareOptions(optionC, optionD), 0);
  });

  it('should be case-sensitive in comparisons', function() {
    const optionA = { short: '-A' };
    const optionB = { short: '-a' };
    assert.strictEqual(Help.compareOptions(optionA, optionB) < 0, true);
  });

  it('should handle negated options normally', function() {
    const optionA = { long: '--no-alpha' };
    const optionB = { long: '--alpha' };
    assert.strictEqual(Help.compareOptions(optionA, optionB) > 0, true);
  });

  it('should handle empty strings', function() {
    const optionA = { short: '' };
    const optionB = { long: '' };
    assert.strictEqual(Help.compareOptions(optionA, optionB), 0);
  });
});
