const assert = require('assert');
const fs = require('fs');
const fs_extra = require('fs-extra');
const { describe, it, beforeEach, afterEach } = require('mocha');
const { tmpdir } = require('os');
const { join } = require('path');

describe('fs_extra.writev', () => {
  let tempFile;
  let fd;

  beforeEach(async () => {
    tempFile = join(tmpdir(), `test-${Date.now()}`);
    fd = await fs_extra.open(tempFile, 'w');
  });

  afterEach(async () => {
    if (fd) {
      await fs_extra.close(fd).catch(() => {});
    }
    if (tempFile) {
      await fs_extra.remove(tempFile).catch(() => {});
    }
  });

  it('should write buffers to file descriptor (callback style)', (done) => {
    const buffers = [Buffer.from('hello '), Buffer.from('world')];
    
    fs_extra.writev(fd, buffers, (err, bytesWritten, writtenBuffers) => {
      assert.ifError(err);
      assert.strictEqual(bytesWritten, 11);
      assert.deepStrictEqual(writtenBuffers, buffers);

      fs_extra.readFile(tempFile, 'utf8', (err, content) => {
        assert.ifError(err);
        assert.strictEqual(content, 'hello world');
        done();
      });
    });
  });

  it('should write buffers to file descriptor (promise style)', async () => {
    const buffers = [Buffer.from('test '), Buffer.from('data')];
    
    const result = await fs_extra.writev(fd, buffers);
    assert.strictEqual(result.bytesWritten, 9);
    assert.deepStrictEqual(result.buffers, buffers);

    const content = await fs_extra.readFile(tempFile, 'utf8');
    assert.strictEqual(content, 'test data');
  });

  it('should reject if file descriptor is invalid (promise style)', async () => {
    const invalidFd = 999999;
    const buffers = [Buffer.from('test')];
    
    await assert.rejects(
      fs_extra.writev(invalidFd, buffers),
      { code: 'EBADF' }
    );
  });

  it('should call callback with error if file descriptor is invalid (callback style)', (done) => {
    const invalidFd = 999999;
    const buffers = [Buffer.from('test')];
    
    fs_extra.writev(invalidFd, buffers, (err) => {
      assert(err);
      assert.strictEqual(err.code, 'EBADF');
      done();
    });
  });

  it('should write empty buffers array', async () => {
    const buffers = [];
    
    const result = await fs_extra.writev(fd, buffers);
    assert.strictEqual(result.bytesWritten, 0);
    assert.deepStrictEqual(result.buffers, []);

    const content = await fs_extra.readFile(tempFile, 'utf8');
    assert.strictEqual(content, '');
  });

  it('should handle position argument (promise style)', async () => {
    // First write some initial content
    await fs_extra.writeFile(tempFile, 'initial content');
    await fs_extra.close(fd);
    fd = await fs_extra.open(tempFile, 'r+');

    const buffers = [Buffer.from('overwrite')];
    const position = 8; // Will overwrite starting at 'c' in "initial content"
    
    const result = await fs_extra.writev(fd, buffers, position);
    assert.strictEqual(result.bytesWritten, 9);

    const content = await fs_extra.readFile(tempFile, 'utf8');
    assert.strictEqual(content, 'initial overwrite');
  });
});
