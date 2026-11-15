// Import necessary modules
const assert = require('assert');
const isRegionalIndicatorSymbol = require('/UT/dataset/eslint/lib/rules/utils/unicode/is-regional-indicator-symbol');

describe('isRegionalIndicatorSymbol', function() {

    // Test valid regional indicator symbols
    it('should return true for valid regional indicator symbols', function() {
        assert.strictEqual(isRegionalIndicatorSymbol(0x1f1e6), true); // Minimum boundary
        assert.strictEqual(isRegionalIndicatorSymbol(0x1f1ff), true); // Maximum boundary
    });

    // Test values inside the range
    it('should return true for values inside the regional indicator symbol range', function() {
        assert.strictEqual(isRegionalIndicatorSymbol(0x1f1e7), true);
        assert.strictEqual(isRegionalIndicatorSymbol(0x1f1fe), true);
    });

    // Test values outside the range
    it('should return false for values less than the regional indicator symbol range', function() {
        assert.strictEqual(isRegionalIndicatorSymbol(0x1f1e5), false); // Just below the minimum
    });

    it('should return false for values greater than the regional indicator symbol range', function() {
        assert.strictEqual(isRegionalIndicatorSymbol(0x1f200), false); // Just above the maximum
    });

    // Test with non-number inputs
    it('should return false for non-number inputs', function() {
        assert.strictEqual(isRegionalIndicatorSymbol('0x1f1e6'), false); // String input
        assert.strictEqual(isRegionalIndicatorSymbol(null), false);
        assert.strictEqual(isRegionalIndicatorSymbol(undefined), false);
        assert.strictEqual(isRegionalIndicatorSymbol(NaN), false);
        assert.strictEqual(isRegionalIndicatorSymbol({}), false); // Object input
        assert.strictEqual(isRegionalIndicatorSymbol([]), false); // Array input
        assert.strictEqual(isRegionalIndicatorSymbol(function() {}), false); // Function input
    });

    // Test with extreme number values
    it('should return false for extreme number values', function() {
        assert.strictEqual(isRegionalIndicatorSymbol(Number.MAX_SAFE_INTEGER), false);
        assert.strictEqual(isRegionalIndicatorSymbol(Number.MIN_SAFE_INTEGER), false);
        assert.strictEqual(isRegionalIndicatorSymbol(Infinity), false);
        assert.strictEqual(isRegionalIndicatorSymbol(-Infinity), false);
    });

    // Test with zero and negative numbers
    it('should return false for zero and negative numbers', function() {
        assert.strictEqual(isRegionalIndicatorSymbol(0), false);
        assert.strictEqual(isRegionalIndicatorSymbol(-1), false);
        assert.strictEqual(isRegionalIndicatorSymbol(-0x1f1e6), false);
    });

    // Edge case: non-integer numbers
    it('should return false for non-integer numbers', function() {
        assert.strictEqual(isRegionalIndicatorSymbol(0.5), false);
        assert.strictEqual(isRegionalIndicatorSymbol(0x1f1e6 + 0.1), false);
    });
});