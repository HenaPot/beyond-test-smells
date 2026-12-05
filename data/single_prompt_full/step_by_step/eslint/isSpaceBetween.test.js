const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.isSpaceBetween', () => {
    let sourceCode;

    before(() => {
        // Create a SourceCode instance with sample code for testing
        const text = [
            'function foo() {',
            '  var x = 1; // comment',
            '  var y = 2;',
            '}'
        ].join('\n');
        
        const ast = {
            type: 'Program',
            body: [],
            range: [0, text.length],
            loc: {
                start: { line: 1, column: 0 },
                end: { line: 4, column: 1 }
            }
        };
        
        sourceCode = new SourceCode(text, ast);
    });

    it('should return false for adjacent tokens with no space', () => {
        // Mock tokens - in real usage these would come from the AST
        const token1 = { range: [0, 8], loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 8 } } };
        const token2 = { range: [8, 9], loc: { start: { line: 1, column: 8 }, end: { line: 1, column: 9 } } };
        
        assert.strictEqual(sourceCode.isSpaceBetween(token1, token2), false);
    });

    it('should return true for tokens separated by space', () => {
        const token1 = { range: [11, 14], loc: { start: { line: 2, column: 2 }, end: { line: 2, column: 5 } } };
        const token2 = { range: [15, 16], loc: { start: { line: 2, column: 6 }, end: { line: 2, column: 7 } } };
        
        assert.strictEqual(sourceCode.isSpaceBetween(token1, token2), true);
    });

    it('should return true for tokens separated by newline', () => {
        const token1 = { range: [30, 31], loc: { start: { line: 2, column: 21 }, end: { line: 2, column: 22 } } };
        const token2 = { range: [32, 36], loc: { start: { line: 3, column: 2 }, end: { line: 3, column: 6 } } };
        
        assert.strictEqual(sourceCode.isSpaceBetween(token1, token2), true);
    });

    it('should return true for tokens separated by comment', () => {
        const token1 = { range: [15, 16], loc: { start: { line: 2, column: 6 }, end: { line: 2, column: 7 } } };
        const token2 = { range: [22, 23], loc: { start: { line: 2, column: 13 }, end: { line: 2, column: 14 } } };
        
        // Note: Behavior might depend on implementation - whether comments count as space
        assert.strictEqual(sourceCode.isSpaceBetween(token1, token2), true);
    });

    it('should throw error when first token is invalid', () => {
        const token2 = { range: [0, 1], loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 1 } } };
        
        assert.throws(() => sourceCode.isSpaceBetween(null, token2), TypeError);
    });

    it('should throw error when second token is invalid', () => {
        const token1 = { range: [0, 1], loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 1 } } };
        
        assert.throws(() => sourceCode.isSpaceBetween(token1, undefined), TypeError);
    });

    it('should return false for non-consecutive tokens', () => {
        const token1 = { range: [0, 8], loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 8 } } };
        const token2 = { range: [30, 31], loc: { start: { line: 2, column: 21 }, end: { line: 2, column: 22 } } };
        
        assert.strictEqual(sourceCode.isSpaceBetween(token1, token2), false);
    });
});
