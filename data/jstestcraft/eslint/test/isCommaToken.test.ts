const assert = require('assert');
const { isCommaToken } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('isCommaToken', function() {
    
    it('should return true for a token that is a comma punctuator', function() {
        const token = { value: ',', type: 'Punctuator' };
        assert.strictEqual(isCommaToken(token), true);
    });

    it('should return false for a token that is not a comma punctuator', function() {
        const token = { value: ';', type: 'Punctuator' };
        assert.strictEqual(isCommaToken(token), false);
    });

    it('should return false for a token with different value but correct type', function() {
        const token = { value: '.', type: 'Punctuator' };
        assert.strictEqual(isCommaToken(token), false);
    });

    it('should return false for a token with correct value but different type', function() {
        const token = { value: ',', type: 'Identifier' };
        assert.strictEqual(isCommaToken(token), false);
    });

    it('should return false for undefined token', function() {
        assert.strictEqual(isCommaToken(undefined), false);
    });

    it('should return false for null token', function() {
        assert.strictEqual(isCommaToken(null), false);
    });

    it('should return false for a token with various incorrect types', function() {
        const token1 = { value: ',', type: 'Keyword' };
        assert.strictEqual(isCommaToken(token1), false);

        const token2 = { value: ',', type: 'Literal' };
        assert.strictEqual(isCommaToken(token2), false);
    });

    it('should return false for a completely empty token', function() {
        const token = {};
        assert.strictEqual(isCommaToken(token), false);
    });

    it('should return false for a token missing value', function() {
        const token = { type: 'Punctuator' };
        assert.strictEqual(isCommaToken(token), false);
    });

    it('should return false for a token missing type', function() {
        const token = { value: ',' };
        assert.strictEqual(isCommaToken(token), false);
    });

    it('should handle tokens with additional properties gracefully', function() {
        const token = { value: ',', type: 'Punctuator', extra: 'irrelevant' };
        assert.strictEqual(isCommaToken(token), true);
    });

    it('should handle tokens with numeric values gracefully', function() {
        const token = { value: 1, type: 'Punctuator' };
        assert.strictEqual(isCommaToken(token), false);
    });

    it('should handle tokens with boolean values gracefully', function() {
        const token = { value: true, type: 'Punctuator' };
        assert.strictEqual(isCommaToken(token), false);
    });
});