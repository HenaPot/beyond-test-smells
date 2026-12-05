const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.styleArgumentText', function() {
  let helpInstance;

  beforeEach(function() {
    helpInstance = new commander.Help();
  });

  it('should return the input string unchanged', function() {
    const input = 'test argument';
    const result = helpInstance.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should return empty string when input is empty', function() {
    const input = '';
    const result = helpInstance.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should handle special characters without modification', function() {
    const input = '--flag=<value> [optional]';
    const result = helpInstance.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should handle whitespace-only strings', function() {
    const input = '   \t\n';
    const result = helpInstance.styleArgumentText(input);
    assert.strictEqual(result, input);
  });

  it('should return the same reference for identical inputs', function() {
    const input = 'same string';
    const result1 = helpInstance.styleArgumentText(input);
    const result2 = helpInstance.styleArgumentText(input);
    assert.strictEqual(result1, result2);
  });
});
