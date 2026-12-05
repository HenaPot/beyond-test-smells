const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.longestGlobalOptionTermLength', function() {
  it('should return 0 when no global options', function() {
    const cmd = new commander.Command();
    const helper = {
      visibleGlobalOptions: () => [],
      optionTerm: () => '',
      styleOptionTerm: (term) => term
    };
    const help = new Help();
    help.displayWidth = (term) => term.length;

    const result = help.longestGlobalOptionTermLength(cmd, helper);
    assert.strictEqual(result, 0);
  });

  it('should return longest width among global options', function() {
    const cmd = new commander.Command();
    const options = [
      { flags: '-a, --alpha' },
      { flags: '--beta' },
      { flags: '-g, --gamma' }
    ];
    const helper = {
      visibleGlobalOptions: () => options,
      optionTerm: (option) => option.flags,
      styleOptionTerm: (term) => term
    };
    const help = new Help();
    help.displayWidth = (term) => term.length;

    const result = help.longestGlobalOptionTermLength(cmd, helper);
    assert.strictEqual(result, '--gamma'.length); // '-a, --alpha' is longer but we use displayWidth of just flags
  });

  it('should handle styled terms correctly', function() {
    const cmd = new commander.Command();
    const options = [
      { flags: '--alpha' },
      { flags: '--beta' }
    ];
    const helper = {
      visibleGlobalOptions: () => options,
      optionTerm: (option) => option.flags,
      styleOptionTerm: (term) => `\x1b[1m${term}\x1b[0m` // add bold style
    };
    const help = new Help();
    // displayWidth should ignore ANSI escape codes
    help.displayWidth = (term) => term.replace(/\x1b\[[0-9;]*m/g, '').length;

    const result = help.longestGlobalOptionTermLength(cmd, helper);
    assert.strictEqual(result, '--alpha'.length); // should ignore style characters
  });

  it('should handle different option formats', function() {
    const cmd = new commander.Command();
    const options = [
      { flags: '-a' },
      { flags: '--very-long-option-name' },
      { flags: '-s, --short' }
    ];
    const helper = {
      visibleGlobalOptions: () => options,
      optionTerm: (option) => option.flags,
      styleOptionTerm: (term) => term
    };
    const help = new Help();
    help.displayWidth = (term) => term.length;

    const result = help.longestGlobalOptionTermLength(cmd, helper);
    assert.strictEqual(result, '--very-long-option-name'.length);
  });

  it('should handle empty command object', function() {
    const helper = {
      visibleGlobalOptions: () => [],
      optionTerm: () => '',
      styleOptionTerm: (term) => term
    };
    const help = new Help();
    help.displayWidth = (term) => term.length;

    const result = help.longestGlobalOptionTermLength({}, helper);
    assert.strictEqual(result, 0);
  });
});
