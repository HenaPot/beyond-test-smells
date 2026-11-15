// Import the function to be tested using CommonJS require as per the module system requirement
const assert = require('assert');
const path = require('path');
const { isSemicolonToken } = require(path.resolve('/UT/dataset/eslint/lib/rules/utils/ast-utils.js'));

// Describe the test suite for the isSemicolonToken function
describe('isSemicolonToken', function () {

    // Test case for input that is actually a semicolon token
    it('should return true for a token with value ";" and type "Punctuator"', function () {
        const token = { value: ";", type: "Punctuator" };
        const result = isSemicolonToken(token);
        assert.strictEqual(result, true);
    });

    // Test case for input that is not a semicolon token (different value)
    it('should return false for a token with value other than ";" and type "Punctuator"', function () {
        const token = { value: ",", type: "Punctuator" };
        const result = isSemicolonToken(token);
        assert.strictEqual(result, false);
    });

    // Test case for input that is not a semicolon token (different type)
    it('should return false for a token with value ";" and type other than "Punctuator"', function () {
        const token = { value: ";", type: "Identifier" };
        const result = isSemicolonToken(token);
        assert.strictEqual(result, false);
    });

    // Test case for input that is not a semicolon token (both different value and type)
    it('should return false for a token with value other than ";" and type other than "Punctuator"', function () {
        const token = { value: ",", type: "Identifier" };
        const result = isSemicolonToken(token);
        assert.strictEqual(result, false);
    });

    // Test case: token object is completely different (edge cases)
    it('should return false for undefined token object', function () {
        const result = isSemicolonToken(undefined);
        assert.strictEqual(result, false);
    });

    it('should return false for null token object', function () {
        const result = isSemicolonToken(null);
        assert.strictEqual(result, false);
    });

    it('should return false for a token with missing properties', function () {
        const token = {};
        const result = isSemicolonToken(token);
        assert.strictEqual(result, false);
    });

    // Test case for invalid properties in the token
    it('should return false for token with incorrect property types', function () {
        const token = { value: 123, type: 456 };
        const result = isSemicolonToken(token);
        assert.strictEqual(result, false);
    });

    // Test case for a token with extra properties
    it('should return true for token with extra properties but correct value and type', function () {
        const token = { value: ";", type: "Punctuator", extra: "extra" };
        const result = isSemicolonToken(token);
        assert.strictEqual(result, true);
    });

    // Test case for large/complex tokens
    it('should return false for a large token object with multiple properties', function () {
        const token = {
            value: ";",
            type: "Punctuator",
            prop1: "value",
            prop2: {},
            prop3: [],
            prop4: function() {},
            prop5: true
        };
        const result = isSemicolonToken(token);
        assert.strictEqual(result, true);
    });
});