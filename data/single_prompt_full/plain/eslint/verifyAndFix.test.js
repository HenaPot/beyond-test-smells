const assert = require('assert');
const eslint = require('eslint');
const { Linter } = eslint;

describe('Linter.prototype.verifyAndFix', () => {
  let linter;

  beforeEach(() => {
    linter = new Linter();
  });

  it('should return fixed code when fixable errors exist', () => {
    const code = 'var foo = "bar";\n';
    const config = {
      rules: {
        'no-var': 'error',
        'quotes': ['error', 'single']
      }
    };

    const result = linter.verifyAndFix(code, config);

    assert.strictEqual(typeof result, 'object');
    assert.strictEqual(result.fixed, true);
    assert.notStrictEqual(result.output, code);
    assert.strictEqual(result.output.includes('const'), true);
    assert.strictEqual(result.output.includes("'bar'"), true);
    assert(Array.isArray(result.messages));
  });

  it('should not fix code when fix option is false', () => {
    const code = 'var foo = "bar";\n';
    const config = {
      rules: {
        'no-var': 'error'
      }
    };
    const options = { fix: false };

    const result = linter.verifyAndFix(code, config, options);

    assert.strictEqual(result.fixed, false);
    assert.strictEqual(result.output, code);
    assert(result.messages.some(m => m.ruleId === 'no-var'));
  });

  it('should handle fatal syntax errors', () => {
    const code = 'var foo = ;\n'; // Invalid syntax
    const config = { rules: {} };
    const result = linter.verifyAndFix(code, config);

    assert.strictEqual(result.fixed, false);
    assert.strictEqual(result.output, '');
    assert.strictEqual(result.messages.length, 1);
    assert.strictEqual(result.messages[0].fatal, true);
  });

  it('should detect circular fixes and stop', () => {
    // Mock a scenario where fixes keep alternating between two states
    const originalVerify = linter.verify.bind(linter);
    let callCount = 0;
    
    linter.verify = function() {
      callCount++;
      if (callCount === 1) {
        return [{ ruleId: 'mock-rule', message: 'Mock error', fix: { range: [0, 3], text: 'fix1' } }];
      } else if (callCount === 2) {
        return [{ ruleId: 'mock-rule', message: 'Mock error', fix: { range: [0, 4], text: 'fix2' } }];
      } else {
        return [];
      }
    };

    const result = linter.verifyAndFix('test', { rules: {} });
    
    // Restore original verify
    linter.verify = originalVerify;

    assert.strictEqual(result.fixed, true);
    assert(callCount <= 3); // Should detect circularity and stop
  });

  it('should collect stats when stats option is provided', () => {
    const code = 'var foo = "bar";\n';
    const config = {
      rules: {
        'no-var': 'error'
      }
    };
    const options = { stats: true };

    const result = linter.verifyAndFix(code, config, options);
    const slots = eslint.linter.internalSlotsMap.get(linter);

    assert.strictEqual(typeof slots.times, 'object');
    assert(Array.isArray(slots.times.passes));
    assert(slots.times.passes.length > 0);
    assert.strictEqual(typeof slots.fixPasses, 'number');
  });

  it('should limit to MAX_AUTOFIX_PASSES iterations', () => {
    // Mock verify to always return a fixable error
    const originalVerify = linter.verify.bind(linter);
    linter.verify = function() {
      return [{ ruleId: 'mock-rule', message: 'Mock error', fix: { range: [0, 3], text: 'fixed' } }];
    };

    const result = linter.verifyAndFix('test', { rules: {} });
    
    // Restore original verify
    linter.verify = originalVerify;

    assert.strictEqual(result.fixed, true);
    assert.strictEqual(result.output, 'fixed');
  });
});
