// Import the function to test
const assert = require('assert');
const { isQuestionDotToken } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Test Suite for isQuestionDotToken
describe('isQuestionDotToken', function() {
    
    // Test for the case where token is a "question dot" token
    it('should return true for a token with value "?." and type "Punctuator"', function() {
        const token = { value: "?.", type: "Punctuator" };
        assert.strictEqual(isQuestionDotToken(token), true);
    });

    // Test for the case where token value is incorrect
    it('should return false for a token with value not equal to "?."', function() {
        const token = { value: "??", type: "Punctuator" };
        assert.strictEqual(isQuestionDotToken(token), false);
    });

    // Test for the case where token type is incorrect
    it('should return false for a token with type not equal to "Punctuator"', function() {
        const token = { value: "?.", type: "Identifier" };
        assert.strictEqual(isQuestionDotToken(token), false);
    });

    // Test for the case where both token value and type are incorrect
    it('should return false for a token with value not equal to "?." and type not equal to "Punctuator"', function() {
        const token = { value: "??", type: "Identifier" };
        assert.strictEqual(isQuestionDotToken(token), false);
    });

    // Edge case for null token
    it('should handle null token gracefully', function() {
        assert.strictEqual(isQuestionDotToken(null), false);
    });

    // Edge case for undefined token
    it('should handle undefined token gracefully', function() {
        assert.strictEqual(isQuestionDotToken(undefined), false);
    });

    // Edge case for token with missing value property
    it('should return false if token does not have a "value" property', function() {
        const token = { type: "Punctuator" };
        assert.strictEqual(isQuestionDotToken(token), false);
    });

    // Edge case for token with missing type property
    it('should return false if token does not have a "type" property', function() {
        const token = { value: "?." };
        assert.strictEqual(isQuestionDotToken(token), false);
    });

    // Test case to check for unexpected token types
    it('should return false for a completely unrelated token object', function() {
        const token = { differentKey: "." };
        assert.strictEqual(isQuestionDotToken(token), false);
    });

    // Test case for large unexpected inputs
    it('should handle large and unexpected additional properties in token', function() {
        const token = { value: "?." , type: "Punctuator", extra: new Array(1000).fill('extra') };
        assert.strictEqual(isQuestionDotToken(token), true);
    });
});