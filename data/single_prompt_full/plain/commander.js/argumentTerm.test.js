const assert = require('assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('commander.Help.prototype.argumentTerm', () => {
  it('should return the name of the argument', () => {
    // Create a mock argument object with a name method
    const mockArgument = {
      name: () => 'test-argument'
    };

    // Create an instance of commander.Help
    const help = new commander.Help();

    // Call the method and assert the result
    const result = help.argumentTerm(mockArgument);
    assert.strictEqual(result, 'test-argument');
  });

  it('should return empty string when argument name is empty', () => {
    // Create a mock argument object with empty name
    const mockArgument = {
      name: () => ''
    };

    const help = new commander.Help();
    const result = help.argumentTerm(mockArgument);
    assert.strictEqual(result, '');
  });

  it('should handle argument with special characters in name', () => {
    const mockArgument = {
      name: () => 'arg@special!chars'
    };

    const help = new commander.Help();
    const result = help.argumentTerm(mockArgument);
    assert.strictEqual(result, 'arg@special!chars');
  });
});
