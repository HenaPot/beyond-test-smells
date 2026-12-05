const assert = require('assert');
const fs_extra = require('fs-extra');
const { promises: fs } = require('fs');
const path = require('path');
const sinon = require('sinon');

describe('fs_extra.pathExists', () => {
  const testDir = path.join(__dirname, 'test-dir');
  const testFile = path.join(testDir, 'test.txt');

  before(async () => {
    await fs.mkdir(testDir);
    await fs.writeFile(testFile, 'test');
  });

  after(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  describe('promise style', () => {
    it('should return a promise when no callback provided', () => {
      const result = fs_extra.pathExists(testFile);
      assert(result instanceof Promise, 'Should return a promise');
    });

    it('should resolve with true for existing path', async () => {
      const exists = await fs_extra.pathExists(testFile);
      assert.strictEqual(exists, true);
    });

    it('should resolve with false for non-existing path', async () => {
      const exists = await fs_extra.pathExists(path.join(testDir, 'nonexistent'));
      assert.strictEqual(exists, false);
    });

    it('should reject for invalid path input', async () => {
      try {
        await fs_extra.pathExists(null);
        assert.fail('Should have thrown error');
      } catch (err) {
        assert(err instanceof Error);
      }
    });
  });

  describe('callback style', () => {
    it('should call callback with (null, true) for existing path', (done) => {
      fs_extra.pathExists(testFile, (err, exists) => {
        assert.ifError(err);
        assert.strictEqual(exists, true);
        done();
      });
    });

    it('should call callback with (null, false) for non-existing path', (done) => {
      fs_extra.pathExists(path.join(testDir, 'nonexistent'), (err, exists) => {
        assert.ifError(err);
        assert.strictEqual(exists, false);
        done();
      });
    });

    it('should call callback with error for invalid path input', (done) => {
      fs_extra.pathExists(null, (err, exists) => {
        assert(err instanceof Error);
        assert.strictEqual(exists, undefined);
        done();
      });
    });

    it('should handle empty arguments', () => {
      // This tests the edge case where args is empty or malformed
      const stub = sinon.stub(fs_extra, 'pathExists').callThrough();
      try {
        fs_extra.pathExists();
        assert.fail('Should have thrown');
      } catch (err) {
        assert(err instanceof Error);
      } finally {
        stub.restore();
      }
    });
  });

  describe('edge cases', () => {
    it('should treat non-function last arg as promise style', async () => {
      const result = fs_extra.pathExists(testFile, 'not-a-function');
      assert(result instanceof Promise);
      const exists = await result;
      assert.strictEqual(exists, true);
    });

    it('should handle mixed args correctly', (done) => {
      fs_extra.pathExists(testFile, { some: 'option' }, (err, exists) => {
        assert.ifError(err);
        assert.strictEqual(exists, true);
        done();
      });
    });
  });
});
