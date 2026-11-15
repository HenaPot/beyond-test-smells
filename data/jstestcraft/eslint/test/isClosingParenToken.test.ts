// Import necessary modules for testing
const assert = require('assert');
const path = require('path');

// Import the function to test
const { isClosingParenToken } = require(path.resolve('/UT/dataset/eslint/lib/rules/utils/ast-utils.js'));

// Start of Mocha test suite
describe('isClosingParenToken', function() {

    // Test for a valid closing parenthesis token
    it('should return true for a token with value ")" and type "Punctuator"', function() {
        const token = { value: ")", type: "Punctuator" };
        assert.strictEqual(isClosingParenToken(token), true);
    });

    // Test for a non-closing parenthesis token with a different value
    it('should return false for a token with value "(" and type "Punctuator"', function() {
        const token = { value: "(", type: "Punctuator" };
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test for a non-closing parenthesis token with a different type
    it('should return false for a token with value ")" and type "Identifier"', function() {
        const token = { value: ")", type: "Identifier" };
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test for null input
    it('should return false for null input', function() {
        const token = null;
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test for undefined input
    it('should return false for undefined input', function() {
        let token;
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test for token that is an empty object
    it('should return false for an empty token object', function() {
        const token = {};
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test for token with only value
    it('should return false for a token with only value ")"', function() {
        const token = { value: ")" };
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test for token with only type
    it('should return false for a token with only type "Punctuator"', function() {
        const token = { type: "Punctuator" };
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test for a token with additional properties
    it('should return true for a valid token with additional properties', function() {
        const token = { value: ")", type: "Punctuator", extra: "data" };
        assert.strictEqual(isClosingParenToken(token), true);
    });

    // Test for invalid data type inputs
    it('should return false for an incorrect data type input', function() {
        const token = "invalid";
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test with NaN as input
    it('should return false for NaN as input', function() {
        const token = NaN;
        assert.strictEqual(isClosingParenToken(token), false);
    });

    // Test with empty string as input
    it('should return false for an empty string input', function() {
        const token = "";
        assert.strictEqual(isClosingParenToken(token), false);
    });
});