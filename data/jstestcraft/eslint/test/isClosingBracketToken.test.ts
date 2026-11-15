// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isClosingBracketToken } = require(path.resolve('/UT/dataset/eslint/lib/rules/utils/ast-utils.js'));

// Mocha test suite for isClosingBracketToken function
describe('isClosingBracketToken', function() {

    // Test case for valid closing bracket token
    it('should return true for a token with value "]" and type "Punctuator"', function() {
        const token = { value: ']', type: 'Punctuator' };
        const result = isClosingBracketToken(token);
        assert.strictEqual(result, true);
    });

    // Test case for non-closing bracket token with different value
    it('should return false for a token with value ")" and type "Punctuator"', function() {
        const token = { value: ')', type: 'Punctuator' };
        const result = isClosingBracketToken(token);
        assert.strictEqual(result, false);
    });

    // Test case for non-closing bracket token with different type
    it('should return false for a token with value "]" and type "Other"', function() {
        const token = { value: ']', type: 'Other' };
        const result = isClosingBracketToken(token);
        assert.strictEqual(result, false);
    });

    // Test case for non-closing bracket token with both value and type different
    it('should return false for a token with value ")" and type "Other"', function() {
        const token = { value: ')', type: 'Other' };
        const result = isClosingBracketToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Test with null input
    it('should return false for null token', function() {
        const result = isClosingBracketToken(null);
        assert.strictEqual(result, false);
    });

    // Edge case: Test with undefined input
    it('should return false for undefined token', function() {
        const result = isClosingBracketToken(undefined);
        assert.strictEqual(result, false);
    });

    // Edge case: Test with empty object
    it('should return false for an empty object', function() {
        const token = {};
        const result = isClosingBracketToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Test with object missing 'value'
    it('should return false for an object missing "value" property', function() {
        const token = { type: 'Punctuator' };
        const result = isClosingBracketToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Test with object missing 'type'
    it('should return false for an object missing "type" property', function() {
        const token = { value: ']' };
        const result = isClosingBracketToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Test with incorrect data types
    it('should return false for non-object input types', function() {
        assert.strictEqual(isClosingBracketToken(42), false);
        assert.strictEqual(isClosingBracketToken('string'), false);
        assert.strictEqual(isClosingBracketToken(true), false);
        assert.strictEqual(isClosingBracketToken([]), false);
    });

    // Edge case: Test with extra properties in token
    it('should return true for a valid token with extra properties', function() {
        const token = { value: ']', type: 'Punctuator', extra: 'extra' };
        const result = isClosingBracketToken(token);
        assert.strictEqual(result, true);
    });
});