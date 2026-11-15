// Import the function to be tested using the CommonJS module system
const assert = require('assert');
const path = require('path');

// Assuming the function is exported from the specified file
const { isNullLiteral } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('isNullLiteral', function() {

    it('should return true for a null literal node', function() {
        const node = {
            type: "Literal",
            value: null,
            regex: undefined,
            bigint: undefined
        };
        assert.strictEqual(isNullLiteral(node), true);
    });

    it('should return false for a non-null value literal node', function() {
        const node = {
            type: "Literal",
            value: 123,
            regex: undefined,
            bigint: undefined
        };
        assert.strictEqual(isNullLiteral(node), false);
    });

    it('should return false for a node with a regex property', function() {
        const node = {
            type: "Literal",
            value: null,
            regex: {},
            bigint: undefined
        };
        assert.strictEqual(isNullLiteral(node), false);
    });

    it('should return false for a node with a bigint property', function() {
        const node = {
            type: "Literal",
            value: null,
            regex: undefined,
            bigint: "123n"
        };
        assert.strictEqual(isNullLiteral(node), false);
    });

    it('should return false for a node that is not a Literal type', function() {
        const node = {
            type: "Identifier",
            value: null,
            regex: undefined,
            bigint: undefined
        };
        assert.strictEqual(isNullLiteral(node), false);
    });

    it('should return false for a null input', function() {
        const node = null;
        assert.strictEqual(isNullLiteral(node), false);
    });

    it('should return false for an undefined input', function() {
        const node = undefined;
        assert.strictEqual(isNullLiteral(node), false);
    });

    it('should return false for an input with an unexpected type field', function() {
        const node = {
            type: "Literal",
            value: null,
            regex: undefined,
            bigint: undefined
        };
        node.type = "UnexpectedType";
        assert.strictEqual(isNullLiteral(node), false);
    });

    it('should return false for an empty object input', function() {
        const node = {};
        assert.strictEqual(isNullLiteral(node), false);
    });

    it('should return false for a completely invalid input', function() {
        const node = "invalidInput";
        assert.strictEqual(isNullLiteral(node), false);
    });
});