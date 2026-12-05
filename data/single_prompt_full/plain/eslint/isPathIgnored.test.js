const assert = require('assert');
const { ESLint } = require('eslint');
const path = require('path');

describe('ESLint.prototype.isPathIgnored', () => {
  let eslint;

  beforeEach(() => {
    eslint = new ESLint();
  });

  it('should return true for an ignored file path', async () => {
    // Create a temporary file path that would typically be ignored by ESLint
    const ignoredPath = path.join('node_modules', 'some-package', 'file.js');
    
    const isIgnored = await eslint.isPathIgnored(ignoredPath);
    assert.strictEqual(isIgnored, true);
  });

  it('should return false for a non-ignored file path', async () => {
    // Create a temporary file path that would not be ignored by ESLint
    const nonIgnoredPath = path.join('src', 'index.js');
    
    const isIgnored = await eslint.isPathIgnored(nonIgnoredPath);
    assert.strictEqual(isIgnored, false);
  });

  it('should handle relative paths correctly', async () => {
    const relativePath = './test/some-file.js';
    
    const isIgnored = await eslint.isPathIgnored(relativePath);
    // Just verify the function doesn't throw and returns a boolean
    assert(typeof isIgnored === 'boolean');
  });

  it('should handle absolute paths correctly', async () => {
    const absolutePath = path.resolve('test', 'some-file.js');
    
    const isIgnored = await eslint.isPathIgnored(absolutePath);
    // Just verify the function doesn't throw and returns a boolean
    assert(typeof isIgnored === 'boolean');
  });

  it('should return true when config is undefined', async () => {
    // Mock calculateConfigForFile to return undefined
    const originalMethod = eslint.calculateConfigForFile;
    eslint.calculateConfigForFile = async () => undefined;
    
    const isIgnored = await eslint.isPathIgnored('any-path.js');
    assert.strictEqual(isIgnored, true);
    
    // Restore original method
    eslint.calculateConfigForFile = originalMethod;
  });

  it('should return false when config is defined', async () => {
    // Mock calculateConfigForFile to return a config object
    const originalMethod = eslint.calculateConfigForFile;
    eslint.calculateConfigForFile = async () => ({ rules: {} });
    
    const isIgnored = await eslint.isPathIgnored('any-path.js');
    assert.strictEqual(isIgnored, false);
    
    // Restore original method
    eslint.calculateConfigForFile = originalMethod;
  });
});
