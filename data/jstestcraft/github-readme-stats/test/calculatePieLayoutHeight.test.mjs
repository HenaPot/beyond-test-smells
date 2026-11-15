// Importing the assert module from Node.js
const assert = require('assert');

// Importing the function to be tested using CommonJS require
const calculateScore = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

describe('calculateScore', function() {
  
  it('should return 300 when totalLangs is 0', function() {
    const totalLangs = 0;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 300);
  });

  it('should return 325 when totalLangs is 1', function() {
    const totalLangs = 1;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 325);
  });

  it('should return 350 when totalLangs is 2', function() {
    const totalLangs = 2;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 350);
  });

  it('should return 350 when totalLangs is 3', function() {
    const totalLangs = 3;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 350);
  });

  it('should handle negative numbers correctly', function() {
    const totalLangs = -1;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 275);
  });

  it('should handle large numbers correctly', function() {
    const totalLangs = 10000;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 127300);
  });

  it('should handle floating-point numbers gracefully', function() {
    const totalLangs = 1.5;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 350); // Math.round(1.5) is 2
  });

  it('should handle NaN correctly', function() {
    const totalLangs = NaN;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 300);
  });

  it('should handle Infinity correctly', function() {
    const totalLangs = Infinity;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, Infinity);
  });

  it('should handle -Infinity correctly', function() {
    const totalLangs = -Infinity;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 300);
  });

  it('should handle null as input', function() {
    const totalLangs = null;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 300);
  });

  it('should handle undefined as input', function() {
    const totalLangs = undefined;
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 300);
  });

  it('should handle empty string as input', function() {
    const totalLangs = '';
    const result = calculateScore(totalLangs);
    assert.strictEqual(result, 300);
  });

  it('should handle non-numeric string as input', function() {
    const totalLangs = 'abc';
    assert.throws(() => {
      calculateScore(totalLangs);
    }, /Invalid input/);
  });

  it('should handle valid string number as input', function() {
    const totalLangs = '4';
    const result = calculateScore(Number(totalLangs));
    assert.strictEqual(result, 350);
  });

});