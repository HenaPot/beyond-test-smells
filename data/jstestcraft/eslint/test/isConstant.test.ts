const assert = require('assert');
const path = require('path');
const { isConstant } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('isConstant', () => {
    const scopeMock = {}; // Mock scope as needed for specific tests

    it('should return true for null node', () => {
        assert.strictEqual(isConstant(scopeMock, null, false), true);
    });

    it('should return true for Literal node', () => {
        const node = { type: 'Literal', value: 42 };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should return true for ArrowFunctionExpression node', () => {
        const node = { type: 'ArrowFunctionExpression' };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should return true for FunctionExpression node', () => {
        const node = { type: 'FunctionExpression' };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should return true for ClassExpression node', () => {
        const node = { type: 'ClassExpression' };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should return true for ObjectExpression node', () => {
        const node = { type: 'ObjectExpression' };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle TemplateLiteral with expressions correctly', () => {
        const node = {
            type: 'TemplateLiteral',
            quasis: [{ value: { cooked: 'text' } }],
            expressions: [{ type: 'Literal', value: 42 }]
        };
        assert.strictEqual(isConstant(scopeMock, node, true), true);
    });

    it('should handle TemplateLiteral with non-constant expressions', () => {
        const node = {
            type: 'TemplateLiteral',
            quasis: [{ value: { cooked: 'text' } }],
            expressions: [{ type: 'Identifier', name: 'x' }]
        };
        assert.strictEqual(isConstant(scopeMock, node, false), false);
    });

    it('should handle ArrayExpression with constant elements', () => {
        const node = {
            type: 'ArrayExpression',
            elements: [{ type: 'Literal', value: 42 }]
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle ArrayExpression with non-constant elements', () => {
        const node = {
            type: 'ArrayExpression',
            elements: [{ type: 'Identifier', name: 'x' }]
        };
        assert.strictEqual(isConstant(scopeMock, node, false), false);
    });

    it('should handle UnaryExpression with "void" operator', () => {
        const node = {
            type: 'UnaryExpression',
            operator: 'void',
            argument: { type: 'Literal', value: 42 }
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle UnaryExpression with "typeof" operator in boolean position', () => {
        const node = {
            type: 'UnaryExpression',
            operator: 'typeof',
            argument: { type: 'Literal', value: 42 }
        };
        assert.strictEqual(isConstant(scopeMock, node, true), true);
    });

    it('should handle UnaryExpression with "!" operator', () => {
        const node = {
            type: 'UnaryExpression',
            operator: '!',
            argument: { type: 'Literal', value: 42 }
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle BinaryExpression with constant operands', () => {
        const node = {
            type: 'BinaryExpression',
            operator: '+',
            left: { type: 'Literal', value: 1 },
            right: { type: 'Literal', value: 2 }
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle BinaryExpression with "in" operator', () => {
        const node = {
            type: 'BinaryExpression',
            operator: 'in',
            left: { type: 'Literal', value: 1 },
            right: { type: 'Literal', value: 2 }
        };
        assert.strictEqual(isConstant(scopeMock, node, false), false);
    });

    it('should handle LogicalExpression with constant operands', () => {
        const node = {
            type: 'LogicalExpression',
            operator: '&&',
            left: { type: 'Literal', value: true },
            right: { type: 'Literal', value: false }
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle NewExpression in boolean position', () => {
        const node = { type: 'NewExpression' };
        assert.strictEqual(isConstant(scopeMock, node, true), true);
    });

    it('should handle NewExpression not in boolean position', () => {
        const node = { type: 'NewExpression' };
        assert.strictEqual(isConstant(scopeMock, node, false), false);
    });

    it('should handle AssignmentExpression with "=" operator', () => {
        const node = {
            type: 'AssignmentExpression',
            operator: '=',
            right: { type: 'Literal', value: 42 }
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle AssignmentExpression with "||=" operator in boolean position', () => {
        const node = {
            type: 'AssignmentExpression',
            operator: '||=',
            right: { type: 'Literal', value: true }
        };
        assert.strictEqual(isConstant(scopeMock, node, true), true);
    });

    it('should handle SequenceExpression', () => {
        const node = {
            type: 'SequenceExpression',
            expressions: [{ type: 'Literal', value: 1 }, { type: 'Literal', value: 2 }]
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle SpreadElement', () => {
        const node = {
            type: 'SpreadElement',
            argument: { type: 'Literal', value: 42 }
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should handle CallExpression with "Boolean" callee', () => {
        const node = {
            type: 'CallExpression',
            callee: { type: 'Identifier', name: 'Boolean' },
            arguments: []
        };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });

    it('should return false for Identifier node not referencing undefined', () => {
        const node = { type: 'Identifier', name: 'x' };
        assert.strictEqual(isConstant(scopeMock, node, false), false);
    });

    it('should return true for Identifier node referencing undefined', () => {
        const node = { type: 'Identifier', name: 'undefined' };
        assert.strictEqual(isConstant(scopeMock, node, false), true);
    });
});