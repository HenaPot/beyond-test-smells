const assert = require('assert');
const eslint = require('eslint');
const SourceCode = eslint.SourceCode;

describe('SourceCode.prototype.isSpaceBetweenTokens', () => {
    let sourceCode;

    beforeEach(() => {
        // Create a SourceCode instance with simple code for testing
        const text = 'var x = 1 + 2;\n// comment\nlet y=3;';
        sourceCode = new SourceCode(text, {
            ast: {
                type: 'Program',
                loc: { start: { line: 1, column: 0 }, end: { line: 3, column: 7 } },
                range: [0, text.length],
                body: []
            },
            tokens: [],
            comments: []
        });
    });

    it('should return false for adjacent tokens with no space', () => {
        const token1 = createToken(0, 3, 'var');
        const token2 = createToken(4, 5, 'x');
        assert.strictEqual(sourceCode.isSpaceBetweenTokens(token1, token2), false);
    });

    it('should return true for tokens with single space between', () => {
        const token1 = createToken(4, 5, 'x');
        const token2 = createToken(6, 7, '=');
        assert.strictEqual(sourceCode.isSpaceBetweenTokens(token1, token2), true);
    });

    it('should return true for tokens with multiple spaces between', () => {
        const token1 = createToken(7, 8, '=');
        const token2 = createToken(9, 10, '1');
        assert.strictEqual(sourceCode.isSpaceBetweenTokens(token1, token2), true);
    });

    it('should return true for tokens separated by newline', () => {
        const token1 = createToken(14, 15, ';');
        const token2 = createToken(16, 19, 'let');
        assert.strictEqual(sourceCode.isSpaceBetweenTokens(token1, token2), true);
    });

    it('should return false for same token passed twice', () => {
        const token = createToken(0, 3, 'var');
        assert.strictEqual(sourceCode.isSpaceBetweenTokens(token, token), false);
    });

    it('should throw for undefined tokens', () => {
        const token = createToken(0, 3, 'var');
        assert.throws(() => sourceCode.isSpaceBetweenTokens(undefined, token));
        assert.throws(() => sourceCode.isSpaceBetweenTokens(token, undefined));
    });

    it('should throw for invalid token locations', () => {
        const token1 = createToken(0, 3, 'var');
        const token2 = createToken(100, 103, 'foo'); // out of bounds
        assert.throws(() => sourceCode.isSpaceBetweenTokens(token1, token2));
    });

    // Helper function to create mock tokens
    function createToken(start, end, value) {
        return {
            type: 'Identifier',
            value,
            range: [start, end],
            loc: {
                start: { line: 1, column: start },
                end: { line: 1, column: end }
            }
        };
    }
});
