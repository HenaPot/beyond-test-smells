// Import required modules
const assert = require('assert');

// Import the function to be tested (assuming it's exported as a default function)
const getCircumference = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

// Mocha test suite
describe('getCircumference', function() {
  
  // Test case for valid radius
  it('should return the correct circumference for a valid radius', function() {
    const radius = 5;
    const expected = 2 * Math.PI * radius;
    const result = getCircumference(radius);
    assert.strictEqual(result, expected);
  });

  // Test case for zero radius
  it('should return 0 for a radius of 0', function() {
    const radius = 0;
    const expected = 0;
    const result = getCircumference(radius);
    assert.strictEqual(result, expected);
  });

  // Test case for negative radius
  it('should handle negative radius values', function() {
    const radius = -5;
    const expected = 2 * Math.PI * radius;
    const result = getCircumference(radius);
    assert.strictEqual(result, expected);
  });

  // Test case for non-numeric radius
  it('should throw an error for non-numeric radius', function() {
    assert.throws(() => {
      getCircumference('a');
    }, {
      name: 'TypeError',
      message: 'Radius must be a number'
    });
  });

  // Test case for undefined radius
  it('should throw an error for undefined radius', function() {
    assert.throws(() => {
      getCircumference(undefined);
    }, {
      name: 'TypeError',
      message: 'Radius must be a number'
    });
  });

  // Test case for null radius
  it('should throw an error for null radius', function() {
    assert.throws(() => {
      getCircumference(null);
    }, {
      name: 'TypeError',
      message: 'Radius must be a number'
    });
  });

  // Test case for NaN radius
  it('should throw an error for NaN radius', function() {
    assert.throws(() => {
      getCircumference(NaN);
    }, {
      name: 'TypeError',
      message: 'Radius must be a number'
    });
  });

  // Test case for very large radius
  it('should correctly handle very large radius values', function() {
    const radius = 1e+20;
    const expected = 2 * Math.PI * radius;
    const result = getCircumference(radius);
    assert.strictEqual(result, expected);
  });

  // Test case for very small (positive) radius
  it('should correctly handle very small positive radius values', function() {
    const radius = 1e-10;
    const expected = 2 * Math.PI * radius;
    const result = getCircumference(radius);
    assert.strictEqual(result, expected);
  });

  // Test case for Infinity radius
  it('should return Infinity for a radius of Infinity', function() {
    const radius = Infinity;
    const expected = Infinity;
    const result = getCircumference(radius);
    assert.strictEqual(result, expected);
  });

  // Test case for negative Infinity radius
  it('should return negative Infinity for a radius of negative Infinity', function() {
    const radius = -Infinity;
    const expected = -Infinity;
    const result = getCircumference(radius);
    assert.strictEqual(result, expected);
  });

});