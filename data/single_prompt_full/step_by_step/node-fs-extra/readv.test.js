const assert = require('assert');
const fs = require('fs');
const fs_extra = require('fs-extra');
const { describe, it, beforeEach, afterEach } = require('mocha');
const { tmpdir } = require('os');
const { join } = require('path');

describe('fs_extra.readv', () => {
  let testFile;
  let fd;
  const testContent = 'test content for readv';

  beforeEach(async () => {
    testFile = join(tmpdir(), `fs-extra-readv-test-${Date.now()}`);
    await fs_extra.writeFile(testFile, testContent);
    fd = await fs_extra.open(testFile, 'r');
  });

  afterEach(async () => {
    if (fd) await fs_extra.close(fd);
    if (testFile) await fs_extra.remove(testFile).catch(() => {});
  });

  it('should read into buffers (Promise)', async () => {
    const buffers = [Buffer.alloc(5), Buffer.alloc(10)];
    const result = await fs_extra.readv(fd, buffers);

    assert.strictEqual(typeof result.bytesRead, 'number');
    assert.strictEqual(result.bytesRead, buffers.reduce((sum, b) => sum + b.length, 0));
    assert.deepStrictEqual(result.buffers, buffers);
    assert.strictEqual(Buffer.concat(buffers).toString('utf8', 0, testContent.length), testContent);
  });

  it('should handle callback style', (done) => {
    const buffers = [Buffer.alloc(5)];
    fs_extra.readv(fd, buffers, (err, bytesRead, buffers) => {
      assert.ifError(err);
      assert.strictEqual(bytesRead, 5);
      assert.strictEqual(buffers[0].length, 5);
      done();
    });
  });

  it('should reject on error', async () => {
    const badFd = -1;
    const buffers = [Buffer.alloc(1)];
    await assert.rejects(
      fs_extra.readv(badFd, buffers),
      { code: 'EBADF' }
    );
  });

  it('should work with position argument', async () => {
    const buffers = [Buffer.alloc(5)];
    const position = 5;
    const result = await fs_extra.readv(fd, buffers, position);
    assert.strictEqual(result.bytesRead, 5);
    assert.strictEqual(
      buffers[0].toString('utf8'),
      testContent.slice(position, position + 5)
    );
  });

  it('should reject with invalid buffers argument', async () => {
    await assert.rejects(
      fs_extra.readv(fd, 'not-an-array'),
      { message: /buffers.*Array/ }
    );
  });

  it('should handle empty buffers array', async () => {
    const result = await fs_extra.readv(fd, []);
    assert.strictEqual(result.bytesRead, 0);
    assert.deepStrictEqual(result.buffers, []);
  });

  it('should maintain proper callback behavior with extra args', (done) => {
    const buffers = [Buffer.alloc(5)];
    fs_extra.readv(fd, buffers, 0, (err, bytesRead, buffers) => {
      assert.ifError(err);
      assert.strictEqual(bytesRead, 5);
      done();
    });
  });
});
