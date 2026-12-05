const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.optionTerm', function() {
  let help;

  beforeEach(function() {
    help = new commander.Help();
  });

  it('should return flags property from option object', function() {
    const option = { flags: '--verbose' };
    const result = help.optionTerm(option);
    assert.strictEqual(result, '--verbose');
  });

  it('should return undefined when option has no flags property', function() {
    const option = {};
    const result = help.optionTerm(option);
    assert.strictEqual(result, undefined);
  });

  it('should return undefined when flags property is null', function() {
    const option = { flags: null };
    const result = help.optionTerm(option);
    assert.strictEqual(result, null);
  });

  it('should return undefined when option is null', function() {
    const result = help.optionTerm(null);
    assert.strictEqual(result, undefined);
  });

  it('should return undefined when option is undefined', function() {
    const result = help.optionTerm(undefined);
    assert.strictEqual(result, undefined);
  });

  it('should return undefined when option is a primitive', function() {
    const result = help.optionTerm(42);
    assert.strictEqual(result, undefined);
  });
});
