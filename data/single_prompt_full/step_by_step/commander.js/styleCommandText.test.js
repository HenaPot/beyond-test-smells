const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.styleCommandText', function() {
  let help;

  before(function() {
    help = new Help();
  });

  it('should return the input string unchanged for normal text', function() {
    const input = 'normal command text';
    const result = help.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should return empty string when input is empty', function() {
    const input = '';
    const result = help.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should preserve special characters', function() {
    const input = 'command --option <value> [optional]';
    const result = help.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should preserve Unicode and emoji characters', function() {
    const input = 'command 📝 --emoji 🚀';
    const result = help.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should handle long strings without modification', function() {
    const input = 'a'.repeat(1000);
    const result = help.styleCommandText(input);
    assert.strictEqual(result, input);
  });

  it('should throw when input is not a string (null)', function() {
    assert.throws(() => {
      help.styleCommandText(null);
    });
  });

  it('should throw when input is not a string (undefined)', function() {
    assert.throws(() => {
      help.styleCommandText(undefined);
    });
  });

  it('should throw when input is not a string (object)', function() {
    assert.throws(() => {
      help.styleCommandText({ foo: 'bar' });
    });
  });

  it('should handle object with toString method by calling it', function() {
    const obj = {
      toString: () => 'string representation'
    };
    const result = help.styleCommandText(obj);
    assert.strictEqual(result, 'string representation');
  });
});
