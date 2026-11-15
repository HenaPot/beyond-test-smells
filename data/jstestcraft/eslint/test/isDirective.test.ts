// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isDirective } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('isDirective', function () {

    it('should return true for a valid directive node', function () {
        const node = {
            type: "ExpressionStatement",
            directive: "use strict"
        };
        assert.strictEqual(isDirective(node), true);
    });

    it('should return false for a non-directive node type', function () {
        const node = {
            type: "Literal",
            directive: "use strict"
        };
        assert.strictEqual(isDirective(node), false);
    });

    it('should return false for a node without a directive string', function () {
        const node = {
            type: "ExpressionStatement",
            directive: 123
        };
        assert.strictEqual(isDirective(node), false);
    });

    it('should return false for a node with an undefined directive', function () {
        const node = {
            type: "ExpressionStatement",
            directive: undefined
        };
        assert.strictEqual(isDirective(node), false);
    });

    it('should return false for a node with a null directive', function () {
        const node = {
            type: "ExpressionStatement",
            directive: null
        };
        assert.strictEqual(isDirective(node), false);
    });

    it('should return false for a node with a non-string directive', function () {
        const node = {
            type: "ExpressionStatement",
            directive: {}
        };
        assert.strictEqual(isDirective(node), false);
    });

    it('should return false if node type is undefined', function () {
        const node = {
            type: undefined,
            directive: "use strict"
        };
        assert.strictEqual(isDirective(node), false);
    });

    it('should handle null input gracefully', function () {
        assert.strictEqual(isDirective(null), false);
    });

    it('should handle undefined input gracefully', function () {
        assert.strictEqual(isDirective(undefined), false);
    });

    it('should handle empty object input gracefully', function () {
        assert.strictEqual(isDirective({}), false);
    });

    it('should return false if node is missing type property', function () {
        const node = {
            directive: "use strict"
        };
        assert.strictEqual(isDirective(node), false);
    });

    it('should return false if node is missing directive property', function () {
        const node = {
            type: "ExpressionStatement"
        };
        assert.strictEqual(isDirective(node), false);
    });

});