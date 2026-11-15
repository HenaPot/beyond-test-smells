// Importing necessary modules for testing
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const isCommentToken = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js').isCommentToken;

// Test suite for isCommentToken function
describe('isCommentToken', function() {
    // Test for valid comment token types
    it('should return true for Line type token', function() {
        const token = { type: "Line" };
        assert.strictEqual(isCommentToken(token), true);
    });

    it('should return true for Block type token', function() {
        const token = { type: "Block" };
        assert.strictEqual(isCommentToken(token), true);
    });

    it('should return true for Shebang type token', function() {
        const token = { type: "Shebang" };
        assert.strictEqual(isCommentToken(token), true);
    });

    // Test for invalid comment token types
    it('should return false for an empty object', function() {
        const token = {};
        assert.strictEqual(isCommentToken(token), false);
    });

    it('should return false for a null token', function() {
        const token = null;
        assert.strictEqual(isCommentToken(token), false);
    });

    it('should return false for an undefined token', function() {
        const token = undefined;
        assert.strictEqual(isCommentToken(token), false);
    });

    it('should return false for a token with an invalid type', function() {
        const token = { type: "InvalidType" };
        assert.strictEqual(isCommentToken(token), false);
    });

    // Test boundary and edge cases
    it('should return false for an empty string token type', function() {
        const token = { type: "" };
        assert.strictEqual(isCommentToken(token), false);
    });

    it('should return false for a token with a numeric type', function() {
        const token = { type: 123 };
        assert.strictEqual(isCommentToken(token), false);
    });

    it('should return false for a token with a boolean type', function() {
        const token = { type: true };
        assert.strictEqual(isCommentToken(token), false);
    });

    it('should return false for a token with an object type', function() {
        const token = { type: {} };
        assert.strictEqual(isCommentToken(token), false);
    });

    it('should return false for a token with a function type', function() {
        const token = { type: function() {} };
        assert.strictEqual(isCommentToken(token), false);
    });
});