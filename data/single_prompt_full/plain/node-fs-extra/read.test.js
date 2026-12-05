const assert = require('assert');
const fs = require('fs');
const fs_extra = require('fs-extra');
const { promisify } = require('util');
const { describe, it, before, after } = require('mocha');

describe('fs_extra.read', () => {
  let tempFilePath;
  let fileDescriptor;
  const testContent = 'Hello, fs-extra read test!';

  before(async () => {
    // Create a temporary file
    tempFilePath = './test-read-file.txt';
    await fs.promises.writeFile(tempFilePath, testContent);
    fileDescriptor = await fs.promises.open(tempFilePath, 'r');
  });

  after(async () => {
    // Clean up
    if (fileDescriptor) {
      await fileDescriptor.close();
    }
    if (tempFilePath) {
      await fs.promises.unlink(tempFilePath);
    }
  });

  describe('callback version', () => {
    it('should read data from file with callback', (done) => {
      const buffer = Buffer.alloc(testContent.length);
      fs_extra.read(
        fileDescriptor.fd,
        buffer,
        0,
        testContent.length,
        0,
        (err, bytesRead, buffer) => {
          assert.ifError(err);
          assert.strictEqual(bytesRead, testContent.length);
          assert.strictEqual(buffer.toString(), testContent);
          done();
        }
      );
    });

    it('should handle read errors with callback', (done) => {
      const buffer = Buffer.alloc(10);
      fs_extra.read(
        -1, // invalid file descriptor
        buffer,
        0,
        10,
        0,
        (err) => {
          assert(err);
          assert.strictEqual(err.code, 'EBADF');
          done();
        }
      );
    });
  });

  describe('promise version', () => {
    it('should read data from file with promise', async () => {
      const buffer = Buffer.alloc(testContent.length);
      const { bytesRead, buffer: resultBuffer } = await fs_extra.read(
        fileDescriptor.fd,
        buffer,
        0,
        testContent.length,
        0
      );

      assert.strictEqual(bytesRead, testContent.length);
      assert.strictEqual(resultBuffer.toString(), testContent);
    });

    it('should handle read errors with promise', async () => {
      const buffer = Buffer.alloc(10);
      try {
        await fs_extra.read(-1, buffer, 0, 10, 0);
        assert.fail('Expected error to be thrown');
      } catch (err) {
        assert.strictEqual(err.code, 'EBADF');
      }
    });

    it('should read partial content correctly', async () => {
      const partialLength = 5;
      const buffer = Buffer.alloc(partialLength);
      const { bytesRead, buffer: resultBuffer } = await fs_extra.read(
        fileDescriptor.fd,
        buffer,
        0,
        partialLength,
        0
      );

      assert.strictEqual(bytesRead, partialLength);
      assert.strictEqual(resultBuffer.toString(), testContent.slice(0, partialLength));
    });

    it('should read with offset correctly', async () => {
      const buffer = Buffer.alloc(testContent.length);
      const offset = 7;
      const length = 5;
      const { bytesRead, buffer: resultBuffer } = await fs_extra.read(
        fileDescriptor.fd,
        buffer,
        offset,
        length,
        0
      );

      assert.strictEqual(bytesRead, length);
      assert.strictEqual(buffer.slice(offset, offset + length).toString(), 
                        testContent.slice(0, length));
    });
  });
});
