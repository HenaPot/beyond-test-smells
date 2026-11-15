// Import the required modules
const assert = require('assert');
const calculateLanguageScore = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

describe('calculateLanguageScore', () => {

  it('should return a base score of 300 when totalLangs is 0', () => {
    const result = calculateLanguageScore(0);
    assert.strictEqual(result, 300);
  });

  it('should calculate correct score for positive totalLangs', () => {
    const result = calculateLanguageScore(4);
    assert.strictEqual(result, 350); // 300 + Math.round(4 / 2) * 25 = 350
  });

  it('should handle large numbers correctly', () => {
    const result = calculateLanguageScore(1000);
    assert.strictEqual(result, 13025); // 300 + Math.round(1000/2)*25 = 13025
  });

  it('should handle negative numbers by flooring to zero additional score', () => {
    const result = calculateLanguageScore(-10);
    assert.strictEqual(result, 300); // Negative rounds to 0 and adds nothing
  });

  it('should handle non-integer numbers by rounding them correctly', () => {
    const result = calculateLanguageScore(2.6);
    assert.strictEqual(result, 325); // 300 + Math.round(2.6 / 2) * 25 = 325
  });

  it('should return NaN for NaN input', () => {
    const result = calculateLanguageScore(NaN);
    assert.ok(isNaN(result), 'Expected NaN result');
  });

  it('should handle Infinity and return a score', () => {
    // This might overflow but let's see the behavior
    const result = calculateLanguageScore(Infinity);
    assert.ok(result > 300, 'Should return more than base score for large input');
  });

  it('should handle -Infinity and return the base score', () => {
    const result = calculateLanguageScore(-Infinity);
    assert.strictEqual(result, 300, 'Should return the base score for negative infinity');
  });

  it('should throw an error for non-numeric string input', () => {
    assert.throws(() => calculateLanguageScore('abc'), {
      name: 'TypeError',
      message: /^Cannot convert/
    });
  });

  it('should handle null as input and return the base score', () => {
    const result = calculateLanguageScore(null);
    assert.strictEqual(result, 300, 'Should return the base score for null input');
  });

  it('should handle undefined as input and return the base score', () => {
    const result = calculateLanguageScore(undefined);
    assert.strictEqual(result, 300, 'Should return the base score for undefined input');
  });

});