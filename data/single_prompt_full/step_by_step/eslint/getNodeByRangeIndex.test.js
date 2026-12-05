const assert = require('assert');
const eslint = require('eslint');
const { Traverser } = require('eslint/lib/shared/traverser');

describe('getNodeByRangeIndex', () => {
    // Helper to create a simple AST with nodes having [start, end] ranges
    function createTestAST() {
        const ast = {
            type: 'Program',
            range: [0, 20],
            body: [
                {
                    type: 'ExpressionStatement',
                    range: [0, 10],
                    expression: {
                        type: 'Literal',
                        range: [1, 5],
                        value: 'test'
                    }
                },
                {
                    type: 'ExpressionStatement',
                    range: [11, 19],
                    expression: {
                        type: 'BinaryExpression',
                        range: [12, 18],
                        left: {
                            type: 'Literal',
                            range: [12, 14],
                            value: 1
                        },
                        operator: '+',
                        right: {
                            type: 'Literal',
                            range: [16, 18],
                            value: 2
                        }
                    }
                }
            ]
        };

        const sourceCode = new eslint.SourceCode('', ast);
        sourceCode.visitorKeys = Traverser.DEFAULT_VISITOR_KEYS;
        return sourceCode;
    }

    it('should find the deepest node containing the index', () => {
        const sourceCode = createTestAST();
        const result = sourceCode.getNodeByRangeIndex(2);
        assert.strictEqual(result.type, 'Literal');
        assert.strictEqual(result.value, 'test');
    });

    it('should match node when index is at start position', () => {
        const sourceCode = createTestAST();
        const result = sourceCode.getNodeByRangeIndex(12);
        assert.strictEqual(result.type, 'Literal');
        assert.strictEqual(result.value, 1);
    });

    it('should not match node when index is at end position', () => {
        const sourceCode = createTestAST();
        const result = sourceCode.getNodeByRangeIndex(14);
        assert.notStrictEqual(result.type, 'Literal');
        assert.strictEqual(result.type, 'BinaryExpression');
    });

    it('should return null when index is outside all nodes', () => {
        const sourceCode = createTestAST();
        assert.strictEqual(sourceCode.getNodeByRangeIndex(-1), null);
        assert.strictEqual(sourceCode.getNodeByRangeIndex(100), null);
    });

    it('should return the deepest matching node for nested nodes', () => {
        const sourceCode = createTestAST();
        const result = sourceCode.getNodeByRangeIndex(13);
        assert.strictEqual(result.type, 'Literal');
    });

    it('should return null for empty AST', () => {
        const emptyAST = new eslint.SourceCode('', { type: 'Program', range: [0, 0], body: [] });
        emptyAST.visitorKeys = Traverser.DEFAULT_VISITOR_KEYS;
        assert.strictEqual(emptyAST.getNodeByRangeIndex(0), null);
    });

    it('should throw for invalid index', () => {
        const sourceCode = createTestAST();
        assert.throws(() => sourceCode.getNodeByRangeIndex('not a number'), TypeError);
    });
});
