const commander = require('commander');
const assert = require('assert');
const Help = commander.Help;

describe('Help.prototype.compareOptions', function() {
  let help;

  beforeEach(function() {
    help = new Help();
  });

  it('should sort options by short flag when present', function() {
    const optionA = { short: '-a', long: '--alpha' };
    const optionB = { short: '-b', long: '--beta' };
    const result = help.compareOptions(optionA, optionB);
    assert.strictEqual(result, -1); // 'a' comes before 'b'
  });

  it('should sort options by long flag when short is missing', function() {
    const optionA = { long: '--alpha' };
    const optionB = { long: '--beta' };
    const result = help.compareOptions(optionA, optionB);
    assert.strictEqual(result, -1); // 'alpha' comes before 'beta'
  });

  it('should handle mixed cases (short and long flags)', function() {
    const optionA = { short: '-a', long: '--alpha' };
    const optionB = { long: '--beta' };
    const optionC = { short: '-c', long: '--gamma' };
    
    // 'a' comes before 'beta' (b)
    assert.strictEqual(help.compareOptions(optionA, optionB), -1);
    // 'beta' comes after 'a' but before 'c'
    assert.strictEqual(help.compareOptions(optionB, optionC), -1);
  });

  it('should strip dashes when comparing', function() {
    const optionA = { short: '-x', long: '--xray' };
    const optionB = { short: '-y', long: '--yankee' };
    const optionC = { short: '-z', long: '--zulu' };
    
    assert.strictEqual(help.compareOptions(optionA, optionB), -1);
    assert.strictEqual(help.compareOptions(optionB, optionC), -1);
    assert.strictEqual(help.compareOptions(optionA, optionC), -1);
  });

  it('should return 0 when comparing identical options', function() {
    const optionA = { short: '-a', long: '--alpha' };
    const optionB = { short: '-a', long: '--alpha' };
    const result = help.compareOptions(optionA, optionB);
    assert.strictEqual(result, 0);
  });

  it('should handle empty options', function() {
    const optionA = { long: '' };
    const optionB = { long: '--beta' };
    const result = help.compareOptions(optionA, optionB);
    assert.strictEqual(result, -1); // empty string comes before 'beta'
  });

  it('should handle negated options correctly', function() {
    const optionA = { short: '-n', long: '--no-foo' };
    const optionB = { short: '-y', long: '--yes' };
    const result = help.compareOptions(optionA, optionB);
    assert.strictEqual(result, -1); // 'n' comes before 'y'
  });
});
