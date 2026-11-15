// Import necessary modules
const assert = require('assert');
const path = require('path');

// Import the function from the specified project file path
const { isNullOrUndefined } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Define tests
describe('isNullOrUndefined', function() {

    // Test for null literal
    it('should return true for null literal', function() {
        const node = { type: 'Literal', value: null };
        assert.strictEqual(isNullOrUndefined(node), true);
    });

    // Test for undefined identifier
    it('should return true for identifier "undefined"', function() {
        const node = { type: 'Identifier', name: 'undefined' };
        assert.strictEqual(isNullOrUndefined(node), true);
    });

    // Test for void expression
    it('should return true for unary expression with operator "void"', function() {
        const node = { type: 'UnaryExpression', operator: 'void' };
        assert.strictEqual(isNullOrUndefined(node), true);
    });

    // Test for non-null literal
    it('should return false for non-null literal', function() {
        const node = { type: 'Literal', value: 123 };
        assert.strictEqual(isNullOrUndefined(node), false);
    });

    // Test for identifier that is not "undefined"
    it('should return false for identifier that is not "undefined"', function() {
        const node = { type: 'Identifier', name: 'foo' };
        assert.strictEqual(isNullOrUndefined(node), false);
    });

    // Test for unary expression that is not "void"
    it('should return false for unary expression with operator not "void"', function() {
        const node = { type: 'UnaryExpression', operator: 'typeof' };
        assert.strictEqual(isNullOrUndefined(node), false);
    });

    // Edge case: Test with null input
    it('should return false for null input', function() {
        assert.strictEqual(isNullOrUndefined(null), false);
    });

    // Edge case: Test with undefined input
    it('should return false for undefined input', function() {
        assert.strictEqual(isNullOrUndefined(undefined), false);
    });

    // Edge case: Test with an empty object
    it('should return false for an empty object', function() {
        assert.strictEqual(isNullOrUndefined({}), false);
    });

    // Edge case: Test with incorrect data type
    it('should return false for incorrect data type', function() {
        const node = 'some string';
        assert.strictEqual(isNullOrUndefined(node), false);
    });

    // Edge case: Test with large object structure
    it('should return false for large object with irrelevant properties', function() {
        const node = { type: 'Literal', value: null, extra: 'data' };
        assert.strictEqual(isNullOrUndefined(node), true);
    });

    // Edge case: Test with missing type field
    it('should return false for object missing type field', function() {
        const node = { name: 'undefined' };
        assert.strictEqual(isNullOrUndefined(node), false);
    });

    // Edge case: Test using a node resembling an AST node but incorrect
    it('should return false for incorrect AST-like structure', function() {
        const node = { type: 'UnaryExpression', name: 'void' };
        assert.strictEqual(isNullOrUndefined(node), false);
    });
});