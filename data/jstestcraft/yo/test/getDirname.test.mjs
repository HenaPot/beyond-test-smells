// Import necessary modules
const assert = require('assert');
const path = require('path');
const { fileURLToPath } = require('url');

// Import the function to test from the specified path
// Assuming it's exported as a named export, if default, use `require` and access with `.default`
const fileUrlToPath = require('/UT/dataset/yo/lib/utils/node-shims.js');

// Define the Mocha test suite
describe('fileUrlToPath', function() {
    // Test with a valid file URL
    it('should return the directory name for a valid file URL', function() {
        const fileUrl = 'file:///path/to/file.js';
        const expectedDirName = path.dirname(fileURLToPath(fileUrl));
        const result = fileUrlToPath(fileUrl);
        assert.strictEqual(result, expectedDirName);
    });

    // Test with a valid file URL pointing to a directory
    it('should return the directory name for a valid directory URL', function() {
        const dirUrl = 'file:///path/to/';
        const expectedDirName = path.dirname(fileURLToPath(dirUrl));
        const result = fileUrlToPath(dirUrl);
        assert.strictEqual(result, expectedDirName);
    });

    // Edge case: Test with an empty string
    it('should throw an error for an empty string input', function() {
        const invalidInput = '';
        assert.throws(() => fileUrlToPath(invalidInput), {
            name: 'TypeError',
            message: 'The argument must be of type string. Received type undefined'
        });
    });

    // Edge case: Test with null
    it('should throw an error when input is null', function() {
        const invalidInput = null;
        assert.throws(() => fileUrlToPath(invalidInput), {
            name: 'TypeError',
            message: 'The argument must be of type string. Received null'
        });
    });

    // Edge case: Test with undefined
    it('should throw an error when input is undefined', function() {
        const invalidInput = undefined;
        assert.throws(() => fileUrlToPath(invalidInput), {
            name: 'TypeError',
            message: 'The argument must be of type string. Received undefined'
        });
    });

    // Edge case: Test with a non-string input (e.g., number)
    it('should throw an error for non-string input', function() {
        const invalidInput = 123;
        assert.throws(() => fileUrlToPath(invalidInput), {
            name: 'TypeError',
            message: 'The argument must be of type string. Received type number'
        });
    });

    // Test with an invalid URL
    it('should throw an error for an invalid URL', function() {
        const invalidUrl = 'htp://wrongurl';
        assert.throws(() => fileUrlToPath(invalidUrl), {
            name: 'TypeError',
            message: 'Invalid URL'
        });
    });

    // Test with a relative path URL
    it('should throw an error for a relative path URL', function() {
        const relativeUrl = '/path/to/file.js';
        assert.throws(() => fileUrlToPath(relativeUrl), {
            name: 'TypeError',
            message: 'Invalid URL'
        });
    });

    // Test with a very large URL
    it('should handle very large URLs without crashing', function() {
        const largeUrl = 'file://' + '/'.repeat(10000) + 'file.js';
        assert.doesNotThrow(() => fileUrlToPath(largeUrl));
    });

    // Test with a URL containing special characters
    it('should correctly handle URLs with special characters', function() {
        const specialCharUrl = 'file:///path/to/%E2%9C%94%20file.js';
        const expectedDirName = path.dirname(fileURLToPath(specialCharUrl));
        const result = fileUrlToPath(specialCharUrl);
        assert.strictEqual(result, expectedDirName);
    });
});