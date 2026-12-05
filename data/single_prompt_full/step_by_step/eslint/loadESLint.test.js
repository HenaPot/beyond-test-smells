const assert = require('assert');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');
const eslint = require('eslint');

// Save original implementations
const originalShouldUseFlatConfig = eslint.shouldUseFlatConfig;

describe('loadESLint', () => {
  let shouldUseFlatConfigStub;

  beforeEach(() => {
    // Stub the shouldUseFlatConfig function before each test
    shouldUseFlatConfigStub = sinon.stub(eslint, 'shouldUseFlatConfig');
  });

  afterEach(() => {
    // Restore the original implementation after each test
    shouldUseFlatConfigStub.restore();
  });

  it('should return ESLint when useFlatConfig is true', async () => {
    const result = await eslint.loadESLint({ useFlatConfig: true });
    assert.strictEqual(result, eslint.ESLint);
    assert.ok(!shouldUseFlatConfigStub.called, 'should not check config');
  });

  it('should return LegacyESLint when useFlatConfig is false', async () => {
    const result = await eslint.loadESLint({ useFlatConfig: false });
    assert.strictEqual(result, eslint.LegacyESLint);
    assert.ok(!shouldUseFlatConfigStub.called, 'should not check config');
  });

  it('should use shouldUseFlatConfig result when no parameter provided', async () => {
    shouldUseFlatConfigStub.resolves(true);
    const result = await eslint.loadESLint();
    assert.strictEqual(result, eslint.ESLint);
    assert.ok(shouldUseFlatConfigStub.calledOnce);
  });

  it('should return LegacyESLint when shouldUseFlatConfig resolves false', async () => {
    shouldUseFlatConfigStub.resolves(false);
    const result = await eslint.loadESLint();
    assert.strictEqual(result, eslint.LegacyESLint);
    assert.ok(shouldUseFlatConfigStub.calledOnce);
  });

  it('should ignore additional parameters like cwd', async () => {
    shouldUseFlatConfigStub.resolves(true);
    const result = await eslint.loadESLint({ cwd: '/some/path' });
    assert.strictEqual(result, eslint.ESLint);
    assert.ok(shouldUseFlatConfigStub.calledOnce);
  });

  it('should reject when shouldUseFlatConfig rejects', async () => {
    const testError = new Error('Test error');
    shouldUseFlatConfigStub.rejects(testError);
    
    try {
      await eslint.loadESLint();
      assert.fail('Should have thrown an error');
    } catch (error) {
      assert.strictEqual(error, testError);
    }
  });
});
