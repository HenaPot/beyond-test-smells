// Import the function to test
const assert = require('assert');
const path = require('path');
const { isClosingBraceToken } = require(path.join('/UT/dataset/eslint/lib/rules/utils/ast-utils.js'));

// Mocha test suite
describe('isClosingBraceToken', function() {
    // Test for a valid closing brace token
    it('should return true for a token representing a closing brace }', function() {
        const token = { value: '}', type: 'Punctuator' };
        assert.strictEqual(isClosingBraceToken(token), true);
    });

    // Test for incorrect value
    it('should return false for a token with value other than }', function() {
        const token = { value: ')', type: 'Punctuator' };
        assert.strictEqual(isClosingBraceToken(token), false);
    });

    // Test for incorrect type
    it('should return false for a token with type other than Punctuator', function() {
        const token = { value: '}', type: 'Identifier' };
        assert.strictEqual(isClosingBraceToken(token), false);
    });

    // Test for token with both incorrect value and type
    it('should return false for a token with value other than } and type other than Punctuator', function() {
        const token = { value: ')', type: 'Identifier' };
        assert.strictEqual(isClosingBraceToken(token), false);
    });

    // Test for undefined token
    it('should return false when token is undefined', function() {
        assert.strictEqual(isClosingBraceToken(undefined), false);
    });

    // Test for null token
    it('should return false when token is null', function() {
        assert.strictEqual(isClosingBraceToken(null), false);
    });

    // Test for token with missing value property
    it('should return false when token is missing the value property', function() {
        const token = { type: 'Punctuator' };
        assert.strictEqual(isClosingBraceToken(token), false);
    });

    // Test for token with missing type property
    it('should return false when token is missing the type property', function() {
        const token = { value: '}' };
        assert.strictEqual(isClosingBraceToken(token), false);
    });

    // Test for token with empty string value
    it('should return false when token value is an empty string', function() {
        const token = { value: '', type: 'Punctuator' };
        assert.strictEqual(isClosingBraceToken(token), false);
    });

    // Test for token with empty string type
    it('should return false when token type is an empty string', function() {
        const token = { value: '}', type: '' };
        assert.strictEqual(isClosingBraceToken(token), false);
    });

    // Test for token with incorrect data types
    it('should return false when token properties have incorrect data types', function() {
        const token = { value: 123, type: 456 };
        assert.strictEqual(isClosingBraceToken(token), false);
    });
});