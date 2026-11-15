const assert = require('assert');
const path = require('path');

// Assuming the function is exported from the specified path
const convertToDegrees = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

describe('convertToDegrees', function() {
  
  it('should convert radians to degrees correctly for positive values', function() {
    const result = convertToDegrees(Math.PI / 2);
    assert.strictEqual(result, 90);
  });

  it('should convert radians to degrees correctly for negative values', function() {
    const result = convertToDegrees(-Math.PI / 2);
    assert.strictEqual(result, -90);
  });

  it('should handle zero radians', function() {
    const result = convertToDegrees(0);
    assert.strictEqual(result, 0);
  });

  it('should handle very small radian values', function() {
    const result = convertToDegrees(1e-10);
    assert.strictEqual(result, 1e-10 * (180.0 / Math.PI)); // Approximate check
  });

  it('should handle very large radian values', function() {
    const result = convertToDegrees(1e10);
    assert.strictEqual(result, 1e10 * (180.0 / Math.PI)); // Approximate check
  });

  it('should handle NaN input', function() {
    const result = convertToDegrees(NaN);
    assert.ok(isNaN(result));
  });

  it('should handle null input', function() {
    const result = convertToDegrees(null);
    assert.strictEqual(result, 0 / (Math.PI / 180.0)); // Same as converting 0
  });

  it('should handle undefined input', function() {
    const result = convertToDegrees(undefined);
    assert.ok(isNaN(result));
  });

  it('should handle Infinity input', function() {
    const result = convertToDegrees(Infinity);
    assert.strictEqual(result, Infinity);
  });

  it('should handle -Infinity input', function() {
    const result = convertToDegrees(-Infinity);
    assert.strictEqual(result, -Infinity);
  });

  it('should handle non-number input like string', function() {
    assert.throws(() => convertToDegrees("string"), {
      name: 'TypeError'
    });
  });

  it('should handle boolean input', function() {
    assert.throws(() => convertToDegrees(true), {
      name: 'TypeError'
    });
    assert.throws(() => convertToDegrees(false), {
      name: 'TypeError'
    });
  });

  it('should handle object input', function() {
    assert.throws(() => convertToDegrees({}), {
      name: 'TypeError'
    });
  });

  it('should handle array input', function() {
    assert.throws(() => convertToDegrees([]), {
      name: 'TypeError'
    });
  });

});