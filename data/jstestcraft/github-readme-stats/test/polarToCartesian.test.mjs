// Mocha Test Suite for the provided function
const assert = require('assert');
const path = require('path');

// Assuming the function is exported from the specified file
// Here we are using require based on CJS module system
const calculateCoordinates = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

// Mock function for degreesToRadians to ensure test isolation
function degreesToRadiansMock(degrees) {
  return degrees * (Math.PI / 180);
}

// We will mock the degreesToRadians function used in the main function
const originalDegreesToRadians = global.degreesToRadians;
global.degreesToRadians = degreesToRadiansMock;

// Test Suite
describe('calculateCoordinates', function() {

  after(function() {
    // Restore the original global function if it was previously defined
    if (originalDegreesToRadians) {
      global.degreesToRadians = originalDegreesToRadians;
    }
  });

  it('should correctly calculate coordinates for basic input', function() {
    const result = calculateCoordinates(0, 0, 1, 0);
    assert.deepStrictEqual(result, { x: 1, y: 0 }, 'Coordinates should be (1, 0)');
  });

  it('should correctly calculate coordinates for angle = 90 degrees', function() {
    const result = calculateCoordinates(0, 0, 1, 90);
    assert.strictEqual(result.x.toFixed(10), '0.0000000000');
    assert.strictEqual(result.y.toFixed(10), '1.0000000000');
  });

  it('should correctly calculate coordinates for negative radius', function() {
    const result = calculateCoordinates(0, 0, -1, 180);
    assert.strictEqual(result.x.toFixed(10), '1.0000000000');
    assert.strictEqual(result.y.toFixed(10), '0.0000000000');
  });

  it('should handle very large radius values', function() {
    const result = calculateCoordinates(0, 0, Number.MAX_SAFE_INTEGER, 45);
    assert.ok(result.x > 0 && result.y > 0, 'Coordinates should be positive for large radius');
  });

  it('should handle edge case for angle = 360 degrees', function() {
    const result = calculateCoordinates(0, 0, 1, 360);
    assert.strictEqual(result.x.toFixed(10), '1.0000000000');
    assert.strictEqual(result.y.toFixed(10), '0.0000000000');
  });

  it('should return center coordinates for zero radius', function() {
    const result = calculateCoordinates(5, 5, 0, 90);
    assert.deepStrictEqual(result, { x: 5, y: 5 }, 'Coordinates should be (5, 5)');
  });

  it('should handle NaN angle input gracefully', function() {
    const result = calculateCoordinates(0, 0, 1, NaN);
    assert.ok(isNaN(result.x) && isNaN(result.y), 'Coordinates should be NaN for NaN angle');
  });

  it('should handle undefined angle input as zero', function() {
    const result = calculateCoordinates(0, 0, 1, undefined);
    assert.deepStrictEqual(result, { x: 1, y: 0 }, 'Coordinates should default to (1, 0)');
  });

  it('should handle null angle input as zero', function() {
    const result = calculateCoordinates(0, 0, 1, null);
    assert.deepStrictEqual(result, { x: 1, y: 0 }, 'Coordinates should default to (1, 0)');
  });

  it('should throw TypeError on non-numeric input for centerX', function() {
    assert.throws(() => calculateCoordinates('a', 0, 1, 0), TypeError, 'Should throw TypeError for non-numeric centerX');
  });

  it('should throw TypeError on non-numeric input for centerY', function() {
    assert.throws(() => calculateCoordinates(0, 'b', 1, 0), TypeError, 'Should throw TypeError for non-numeric centerY');
  });

  it('should throw TypeError on non-numeric input for radius', function() {
    assert.throws(() => calculateCoordinates(0, 0, 'c', 0), TypeError, 'Should throw TypeError for non-numeric radius');
  });

  it('should handle extremely small angles correctly', function() {
    const result = calculateCoordinates(0, 0, 1, 0.0000001);
    assert.ok(result.x > 0 && result.y > 0, 'Coordinates should handle extremely small angles correctly');
  });

  it('should handle extremely large angles correctly', function() {
    const result = calculateCoordinates(0, 0, 1, 720);
    assert.deepStrictEqual(result, { x: 1, y: 0 }, 'Coordinates should wrap around for angles beyond 360');
  });

});