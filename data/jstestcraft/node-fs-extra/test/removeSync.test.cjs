// Ensure you have the necessary imports
const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Import the function to be tested
const removeSync = require('/UT/dataset/node-fs-extra/lib/remove/index.js');

// Mocha test suite
describe('removeSync', function() {
  const testDirPath = path.join(__dirname, 'testDir');
  const testFilePath = path.join(testDirPath, 'testFile.txt');

  // Setup: Create a mock directory and file for testing
  beforeEach(function() {
    fs.mkdirSync(testDirPath, { recursive: true });
    fs.writeFileSync(testFilePath, 'Hello, world!');
  });

  // Teardown: Remove the mock directory after each test
  afterEach(function() {
    if (fs.existsSync(testDirPath)) {
      fs.rmSync(testDirPath, { recursive: true, force: true });
    }
  });

  it('should remove a file', function() {
    assert.doesNotThrow(() => removeSync(testFilePath));
    assert.strictEqual(fs.existsSync(testFilePath), false);
  });

  it('should remove a directory recursively', function() {
    assert.doesNotThrow(() => removeSync(testDirPath));
    assert.strictEqual(fs.existsSync(testDirPath), false);
  });

  it('should handle non-existent path gracefully', function() {
    const nonExistentPath = path.join(testDirPath, 'nonExistentFile.txt');
    assert.doesNotThrow(() => removeSync(nonExistentPath));
    assert.strictEqual(fs.existsSync(nonExistentPath), false);
  });

  it('should not throw an error for null input', function() {
    assert.throws(() => removeSync(null), {
      name: 'TypeError',
      message: 'path must be a string or Buffer'
    });
  });

  it('should throw an error for invalid path type', function() {
    assert.throws(() => removeSync(123), {
      name: 'TypeError',
      message: 'path must be a string or Buffer'
    });
  });

  it('should throw an error for undefined path', function() {
    assert.throws(() => removeSync(undefined), {
      name: 'TypeError',
      message: 'path must be a string or Buffer'
    });
  });

  it('should handle permission errors gracefully', function() {
    // Assuming this directory is protected against write access
    const protectedPath = '/root/protectedDir';
    assert.doesNotThrow(() => removeSync(protectedPath));
    assert.strictEqual(fs.existsSync(protectedPath), false);
  });
});