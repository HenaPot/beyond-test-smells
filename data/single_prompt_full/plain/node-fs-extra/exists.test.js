const assert = require('assert');
const fs_extra = require('fs-extra');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

describe('fs_extra.exists', function() {
  const testDir = path.join(__dirname, 'test-temp');
  const existingFile = path.join(testDir, 'exists.txt');
  const nonExistingFile = path.join(testDir, 'does-not-exist.txt');

  before(async function() {
    // Create test directory and file
    await fs_extra.ensureDir(testDir);
    await fs_extra.writeFile(existingFile, 'test content');
  });

  after(async function() {
    // Clean up
    await fs_extra.remove(testDir);
  });

  it('should return true for existing file (callback)', function(done) {
    fs_extra.exists(existingFile, (exists) => {
      assert.strictEqual(exists, true);
      done();
    });
  });

  it('should return false for non-existing file (callback)', function(done) {
    fs_extra.exists(nonExistingFile, (exists) => {
      assert.strictEqual(exists, false);
      done();
    });
  });

  it('should return Promise that resolves to true for existing file', async function() {
    const exists = await fs_extra.exists(existingFile);
    assert.strictEqual(exists, true);
  });

  it('should return Promise that resolves to false for non-existing file', async function() {
    const exists = await fs_extra.exists(nonExistingFile);
    assert.strictEqual(exists, false);
  });

  it('should work with both callback and Promise styles', async function() {
    // Test callback style
    const callbackResult = await promisify(fs_extra.exists)(existingFile);
    assert.strictEqual(callbackResult, true);

    // Test Promise style
    const promiseResult = await fs_extra.exists(existingFile);
    assert.strictEqual(promiseResult, true);
  });

  it('should handle directory paths correctly', async function() {
    const exists = await fs_extra.exists(testDir);
    assert.strictEqual(exists, true);
  });

  it('should reject when filename is not provided (callback)', function(done) {
    fs_extra.exists(undefined, (exists) => {
      assert.strictEqual(exists, false);
      done();
    });
  });

  it('should resolve to false when filename is not provided (Promise)', async function() {
    const exists = await fs_extra.exists(undefined);
    assert.strictEqual(exists, false);
  });
});
