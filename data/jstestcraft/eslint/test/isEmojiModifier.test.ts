// Import the function to be tested
const isEmojiModifier = require('/UT/dataset/eslint/lib/rules/utils/unicode/is-emoji-modifier.js');
const assert = require('assert');

// Mocha test suite
describe('isEmojiModifier', function() {
    // Test valid emoji modifier codes
    it('should return true for valid emoji modifier codes', function() {
        assert.strictEqual(isEmojiModifier(0x1f3fb), true);
        assert.strictEqual(isEmojiModifier(0x1f3fc), true);
        assert.strictEqual(isEmojiModifier(0x1f3fd), true);
        assert.strictEqual(isEmojiModifier(0x1f3fe), true);
        assert.strictEqual(isEmojiModifier(0x1f3ff), true);
    });

    // Test invalid emoji modifier codes
    it('should return false for codes outside the range of emoji modifiers', function() {
        assert.strictEqual(isEmojiModifier(0x1f3fa), false);
        assert.strictEqual(isEmojiModifier(0x1f400), false);
    });

    // Test boundary conditions
    it('should return false for codes just outside the valid range', function() {
        assert.strictEqual(isEmojiModifier(0x1f3fa), false);
        assert.strictEqual(isEmojiModifier(0x1f400), false);
    });

    // Test with non-numeric inputs
    it('should return false for non-numeric inputs or incorrect data types', function() {
        assert.strictEqual(isEmojiModifier('0x1f3fb'), false);
        assert.strictEqual(isEmojiModifier(null), false);
        assert.strictEqual(isEmojiModifier(undefined), false);
        assert.strictEqual(isEmojiModifier(NaN), false);
        assert.strictEqual(isEmojiModifier({}), false);
        assert.strictEqual(isEmojiModifier([]), false);
    });

    // Test with extreme boundary values
    it('should return false for extreme numeric values', function() {
        assert.strictEqual(isEmojiModifier(Number.MAX_SAFE_INTEGER), false);
        assert.strictEqual(isEmojiModifier(Number.MIN_SAFE_INTEGER), false);
        assert.strictEqual(isEmojiModifier(Infinity), false);
        assert.strictEqual(isEmojiModifier(-Infinity), false);
    });

    // Test with zero and negative numbers
    it('should return false for zero, negative numbers, and large negative numbers', function() {
        assert.strictEqual(isEmojiModifier(0), false);
        assert.strictEqual(isEmojiModifier(-1), false);
        assert.strictEqual(isEmojiModifier(-0x1f3fb), false);
    });

    // Test with boundary on non-integers
    it('should return false for non-integer numbers', function() {
        assert.strictEqual(isEmojiModifier(0x1f3fb + 0.5), false);
        assert.strictEqual(isEmojiModifier(0x1f3fc - 0.5), false);
    });
});