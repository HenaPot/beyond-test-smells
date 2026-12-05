const assert = require('assert');
const commander = require('commander');
const { Help } = commander;

describe('Help.prototype.styleOptionDescription', () => {
  let helpInstance;

  beforeEach(() => {
    helpInstance = new Help();
  });

  it('should delegate to styleDescriptionText with same input', () => {
    // Mock styleDescriptionText to verify it's called correctly
    const originalStyleDescriptionText = helpInstance.styleDescriptionText;
    let calledWith = null;
    
    helpInstance.styleDescriptionText = (str) => {
      calledWith = str;
      return 'styled ' + str;
    };

    const input = 'test description';
    const result = helpInstance.styleOptionDescription(input);

    assert.strictEqual(calledWith, input);
    assert.strictEqual(result, 'styled ' + input);

    // Restore original method
    helpInstance.styleDescriptionText = originalStyleDescriptionText;
  });

  it('should handle empty string', () => {
    const result = helpInstance.styleOptionDescription('');
    assert.strictEqual(result, helpInstance.styleDescriptionText(''));
  });

  it('should handle non-string inputs by converting to string', () => {
    const testCases = [
      { input: 123, expected: '123' },
      { input: true, expected: 'true' },
      { input: null, expected: 'null' },
      { input: undefined, expected: 'undefined' },
      { input: {}, expected: '[object Object]' }
    ];

    testCases.forEach(({ input, expected }) => {
      const result = helpInstance.styleOptionDescription(input);
      assert.strictEqual(
        result,
        helpInstance.styleDescriptionText(expected),
        `Failed for input type: ${typeof input}`
      );
    });
  });

  it('should preserve the original behavior when styleDescriptionText is not modified', () => {
    const input = 'standard description';
    const result = helpInstance.styleOptionDescription(input);
    assert.strictEqual(result, helpInstance.styleDescriptionText(input));
  });
});
