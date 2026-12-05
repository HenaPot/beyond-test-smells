const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;
const commentParser = require('eslint/lib/linter/comment-parser');

describe('SourceCode.prototype.getInlineConfigNodes', () => {
    // Helper function to create a SourceCode instance with custom AST
    function createSourceCode(comments) {
        return new SourceCode({
            text: '',
            ast: {
                type: 'Program',
                body: [],
                comments,
                tokens: [],
                loc: { start: { line: 0, column: 0 }, end: { line: 0, column: 0 } },
                range: [0, 0]
            }
        });
    }

    it('should return cached config nodes if available', () => {
        const mockConfigNodes = [{ type: 'Block', value: 'eslint-env node' }];
        const sourceCode = createSourceCode([]);
        sourceCode[caches] = new Map();
        sourceCode[caches].set('configNodes', mockConfigNodes);

        const result = sourceCode.getInlineConfigNodes();
        assert.deepStrictEqual(result, mockConfigNodes);
    });

    it('should filter out Shebang comments', () => {
        const comments = [
            { type: 'Shebang', value: '#!/usr/bin/env node', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 20 } } }
        ];
        const sourceCode = createSourceCode(comments);
        
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 0);
    });

    it('should filter out non-directive comments', () => {
        const comments = [
            { type: 'Block', value: 'some comment', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 13 } } }
        ];
        const sourceCode = createSourceCode(comments);
        
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 0);
    });

    it('should filter out non-eslint directives', () => {
        const comments = [
            { type: 'Block', value: 'jsdoc some-tag', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 15 } } }
        ];
        const sourceCode = createSourceCode(comments);
        
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 0);
    });

    it('should include valid eslint directive comments', () => {
        const comments = [
            { type: 'Block', value: 'eslint-env node', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 15 } } }
        ];
        const sourceCode = createSourceCode(comments);
        
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 1);
        assert.deepStrictEqual(result, comments);
    });

    it('should include line comments only for specific eslint directives', () => {
        const validLineComment = { type: 'Line', value: 'eslint-disable-line some-rule', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 27 } } };
        const invalidLineComment = { type: 'Line', value: 'eslint-env node', loc: { start: { line: 2, column: 0 }, end: { line: 2, column: 15 } } };
        const blockComment = { type: 'Block', value: 'eslint-env node', loc: { start: { line: 3, column: 0 }, end: { line: 3, column: 15 } } };
        
        const sourceCode = createSourceCode([validLineComment, invalidLineComment, blockComment]);
        
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 2);
        assert(result.includes(validLineComment));
        assert(result.includes(blockComment));
    });

    it('should cache the result after first calculation', () => {
        const comments = [
            { type: 'Block', value: 'eslint-env node', loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 15 } } }
        ];
        const sourceCode = createSourceCode(comments);
        
        // First call - should calculate
        const firstResult = sourceCode.getInlineConfigNodes();
        assert.strictEqual(firstResult.length, 1);
        
        // Second call - should use cache
        const secondResult = sourceCode.getInlineConfigNodes();
        assert.strictEqual(secondResult.length, 1);
        
        // Verify it's the same array instance (not just equal content)
        assert.strictEqual(firstResult, secondResult);
    });
});
