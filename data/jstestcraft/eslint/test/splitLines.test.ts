// Import the necessary modules for testing
const assert = require('assert');
const path = require('path');

// Import the module to be tested
const SourceCode = require('/UT/dataset/eslint/lib/languages/js/source-code/source-code.js');
// Import utility functions if necessary
const astUtils = require('/UT/dataset/eslint/lib/languages/js/utils/ast-utils.js');

// Mocha test suite
describe('SourceCode.splitLines', function() {

    // Test case for normal input
    it('should split text into lines based on linebreaks', function() {
        const input = "Line1\nLine2\rLine3\r\nLine4";
        const expected = ["Line1", "Line2", "Line3", "Line4"];
        const result = SourceCode.splitLines(input);
        assert.deepStrictEqual(result, expected);
    });

    // Test case for empty string input
    it('should return an array with a single empty string for empty input', function() {
        const input = "";
        const expected = [""];
        const result = SourceCode.splitLines(input);
        assert.deepStrictEqual(result, expected);
    });

    // Test case for string with no linebreaks
    it('should return an array with the original string if no linebreaks are present', function() {
        const input = "NoLineBreaksHere";
        const expected = ["NoLineBreaksHere"];
        const result = SourceCode.splitLines(input);
        assert.deepStrictEqual(result, expected);
    });

    // Test case for null input
    it('should throw a TypeError if the input is null', function() {
        assert.throws(() => SourceCode.splitLines(null), {
            name: 'TypeError',
            message: 'Cannot read properties of null (reading \'split\')'
        });
    });

    // Test case for undefined input
    it('should throw a TypeError if the input is undefined', function() {
        assert.throws(() => SourceCode.splitLines(undefined), {
            name: 'TypeError',
            message: 'Cannot read properties of undefined (reading \'split\')'
        });
    });

    // Test case for non-string input
    it('should throw a TypeError if input is a non-string object', function() {
        assert.throws(() => SourceCode.splitLines(123), {
            name: 'TypeError',
            message: 'input.split is not a function'
        });
    });

    // Test case for input with only linebreaks
    it('should handle input with only linebreaks correctly', function() {
        const input = "\n\r\n\r";
        const expected = ["", "", "", ""];
        const result = SourceCode.splitLines(input);
        assert.deepStrictEqual(result, expected);
    });

    // Test case for handling very large input
    it('should handle very large input efficiently', function() {
        const largeInput = "Line\n".repeat(1000000); // 1 million lines
        const result = SourceCode.splitLines(largeInput);
        assert.strictEqual(result.length, 1000000);
    });

    // Test case for ReDoS possibility
    it('should not be vulnerable to RegExp DoS attacks', function() {
        const maliciousInput = "a".repeat(1000000) + "\n"; // Large input with potential ReDoS
        const result = SourceCode.splitLines(maliciousInput);
        assert.strictEqual(result.length, 2); // ["aaaa...aaaa", ""]
    });
});