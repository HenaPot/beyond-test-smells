const assert = require('assert');
const parseEmoji = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('parseEmoji', function() {
  
  it('should throw an error if str is not provided', function() {
    assert.throws(() => parseEmoji(), {
      name: 'Error',
      message: '[parseEmoji]: str argument not provided'
    });
  });

  it('should return the same string if no emojis are found', function() {
    const input = "Hello World";
    const result = parseEmoji(input);
    assert.strictEqual(result, input);
  });

  it('should replace valid emojis with their emoji representation', function() {
    // Mocking toEmoji.get function
    const toEmoji = {
      get: (emoji) => {
        const emojis = {
          ':smile:': '😄',
          ':heart:': '❤️'
        };
        return emojis[emoji] || '';
      }
    };
    
    const input = "This is a test :smile: and :heart:";
    const expectedOutput = "This is a test 😄 and ❤️";
    const result = parseEmoji(input);
    assert.strictEqual(result, expectedOutput);
  });

  it('should handle consecutive emojis correctly', function() {
    // Mocking toEmoji.get function
    const toEmoji = {
      get: (emoji) => {
        const emojis = {
          ':smile:': '😄',
          ':heart:': '❤️'
        };
        return emojis[emoji] || '';
      }
    };

    const input = ":smile::heart:";
    const expectedOutput = "😄❤️";
    const result = parseEmoji(input);
    assert.strictEqual(result, expectedOutput);
  });

  it('should replace non-existent emojis with empty string', function() {
    // Mocking toEmoji.get function
    const toEmoji = {
      get: (emoji) => ''
    };

    const input = ":unicorn:";
    const expectedOutput = "";
    const result = parseEmoji(input);
    assert.strictEqual(result, expectedOutput);
  });

  it('should correctly parse a string with edge case inputs', function() {
    // Mocking toEmoji.get function
    const toEmoji = {
      get: (emoji) => {
        return emoji === ':smile:' ? '😄' : '';
      }
    };

    const inputs = [
      { input: '', expected: '' },
      { input: ' ', expected: ' ' },
      { input: '\n', expected: '\n' },
      { input: null, throwError: true },
      { input: undefined, throwError: true }
    ];

    inputs.forEach(({ input, expected, throwError }) => {
      if (throwError) {
        assert.throws(() => parseEmoji(input), Error);
      } else {
        const result = parseEmoji(input);
        assert.strictEqual(result, expected);
      }
    });
  });
});