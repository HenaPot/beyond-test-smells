// Import the function to be tested
const assert = require('assert');
const path = require('path');
const getGraphemeCount = require('/UT/dataset/eslint/lib/shared/string-utils.js');

// Define the test suite
describe('getGraphemeCount', function () {
    // Test basic functionality with ASCII input
    it('should return the length of ASCII strings', function () {
        const input = 'hello';
        const result = getGraphemeCount(input);
        assert.strictEqual(result, input.length);
    });

    // Test basic functionality with non-ASCII input
    it('should return the correct grapheme count for non-ASCII strings', function () {
        const input = '👩‍👩‍👦‍👦'; // Family emoji
        const result = getGraphemeCount(input);
        assert.strictEqual(result, 1); // This is a single grapheme
    });

    // Test with mixed ASCII and non-ASCII input
    it('should return the correct grapheme count for mixed strings', function () {
        const input = 'hello👨‍👩‍👧‍👦world';
        const result = getGraphemeCount(input);
        assert.strictEqual(result, 12); // 5 ASCII + 1 grapheme + 5 ASCII
    });

    // Edge case: empty string
    it('should return 0 for an empty string', function () {
        const input = '';
        const result = getGraphemeCount(input);
        assert.strictEqual(result, 0);
    });

    // Edge case: null input
    it('should handle null input by throwing an error', function () {
        assert.throws(() => {
            getGraphemeCount(null);
        }, {
            name: 'TypeError',
            message: 'Cannot read properties of null (reading \'test\')'
        });
    });

    // Edge case: undefined input
    it('should handle undefined input by throwing an error', function () {
        assert.throws(() => {
            getGraphemeCount(undefined);
        }, {
            name: 'TypeError',
            message: 'Cannot read properties of undefined (reading \'test\')'
        });
    });

    // Edge case: numerical input
    it('should handle numerical input by throwing an error', function () {
        assert.throws(() => {
            getGraphemeCount(123);
        }, {
            name: 'TypeError',
            message: 'value is not a string'
        });
    });

    // Test with large input to check for performance or DoS issues
    it('should handle very large input strings efficiently', function () {
        const input = 'a'.repeat(1000000); // 1 million characters
        const result = getGraphemeCount(input);
        assert.strictEqual(result, 1000000);
    });

    // Test with complex unicode sequences
    it('should correctly count graphemes in complex unicode sequences', function () {
        const input = 'áö'; // 'a' with acute accent and 'o' with diaeresis
        const result = getGraphemeCount(input);
        assert.strictEqual(result, 2);
    });

    // Test with an input that might cause ReDoS
    it('should handle potentially problematic regex inputs gracefully', function () {
        const input = 'a'.repeat(10) + '\u0300'; // Base letter followed by a combining grave accent
        const result = getGraphemeCount(input);
        assert.strictEqual(result, 11);
    });
});