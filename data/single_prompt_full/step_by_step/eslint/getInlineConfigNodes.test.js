const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.getInlineConfigNodes', () => {
    // Helper function to create a SourceCode instance with given text
    function createSourceCode(text) {
        return new SourceCode(text, {
            type: 'Script',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } },
            range: [0, 0],
            body: [],
            comments: [],
            tokens: []
        });
    }

    // Helper to add comments to a SourceCode instance
    function addComments(sourceCode, comments) {
        sourceCode.ast.comments = comments.map(comment => ({
            type: comment.type,
            value: comment.value,
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } },
            range: [0, 0]
        }));
    }

    it('should return empty array when no comments exist', () => {
        const sourceCode = createSourceCode('');
        const result = sourceCode.getInlineConfigNodes();
        assert.deepStrictEqual(result, []);
    });

    it('should ignore shebang comments', () => {
        const sourceCode = createSourceCode('');
        addComments(sourceCode, [
            { type: 'Shebang', value: '#!/usr/bin/env node' }
        ]);
        const result = sourceCode.getInlineConfigNodes();
        assert.deepStrictEqual(result, []);
    });

    it('should ignore non-directive comments', () => {
        const sourceCode = createSourceCode('');
        addComments(sourceCode, [
            { type: 'Line', value: ' just a regular comment' },
            { type: 'Block', value: ' another normal comment ' }
        ]);
        const result = sourceCode.getInlineConfigNodes();
        assert.deepStrictEqual(result, []);
    });

    it('should include valid block-style eslint directives', () => {
        const sourceCode = createSourceCode('');
        addComments(sourceCode, [
            { type: 'Block', value: 'eslint-disable no-console' }
        ]);
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].value, 'eslint-disable no-console');
    });

    it('should include valid line-style eslint-disable-line directives', () => {
        const sourceCode = createSourceCode('');
        addComments(sourceCode, [
            { type: 'Line', value: ' eslint-disable-line no-console' }
        ]);
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].value, ' eslint-disable-line no-console');
    });

    it('should include valid line-style eslint-disable-next-line directives', () => {
        const sourceCode = createSourceCode('');
        addComments(sourceCode, [
            { type: 'Line', value: ' eslint-disable-next-line no-console' }
        ]);
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].value, ' eslint-disable-next-line no-console');
    });

    it('should ignore invalid line-style directives', () => {
        const sourceCode = createSourceCode('');
        addComments(sourceCode, [
            { type: 'Line', value: ' eslint-enable no-console' }
        ]);
        const result = sourceCode.getInlineConfigNodes();
        assert.deepStrictEqual(result, []);
    });

    it('should cache results for subsequent calls', () => {
        const sourceCode = createSourceCode('');
        addComments(sourceCode, [
            { type: 'Block', value: 'eslint-disable no-console' }
        ]);
        
        const firstResult = sourceCode.getInlineConfigNodes();
        const secondResult = sourceCode.getInlineConfigNodes();
        
        assert.strictEqual(firstResult.length, 1);
        assert.strictEqual(firstResult, secondResult); // Same reference means cached
    });

    it('should handle mixed valid and invalid comments', () => {
        const sourceCode = createSourceCode('');
        addComments(sourceCode, [
            { type: 'Shebang', value: '#!/usr/bin/env node' },
            { type: 'Block', value: 'eslint-disable no-console' },
            { type: 'Line', value: ' just a comment' },
            { type: 'Line', value: ' eslint-disable-line no-alert' }
        ]);
        const result = sourceCode.getInlineConfigNodes();
        assert.strictEqual(result.length, 2);
        assert.strictEqual(result[0].value, 'eslint-disable no-console');
        assert.strictEqual(result[1].value, ' eslint-disable-line no-alert');
    });
});
