const assert = require('assert');
const fs_extra = require('fs-extra');
const path = require('path');
const { promisify } = require('util');

describe('fs_extra.pathExists', function() {
  const testDir = path.join(__dirname, 'test-temp');
  const existingFile = path.join(testDir, 'exists.txt');
  const nonExistingFile = path.join(testDir, 'nonexistent.txt');

  // Setup and teardown
  before(async function() {
    await fs_extra.ensureDir(testDir);
    await fs_extra.writeFile(existingFile, 'test content');
  });

  after(async function() {
    await fs_extra.remove(testDir);
  });

  describe('Promise-based usage', function() {
    it('should return true for existing path', async function() {
      const exists = await fs_extra.pathExists(existingFile);
      assert.strictEqual(exists, true);
    });

    it('should return false for non-existing path', async function() {
      const exists = await fs_extra.pathExists(nonExistingFile);
      assert.strictEqual(exists, false);
    });

    it('should reject when path is invalid', async function() {
      const invalidPath = null;
      try {
        await fs_extra.pathExists(invalidPath);
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    });
  });

  describe('Callback-based usage', function() {
    it('should callback with true for existing path', function(done) {
      fs_extra.pathExists(existingFile, (err, exists) => {
        assert.ifError(err);
        assert.strictEqual(exists, true);
        done();
      });
    });

    it('should callback with false for non-existing path', function(done) {
      fs_extra.pathExists(nonExistingFile, (err, exists) => {
        assert.ifError(err);
        assert.strictEqual(exists, false);
        done();
      });
    });

    it('should callback with error for invalid path', function(done) {
      const invalidPath = null;
      fs_extra.pathExists(invalidPath, (err, exists) => {
        assert.ok(err instanceof Error);
        assert.strictEqual(exists, undefined);
        done();
      });
    });
  });

  describe('Edge cases', function() {
    it('should work with directory paths', async function() {
      const exists = await fs_extra.pathExists(testDir);
      assert.strictEqual(exists, true);
    });

    it('should return false for empty string path', async function() {
      const exists = await fs_extra.pathExists('');
      assert.strictEqual(exists, false);
    });
  });
});
