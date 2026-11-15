// Import the required modules
const assert = require('assert');
const path = require('path');
const namespaceToName = require('/UT/dataset/yo/lib/utils/namespace.js');

// Define the test suite for the namespaceToName function
describe('namespaceToName', function () {

    // Test with a valid namespace with colon separator
    it('should return the first part of the namespace when a colon is present', function () {
        const result = namespaceToName('prefix:name');
        assert.strictEqual(result, 'prefix');
    });

    // Test with a namespace without colon
    it('should return the entire namespace if no colon is present', function () {
        const result = namespaceToName('nonamespace');
        assert.strictEqual(result, 'nonamespace');
    });

    // Test with a namespace that is an empty string
    it('should return an empty string when the namespace is an empty string', function () {
        const result = namespaceToName('');
        assert.strictEqual(result, '');
    });

    // Test with null input
    it('should throw a TypeError when the input is null', function () {
        assert.throws(() => {
            namespaceToName(null);
        }, TypeError);
    });

    // Test with undefined input
    it('should throw a TypeError when the input is undefined', function () {
        assert.throws(() => {
            namespaceToName(undefined);
        }, TypeError);
    });

    // Test with numeric input
    it('should throw a TypeError when the input is a number', function () {
        assert.throws(() => {
            namespaceToName(12345);
        }, TypeError);
    });

    // Test with object input
    it('should throw a TypeError when the input is an object', function () {
        assert.throws(() => {
            namespaceToName({});
        }, TypeError);
    });

    // Test with array input
    it('should throw a TypeError when the input is an array', function () {
        assert.throws(() => {
            namespaceToName([]);
        }, TypeError);
    });

    // Test with multiple colons in the namespace
    it('should return the first part before the first colon when multiple colons are present', function () {
        const result = namespaceToName('a:b:c:d');
        assert.strictEqual(result, 'a');
    });

    // Test with special characters in the namespace
    it('should handle special characters in the namespace correctly', function () {
        const result = namespaceToName('prefix:na!@#$%^&*()me');
        assert.strictEqual(result, 'prefix');
    });
});