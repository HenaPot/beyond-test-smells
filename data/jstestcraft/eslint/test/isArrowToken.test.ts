// Importing Node.js assert module
const assert = require('assert');
// Importing the function to test
const { isArrowToken } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');

describe('isArrowToken', function() {
    it('should return true for a token that is an arrow punctuator', function() {
        const token = { value: '=>', type: 'Punctuator' };
        const result = isArrowToken(token);
        assert.strictEqual(result, true, 'Expected to return true for => and Punctuator type');
    });

    it('should return false for non-arrow punctuator tokens', function() {
        const token = { value: '->', type: 'Punctuator' };
        const result = isArrowToken(token);
        assert.strictEqual(result, false, 'Expected to return false for non-arrow punctuator');
    });

    it('should return false for tokens with non-punctuator type', function() {
        const token = { value: '=>', type: 'Keyword' };
        const result = isArrowToken(token);
        assert.strictEqual(result, false, 'Expected to return false for non-punctuator type with =>');
    });

    it('should return false for null input', function() {
        const result = isArrowToken(null);
        assert.strictEqual(result, false, 'Expected to return false for null input');
    });

    it('should return false for undefined input', function() {
        const result = isArrowToken(undefined);
        assert.strictEqual(result, false, 'Expected to return false for undefined input');
    });

    it('should return false for empty object input', function() {
        const token = {};
        const result = isArrowToken(token);
        assert.strictEqual(result, false, 'Expected to return false for empty object');
    });

    it('should return false for token with missing value field', function() {
        const token = { type: 'Punctuator' };
        const result = isArrowToken(token);
        assert.strictEqual(result, false, 'Expected to return false for missing value field');
    });

    it('should return false for token with missing type field', function() {
        const token = { value: '=>' };
        const result = isArrowToken(token);
        assert.strictEqual(result, false, 'Expected to return false for missing type field');
    });

    it('should handle non-string value or type gracefully', function() {
        const token = { value: 123, type: 456 };
        const result = isArrowToken(token);
        assert.strictEqual(result, false, 'Expected to return false for non-string value/type');
    });
});