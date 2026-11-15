// Import the `isEqToken` function for testing
const assert = require('assert');
const { isEqToken } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');

describe('isEqToken', function() {

    it('should return true for a token with value "=" and type "Punctuator"', function() {
        const token = { value: '=', type: 'Punctuator' };
        assert.strictEqual(isEqToken(token), true);
    });

    it('should return false for a token with value "=" but incorrect type', function() {
        const token = { value: '=', type: 'Identifier' };
        assert.strictEqual(isEqToken(token), false);
    });

    it('should return false for a token with type "Punctuator" but incorrect value', function() {
        const token = { value: '==', type: 'Punctuator' };
        assert.strictEqual(isEqToken(token), false);
    });

    it('should return false for a token with incorrect value and type', function() {
        const token = { value: '==', type: 'Identifier' };
        assert.strictEqual(isEqToken(token), false);
    });

    it('should return false for a token with missing value property', function() {
        const token = { type: 'Punctuator' };
        assert.strictEqual(isEqToken(token), false);
    });

    it('should return false for a token with missing type property', function() {
        const token = { value: '=' };
        assert.strictEqual(isEqToken(token), false);
    });

    it('should return false for a completely empty token object', function() {
        const token = {};
        assert.strictEqual(isEqToken(token), false);
    });

    it('should return false for null input', function() {
        assert.strictEqual(isEqToken(null), false);
    });

    it('should return false for undefined input', function() {
        assert.strictEqual(isEqToken(undefined), false);
    });

    it('should return false for a token with value as null', function() {
        const token = { value: null, type: 'Punctuator' };
        assert.strictEqual(isEqToken(token), false);
    });

    it('should return false for a token with type as null', function() {
        const token = { value: '=', type: null };
        assert.strictEqual(isEqToken(token), false);
    });

    it('should return false for non-object input', function() {
        assert.strictEqual(isEqToken('string'), false);
        assert.strictEqual(isEqToken(123), false);
        assert.strictEqual(isEqToken(true), false);
        assert.strictEqual(isEqToken([]), false);
        assert.strictEqual(isEqToken(() => {}), false);
    });

    it('should handle objects with additional properties', function() {
        const token = { value: '=', type: 'Punctuator', extra: 'info' };
        assert.strictEqual(isEqToken(token), true);
    });

});