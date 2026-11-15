const assert = require('assert');
const path = require('path');

// Adjust the path according to your project's directory structure
const { getUpperFunction } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('getUpperFunction', function() {
    // Mock a function pattern regex for test purposes
    const anyFunctionPattern = {
        test(type) {
            return type === 'FunctionDeclaration' || type === 'FunctionExpression';
        }
    };
    
    // Helper function to create a mock AST node
    function createMockNode(type, parent = null) {
        return { type, parent };
    }

    it('should return the current node if it matches the function pattern', function() {
        const node = createMockNode('FunctionDeclaration');
        assert.strictEqual(getUpperFunction(node), node);
    });

    it('should return the upper parent node that matches the function pattern', function() {
        const parentNode = createMockNode('FunctionDeclaration');
        const childNode = createMockNode('Literal', parentNode);
        assert.strictEqual(getUpperFunction(childNode), parentNode);
    });

    it('should return null if no parent node matches the function pattern', function() {
        const root = createMockNode('Literal');
        assert.strictEqual(getUpperFunction(root), null);
    });

    it('should handle a chain of nodes without matching any function pattern', function() {
        const node3 = createMockNode('Literal');
        const node2 = createMockNode('Identifier', node3);
        const node1 = createMockNode('VariableDeclaration', node2);
        assert.strictEqual(getUpperFunction(node1), null);
    });

    it('should handle deeply nested nodes correctly', function() {
        const root = createMockNode('Literal');
        const node1 = createMockNode('Identifier', root);
        const node2 = createMockNode('FunctionExpression', node1);
        const node3 = createMockNode('BlockStatement', node2);
        assert.strictEqual(getUpperFunction(node3), node2);
    });

    it('should return null for null input node', function() {
        assert.strictEqual(getUpperFunction(null), null);
    });

    it('should handle nodes with circular references gracefully', function() {
        const node1 = createMockNode('FunctionDeclaration');
        const node2 = createMockNode('Literal', node1);
        node1.parent = node2; // Introduce circular reference
        assert.strictEqual(getUpperFunction(node2), node1);
    });

    it('should return null for a node with undefined type', function() {
        const node = createMockNode(undefined);
        assert.strictEqual(getUpperFunction(node), null);
    });

    it('should return null for an empty node object', function() {
        const node = {};
        assert.strictEqual(getUpperFunction(node), null);
    });

    it('should handle nodes with various data types as type', function() {
        const node1 = createMockNode(123);
        const node2 = createMockNode(true, node1);
        const node3 = createMockNode({ some: 'object' }, node2);
        assert.strictEqual(getUpperFunction(node3), null);
    });
});