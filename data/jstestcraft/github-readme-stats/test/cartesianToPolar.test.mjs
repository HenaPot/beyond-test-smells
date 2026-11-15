// Import the necessary modules and functions
const assert = require('assert');
const path = require('path');
const calculatePolarCoordinates = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

describe('calculatePolarCoordinates', function () {
  
  // Test valid inputs and typical usage scenarios
  it('should correctly calculate radius and angle for positive coordinates', function () {
    const result = calculatePolarCoordinates(0, 0, 3, 4);
    assert.strictEqual(result.radius, 5);
    assert.strictEqual(result.angleInDegrees, 53.13010235415599);
  });

  it('should handle negative coordinates', function () {
    const result = calculatePolarCoordinates(0, 0, -3, -4);
    assert.strictEqual(result.radius, 5);
    assert.strictEqual(result.angleInDegrees, 233.13010235415598);
  });

  // Test boundary and edge cases
  it('should return 0 radius and undefined angle for identical points', function () {
    const result = calculatePolarCoordinates(1, 1, 1, 1);
    assert.strictEqual(result.radius, 0);
    assert.strictEqual(result.angleInDegrees, 0);
  });

  it('should handle points along positive x-axis', function () {
    const result = calculatePolarCoordinates(0, 0, 5, 0);
    assert.strictEqual(result.radius, 5);
    assert.strictEqual(result.angleInDegrees, 0);
  });

  it('should handle points along negative x-axis', function () {
    const result = calculatePolarCoordinates(0, 0, -5, 0);
    assert.strictEqual(result.radius, 5);
    assert.strictEqual(result.angleInDegrees, 180);
  });

  it('should handle points along positive y-axis', function () {
    const result = calculatePolarCoordinates(0, 0, 0, 5);
    assert.strictEqual(result.radius, 5);
    assert.strictEqual(result.angleInDegrees, 90);
  });

  it('should handle points along negative y-axis', function () {
    const result = calculatePolarCoordinates(0, 0, 0, -5);
    assert.strictEqual(result.radius, 5);
    assert.strictEqual(result.angleInDegrees, 270);
  });

  // Test invalid inputs
  it('should return NaN for non-numeric inputs', function () {
    const result = calculatePolarCoordinates('a', 'b', 'c', 'd');
    assert.ok(isNaN(result.radius));
    assert.ok(isNaN(result.angleInDegrees));
  });

  it('should handle undefined inputs gracefully', function () {
    const result = calculatePolarCoordinates(undefined, undefined, undefined, undefined);
    assert.ok(isNaN(result.radius));
    assert.ok(isNaN(result.angleInDegrees));
  });

  it('should handle null inputs gracefully', function () {
    const result = calculatePolarCoordinates(null, null, null, null);
    assert.ok(isNaN(result.radius));
    assert.ok(isNaN(result.angleInDegrees));
  });

  // Test error scenarios
  it('should handle NaN inputs without throwing', function () {
    const result = calculatePolarCoordinates(NaN, NaN, NaN, NaN);
    assert.ok(isNaN(result.radius));
    assert.ok(isNaN(result.angleInDegrees));
  });
});