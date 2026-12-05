const assert = require('node:assert');
const sinon = require('sinon');
const eslint = require('eslint');

describe('loadESLint', () => {
  let originalShouldUseFlatConfig;

  before(() => {
    // Save original implementation
    originalShouldUseFlatConfig = eslint.shouldUseFlatConfig;
  });

  afterEach(() => {
    // Restore original implementation after each test
    eslint.shouldUseFlatConfig = originalShouldUseFlatConfig;
  });

  it('should return ESLint when useFlatConfig is true', async () => {
    const result = await eslint.loadESLint({ useFlatConfig: true });
    assert.strictEqual(result, eslint.ESLint);
  });

  it('should return LegacyESLint when useFlatConfig is false', async () => {
    const result = await eslint.loadESLint({ useFlatConfig: false });
    assert.strictEqual(result, eslint.LegacyESLint);
  });

  it('should use shouldUseFlatConfig when useFlatConfig is undefined', async () => {
    // Stub shouldUseFlatConfig to return true
    eslint.shouldUseFlatConfig = sinon.stub().resolves(true);
    const result = await eslint.loadESLint({ useFlatConfig: undefined });
    assert.strictEqual(result, eslint.ESLint);
    sinon.assert.calledOnce(eslint.shouldUseFlatConfig);

    // Stub shouldUseFlatConfig to return false
    eslint.shouldUseFlatConfig = sinon.stub().resolves(false);
    const result2 = await eslint.loadESLint(); // Also test without arguments
    assert.strictEqual(result2, eslint.LegacyESLint);
    sinon.assert.calledOnce(eslint.shouldUseFlatConfig);
  });

  it('should ignore cwd option if provided', async () => {
    // This test ensures the function doesn't throw with unexpected options
    eslint.shouldUseFlatConfig = sinon.stub().resolves(true);
    const result = await eslint.loadESLint({ cwd: '/some/path', useFlatConfig: true });
    assert.strictEqual(result, eslint.ESLint);
    sinon.assert.notCalled(eslint.shouldUseFlatConfig);
  });

  it('should default to empty object when no options provided', async () => {
    eslint.shouldUseFlatConfig = sinon.stub().resolves(false);
    const result = await eslint.loadESLint();
    assert.strictEqual(result, eslint.LegacyESLint);
    sinon.assert.calledOnce(eslint.shouldUseFlatConfig);
  });
});
