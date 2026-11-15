const assert = require('assert');
const path = require('path');

// Assume the function is exported from the module at the provided path
const escapeHtml = require('/UT/dataset/github-readme-stats/src/common/utils.js');

describe('escapeHtml', function () {
    // Test cases for normal inputs
    it('should escape special characters', function () {
        assert.strictEqual(escapeHtml('<div>'), '&#60;div&#62;');
        assert.strictEqual(escapeHtml('&'), '&#38;');
        assert.strictEqual(escapeHtml('Hello World!'), 'Hello World!');
    });

    // Test cases for edge cases
    it('should handle empty string input', function () {
        assert.strictEqual(escapeHtml(''), '');
    });
    
    it('should handle strings with no special characters', function () {
        assert.strictEqual(escapeHtml('abc123'), 'abc123');
    });

    // Test cases for special characters
    it('should escape all unicode characters in specified range', function () {
        assert.strictEqual(escapeHtml('\u00A0'), '&#160;');
        assert.strictEqual(escapeHtml('\u9999'), '&#39321;');
    });

    // Test cases for potential error scenarios
    it('should return empty string for undefined input', function () {
        assert.strictEqual(escapeHtml(undefined), '');
    });

    it('should return empty string for null input', function () {
        assert.strictEqual(escapeHtml(null), '');
    });

    // Test cases for handling prohibited characters
    it('should remove prohibited characters like backspace', function () {
        assert.strictEqual(escapeHtml('abc\u0008def'), 'abcdef');
    });

    // Test cases to verify handling of incorrect data types
    it('should handle numeric input by converting to string', function () {
        assert.strictEqual(escapeHtml(123), '123');
    });

    it('should handle non-string inputs gracefully', function () {
        assert.strictEqual(escapeHtml({ key: 'value' }), '[object Object]');
        assert.strictEqual(escapeHtml([]), '');
    });

    // Test cases for boundary conditions
    it('should handle very large strings', function () {
        const largeString = '<'.repeat(10000);
        const expectedOutput = '&#60;'.repeat(10000);
        assert.strictEqual(escapeHtml(largeString), expectedOutput);
    });

    // Test for denial of service (DoS)
    it('should not hang or crash with extremely large input', function () {
        const largeInput = 'a'.repeat(1000000);
        const result = escapeHtml(largeInput);
        assert.strictEqual(result.length, largeInput.length);
    });

    // Test for integer overflow/underflow
    it('should not cause integer overflow with high char codes', function () {
        const highCharCodeString = String.fromCharCode(0x7FFF);
        const result = escapeHtml(highCharCodeString);
        assert.strictEqual(result, `&#${0x7FFF};`);
    });
});