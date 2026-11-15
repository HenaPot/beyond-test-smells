const assert = require('assert');
const calculateHeight = require('/UT/dataset/github-readme-stats/src/cards/top-languages-card.js');

describe('calculateHeight', function() {
  const COMPACT_LAYOUT_BASE_HEIGHT = 50; // Assuming a base height for illustration

  it('should return the correct height for 0 languages', function() {
    const result = calculateHeight(0);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(0 / 2) * 25);
  });

  it('should return the correct height for 1 language', function() {
    const result = calculateHeight(1);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(1 / 2) * 25);
  });

  it('should return the correct height for 2 languages', function() {
    const result = calculateHeight(2);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(2 / 2) * 25);
  });

  it('should return the correct height for a large number of languages', function() {
    const largeNumber = 1000;
    const result = calculateHeight(largeNumber);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(largeNumber / 2) * 25);
  });

  it('should handle negative language counts gracefully', function() {
    const result = calculateHeight(-1);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(-1 / 2) * 25);
  });

  it('should handle null input gracefully', function() {
    const result = calculateHeight(null);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(0 / 2) * 25);
  });

  it('should handle undefined input gracefully', function() {
    const result = calculateHeight(undefined);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(0 / 2) * 25);
  });

  it('should handle non-numeric input gracefully', function() {
    const result = calculateHeight('a');
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(0 / 2) * 25);
  });

  it('should handle floating-point numbers gracefully', function() {
    const result = calculateHeight(2.5);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(2.5 / 2) * 25);
  });

  it('should handle Infinity as input', function() {
    const result = calculateHeight(Infinity);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(Infinity / 2) * 25);
  });

  it('should handle -Infinity as input', function() {
    const result = calculateHeight(-Infinity);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(-Infinity / 2) * 25);
  });

  it('should handle NaN as input', function() {
    const result = calculateHeight(NaN);
    assert.strictEqual(result, COMPACT_LAYOUT_BASE_HEIGHT + Math.round(0 / 2) * 25);
  });
});