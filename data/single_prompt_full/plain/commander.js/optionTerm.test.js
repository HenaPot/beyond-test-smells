const assert = require('assert');
const commander = require('commander');
const { Help } = commander;

describe('Help.prototype.optionTerm', function() {
  it('should return the flags when given an option with short and long flags', function() {
    const help = new Help();
    const option = new commander.Option('-s, --short');
    const result = help.optionTerm(option);
    assert.strictEqual(result, '-s, --short');
  });

  it('should return just a short flag when given an option with only short flag', function() {
    const help = new Help();
    const option = new commander.Option('-s');
    const result = help.optionTerm(option);
    assert.strictEqual(result, '-s');
  });

  it('should return just a long flag when given an option with only long flag', function() {
    const help = new Help();
    const option = new commander.Option('--long');
    const result = help.optionTerm(option);
    assert.strictEqual(result, '--long');
  });

  it('should return an empty string when given an option with no flags', function() {
    const help = new Help();
    const option = new commander.Option('');
    const result = help.optionTerm(option);
    assert.strictEqual(result, '');
  });

  it('should return the flags when given an option with flags and description', function() {
    const help = new Help();
    const option = new commander.Option('-v, --verbose', 'output extra information');
    const result = help.optionTerm(option);
    assert.strictEqual(result, '-v, --verbose');
  });
});
