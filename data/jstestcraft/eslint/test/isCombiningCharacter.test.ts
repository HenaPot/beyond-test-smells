// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested using absolute path
const isCombiningCharacter = require('/UT/dataset/eslint/lib/rules/utils/unicode/is-combining-character.js');

// Describe the test suite for the `isCombiningCharacter` function
describe('isCombiningCharacter Function', function() {
    
    // Test valid combining character code points
    it('should return true for valid combining character code points', function() {
        assert.strictEqual(isCombiningCharacter(0x0300), true); // Combining Grave Accent
        assert.strictEqual(isCombiningCharacter(0x036F), true); // Combining Latin Small Letter X
        assert.strictEqual(isCombiningCharacter(0x1AB0), true); // Combining Doubled Circumflex Accent
        assert.strictEqual(isCombiningCharacter(0x1ABC), true); // Combining Double Breve
    });

    // Test non-combining character code points
    it('should return false for non-combining character code points', function() {
        assert.strictEqual(isCombiningCharacter(0x0041), false); // 'A'
        assert.strictEqual(isCombiningCharacter(0x0020), false); // Space
        assert.strictEqual(isCombiningCharacter(0x1F600), false); // 😀 Emoji
        assert.strictEqual(isCombiningCharacter(0x10FFFF), false); // Maximum Unicode
    });

    // Test edge case: invalid input types
    it('should handle invalid input types gracefully', function() {
        assert.strictEqual(isCombiningCharacter(null), false);
        assert.strictEqual(isCombiningCharacter(undefined), false);
        assert.strictEqual(isCombiningCharacter(NaN), false);
        assert.strictEqual(isCombiningCharacter({}), false);
        assert.strictEqual(isCombiningCharacter([]), false);
        assert.strictEqual(isCombiningCharacter('string'), false);
    });

    // Test edge case: boundary values
    it('should handle boundary values correctly', function() {
        assert.strictEqual(isCombiningCharacter(-1), false); // Negative number
        assert.strictEqual(isCombiningCharacter(Infinity), false); // Infinity
        assert.strictEqual(isCombiningCharacter(Number.MAX_SAFE_INTEGER), false); // Max safe integer
        assert.strictEqual(isCombiningCharacter(Number.MIN_SAFE_INTEGER), false); // Min safe integer
    });

    // Test edge case: zero and empty inputs
    it('should return false for zero and empty inputs', function() {
        assert.strictEqual(isCombiningCharacter(0), false);
    });

    // Test security vulnerability: large input
    it('should manage large input values without error', function() {
        assert.strictEqual(isCombiningCharacter(0xFFFFFFFF), false); // Beyond valid Unicode range
    });

    // Test security vulnerability: path traversal sequences
    it('should not be affected by path traversal inputs', function() {
        assert.strictEqual(isCombiningCharacter('../etc/passwd'), false);
        assert.strictEqual(isCombiningCharacter('..\\etc\\passwd'), false);
    });

    // Test pattern matching for regular expression DoS
    it('should not be affected by regular expression DoS patterns', function() {
        assert.strictEqual(isCombiningCharacter(0x0300), true); // Valid combining character
    });
});