const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.styleSubcommandText', function() {
  let help;

  beforeEach(function() {
    help = new Help();
  });

  it('should return regular string unchanged', function() {
    const input = 'test command';
    const result = help.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should return empty string unchanged', function() {
    const input = '';
    const result = help.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle strings with special characters', function() {
    const input = 'command --flag="value"';
    const result = help.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle Unicode characters', function() {
    const input = 'カスタムコマンド';
    const result = help.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle long strings', function() {
    const input = 'a'.repeat(1000);
    const result = help.styleSubcommandText(input);
    assert.strictEqual(result, input);
  });

  it('should return non-string inputs coerced to string', function() {
    const input = 123;
    const result = help.styleSubcommandText(input);
    assert.strictEqual(result, String(input));
  });

  it('should handle null/undefined as empty string', function() {
    assert.strictEqual(help.styleSubcommandText(null), 'null');
    assert.strictEqual(help.styleSubcommandText(undefined), 'undefined');
  });
});
