// Import necessary modules
const assert = require('assert');
const getLongestLanguageName = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

describe('getLongestLanguageName', function() {
  it('should return the language with the longest name', function() {
    const input = [
      { name: 'JavaScript', size: 10, color: 'yellow' },
      { name: 'Python', size: 20, color: 'blue' },
      { name: 'TypeScript', size: 15, color: 'green' }
    ];
    const expected = { name: 'JavaScript', size: 10, color: 'yellow' };

    const result = getLongestLanguageName(input);
    
    assert.deepStrictEqual(result, expected);
  });

  it('should return an empty object for an empty input array', function() {
    const input = [];
    const expected = { name: '', size: 0, color: '' };

    const result = getLongestLanguageName(input);
    
    assert.deepStrictEqual(result, expected);
  });

  it('should handle null and undefined inputs gracefully', function() {
    const expected = { name: '', size: 0, color: '' };

    assert.deepStrictEqual(getLongestLanguageName(null), expected);
    assert.deepStrictEqual(getLongestLanguageName(undefined), expected);
  });

  it('should handle input with only one language', function() {
    const input = [{ name: 'Go', size: 30, color: 'silver' }];
    const expected = { name: 'Go', size: 30, color: 'silver' };

    const result = getLongestLanguageName(input);
    
    assert.deepStrictEqual(result, expected);
  });

  it('should handle languages with non-string names', function() {
    const input = [
      { name: 12345, size: 10, color: 'red' },
      { name: 'Ruby', size: 5, color: 'pink' }
    ];
    const expected = { name: 12345, size: 10, color: 'red' };

    const result = getLongestLanguageName(input);
    
    assert.deepStrictEqual(result, expected);
  });

  it('should handle array with duplicate longest names', function() {
    const input = [
      { name: 'Java', size: 30, color: 'red' },
      { name: 'Java', size: 10, color: 'blue' }
    ];
    const expected = { name: 'Java', size: 30, color: 'red' };

    const result = getLongestLanguageName(input);
    
    assert.deepStrictEqual(result, expected);
  });

  it('should not fail when a language object has no name property', function() {
    const input = [
      { size: 10, color: 'red' },
      { name: 'Python', size: 5, color: 'blue' }
    ];
    const expected = { name: 'Python', size: 5, color: 'blue' };

    const result = getLongestLanguageName(input);
    
    assert.deepStrictEqual(result, expected);
  });

  it('should handle edge case of very long names', function() {
    const longName = 'a'.repeat(1000);
    const input = [
      { name: longName, size: 1, color: 'rainbow' },
      { name: 'C', size: 2, color: 'green' }
    ];
    const expected = { name: longName, size: 1, color: 'rainbow' };

    const result = getLongestLanguageName(input);
    
    assert.deepStrictEqual(result, expected);
  });
});