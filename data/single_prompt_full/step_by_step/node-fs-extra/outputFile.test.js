const assert = require('assert');
const fs_extra = require('fs-extra');
const { promises: fs } = require('fs');
const path = require('path');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('fs_extra.outputFile', () => {
  const testDir = path.join(__dirname, 'test-temp');
  const testFile = path.join(testDir, 'test.txt');
  const testContent = 'Hello World';

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  describe('Promise mode', () => {
    it('should resolve when file is written successfully', async () => {
      await assert.doesNotReject(
        fs_extra.outputFile(testFile, testContent)
      );
    });

    it('should reject when path is invalid', async () => {
      await assert.rejects(
        fs_extra.outputFile('', testContent),
        { code: 'ENOENT' }
      );
    });

    it('should handle empty arguments', async () => {
      await assert.rejects(
        fs_extra.outputFile(),
        { message: /path must be a string or Buffer/ }
      );
    });
  });

  describe('Callback mode', () => {
    it('should call callback with (null, result) on success', (done) => {
      fs_extra.outputFile(testFile, testContent, (err, result) => {
        assert.strictEqual(err, null);
        assert.ok(result === undefined); // outputFile resolves with undefined
        done();
      });
    });

    it('should call callback with error on failure', (done) => {
      fs_extra.outputFile('', testContent, (err) => {
        assert.ok(err);
        assert.strictEqual(err.code, 'ENOENT');
        done();
      });
    });

    it('should throw when callback is not a function', () => {
      assert.throws(
        () => fs_extra.outputFile(testFile, testContent, 'not-a-function'),
        { message: /Callback must be a function/ }
      );
    });
  });

  describe('Edge cases', () => {
    it('should handle empty file content', async () => {
      await assert.doesNotReject(
        fs_extra.outputFile(testFile, '')
      );
    });

    it('should handle non-string content (Buffer)', async () => {
      await assert.doesNotReject(
        fs_extra.outputFile(testFile, Buffer.from(testContent))
      );
    });
  });
});
