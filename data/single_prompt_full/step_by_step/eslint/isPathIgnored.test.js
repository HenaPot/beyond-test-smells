const assert = require('assert');
const eslint = require('eslint');
const path = require('path');
const { ESLint } = eslint;

describe('ESLint.prototype.isPathIgnored', function() {
  let eslintInstance;

  before(function() {
    // Create ESLint instance with default configuration
    eslintInstance = new ESLint();
  });

  it('should return true for ignored file paths', async function() {
    // Assuming node_modules is ignored by default
    const result = await eslintInstance.isPathIgnored(path.join('node_modules', 'some-package', 'file.js'));
    assert.strictEqual(result, true);
  });

  it('should return false for non-ignored file paths', async function() {
    // Create a test file that shouldn't be ignored
    const testFile = path.join(__dirname, 'test-file.js');
    const result = await eslintInstance.isPathIgnored(testFile);
    assert.strictEqual(result, false);
  });

  it('should handle empty path string', async function() {
    const result = await eslintInstance.isPathIgnored('');
    assert.strictEqual(typeof result, 'boolean');
  });

  it('should handle non-string input', async function() {
    try {
      await eslintInstance.isPathIgnored(null);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert(err instanceof TypeError);
    }
  });

  it('should handle relative paths correctly', async function() {
    const relativePath = './test-file.js';
    const result = await eslintInstance.isPathIgnored(relativePath);
    assert.strictEqual(typeof result, 'boolean');
  });

  it('should handle absolute paths correctly', async function() {
    const absolutePath = path.resolve('test-file.js');
    const result = await eslintInstance.isPathIgnored(absolutePath);
    assert.strictEqual(typeof result, 'boolean');
  });

  it('should handle paths with special characters', async function() {
    const specialPath = 'file with spaces.js';
    const result = await eslintInstance.isPathIgnored(specialPath);
    assert.strictEqual(typeof result, 'boolean');
  });
});
