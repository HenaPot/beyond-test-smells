// Import necessary modules for testing
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isDotToken } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Mocha test suite for isDotToken function
describe('isDotToken', function() {

    // Test case: valid dot token
    it('should return true for a valid dot token', function() {
        const token = { value: '.', type: 'Punctuator' };
        const result = isDotToken(token);
        assert.strictEqual(result, true);
    });

    // Test case: invalid token type
    it('should return false for a token with incorrect type', function() {
        const token = { value: '.', type: 'Identifier' };
        const result = isDotToken(token);
        assert.strictEqual(result, false);
    });

    // Test case: invalid token value
    it('should return false for a token with incorrect value', function() {
        const token = { value: ',', type: 'Punctuator' };
        const result = isDotToken(token);
        assert.strictEqual(result, false);
    });

    // Test case: token with null value
    it('should return false for a token with null value', function() {
        const token = { value: null, type: 'Punctuator' };
        const result = isDotToken(token);
        assert.strictEqual(result, false);
    });

    // Test case: token with undefined value
    it('should return false for a token with undefined value', function() {
        const token = { value: undefined, type: 'Punctuator' };
        const result = isDotToken(token);
        assert.strictEqual(result, false);
    });

    // Test case: token with unexpected type
    it('should return false for a token with an unexpected type', function() {
        const token = { value: '.', type: 123 };
        const result = isDotToken(token);
        assert.strictEqual(result, false);
    });

    // Test case: empty token object
    it('should return false for an empty token object', function() {
        const token = {};
        const result = isDotToken(token);
        assert.strictEqual(result, false);
    });

    // Test case: token with extra properties
    it('should return true for a valid dot token with extra properties', function() {
        const token = { value: '.', type: 'Punctuator', extraProp: 'extra' };
        const result = isDotToken(token);
        assert.strictEqual(result, true);
    });

    // Test case: token with missing type
    it('should return false for a token missing the type property', function() {
        const token = { value: '.' };
        const result = isDotToken(token);
        assert.strictEqual(result, false);
    });

    // Test case: token with missing value
    it('should return false for a token missing the value property', function() {
        const token = { type: 'Punctuator' };
        const result = isDotToken(token);
        assert.strictEqual(result, false);
    });

});