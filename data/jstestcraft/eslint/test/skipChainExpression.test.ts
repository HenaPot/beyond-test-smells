const assert = require('assert');
const { skipChainExpression } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('skipChainExpression', function() {

    it('should return node.expression if node is a ChainExpression', function() {
        const node = {
            type: 'ChainExpression',
            expression: 'innerExpression'
        };
        const result = skipChainExpression(node);
        assert.strictEqual(result, 'innerExpression');
    });

    it('should return the node itself if node is not a ChainExpression', function() {
        const node = {
            type: 'OtherType',
            expression: 'innerExpression'
        };
        const result = skipChainExpression(node);
        assert.strictEqual(result, node);
    });

    it('should return undefined if node is null', function() {
        const result = skipChainExpression(null);
        assert.strictEqual(result, undefined);
    });

    it('should return undefined if node is undefined', function() {
        const result = skipChainExpression(undefined);
        assert.strictEqual(result, undefined);
    });

    it('should handle nodes with different unexpected types', function() {
        const node = {
            type: 'UnexpectedType',
            expression: 'innerExpression'
        };
        const result = skipChainExpression(node);
        assert.strictEqual(result, node);
    });

    it('should handle nodes with no type property', function() {
        const node = {
            expression: 'innerExpression'
        };
        const result = skipChainExpression(node);
        assert.strictEqual(result, node);
    });

    it('should handle nodes with a type property set to null', function() {
        const node = {
            type: null,
            expression: 'innerExpression'
        };
        const result = skipChainExpression(node);
        assert.strictEqual(result, node);
    });

    it('should handle a node with a type of an empty string', function() {
        const node = {
            type: '',
            expression: 'innerExpression'
        };
        const result = skipChainExpression(node);
        assert.strictEqual(result, node);
    });

    it('should handle an empty node object', function() {
        const node = {};
        const result = skipChainExpression(node);
        assert.strictEqual(result, node);
    });

    it('should handle node with additional properties', function() {
        const node = {
            type: 'ChainExpression',
            expression: 'innerExpression',
            extraProperty: 'extra'
        };
        const result = skipChainExpression(node);
        assert.strictEqual(result, 'innerExpression');
    });
    
});