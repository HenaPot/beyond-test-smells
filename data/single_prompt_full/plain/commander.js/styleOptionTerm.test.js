const assert = require('assert');
const commander = require('commander');

describe('commander.Help.prototype.styleOptionTerm', function() {
  let helpInstance;

  beforeEach(function() {
    // Create a new instance of Help for each test
    const command = new commander.Command('test');
    helpInstance = command.createHelp();
  });

  it('should return the same output as styleOptionText for the same input', function() {
    const input = '--test-option';
    const styledTerm = helpInstance.styleOptionTerm(input);
    const styledText = helpInstance.styleOptionText(input);
    assert.strictEqual(styledTerm, styledText);
  });

  it('should pass through the input string unmodified', function() {
    const input = '--test-option';
    const output = helpInstance.styleOptionTerm(input);
    assert.strictEqual(output, input);
  });

  it('should handle empty string input', function() {
    const input = '';
    const output = helpInstance.styleOptionTerm(input);
    assert.strictEqual(output, input);
  });

  it('should handle special characters in option terms', function() {
    const input = '--test-option-with-special-chars-!@#$%^&*()';
    const output = helpInstance.styleOptionTerm(input);
    assert.strictEqual(output, input);
  });
});
