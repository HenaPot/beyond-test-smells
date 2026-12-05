const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('getAncestors', () => {
    // Setup test AST structure
    let rootNode, childNode, grandchildNode;

    beforeEach(() => {
        rootNode = { type: 'Program', parent: null };
        childNode = { type: 'ExpressionStatement', parent: rootNode };
        grandchildNode = { type: 'Literal', parent: childNode };
    });

    it('should return empty array for root node', () => {
        const sourceCode = new SourceCode('', rootNode);
        const result = sourceCode.getAncestors(rootNode);
        assert.deepStrictEqual(result, []);
    });

    it('should return immediate parent for direct child', () => {
        const sourceCode = new SourceCode('', rootNode);
        const result = sourceCode.getAncestors(childNode);
        assert.deepStrictEqual(result, [rootNode]);
    });

    it('should return all ancestors in root-to-parent order', () => {
        const sourceCode = new SourceCode('', rootNode);
        const result = sourceCode.getAncestors(grandchildNode);
        assert.deepStrictEqual(result, [rootNode, childNode]);
    });

    it('should throw TypeError when node is null', () => {
        const sourceCode = new SourceCode('', rootNode);
        assert.throws(() => {
            sourceCode.getAncestors(null);
        }, TypeError);
    });

    it('should throw TypeError when node is undefined', () => {
        const sourceCode = new SourceCode('', rootNode);
        assert.throws(() => {
            sourceCode.getAncestors(undefined);
        }, TypeError);
    });

    it('should handle nodes with broken parent chain', () => {
        const orphanNode = { type: 'Identifier', parent: undefined };
        const sourceCode = new SourceCode('', rootNode);
        const result = sourceCode.getAncestors(orphanNode);
        assert.deepStrictEqual(result, []);
    });

    // This test assumes the function will throw when parent access fails
    // Implementation may vary based on actual AST node validation
    it('should throw when given non-node object', () => {
        const sourceCode = new SourceCode('', rootNode);
        assert.throws(() => {
            sourceCode.getAncestors({ not: 'a-node' });
        });
    });
});
