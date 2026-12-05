const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.padWidth', function() {
  // Create a mock command and helper for testing
  const cmd = { name: 'test' };
  let helper;

  beforeEach(function() {
    helper = {
      longestOptionTermLength: () => 0,
      longestGlobalOptionTermLength: () => 0,
      longestSubcommandTermLength: () => 0,
      longestArgumentTermLength: () => 0,
    };
  });

  it('should return maximum of all helper measurements', function() {
    helper.longestOptionTermLength = () => 5;
    helper.longestGlobalOptionTermLength = () => 10;
    helper.longestSubcommandTermLength = () => 3;
    helper.longestArgumentTermLength = () => 7;

    const help = new commander.Help();
    const result = help.padWidth(cmd, helper);
    assert.strictEqual(result, 10);
  });

  it('should handle equal values from helpers', function() {
    helper.longestOptionTermLength = () => 8;
    helper.longestGlobalOptionTermLength = () => 8;
    helper.longestSubcommandTermLength = () => 8;
    helper.longestArgumentTermLength = () => 8;

    const help = new commander.Help();
    const result = help.padWidth(cmd, helper);
    assert.strictEqual(result, 8);
  });

  it('should return 0 when all helpers return 0', function() {
    const help = new commander.Help();
    const result = help.padWidth(cmd, helper);
    assert.strictEqual(result, 0);
  });

  it('should pass cmd and helper to helper methods', function() {
    let receivedCmd, receivedHelper;
    helper.longestOptionTermLength = (passedCmd, passedHelper) => {
      receivedCmd = passedCmd;
      receivedHelper = passedHelper;
      return 0;
    };

    const help = new commander.Help();
    help.padWidth(cmd, helper);
    assert.strictEqual(receivedCmd, cmd);
    assert.strictEqual(receivedHelper, helper);
  });

  it('should handle undefined/NaN from helpers', function() {
    helper.longestOptionTermLength = () => undefined;
    helper.longestGlobalOptionTermLength = () => NaN;
    helper.longestSubcommandTermLength = () => 5;
    helper.longestArgumentTermLength = () => undefined;

    const help = new commander.Help();
    const result = help.padWidth(cmd, helper);
    assert(Number.isNaN(result));
  });

  it('should throw when helper methods are missing', function() {
    delete helper.longestOptionTermLength;
    const help = new commander.Help();
    assert.throws(() => help.padWidth(cmd, helper), TypeError);
  });
});
