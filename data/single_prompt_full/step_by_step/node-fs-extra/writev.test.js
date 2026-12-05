const assert = require('assert');
const fs = require('fs');
const fs_extra = require('fs-extra');
const { Buffer } = require('buffer');

describe('fs_extra.writev', () => {
  let testFile = 'test-writev.txt';
  let fd;

  before(async () => {
    // Create test file
    fd = await fs_extra.open(testFile, 'w+');
  });

  after(async () => {
    // Cleanup
    if (fd) await fs_extra.close(fd);
    await fs_extra.remove(testFile);
  });

  it('should write buffers in Promise mode', async () => {
    const buffers = [Buffer.from('hello '), Buffer.from('world')];
    const result = await fs_extra.writev(fd, buffers);
    
    assert.strictEqual(typeof result.bytesWritten, 'number');
    assert.strictEqual(result.buffers.length, buffers.length);
    assert.strictEqual(result.bytesWritten, 11);
  });

  it('should work with callback style', (done) => {
    const buffers = [Buffer.from('callback '), Buffer.from('test')];
    fs_extra.writev(fd, buffers, (err, bytesWritten, bufs) => {
      assert.ifError(err);
      assert.strictEqual(bytesWritten, 14);
      assert.strictEqual(bufs.length, 2);
      done();
    });
  });

  it('should accept position parameter', async () => {
    const buffers = [Buffer.from('position')];
    const position = 0; // Write at start
    const result = await fs_extra.writev(fd, buffers, position);
    
    assert.strictEqual(result.bytesWritten, 8);
  });

  it('should reject with invalid file descriptor', async () => {
    const badFd = 99999;
    const buffers = [Buffer.from('test')];
    
    await assert.rejects(
      fs_extra.writev(badFd, buffers),
      { code: 'EBADF' }
    );
  });

  it('should throw with non-array buffers', async () => {
    const notArray = Buffer.from('not array');
    
    await assert.rejects(
      fs_extra.writev(fd, notArray),
      { message: /Buffers must be an array/ }
    );
  });

  it('should throw with empty buffers array', async () => {
    await assert.rejects(
      fs_extra.writev(fd, []),
      { message: /Buffers array cannot be empty/ }
    );
  });

  it('should work with mixed Buffer and TypedArray', async () => {
    const buffers = [
      Buffer.from('mixed '),
      new Uint8Array([116, 121, 112, 101, 115]) // 'types' in ASCII
    ];
    const result = await fs_extra.writev(fd, buffers);
    
    assert.strictEqual(result.bytesWritten, 11);
  });
});
