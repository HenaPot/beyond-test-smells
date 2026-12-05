const assert = require('assert');
const commander = require('commander');

describe('commander.Help.styleSubcommandDescription', function() {
  let helpInstance;

  beforeEach(function() {
    // Create a new instance of Help before each test
    const command = new commander.Command();
    helpInstance = new commander.Help();
  });

  it('should call styleDescriptionText with the input string', function() {
    const input = 'test description';
    let calledWith = null;
    
    // Stub styleDescriptionText to track calls
    helpInstance.styleDescriptionText = (str) => {
      calledWith = str;
      return str;
    };

    const result = helpInstance.styleSubcommandDescription(input);
    
    assert.strictEqual(calledWith, input);
    assert.strictEqual(result, input);
  });

  it('should return the styled description text', function() {
    const input = 'another description';
    const expected = 'styled: another description';
    
    // Stub styleDescriptionText to return modified string
    helpInstance.styleDescriptionText = (str) => `styled: ${str}`;

    const result = helpInstance.styleSubcommandDescription(input);
    
    assert.strictEqual(result, expected);
  });

  it('should handle empty string input', function() {
    const input = '';
    const expected = '';
    
    helpInstance.styleDescriptionText = (str) => str;

    const result = helpInstance.styleSubcommandDescription(input);
    
    assert.strictEqual(result, expected);
  });

  it('should preserve the return value from styleDescriptionText', function() {
    const input = 'special description';
    const expected = { formatted: true, text: 'special description' };
    
    // Stub styleDescriptionText to return an object
    helpInstance.styleDescriptionText = (str) => ({ formatted: true, text: str });

    const result = helpInstance.styleSubcommandDescription(input);
    
    assert.deepStrictEqual(result, expected);
  });
});
