// Import the necessary modules
const assert = require('assert');
const { isSameReference } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Mock helper functions and data if needed for internal function calls within isSameReference
function equalLiteralValue(left, right) {
    return left.value === right.value;
}

function getStaticPropertyName(node) {
    if (node.computed) {
        return null;
    }
    return node.property.name;
}

// Describe block for the isSameReference function
describe('isSameReference', function() {
    it('should return true for identical "Super" expressions', function() {
        const left = { type: 'Super' };
        const right = { type: 'Super' };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should return true for identical "ThisExpression" expressions', function() {
        const left = { type: 'ThisExpression' };
        const right = { type: 'ThisExpression' };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should return true for identical "Identifier" names', function() {
        const left = { type: 'Identifier', name: 'a' };
        const right = { type: 'Identifier', name: 'a' };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should return false for different "Identifier" names', function() {
        const left = { type: 'Identifier', name: 'a' };
        const right = { type: 'Identifier', name: 'b' };
        assert.strictEqual(isSameReference(left, right), false);
    });

    it('should return true for equal literal values', function() {
        const left = { type: 'Literal', value: 42 };
        const right = { type: 'Literal', value: 42 };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should return false for non-equal literal values', function() {
        const left = { type: 'Literal', value: 42 };
        const right = { type: 'Literal', value: 43 };
        assert.strictEqual(isSameReference(left, right), false);
    });

    it('should return true for identical "ChainExpression"', function() {
        const left = { type: 'ChainExpression', expression: { type: 'Identifier', name: 'a' } };
        const right = { type: 'ChainExpression', expression: { type: 'Identifier', name: 'a' } };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should handle "ChainExpression" in left parameter', function() {
        const left = { type: 'ChainExpression', expression: { type: 'Identifier', name: 'a' } };
        const right = { type: 'Identifier', name: 'a' };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should handle "ChainExpression" in right parameter', function() {
        const left = { type: 'Identifier', name: 'a' };
        const right = { type: 'ChainExpression', expression: { type: 'Identifier', name: 'a' } };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should return true for identical "MemberExpression" with static property names', function() {
        const left = {
            type: 'MemberExpression',
            object: { type: 'Identifier', name: 'x' },
            property: { type: 'Identifier', name: 'y' },
            computed: false
        };
        const right = {
            type: 'MemberExpression',
            object: { type: 'Identifier', name: 'x' },
            property: { type: 'Identifier', name: 'y' },
            computed: false
        };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should return false for different "MemberExpression" static property names', function() {
        const left = {
            type: 'MemberExpression',
            object: { type: 'Identifier', name: 'x' },
            property: { type: 'Identifier', name: 'y' },
            computed: false
        };
        const right = {
            type: 'MemberExpression',
            object: { type: 'Identifier', name: 'x' },
            property: { type: 'Identifier', name: 'z' },
            computed: false
        };
        assert.strictEqual(isSameReference(left, right), false);
    });

    it('should return true for identical "MemberExpression" with computed properties', function() {
        const left = {
            type: 'MemberExpression',
            object: { type: 'Identifier', name: 'x' },
            property: { type: 'Literal', value: 0 },
            computed: true
        };
        const right = {
            type: 'MemberExpression',
            object: { type: 'Identifier', name: 'x' },
            property: { type: 'Literal', value: 0 },
            computed: true
        };
        assert.strictEqual(isSameReference(left, right), true);
    });

    it('should return false for different "MemberExpression" computed properties', function() {
        const left = {
            type: 'MemberExpression',
            object: { type: 'Identifier', name: 'x' },
            property: { type: 'Literal', value: 0 },
            computed: true
        };
        const right = {
            type: 'MemberExpression',
            object: { type: 'Identifier', name: 'x' },
            property: { type: 'Literal', value: 1 },
            computed: true
        };
        assert.strictEqual(isSameReference(left, right), false);
    });

    it('should return false for different types', function() {
        const left = { type: 'Identifier', name: 'a' };
        const right = { type: 'Literal', value: 'a' };
        assert.strictEqual(isSameReference(left, right), false);
    });
});