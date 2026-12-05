const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;
const { isSpaceBetweenTokens } = SourceCode.prototype;

describe('isSpaceBetweenTokens', () => {
  let sourceCode;

  before(() => {
    // Create a SourceCode instance with sample text for testing
    const text = 'var x = 1; // comment\nlet y = 2;';
    const ast = new eslint.Linter().verify(text, {
      parserOptions: { ecmaVersion: 2020 }
    });
    sourceCode = new SourceCode(text, ast);
  });

  it('should return true when there is whitespace between tokens', () => {
    const tokens = sourceCode.ast.tokens;
    const varToken = tokens.find(t => t.value === 'var');
    const xToken = tokens.find(t => t.value === 'x');
    
    assert.strictEqual(
      sourceCode.isSpaceBetweenTokens(varToken, xToken),
      true
    );
  });

  it('should return false when there is no whitespace between tokens', () => {
    const tokens = sourceCode.ast.tokens;
    const xToken = tokens.find(t => t.value === 'x');
    const equalsToken = tokens.find(t => t.value === '=');
    
    assert.strictEqual(
      sourceCode.isSpaceBetweenTokens(xToken, equalsToken),
      false
    );
  });

  it('should return false for consecutive tokens', () => {
    const tokens = sourceCode.ast.tokens;
    const oneToken = tokens.find(t => t.value === '1');
    const semiToken = tokens.find(t => t.value === ';');
    
    assert.strictEqual(
      sourceCode.isSpaceBetweenTokens(oneToken, semiToken),
      false
    );
  });

  it('should handle comments between tokens', () => {
    const tokens = sourceCode.ast.tokens;
    const semiToken1 = tokens.find(t => t.value === ';' && t.loc.start.line === 1);
    const letToken = tokens.find(t => t.value === 'let');
    
    assert.strictEqual(
      sourceCode.isSpaceBetweenTokens(semiToken1, letToken),
      true
    );
  });

  it('should throw error when first token is not provided', () => {
    const tokens = sourceCode.ast.tokens;
    const xToken = tokens.find(t => t.value === 'x');
    
    assert.throws(
      () => sourceCode.isSpaceBetweenTokens(null, xToken),
      Error
    );
  });

  it('should throw error when second token is not provided', () => {
    const tokens = sourceCode.ast.tokens;
    const varToken = tokens.find(t => t.value === 'var');
    
    assert.throws(
      () => sourceCode.isSpaceBetweenTokens(varToken, null),
      Error
    );
  });
});
