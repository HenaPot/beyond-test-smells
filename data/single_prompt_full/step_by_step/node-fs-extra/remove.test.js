const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { promisify } = require('util');
const mkdirp = promisify(fs_extra.mkdirp);
const writeFile = promisify(fs.writeFile);

describe('fs_extra.remove', function() {
  const testDir = path.join(__dirname, 'test-temp');
  const testFile = path.join(testDir, 'test.txt');
  const nonExistentPath = path.join(testDir, 'nonexistent');

  // Setup before all tests
  before(async function() {
    await mkdirp(testDir);
    await writeFile(testFile, 'test content');
  });

  // Cleanup after all tests
  after(async function() {
    try {
      await fs_extra.remove(testDir);
    } catch (err) {
      // Ignore cleanup errors
    }
  });

  describe('Promise interface', function() {
    it('should remove a file successfully', async function() {
      await fs_extra.remove(testFile);
      assert.strictEqual(fs.existsSync(testFile), false);
    });

    it('should reject when path does not exist', async function() {
      try {
        await fs_extra.remove(nonExistentPath);
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    });

    it('should reject with TypeError for non-string path', async function() {
      try {
        await fs_extra.remove(123);
        assert.fail('Should have thrown a TypeError');
      } catch (err) {
        assert.ok(err instanceof TypeError);
      }
    });
  });

  describe('Callback interface', function() {
    it('should remove a directory and call callback', function(done) {
      const tempDir = path.join(testDir, 'temp-dir');
      fs.mkdirSync(tempDir);

      fs_extra.remove(tempDir, (err) => {
        try {
          assert.ifError(err);
          assert.strictEqual(fs.existsSync(tempDir), false);
          done();
        } catch (assertErr) {
          done(assertErr);
        }
      });
    });

    it('should call callback with error for non-existent path', function(done) {
      fs_extra.remove(nonExistentPath, (err) => {
        try {
          assert.ok(err instanceof Error);
          done();
        } catch (assertErr) {
          done(assertErr);
        }
      });
    });

    it('should throw when no callback is provided', function() {
      assert.throws(() => {
        fs_extra.remove(testFile, null);
      }, /Expected callback to be a function/);
    });
  });

  describe('Edge cases', function() {
    it('should handle empty string path', async function() {
      try {
        await fs_extra.remove('');
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    });

    it('should handle concurrent removal attempts', async function() {
      const concurrentDir = path.join(testDir, 'concurrent');
      await mkdirp(concurrentDir);

      // Start two removal operations concurrently
      const promises = [
        fs_extra.remove(concurrentDir),
        fs_extra.remove(concurrentDir)
      ];

      // At least one should succeed, others may fail
      const results = await Promise.allSettled(promises);
      const success = results.some(r => r.status === 'fulfilled');
      const failures = results.some(r => r.status === 'rejected');
      
      assert.ok(success, 'At least one removal should succeed');
      assert.strictEqual(fs.existsSync(concurrentDir), false);
    });
  });
});
