const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.styleArgumentText', function() {
  let help;

  beforeEach(function() {
    help = new Help();
  });

  it('should return the input string unchanged', function() {
    const input = '--verbose';
    const result = help.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should return an empty string when input is empty', function() {
    const input = '';
    const result = help.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should handle strings with special characters', function() {
    const input = '--file=<path>';
    const result = help.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should handle strings with spaces', function() {
    const input = '--path <file path>';
    const result = help.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should handle strings with newlines', function() {
    const input = '--multi\nline';
    const result = help.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should throw when input is not a string', function() {
    assert.throws(() => help.styleArgumentText(null));
    assert.throws(() => help.styleArgumentText(undefined));
    assert.throws(() => help.styleArgumentText(123));
    assert.throws(() => help.styleArgumentText({}));
  });
});
