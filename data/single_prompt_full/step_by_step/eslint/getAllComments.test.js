const assert = require('assert');
const eslint = require('eslint');

describe('SourceCode.prototype.getAllComments', function() {
    it('should return comments array when AST has comments', function() {
        const mockComments = [{ type: 'Line', value: ' test' }];
        const sourceCode = new eslint.SourceCode({
            text: '// test\nvar x;',
            ast: {
                comments: mockComments,
                tokens: []
            }
        });

        const result = sourceCode.getAllComments();
        assert.deepStrictEqual(result, mockComments);
    });

    it('should return empty array when AST has empty comments', function() {
        const sourceCode = new eslint.SourceCode({
            text: 'var x;',
            ast: {
                comments: [],
                tokens: []
            }
        });

        const result = sourceCode.getAllComments();
        assert.deepStrictEqual(result, []);
    });

    it('should return undefined when AST has no comments property', function() {
        const sourceCode = new eslint.SourceCode({
            text: 'var x;',
            ast: {
                tokens: []
            }
        });

        const result = sourceCode.getAllComments();
        assert.strictEqual(result, undefined);
    });

    it('should throw when AST is missing', function() {
        const sourceCode = new eslint.SourceCode({
            text: 'var x;'
        });
        // Remove the ast property
        sourceCode.ast = undefined;

        assert.throws(() => {
            sourceCode.getAllComments();
        }, TypeError);
    });

    it('should return non-array comments property as-is', function() {
        const sourceCode = new eslint.SourceCode({
            text: 'var x;',
            ast: {
                comments: 'not an array', // malformed but possible
                tokens: []
            }
        });

        const result = sourceCode.getAllComments();
        assert.strictEqual(result, 'not an array');
    });
});
