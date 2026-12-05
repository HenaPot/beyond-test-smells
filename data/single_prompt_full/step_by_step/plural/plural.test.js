const assert = require('assert');
const plural = require('plural');

describe('plural', function() {
  describe('singular cases (num=1)', function() {
    it('should return same word when num=1', function() {
      assert.strictEqual(plural('apple', 1), 'apple');
    });

    it('should handle irregular singulars', function() {
      assert.strictEqual(plural('child', 1), 'child');
    });
  });

  describe('regular plural cases', function() {
    it('should add "s" by default', function() {
      assert.strictEqual(plural('apple', 2), 'apples');
    });

    it('should pluralize when num=0', function() {
      assert.strictEqual(plural('apple', 0), 'apples');
    });

    it('should pluralize with undefined num', function() {
      assert.strictEqual(plural('apple'), 'apples');
    });
  });

  describe('irregular plural rules', function() {
    it('should handle "child"→"children"', function() {
      assert.strictEqual(plural('child', 2), 'children');
    });

    it('should handle "person"→"people"', function() {
      assert.strictEqual(plural('person', 2), 'people');
    });
  });

  describe('regex pattern rules', function() {
    it('should handle words ending with "y"', function() {
      assert.strictEqual(plural('berry', 2), 'berries');
      assert.strictEqual(plural('toy', 2), 'toys'); // vowel before y
    });

    it('should handle words ending with "s", "x", "z", "ch", "sh"', function() {
      assert.strictEqual(plural('box', 2), 'boxes');
      assert.strictEqual(plural('bus', 2), 'buses');
    });
  });

  describe('function transformation rules', function() {
    it('should apply function transformations', function() {
      // Assuming there's a rule that handles "ox" → "oxen"
      assert.strictEqual(plural('ox', 2), 'oxen');
    });
  });

  describe('edge cases', function() {
    it('should handle empty string', function() {
      assert.strictEqual(plural('', 1), '');
      assert.strictEqual(plural('', 2), 's'); // default behavior
    });

    it('should throw on non-string word input', function() {
      assert.throws(() => plural(123, 1), TypeError);
    });

    it('should handle words not in rules (default "s")', function() {
      assert.strictEqual(plural('unknownword', 2), 'unknownwords');
    });
  });
});
