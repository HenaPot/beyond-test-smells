const assert = require('assert');
const commander = require('commander');
const Help = commander.Help;

describe('Help.prototype.styleOptionTerm', function() {
  let helpInstance;

  beforeEach(function() {
    helpInstance = new Help();
    // Mock styleOptionText to isolate tests for styleOptionTerm
    helpInstance.styleOptionText = function(str) {
      return `styled:${str}`;
    };
  });

  it('should delegate to styleOptionText with the same input', function() {
    const input = '--example';
    const result = helpInstance.styleOptionTerm(input);
    assert.strictEqual(result, `styled:${input}`);
  });

  it('should handle empty string', function() {
    const input = '';
    const result = helpInstance.styleOptionTerm(input);
    assert.strictEqual(result, `styled:${input}`);
  });

  it('should pass through numbers by converting them to strings', function() {
    const input = 123;
    const result = helpInstance.styleOptionTerm(input);
    assert.strictEqual(result, `styled:${input}`);
  });

  it('should handle null input by converting to string', function() {
    const input = null;
    const result = helpInstance.styleOptionTerm(input);
    assert.strictEqual(result, 'styled:null');
  });

  it('should handle undefined input by converting to string', function() {
    const input = undefined;
    const result = helpInstance.styleOptionTerm(input);
    assert.strictEqual(result, 'styled:undefined');
  });

  it('should handle objects by converting them to strings', function() {
    const input = { key: 'value' };
    const result = helpInstance.styleOptionTerm(input);
    assert.strictEqual(result, `styled:${input.toString()}`);
  });

  it('should handle special characters in strings', function() {
    const input = '--option=<value>';
    const result = helpInstance.styleOptionTerm(input);
    assert.strictEqual(result, `styled:${input}`);
  });
});
