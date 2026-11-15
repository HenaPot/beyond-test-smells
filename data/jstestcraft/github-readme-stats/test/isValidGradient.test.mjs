// Import necessary modules
const assert = require('assert');
const { isValidHexColor } = require('/UT/dataset/github-readme-stats/src/common/utils.js');

// Function to be tested
function hasValidColors(colors) {
  return (
    colors.length > 2 &&
    colors.slice(1).every((color) => isValidHexColor(color))
  );
}

// Test suite for the hasValidColors function
describe('hasValidColors', function() {

  it('should return true for valid colors array with more than 2 elements', function() {
    const colors = ['#ffffff', '#000000', '#123abc'];
    assert.strictEqual(hasValidColors(colors), true);
  });

  it('should return false for colors array with less than 3 elements', function() {
    const colors = ['#ffffff', '#000000'];
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should return false if any color after the first is invalid', function() {
    const colors = ['#ffffff', '#000000', 'invalidColor'];
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should return false for colors array with first element invalid but rest valid', function() {
    const colors = ['invalidColor', '#000000', '#123abc'];
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should handle empty colors array and return false', function() {
    const colors = [];
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should handle null input and return false', function() {
    const colors = null;
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should handle undefined input and return false', function() {
    const colors = undefined;
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should handle array with null/undefined elements and return false', function() {
    const colors = [null, undefined, '#123abc'];
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should handle mixed type input and return false', function() {
    const colors = [123, '#123abc', []];
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should handle very long arrays with valid colors', function() {
    const colors = new Array(1000).fill('#000000');
    colors[0] = '#ffffff';
    assert.strictEqual(hasValidColors(colors), true);
  });

  it('should handle very long arrays with an invalid color', function() {
    const colors = new Array(1000).fill('#123abc');
    colors[500] = 'invalidColor';
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should handle minimal valid hex color code', function() {
    const colors = ['#000000', '#fff'];
    assert.strictEqual(hasValidColors(colors), false);
  });

  it('should handle non-string inputs as colors', function() {
    const colors = [true, false, {}];
    assert.strictEqual(hasValidColors(colors), false);
  });

});