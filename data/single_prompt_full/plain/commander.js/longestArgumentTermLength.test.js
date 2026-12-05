const assert = require('assert');
const commander = require('commander');
const { Help } = commander;

describe('Help.prototype.longestArgumentTermLength', () => {
  let help;
  let helper;

  beforeEach(() => {
    help = new Help();
    helper = {
      visibleArguments: (cmd) => cmd._args,
      styleArgumentTerm: (term) => term,
      argumentTerm: (arg) => arg.name(),
    };
  });

  it('should return 0 when there are no arguments', () => {
    const cmd = new commander.Command();
    assert.strictEqual(help.longestArgumentTermLength(cmd, helper), 0);
  });

  it('should return the length of the longest argument term', () => {
    const cmd = new commander.Command();
    cmd.argument('<file>', 'file description');
    cmd.argument('<longer-arg-name>', 'long argument description');
    cmd.argument('<short>', 'short description');

    const result = help.longestArgumentTermLength(cmd, helper);
    assert.strictEqual(result, 'longer-arg-name'.length);
  });

  it('should handle arguments with different lengths', () => {
    const cmd = new commander.Command();
    cmd.argument('<very-very-long-argument-name>', 'description');
    cmd.argument('<short>', 'description');
    cmd.argument('<medium-length>', 'description');

    const result = help.longestArgumentTermLength(cmd, helper);
    assert.strictEqual(result, 'very-very-long-argument-name'.length);
  });

  it('should consider styled terms', () => {
    const styledHelper = {
      ...helper,
      styleArgumentTerm: (term) => `[${term}]`, // adds 2 characters
    };
    const cmd = new commander.Command();
    cmd.argument('<file>', 'file description');
    cmd.argument('<long-arg>', 'long argument description');

    const result = help.longestArgumentTermLength(cmd, styledHelper);
    assert.strictEqual(result, '[long-arg]'.length);
  });
});
