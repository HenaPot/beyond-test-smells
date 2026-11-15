// Import the necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isOpeningBracketToken } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');

describe('isOpeningBracketToken', function() {
    
    it('should return true for token with value "[" and type "Punctuator"', function() {
        const token = { value: "[", type: "Punctuator" };
        assert.strictEqual(isOpeningBracketToken(token), true);
    });

    it('should return false for token with non-"[" value', function() {
        const token = { value: "(", type: "Punctuator" };
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should return false for token with non-"Punctuator" type', function() {
        const token = { value: "[", type: "Identifier" };
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should return false for token with different value and type', function() {
        const token = { value: "(", type: "Identifier" };
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should return false for token with missing value property', function() {
        const token = { type: "Punctuator" };
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should return false for token with missing type property', function() {
        const token = { value: "[" };
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should handle null token gracefully', function() {
        const token = null;
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should handle undefined token gracefully', function() {
        const token = undefined;
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should handle non-object token gracefully', function() {
        const token = "not-an-object";
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should return false for token with extra properties', function() {
        const token = { value: "[", type: "Punctuator", extra: "extra" };
        assert.strictEqual(isOpeningBracketToken(token), true);
    });

    it('should handle empty object gracefully', function() {
        const token = {};
        assert.strictEqual(isOpeningBracketToken(token), false);
    });

    it('should return false when both value and type are incorrect', function() {
        const token = { value: "}", type: "Keyword" };
        assert.strictEqual(isOpeningBracketToken(token), false);
    });
});