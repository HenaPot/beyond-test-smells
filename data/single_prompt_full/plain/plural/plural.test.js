const assert = require('assert');
const plural = require('plural');

describe('plural', function() {
  it('should return singular form when count is 1', function() {
    assert.strictEqual(plural('apple', 1), 'apple');
    assert.strictEqual(plural('person', 1), 'person');
    assert.strictEqual(plural('child', 1), 'child');
  });

  it('should return plural form when count is not 1', function() {
    assert.strictEqual(plural('apple', 2), 'apples');
    assert.strictEqual(plural('person', 0), 'persons');
    assert.strictEqual(plural('child', 5), 'children');
  });

  it('should handle undefined count by returning plural form', function() {
    assert.strictEqual(plural('apple'), 'apples');
    assert.strictEqual(plural('box'), 'boxs'); // This shows default behavior when no rule matches
  });

  it('should follow special pluralization rules', function() {
    // Test some known irregular plurals
    assert.strictEqual(plural('child', 2), 'children');
    assert.strictEqual(plural('person', 2), 'people');
    assert.strictEqual(plural('mouse', 2), 'mice');
    assert.strictEqual(plural('goose', 2), 'geese');
  });

  it('should handle words ending with s/x/z/ch/sh by adding "es"', function() {
    assert.strictEqual(plural('box', 2), 'boxes');
    assert.strictEqual(plural('bus', 2), 'buses');
    assert.strictEqual(plural('quiz', 2), 'quizzes');
    assert.strictEqual(plural('wish', 2), 'wishes');
    assert.strictEqual(plural('watch', 2), 'watches');
  });

  it('should handle words ending with "y"', function() {
    assert.strictEqual(plural('city', 2), 'cities');
    assert.strictEqual(plural('baby', 2), 'babies');
    assert.strictEqual(plural('day', 2), 'days'); // vowel before y
  });

  it('should return the same word for uncountable nouns', function() {
    assert.strictEqual(plural('sheep', 2), 'sheep');
    assert.strictEqual(plural('fish', 2), 'fish');
    assert.strictEqual(plural('series', 2), 'series');
  });

  it('should default to adding "s" when no rule matches', function() {
    assert.strictEqual(plural('unknownword', 2), 'unknownwords');
    assert.strictEqual(plural('test', 2), 'tests');
  });
});
