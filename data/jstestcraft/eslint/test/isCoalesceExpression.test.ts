// Import the function to be tested
const assert = require('assert');
const path = require('path');

// Importing the function using absolute path
const { isCoalesceExpression } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils');

describe('isCoalesceExpression', function() {
    it('should return true for a node with type "LogicalExpression" and operator "??"', function() {
        const node = {
            type: "LogicalExpression",
            operator: "??"
        };
        assert.strictEqual(isCoalesceExpression(node), true);
    });

    it('should return false for a node with type "LogicalExpression" and different operator', function() {
        const node = {
            type: "LogicalExpression",
            operator: "&&"
        };
        assert.strictEqual(isCoalesceExpression(node), false);
    });

    it('should return false for a node with different type', function() {
        const node = {
            type: "BinaryExpression",
            operator: "??"
        };
        assert.strictEqual(isCoalesceExpression(node), false);
    });

    it('should return false for a completely different node structure', function() {
        const node = {
            type: "Literal",
            value: "??"
        };
        assert.strictEqual(isCoalesceExpression(node), false);
    });

    // Edge case: null input
    it('should return false for null input', function() {
        assert.strictEqual(isCoalesceExpression(null), false);
    });

    // Edge case: undefined input
    it('should return false for undefined input', function() {
        assert.strictEqual(isCoalesceExpression(undefined), false);
    });

    // Edge case: empty object
    it('should return false for empty object', function() {
        assert.strictEqual(isCoalesceExpression({}), false);
    });

    // Edge case: missing 'type' property
    it('should return false for a node without type property', function() {
        const node = {
            operator: "??"
        };
        assert.strictEqual(isCoalesceExpression(node), false);
    });

    // Edge case: missing 'operator' property
    it('should return false for a node without operator property', function() {
        const node = {
            type: "LogicalExpression"
        };
        assert.strictEqual(isCoalesceExpression(node), false);
    });

    // Edge case: 'type' is undefined
    it('should return false if type is undefined', function() {
        const node = {
            type: undefined,
            operator: "??"
        };
        assert.strictEqual(isCoalesceExpression(node), false);
    });

    // Edge case: 'operator' is undefined
    it('should return false if operator is undefined', function() {
        const node = {
            type: "LogicalExpression",
            operator: undefined
        };
        assert.strictEqual(isCoalesceExpression(node), false);
    });

    // Test: incorrect data types
    it('should handle incorrect data types gracefully', function() {
        assert.strictEqual(isCoalesceExpression("random string"), false);
        assert.strictEqual(isCoalesceExpression(12345), false);
        assert.strictEqual(isCoalesceExpression([]), false);
        assert.strictEqual(isCoalesceExpression(() => {}), false);
    });
});