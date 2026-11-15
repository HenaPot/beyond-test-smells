const assert = require('assert');
const { equalTokens } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

// Mock sourceCode object with getTokens method
const mockSourceCode = (tokens) => ({
  getTokens: (node) => tokens[node] || []
});

describe('equalTokens', function() {
  it('should return true for identical token sequences', function() {
    const left = 'a';
    const right = 'b';
    
    const sourceCode = mockSourceCode({
      a: [{ type: 'Identifier', value: 'foo' }],
      b: [{ type: 'Identifier', value: 'foo' }]
    });

    assert.strictEqual(equalTokens(left, right, sourceCode), true);
  });

  it('should return false for different token lengths', function() {
    const left = 'a';
    const right = 'b';

    const sourceCode = mockSourceCode({
      a: [{ type: 'Identifier', value: 'foo' }],
      b: [{ type: 'Identifier', value: 'foo' }, { type: 'Punctuator', value: ';' }]
    });

    assert.strictEqual(equalTokens(left, right, sourceCode), false);
  });

  it('should return false for different token types', function() {
    const left = 'a';
    const right = 'b';

    const sourceCode = mockSourceCode({
      a: [{ type: 'Identifier', value: 'foo' }],
      b: [{ type: 'Keyword', value: 'foo' }]
    });

    assert.strictEqual(equalTokens(left, right, sourceCode), false);
  });

  it('should return false for different token values', function() {
    const left = 'a';
    const right = 'b';

    const sourceCode = mockSourceCode({
      a: [{ type: 'Identifier', value: 'foo' }],
      b: [{ type: 'Identifier', value: 'bar' }]
    });

    assert.strictEqual(equalTokens(left, right, sourceCode), false);
  });

  it('should handle empty token arrays', function() {
    const left = 'a';
    const right = 'b';

    const sourceCode = mockSourceCode({
      a: [],
      b: []
    });

    assert.strictEqual(equalTokens(left, right, sourceCode), true);
  });

  it('should handle null, undefined, and invalid inputs gracefully', function() {
    const sourceCode = mockSourceCode({});

    assert.strictEqual(equalTokens(null, null, sourceCode), true);
    assert.strictEqual(equalTokens(undefined, undefined, sourceCode), true);
    assert.strictEqual(equalTokens(null, undefined, sourceCode), true);
    assert.strictEqual(equalTokens('a', null, sourceCode), false);
    assert.strictEqual(equalTokens('a', undefined, sourceCode), false);
  });
});