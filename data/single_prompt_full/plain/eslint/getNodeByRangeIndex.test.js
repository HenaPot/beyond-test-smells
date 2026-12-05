const assert = require('assert');
const eslint = require('eslint');
const { Traverser } = require('eslint/lib/shared/traverser');

describe('eslint.SourceCode.prototype.getNodeByRangeIndex', () => {
    // Helper function to create a simple AST for testing
    function createTestAST() {
        return {
            type: 'Program',
            body: [
                {
                    type: 'VariableDeclaration',
                    declarations: [
                        {
                            type: 'VariableDeclarator',
                            id: { type: 'Identifier', name: 'x', range: [0, 1] },
                            init: { type: 'Literal', value: 42, range: [4, 6] }
                        }
                    ],
                    range: [0, 7]
                },
                {
                    type: 'ExpressionStatement',
                    expression: {
                        type: 'CallExpression',
                        callee: { type: 'Identifier', name: 'foo', range: [8, 11] },
                        arguments: [
                            { type: 'Literal', value: 'bar', range: [12, 15] }
                        ],
                        range: [8, 16]
                    },
                    range: [8, 16]
                }
            ],
            range: [0, 16]
        };
    }

    // Create a mock SourceCode instance
    function createSourceCode() {
        const ast = createTestAST();
        const sourceCode = new eslint.SourceCode('var x = 42;foo("bar")', ast);
        sourceCode.visitorKeys = {
            Program: ['body'],
            VariableDeclaration: ['declarations'],
            VariableDeclarator: ['id', 'init'],
            ExpressionStatement: ['expression'],
            CallExpression: ['callee', 'arguments'],
            Identifier: []
        };
        return sourceCode;
    }

    it('should return null for index out of range', () => {
        const sourceCode = createSourceCode();
        assert.strictEqual(sourceCode.getNodeByRangeIndex(-1), null);
        assert.strictEqual(sourceCode.getNodeByRangeIndex(100), null);
    });

    it('should return the correct node for index in range', () => {
        const sourceCode = createSourceCode();

        // Test for the variable declaration
        const varDeclNode = sourceCode.getNodeByRangeIndex(2);
        assert.strictEqual(varDeclNode.type, 'VariableDeclaration');
        assert.deepStrictEqual(varDeclNode.range, [0, 7]);

        // Test for the identifier 'x'
        const idNode = sourceCode.getNodeByRangeIndex(0);
        assert.strictEqual(idNode.type, 'Identifier');
        assert.strictEqual(idNode.name, 'x');
        assert.deepStrictEqual(idNode.range, [0, 1]);

        // Test for the literal '42'
        const literalNode = sourceCode.getNodeByRangeIndex(5);
        assert.strictEqual(literalNode.type, 'Literal');
        assert.strictEqual(literalNode.value, 42);
        assert.deepStrictEqual(literalNode.range, [4, 6]);

        // Test for the call expression
        const callExprNode = sourceCode.getNodeByRangeIndex(10);
        assert.strictEqual(callExprNode.type, 'CallExpression');
        assert.deepStrictEqual(callExprNode.range, [8, 16]);

        // Test for the function name 'foo'
        const fooNode = sourceCode.getNodeByRangeIndex(9);
        assert.strictEqual(fooNode.type, 'Identifier');
        assert.strictEqual(fooNode.name, 'foo');
        assert.deepStrictEqual(fooNode.range, [8, 11]);

        // Test for the string argument 'bar'
        const barNode = sourceCode.getNodeByRangeIndex(13);
        assert.strictEqual(barNode.type, 'Literal');
        assert.strictEqual(barNode.value, 'bar');
        assert.deepStrictEqual(barNode.range, [12, 15]);
    });

    it('should stop traversing when the correct node is found', () => {
        const sourceCode = createSourceCode();
        let traverseCount = 0;
        
        // Mock the Traverser to count traversals
        const originalTraverse = Traverser.traverse;
        Traverser.traverse = function(ast, options) {
            traverseCount++;
            return originalTraverse.call(this, ast, options);
        };

        const result = sourceCode.getNodeByRangeIndex(13); // 'bar' literal
        assert.strictEqual(result.type, 'Literal');
        assert.strictEqual(traverseCount, 1);

        // Restore original implementation
        Traverser.traverse = originalTraverse;
    });
});
