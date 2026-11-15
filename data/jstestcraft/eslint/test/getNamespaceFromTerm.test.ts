// Import the `assert` module for assertions
const assert = require('assert');

// Import the function to be tested
const { getNamespaceFromTerm } = require('/UT/dataset/eslint/lib/shared/naming.js');

// Mock the NAMESPACE_REGEX for testing purposes
const NAMESPACE_REGEX = /^(.*?):/;

describe('getNamespaceFromTerm', function() {

    // Test with a valid term containing a namespace
    it('should return the namespace when term contains a namespace', function() {
        const term = 'namespace:term';
        const expectedNamespace = 'namespace:';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with a term containing no namespace
    it('should return an empty string when term contains no namespace', function() {
        const term = 'term';
        const expectedNamespace = '';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with an empty string
    it('should return an empty string for an empty term', function() {
        const term = '';
        const expectedNamespace = '';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with a null input
    it('should return an empty string when term is null', function() {
        const term = null;
        const expectedNamespace = '';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with an undefined input
    it('should return an empty string when term is undefined', function() {
        const term = undefined;
        const expectedNamespace = '';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with a number input
    it('should return an empty string when term is a number', function() {
        const term = 123;
        const expectedNamespace = '';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with a term having multiple colons
    it('should return the first namespace when term has multiple namespaces', function() {
        const term = 'first:second:term';
        const expectedNamespace = 'first:';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with a special characters
    it('should return the namespace with special characters', function() {
        const term = '@special:term';
        const expectedNamespace = '@special:';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with leading and trailing spaces
    it('should trim spaces and return the namespace', function() {
        const term = '  spaced:term  ';
        const expectedNamespace = 'spaced:';
        assert.strictEqual(getNamespaceFromTerm(term.trim()), expectedNamespace);
    });

    // Test with a namespace only
    it('should return the namespace when term is just a namespace', function() {
        const term = 'namespace:';
        const expectedNamespace = 'namespace:';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with a term beginning with a colon
    it('should return an empty string when term starts with a colon', function() {
        const term = ':term';
        const expectedNamespace = '';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });

    // Test with a very long string
    it('should handle a very long term gracefully', function() {
        const term = 'a'.repeat(10000) + ':term';
        const expectedNamespace = 'a'.repeat(10000) + ':';
        assert.strictEqual(getNamespaceFromTerm(term), expectedNamespace);
    });
});