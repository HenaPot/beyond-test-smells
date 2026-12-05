const assert = require('assert');
const commander = require('commander');
const { Help } = commander;

describe('commander.Help.prototype.longestOptionTermLength', function() {
  let help;
  let cmd;

  beforeEach(function() {
    help = new Help();
    cmd = new commander.Command('test');
  });

  it('should return 0 when no options are present', function() {
    const result = help.longestOptionTermLength(cmd, help);
    assert.strictEqual(result, 0);
  });

  it('should return length of single short option', function() {
    cmd.option('-a, --alpha', 'alpha description');
    const result = help.longestOptionTermLength(cmd, help);
    // '-a, --alpha' is 11 characters (including spaces and comma)
    assert.strictEqual(result, 11);
  });

  it('should return length of single long option', function() {
    cmd.option('--alpha', 'alpha description');
    const result = help.longestOptionTermLength(cmd, help);
    assert.strictEqual(result, 7); // '--alpha' is 7 characters
  });

  it('should return length of longest option when multiple options present', function() {
    cmd.option('-a, --alpha', 'alpha description')
      .option('-b, --beta', 'beta description')
      .option('--gamma-delta', 'gamma delta description');
    const result = help.longestOptionTermLength(cmd, help);
    // '--gamma-delta' is 13 characters (longest among the options)
    assert.strictEqual(result, 13);
  });

  it('should ignore hidden options', function() {
    cmd.option('-a, --alpha', 'alpha description')
      .option('-b, --beta', 'beta description', null, true) // hidden option
      .option('--gamma-delta', 'gamma delta description');
    const result = help.longestOptionTermLength(cmd, help);
    // Shouldn't consider the hidden --beta option
    assert.strictEqual(result, 13);
  });

  it('should handle options with optional values', function() {
    cmd.option('-a, --alpha [value]', 'alpha with optional value')
      .option('--beta <value>', 'beta with required value');
    const result = help.longestOptionTermLength(cmd, help);
    // '-a, --alpha [value]' is 19 characters (longest)
    assert.strictEqual(result, 19);
  });
});
