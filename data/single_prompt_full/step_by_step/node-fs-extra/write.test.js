const assert = require('assert');
const fs_extra = require('fs-extra');
const fs = require('fs');
const { describe, it, before, after } = require('mocha');
const path = require('path');
const tempy = require('tempy'); // For temp files

describe('fs_extra.write', () => {
  let tempFile;
  let fd;

  before(async () => {
    tempFile = tempy.file();
    fd = await fs_extra.open(tempFile, 'w+');
  });

  after(async () => {
    if (fd) await fs_extra.close(fd);
    if (tempFile) await fs_extra.remove(tempFile);
  });

  describe('Promise style', () => {
    it('should successfully write buffer and return stats', async () => {
      const buffer = Buffer.from('test data');
      const result = await fs_extra.write(fd, buffer);
      
      assert.strictEqual(typeof result.bytesWritten, 'number');
      assert.ok(result.bytesWritten > 0);
      assert.ok(Buffer.isBuffer(result.buffer));
    });

    it('should reject with error for invalid fd', async () => {
      const buffer = Buffer.from('test');
      try {
        await fs_extra.write(999999, buffer);
        assert.fail('Should have thrown error');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    });

    it('should handle position parameter', async () => {
      const buffer = Buffer.from('position test');
      const position = 5;
      const result = await fs_extra.write(fd, buffer, 0, buffer.length, position);
      assert.ok(result.bytesWritten > 0);
    });
  });

  describe('Callback style', () => {
    it('should call callback with bytes written', (done) => {
      const buffer = Buffer.from('callback test');
      fs_extra.write(fd, buffer, (err, bytesWritten, buffer) => {
        assert.ifError(err);
        assert.strictEqual(typeof bytesWritten, 'number');
        assert.ok(Buffer.isBuffer(buffer));
        done();
      });
    });

    it('should call callback with error for invalid buffer', (done) => {
      fs_extra.write(fd, 'not a buffer', (err) => {
        assert.ok(err instanceof Error);
        done();
      });
    });
  });

  describe('Edge cases', () => {
    it('should throw for missing buffer', async () => {
      try {
        await fs_extra.write(fd);
        assert.fail('Should have thrown error');
      } catch (err) {
        assert.ok(err instanceof Error);
      }
    });

    it('should handle empty buffer', async () => {
      const result = await fs_extra.write(fd, Buffer.alloc(0));
      assert.strictEqual(result.bytesWritten, 0);
    });

    it('should handle partial writes with offset/length', async () => {
      const buffer = Buffer.from('partial write');
      const offset = 2;
      const length = 5;
      const result = await fs_extra.write(fd, buffer, offset, length);
      assert.strictEqual(result.bytesWritten, length);
    });
  });
});
