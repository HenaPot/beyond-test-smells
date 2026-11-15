// Import the required modules using CommonJS syntax
const assert = require('assert');
const { plural } = require('/UT/dataset/plural/index.js');

// Mocking the `type` function and `rules` array
function type(value) {
  if (value instanceof RegExp) return 'RegExp';
  if (typeof value === 'function') return 'Function';
  if (typeof value === 'string') return 'String';
  return typeof value;
}

const rules = [
  [/^ox$/i, 'oxen'],
  [/^(mouse|louse)$/i, (word) => word.replace(/ouse$/, 'ice')],
  ['goose', 'geese']
];

describe('plural', function() {

  before(function() {
    // Mocking global variables (if needed)
    global.rules = rules;
  });

  after(function() {
    // Cleaning up global variables
    delete global.rules;
  });

  describe('Basic functionality', function() {
    it('should return plural version of known irregular words', function() {
      assert.strictEqual(plural('ox', 2), 'oxen');
      assert.strictEqual(plural('mouse', 3), 'mice');
      assert.strictEqual(plural('goose', 4), 'geese');
    });

    it('should return plural version of regular words by appending "s"', function() {
      assert.strictEqual(plural('cat', 2), 'cats');
      assert.strictEqual(plural('dog', 3), 'dogs');
    });

    it('should return the word itself for singular instances', function() {
      assert.strictEqual(plural('cat', 1), 'cat');
      assert.strictEqual(plural('dog', 1), 'dog');
    });
  });

  describe('Edge cases', function() {
    it('should handle undefined num gracefully', function() {
      assert.strictEqual(plural('ox', undefined), 'oxen');
      assert.strictEqual(plural('cat', undefined), 'cats');
    });

    it('should handle num as 0 or negative numbers', function() {
      assert.strictEqual(plural('mouse', 0), 'mice');
      assert.strictEqual(plural('dog', -1), 'dogs');
    });

    it('should handle very large numbers', function() {
      assert.strictEqual(plural('goose', 1000), 'geese');
      assert.strictEqual(plural('cat', Number.MAX_SAFE_INTEGER), 'cats');
    });

    it('should handle non-integer numeric inputs', function() {
      assert.strictEqual(plural('goose', 1.5), 'geese');
      assert.strictEqual(plural('cat', 2.3), 'cats');
    });

    it('should handle incorrect data types for num', function() {
      assert.strictEqual(plural('dog', '2'), 'dogs');
      assert.strictEqual(plural('goose', null), 'geese');
      assert.strictEqual(plural('cat', NaN), 'cats');
    });

    it('should handle empty strings', function() {
      assert.strictEqual(plural('', 2), 's');
    });
  });

  describe('Error handling', function() {
    it('should return word + "s" if no rule is matched and num !== 1', function() {
      assert.strictEqual(plural('unknown', 5), 'unknowns');
    });
  });
});