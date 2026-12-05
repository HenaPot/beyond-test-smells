const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.padWidth', function() {
  let help;
  let mockHelper;

  beforeEach(function() {
    help = new Help();
    mockHelper = {
      longestOptionTermLength: () => 0,
      longestGlobalOptionTermLength: () => 0,
      longestSubcommandTermLength: () => 0,
      longestArgumentTermLength: () => 0
    };
  });

  it('should return the longest option term length', function() {
    mockHelper.longestOptionTermLength = () => 10;
    mockHelper.longestGlobalOptionTermLength = () => 5;
    mockHelper.longestSubcommandTermLength = () => 3;
    mockHelper.longestArgumentTermLength = () => 2;

    const result = help.padWidth({}, mockHelper);
    assert.strictEqual(result, 10);
  });

  it('should return the longest global option term length', function() {
    mockHelper.longestOptionTermLength = () => 5;
    mockHelper.longestGlobalOptionTermLength = () => 15;
    mockHelper.longestSubcommandTermLength = () => 3;
    mockHelper.longestArgumentTermLength = () => 2;

    const result = help.padWidth({}, mockHelper);
    assert.strictEqual(result, 15);
  });

  it('should return the longest subcommand term length', function() {
    mockHelper.longestOptionTermLength = () => 5;
    mockHelper.longestGlobalOptionTermLength = () => 3;
    mockHelper.longestSubcommandTermLength = () => 20;
    mockHelper.longestArgumentTermLength = () => 2;

    const result = help.padWidth({}, mockHelper);
    assert.strictEqual(result, 20);
  });

  it('should return the longest argument term length', function() {
    mockHelper.longestOptionTermLength = () => 5;
    mockHelper.longestGlobalOptionTermLength = () => 3;
    mockHelper.longestSubcommandTermLength = () => 2;
    mockHelper.longestArgumentTermLength = () => 25;

    const result = help.padWidth({}, mockHelper);
    assert.strictEqual(result, 25);
  });

  it('should return the maximum of all lengths when multiple are equal', function() {
    mockHelper.longestOptionTermLength = () => 10;
    mockHelper.longestGlobalOptionTermLength = () => 10;
    mockHelper.longestSubcommandTermLength = () => 10;
    mockHelper.longestArgumentTermLength = () => 10;

    const result = help.padWidth({}, mockHelper);
    assert.strictEqual(result, 10);
  });

  it('should return 0 when all lengths are 0', function() {
    const result = help.padWidth({}, mockHelper);
    assert.strictEqual(result, 0);
  });
});
