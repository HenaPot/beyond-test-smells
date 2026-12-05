const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;
const { Directive } = require('eslint/lib/shared/types');

describe('SourceCode.prototype.getDisableDirectives', () => {
    let sourceCode;

    beforeEach(() => {
        // Reset cache between tests
        sourceCode = new SourceCode({
            text: '',
            ast: {
                type: 'Program',
                body: [],
                comments: [],
                tokens: [],
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } },
                range: [0, 0]
            }
        });
    });

    it('should return empty arrays when no directives exist', () => {
        const result = sourceCode.getDisableDirectives();
        assert.deepStrictEqual(result, {
            problems: [],
            directives: []
        });
    });

    it('should parse eslint-disable directive', () => {
        sourceCode.ast.comments = [{
            type: 'Block',
            value: 'eslint-disable no-console',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 25 } },
            range: [0, 25]
        }];

        const result = sourceCode.getDisableDirectives();
        assert.strictEqual(result.problems.length, 0);
        assert.strictEqual(result.directives.length, 1);
        assert.strictEqual(result.directives[0].type, 'disable');
        assert.strictEqual(result.directives[0].value, 'no-console');
    });

    it('should parse eslint-disable-line directive', () => {
        sourceCode.ast.comments = [{
            type: 'Line',
            value: 'eslint-disable-line no-console',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 28 } },
            range: [0, 28]
        }];

        const result = sourceCode.getDisableDirectives();
        assert.strictEqual(result.problems.length, 0);
        assert.strictEqual(result.directives.length, 1);
        assert.strictEqual(result.directives[0].type, 'disable-line');
    });

    it('should reject multi-line eslint-disable-line directive', () => {
        sourceCode.ast.comments = [{
            type: 'Line',
            value: 'eslint-disable-line no-console',
            loc: { start: { line: 1, column: 0 }, end: { line: 2, column: 0 } },
            range: [0, 28]
        }];

        const result = sourceCode.getDisableDirectives();
        assert.strictEqual(result.problems.length, 1);
        assert.strictEqual(result.directives.length, 0);
        assert.match(result.problems[0].message, /should not span multiple lines/);
    });

    it('should ignore non-directive comments', () => {
        sourceCode.ast.comments = [{
            type: 'Line',
            value: 'just a regular comment',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 22 } },
            range: [0, 22]
        }];

        const result = sourceCode.getDisableDirectives();
        assert.deepStrictEqual(result, {
            problems: [],
            directives: []
        });
    });

    it('should parse justification text', () => {
        sourceCode.ast.comments = [{
            type: 'Block',
            value: 'eslint-disable no-console -- justification text',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 45 } },
            range: [0, 45]
        }];

        const result = sourceCode.getDisableDirectives();
        assert.strictEqual(result.directives[0].justification, 'justification text');
    });

    it('should cache results between calls', () => {
        sourceCode.ast.comments = [{
            type: 'Block',
            value: 'eslint-disable no-console',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 25 } },
            range: [0, 25]
        }];

        // First call
        const firstResult = sourceCode.getDisableDirectives();
        
        // Modify comments - shouldn't affect cached result
        sourceCode.ast.comments = [];
        
        // Second call should return cached result
        const secondResult = sourceCode.getDisableDirectives();
        assert.strictEqual(secondResult, firstResult);
    });

    it('should reject line comment for block-only directives', () => {
        sourceCode.ast.comments = [{
            type: 'Line',
            value: 'eslint-disable no-console',
            loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 25 } },
            range: [0, 25]
        }];

        const result = sourceCode.getDisableDirectives();
        assert.strictEqual(result.directives.length, 0);
    });
});
