const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.styleArgumentTerm', function() {
  let helpInstance;

  beforeEach(function() {
    // Create a new Help instance for each test
    helpInstance = new commander.Help();
  });

  it('should return the same result as styleArgumentText for the same input', function() {
    const testCases = [
      '',
      'arg',
      '--option',
      '<required>',
      '[optional]'
    ];

    testCases.forEach((testCase) => {
      const expected = helpInstance.styleArgumentText(testCase);
      const actual = helpInstance.styleArgumentTerm(testCase);
      assert.strictEqual(actual, expected);
    });
  });

  it('should pass through the input string without modification when styleArgumentText does', function() {
    // Mock styleArgumentText to return input as-is for this test
    const originalStyleArgumentText = helpInstance.styleArgumentText;
    helpInstance.styleArgumentText = (str) => str;

    const input = 'test-argument';
    const result = helpInstance.styleArgumentTerm(input);
    assert.strictEqual(result, input);

    // Restore original implementation
    helpInstance.styleArgumentText = originalStyleArgumentText;
  });

  it('should apply any transformations that styleArgumentText would apply', function() {
    // Mock styleArgumentText to add prefix/suffix for this test
    const originalStyleArgumentText = helpInstance.styleArgumentText;
    helpInstance.styleArgumentText = (str) => `[${str}]`;

    const input = 'arg';
    const expected = '[arg]';
    const result = helpInstance.styleArgumentTerm(input);
    assert.strictEqual(result, expected);

    // Restore original implementation
    helpInstance.styleArgumentText = originalStyleArgumentText;
  });
});
