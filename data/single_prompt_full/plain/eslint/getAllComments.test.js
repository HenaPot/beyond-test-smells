const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.prototype.getAllComments', () => {
    it('should return all comments from the AST', () => {
        // Create a mock SourceCode instance with a simple AST containing comments
        const sourceCode = new eslint.SourceCode({
            text: '/* comment1 */\nvar x = 1; // comment2',
            ast: {
                type: 'Program',
                body: [],
                comments: [
                    {
                        type: 'Block',
                        value: ' comment1 ',
                        range: [0, 14],
                        loc: {
                            start: { line: 1, column: 0 },
                            end: { line: 1, column: 14 }
                        }
                    },
                    {
                        type: 'Line',
                        value: ' comment2',
                        range: [23, 33],
                        loc: {
                            start: { line: 2, column: 10 },
                            end: { line: 2, column: 20 }
                        }
                    }
                ]
            }
        });

        const comments = sourceCode.getAllComments();
        
        assert.strictEqual(comments.length, 2, 'Should return all comments');
        assert.strictEqual(comments[0].type, 'Block', 'First comment should be Block type');
        assert.strictEqual(comments[0].value, ' comment1 ', 'First comment value should match');
        assert.strictEqual(comments[1].type, 'Line', 'Second comment should be Line type');
        assert.strictEqual(comments[1].value, ' comment2', 'Second comment value should match');
    });

    it('should return an empty array when there are no comments', () => {
        // Create a mock SourceCode instance with an AST that has no comments
        const sourceCode = new eslint.SourceCode({
            text: 'var x = 1;',
            ast: {
                type: 'Program',
                body: [],
                comments: []
            }
        });

        const comments = sourceCode.getAllComments();
        
        assert.strictEqual(Array.isArray(comments), true, 'Should return an array');
        assert.strictEqual(comments.length, 0, 'Array should be empty');
    });

    it('should return the exact same array reference from the AST', () => {
        // Create a mock SourceCode instance
        const ast = {
            type: 'Program',
            body: [],
            comments: [{ type: 'Block', value: 'test' }]
        };
        const sourceCode = new eslint.SourceCode({
            text: '/* test */',
            ast: ast
        });

        const comments = sourceCode.getAllComments();
        
        assert.strictEqual(comments, ast.comments, 'Should return the exact same array reference');
    });
});
