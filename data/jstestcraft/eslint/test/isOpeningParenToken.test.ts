// Import the function to be tested using CommonJS
const assert = require('assert');
const { isOpeningParenToken } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');

describe('isOpeningParenToken', function() {
    
    it('should return true for a token with value "(" and type "Punctuator"', function() {
        const token = { value: "(", type: "Punctuator" };
        assert.strictEqual(isOpeningParenToken(token), true);
    });

    it('should return false for a token with value other than "("', function() {
        const token = { value: ")", type: "Punctuator" };
        assert.strictEqual(isOpeningParenToken(token), false);
    });

    it('should return false for a token with type other than "Punctuator"', function() {
        const token = { value: "(", type: "Keyword" };
        assert.strictEqual(isOpeningParenToken(token), false);
    });

    it('should return false for a token with value "(" but incorrect type', function() {
        const token = { value: "(", type: "Identifier" };
        assert.strictEqual(isOpeningParenToken(token), false);
    });

    it('should return false for an empty token object', function() {
        const token = {};
        assert.strictEqual(isOpeningParenToken(token), false);
    });

    it('should handle null input gracefully', function() {
        assert.strictEqual(isOpeningParenToken(null), false);
    });

    it('should handle undefined input gracefully', function() {
        assert.strictEqual(isOpeningParenToken(undefined), false);
    });

    it('should handle token with additional properties gracefully', function() {
        const token = { value: "(", type: "Punctuator", extra: "extra" };
        assert.strictEqual(isOpeningParenToken(token), true);
    });

    it('should return false for token with NaN properties', function() {
        const token = { value: NaN, type: NaN };
        assert.strictEqual(isOpeningParenToken(token), false);
    });

    it('should return false for token with non-string value or type', function() {
        const tokenNumeric = { value: 1, type: "Punctuator" };
        const tokenBoolean = { value: "(", type: true };
        assert.strictEqual(isOpeningParenToken(tokenNumeric), false);
        assert.strictEqual(isOpeningParenToken(tokenBoolean), false);
    });

    it('should not throw error on missing value or type properties', function() {
        const tokenMissingValue = { type: "Punctuator" };
        const tokenMissingType = { value: "(" };
        assert.strictEqual(isOpeningParenToken(tokenMissingValue), false);
        assert.strictEqual(isOpeningParenToken(tokenMissingType), false);
    });

});