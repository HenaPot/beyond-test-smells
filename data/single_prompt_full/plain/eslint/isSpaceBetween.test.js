const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.isSpaceBetween', () => {
    let sourceCode;

    before(() => {
        // Create a SourceCode instance with sample code for testing
        const text = 'var x = 1; // comment\nconst y = 2;';
        const ast = new eslint.Linter().verify(text, {
            parserOptions: { ecmaVersion: 2020 },
            rules: {}
        });
        sourceCode = new SourceCode(text, ast);
    });

    it('should return true when there is whitespace between tokens', () => {
        const varToken = sourceCode.getFirstToken();
        const xToken = sourceCode.getTokenAfter(varToken);
        assert.strictEqual(sourceCode.isSpaceBetween(varToken, xToken), true);
    });

    it('should return false when there is no whitespace between tokens', () => {
        const xToken = sourceCode.getTokenAfter(sourceCode.getFirstToken());
        const equalsToken = sourceCode.getTokenAfter(xToken);
        assert.strictEqual(sourceCode.isSpaceBetween(xToken, equalsToken), false);
    });

    it('should return true when there are multiple spaces between tokens', () => {
        const text = 'let  x = 1;'; // Notice two spaces
        const ast = new eslint.Linter().verify(text, {
            parserOptions: { ecmaVersion: 2020 },
            rules: {}
        });
        const customSourceCode = new SourceCode(text, ast);
        const letToken = customSourceCode.getFirstToken();
        const xToken = customSourceCode.getTokenAfter(letToken);
        assert.strictEqual(customSourceCode.isSpaceBetween(letToken, xToken), true);
    });

    it('should return false for adjacent punctuation tokens', () => {
        const equalsToken = sourceCode.getTokenByRangeStart(7); // = token
        const oneToken = sourceCode.getTokenAfter(equalsToken);
        assert.strictEqual(sourceCode.isSpaceBetween(equalsToken, oneToken), false);
    });

    it('should return true between line comment and next token', () => {
        const semicolonToken = sourceCode.getTokenByRangeStart(8); // ; after 1
        const constToken = sourceCode.getTokenAfter(semicolonToken, { includeComments: true });
        const nextToken = sourceCode.getTokenAfter(constToken);
        assert.strictEqual(sourceCode.isSpaceBetween(constToken, nextToken), true);
    });

    it('should throw when either token is invalid', () => {
        const validToken = sourceCode.getFirstToken();
        assert.throws(() => sourceCode.isSpaceBetween(null, validToken), TypeError);
        assert.throws(() => sourceCode.isSpaceBetween(validToken, {}), TypeError);
    });
});
