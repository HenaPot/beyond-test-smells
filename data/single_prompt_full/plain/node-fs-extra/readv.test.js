const assert = require('assert');
const fs_extra = require('fs-extra');
const fs = require('fs');
const { describe, it, before, after } = require('mocha');
const path = require('path');
const os = require('os');

describe('fs_extra.readv', () => {
  let testFilePath;
  let testFileFd;
  const testContent = 'This is test content for readv testing\nSecond line\nThird line';

  before(async () => {
    // Create a test file
    testFilePath = path.join(os.tmpdir(), 'readv-test.txt');
    await fs_extra.writeFile(testFilePath, testContent);
    testFileFd = await fs_extra.open(testFilePath, 'r');
  });

  after(async () => {
    // Clean up
    if (testFileFd) {
      await fs_extra.close(testFileFd);
    }
    await fs_extra.remove(testFilePath);
  });

  describe('callback version', () => {
    it('should read data into multiple buffers', (done) => {
      const buffers = [Buffer.alloc(10), Buffer.alloc(20)];
      
      fs_extra.readv(testFileFd, buffers, (err, bytesRead, buffers) => {
        assert.ifError(err);
        assert.strictEqual(bytesRead, 30);
        
        const firstChunk = buffers[0].toString('utf8', 0, 10);
        const secondChunk = buffers[1].toString('utf8', 0, 20);
        assert.strictEqual(firstChunk + secondChunk, testContent.substring(0, 30));
        
        done();
      });
    });

    it('should handle errors', (done) => {
      const badFd = 999999; // Invalid file descriptor
      const buffers = [Buffer.alloc(10)];
      
      fs_extra.readv(badFd, buffers, (err) => {
        assert(err);
        assert.strictEqual(err.code, 'EBADF');
        done();
      });
    });
  });

  describe('promise version', () => {
    it('should read data into multiple buffers', async () => {
      const buffers = [Buffer.alloc(5), Buffer.alloc(10), Buffer.alloc(15)];
      
      const result = await fs_extra.readv(testFileFd, buffers);
      assert.strictEqual(result.bytesRead, 30);
      
      const combined = result.buffers.map(buf => buf.toString('utf8')).join('');
      assert.strictEqual(combined, testContent.substring(0, 30));
    });

    it('should handle errors', async () => {
      const badFd = 999999; // Invalid file descriptor
      const buffers = [Buffer.alloc(10)];
      
      try {
        await fs_extra.readv(badFd, buffers);
        assert.fail('Should have thrown an error');
      } catch (err) {
        assert(err);
        assert.strictEqual(err.code, 'EBADF');
      }
    });

    it('should work with position parameter', async () => {
      const buffers = [Buffer.alloc(10), Buffer.alloc(10)];
      const position = 10; // Start reading from position 10
      
      const result = await fs_extra.readv(testFileFd, buffers, position);
      assert.strictEqual(result.bytesRead, 20);
      
      const combined = result.buffers.map(buf => buf.toString('utf8')).join('');
      assert.strictEqual(combined, testContent.substring(position, position + 20));
    });
  });
});
