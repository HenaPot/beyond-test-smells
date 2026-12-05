const assert = require('assert');
const commander = require('commander');

describe('Help.prototype.longestGlobalOptionTermLength', function() {
  let Help;
  let cmd;
  let helper;

  beforeEach(function() {
    Help = commander.Help.prototype;
    cmd = new commander.Command();
    helper = {
      visibleGlobalOptions: () => [],
      optionTerm: (option) => option.flags,
      styleOptionTerm: (term) => term,
    };
  });

  it('should return 0 when no global options', function() {
    helper.visibleGlobalOptions = () => [];
    assert.strictEqual(Help.longestGlobalOptionTermLength(cmd, helper), 0);
  });

  it('should return length of longest option term with one option', function() {
    helper.visibleGlobalOptions = () => [{ flags: '--verbose' }];
    Help.displayWidth = (term) => term.length;
    assert.strictEqual(Help.longestGlobalOptionTermLength(cmd, helper), '--verbose'.length);
  });

  it('should return length of longest option term with multiple options', function() {
    helper.visibleGlobalOptions = () => [
      { flags: '-v, --verbose' },
      { flags: '--port <number>' },
      { flags: '--long-option-name' }
    ];
    Help.displayWidth = (term) => term.length;
    assert.strictEqual(Help.longestGlobalOptionTermLength(cmd, helper), '--long-option-name'.length);
  });

  it('should handle styled option terms', function() {
    helper.visibleGlobalOptions = () => [{ flags: '--verbose' }];
    helper.styleOptionTerm = (term) => `\x1B[1m${term}\x1B[0m`; // bold styling
    Help.displayWidth = (term) => term.replace(/\x1B\[\d+m/g, '').length; // strip ANSI codes
    assert.strictEqual(Help.longestGlobalOptionTermLength(cmd, helper), '--verbose'.length);
  });

  it('should handle multi-byte characters in option terms', function() {
    helper.visibleGlobalOptions = () => [{ flags: '--日本語' }];
    Help.displayWidth = (term) => {
      // Simple implementation that counts Unicode characters
      // (real implementation might handle full width characters differently)
      return term.length;
    };
    assert.strictEqual(Help.longestGlobalOptionTermLength(cmd, helper), '--日本語'.length);
  });
});
