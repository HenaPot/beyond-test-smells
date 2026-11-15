// File: /UT/dataset/eslint/test/ast-utils.spec.js

const assert = require('assert');
const path = require('path');

// Import the function from the specified path
const { isKeywordToken } = require(path.resolve('/UT/dataset/eslint/lib/rules/utils/ast-utils'));

describe('isKeywordToken', function () {

    it('should return true for a token with type "Keyword"', function () {
        const token = { type: "Keyword" };
        const result = isKeywordToken(token);
        assert.strictEqual(result, true);
    });

    it('should return false for a token with a non-"Keyword" type', function () {
        const token = { type: "Identifier" };
        const result = isKeywordToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Check with undefined token
    it('should return false when the token is undefined', function () {
        const result = isKeywordToken(undefined);
        assert.strictEqual(result, false);
    });

    // Edge case: Check with null token
    it('should return false when the token is null', function () {
        const result = isKeywordToken(null);
        assert.strictEqual(result, false);
    });

    // Edge case: Check with an empty object
    it('should return false when the token is an empty object', function () {
        const token = {};
        const result = isKeywordToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Check with a token having a different non-string type
    it('should return false when the token type is a number', function () {
        const token = { type: 42 };
        const result = isKeywordToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Check with a token having a falsy type
    it('should return false when the token type is null', function () {
        const token = { type: null };
        const result = isKeywordToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Check with a token having an array as type
    it('should return false when the token type is an array', function () {
        const token = { type: [] };
        const result = isKeywordToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Check with a token having an object as type
    it('should return false when the token type is an object', function () {
        const token = { type: {} };
        const result = isKeywordToken(token);
        assert.strictEqual(result, false);
    });

    // Edge case: Check with a non-object input
    it('should return false when input is a non-object', function () {
        const token = "Not an object";
        const result = isKeywordToken(token);
        assert.strictEqual(result, false);
    });

});