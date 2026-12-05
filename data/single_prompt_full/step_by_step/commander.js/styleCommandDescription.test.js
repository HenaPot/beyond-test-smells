const assert = require('assert');
const commander = require('commander');
const { describe, it } = require('mocha');

describe('Help.prototype.styleCommandDescription', () => {
  // Create a mock Help instance for testing
  const createMockHelp = () => {
    const mock = new commander.Help();
    // Mock styleDescriptionText to test the pass-through behavior
    mock.styleDescriptionText = (str) => `styled:${str}`;
    return mock;
  };

  it('should style a normal command description', () => {
    const help = createMockHelp();
    const input = 'Test command description';
    const result = help.styleCommandDescription(input);
    assert.strictEqual(result, `styled:${input}`);
  });

  it('should handle empty string input', () => {
    const help = createMockHelp();
    const input = '';
    const result = help.styleCommandDescription(input);
    assert.strictEqual(result, 'styled:');
  });

  it('should throw for null input', () => {
    const help = createMockHelp();
    assert.throws(
      () => help.styleCommandDescription(null),
      /^TypeError: (Cannot read property 'replace' of null|str.replace is not a function)$/
    );
  });

  it('should throw for undefined input', () => {
    const help = createMockHelp();
    assert.throws(
      () => help.styleCommandDescription(undefined),
      /^TypeError: (Cannot read property 'replace' of undefined|str.replace is not a function)$/
    );
  });

  it('should throw for non-string input', () => {
    const help = createMockHelp();
    assert.throws(
      () => help.styleCommandDescription(123),
      /^TypeError: str.replace is not a function$/
    );
  });

  it('should properly pass through to styleDescriptionText', () => {
    const help = createMockHelp();
    const spy = assert.spy(help, 'styleDescriptionText');
    const input = 'test';
    help.styleCommandDescription(input);
    assert.strictEqual(spy.callCount, 1);
    assert.strictEqual(spy.firstCall.args[0], input);
    spy.restore();
  });
});
