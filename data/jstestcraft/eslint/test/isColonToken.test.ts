// Import the necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isColonToken } = require(path.resolve('/UT/dataset/eslint/lib/rules/utils/ast-utils.js'));

// Mocha test suite for isColonToken function
describe('isColonToken', function () {

    // Test case for valid colon token
    it('should return true for a token with value ":" and type "Punctuator"', function () {
        const token = { value: ":", type: "Punctuator" };
        assert.strictEqual(isColonToken(token), true);
    });

    // Test case for invalid token value
    it('should return false for a token with value ";" and type "Punctuator"', function () {
        const token = { value: ";", type: "Punctuator" };
        assert.strictEqual(isColonToken(token), false);
    });

    // Test case for invalid token type
    it('should return false for a token with value ":" and type "Identifier"', function () {
        const token = { value: ":", type: "Identifier" };
        assert.strictEqual(isColonToken(token), false);
    });

    // Test case for completely invalid token
    it('should return false for a token with value ";" and type "Identifier"', function () {
        const token = { value: ";", type: "Identifier" };
        assert.strictEqual(isColonToken(token), false);
    });

    // Edge Case: Test with undefined token
    it('should return false when the token is undefined', function () {
        assert.strictEqual(isColonToken(undefined), false);
    });

    // Edge Case: Test with null token
    it('should return false when the token is null', function () {
        assert.strictEqual(isColonToken(null), false);
    });

    // Edge Case: Test with a token missing value property
    it('should return false for a token missing the value property', function () {
        const token = { type: "Punctuator" };
        assert.strictEqual(isColonToken(token), false);
    });

    // Edge Case: Test with a token missing type property
    it('should return false for a token missing the type property', function () {
        const token = { value: ":" };
        assert.strictEqual(isColonToken(token), false);
    });

    // Edge Case: Test with an empty object as token
    it('should return false for an empty token object', function () {
        const token = {};
        assert.strictEqual(isColonToken(token), false);
    });

    // Edge Case: Test with a token with additional irrelevant properties
    it('should return true for a valid token with additional irrelevant properties', function () {
        const token = { value: ":", type: "Punctuator", extra: "data" };
        assert.strictEqual(isColonToken(token), true);
    });

    // Edge Case: Test with incorrect data type for token (string instead of object)
    it('should return false when token is a string', function () {
        assert.strictEqual(isColonToken(":"), false);
    });

    // Edge Case: Test with incorrect data type for token (array instead of object)
    it('should return false when token is an array', function () {
        assert.strictEqual(isColonToken([]), false);
    });

    // Edge Case: Test with incorrect data type for token properties
    it('should return false for a token with non-string properties', function () {
        const token = { value: 42, type: { subType: "Punctuator" } };
        assert.strictEqual(isColonToken(token), false);
    });
});