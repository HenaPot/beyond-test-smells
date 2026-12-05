const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.getSourceCode', () => {
  let linter;

  beforeEach(() => {
    linter = new Linter();
  });

  it('should return undefined when no source code has been processed', () => {
    const sourceCode = linter.getSourceCode();
    assert.strictEqual(sourceCode, undefined);
  });

  it('should return the last processed source code', () => {
    const sourceText = 'const x = 1;';
    const filename = 'test.js';
    
    // Process some source code to set lastSourceCode
    linter.verify(sourceText, { rules: {} }, filename);

    const sourceCode = linter.getSourceCode();
    assert.ok(sourceCode);
    assert.strictEqual(typeof sourceCode, 'object');
    assert.strictEqual(sourceCode.text, sourceText);
  });

  it('should return the same source code object when called multiple times', () => {
    const sourceText = 'const x = 1;';
    const filename = 'test.js';
    
    linter.verify(sourceText, { rules: {} }, filename);

    const sourceCode1 = linter.getSourceCode();
    const sourceCode2 = linter.getSourceCode();
    assert.strictEqual(sourceCode1, sourceCode2);
  });

  it('should reflect the most recently processed source code', () => {
    const sourceText1 = 'const x = 1;';
    const sourceText2 = 'const y = 2;';
    const filename = 'test.js';
    
    linter.verify(sourceText1, { rules: {} }, filename);
    const sourceCode1 = linter.getSourceCode();

    linter.verify(sourceText2, { rules: {} }, filename);
    const sourceCode2 = linter.getSourceCode();

    assert.notStrictEqual(sourceCode1, sourceCode2);
    assert.strictEqual(sourceCode1.text, sourceText1);
    assert.strictEqual(sourceCode2.text, sourceText2);
  });
});
