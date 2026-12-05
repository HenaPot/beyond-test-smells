const assert = require('assert');
const fs = require('fs');
const fs_extra = require('fs-extra');
const path = require('path');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('fs_extra.exists', () => {
  const testDir = path.join(__dirname, 'test-temp');
  const existingFile = path.join(testDir, 'file.txt');
  const nonExistingFile = path.join(testDir, 'nonexistent.txt');

  beforeEach(async () => {
    await fs_extra.ensureDir(testDir);
    await fs_extra.writeFile(existingFile, 'test content');
  });

  afterEach(async () => {
    await fs_extra.remove(testDir);
  });

  describe('callback interface', () => {
    it('should return true for existing file', (done) => {
      fs_extra.exists(existingFile, (exists) => {
        assert.strictEqual(exists, true);
        done();
      });
    });

    it('should return false for non-existent file', (done) => {
      fs_extra.exists(nonExistingFile, (exists) => {
        assert.strictEqual(exists, false);
        done();
      });
    });

    it('should handle empty string path', (done) => {
      fs_extra.exists('', (exists) => {
        assert.strictEqual(exists, false);
        done();
      });
    });
  });

  describe('promise interface', () => {
    it('should resolve with true for existing file', async () => {
      const exists = await fs_extra.exists(existingFile);
      assert.strictEqual(exists, true);
    });

    it('should resolve with false for non-existent file', async () => {
      const exists = await fs_extra.exists(nonExistingFile);
      assert.strictEqual(exists, false);
    });

    it('should resolve with false for empty string path', async () => {
      const exists = await fs_extra.exists('');
      assert.strictEqual(exists, false);
    });
  });

  describe('error cases', () => {
    it('should throw for non-string path (number)', async () => {
      try {
        await fs_extra.exists(123);
        assert.fail('Should have thrown');
      } catch (err) {
        assert(err instanceof TypeError);
      }
    });

    it('should throw for null path', async () => {
      try {
        await fs_extra.exists(null);
        assert.fail('Should have thrown');
      } catch (err) {
        assert(err instanceof TypeError);
      }
    });

    it('should throw if callback is not a function', () => {
      assert.throws(() => {
        fs_extra.exists(existingFile, 'not a function');
      }, TypeError);
    });
  });
});
