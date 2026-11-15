const assert = require('assert');
const calculateValue = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

describe('Top Languages Card Functionality', function() {

  it('should return the correct value for a valid number of total languages', function() {
    const result = calculateValue(5);
    assert.strictEqual(result, 285, 'Expected output did not match for input 5');
  });

  it('should handle zero total languages correctly', function() {
    const result = calculateValue(0);
    assert.strictEqual(result, 85, 'Expected output did not match for input 0');
  });

  it('should handle negative total languages correctly', function() {
    const result = calculateValue(-1);
    assert.strictEqual(result, 45, 'Expected output did not match for input -1');
  });

  it('should handle large total languages correctly', function() {
    const result = calculateValue(100);
    assert.strictEqual(result, 4245, 'Expected output did not match for input 100');
  });

  it('should handle non-integer total languages by flooring the value', function() {
    const result = calculateValue(5.75);
    assert.strictEqual(result, 285, 'Expected output did not match for input 5.75');
  });

  it('should throw an error when total languages is not a number', function() {
    assert.throws(() => {
      calculateValue('five');
    }, TypeError, 'Expected TypeError for input "five"');

    assert.throws(() => {
      calculateValue(null);
    }, TypeError, 'Expected TypeError for input null');

    assert.throws(() => {
      calculateValue(undefined);
    }, TypeError, 'Expected TypeError for input undefined');
  });

  it('should return Infinity for a very large total languages value', function() {
    const result = calculateValue(Number.MAX_VALUE);
    assert.strictEqual(result, Infinity, 'Expected output did not match for input Number.MAX_VALUE');
  });

  it('should handle NaN input correctly', function() {
    assert.throws(() => {
      calculateValue(NaN);
    }, TypeError, 'Expected TypeError for input NaN');
  });

  it('should handle Infinity input correctly', function() {
    const result = calculateValue(Infinity);
    assert.strictEqual(result, Infinity, 'Expected output did not match for input Infinity');
  });

  it('should handle -Infinity input correctly', function() {
    const result = calculateValue(-Infinity);
    assert.strictEqual(result, 45, 'Expected output did not match for input -Infinity');
  });

});