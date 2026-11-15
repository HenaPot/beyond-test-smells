const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { write } = require('/UT/dataset/node-fs-extra/lib/fs/index.js');
const sinon = require('sinon');

describe('write function', function () {
  let fd;
  let buffer;

  beforeEach(function () {
    // Creating a dummy file descriptor and buffer
    fd = fs.openSync(path.join(__dirname, 'dummy.txt'), 'w');
    buffer = Buffer.from('Hello World');
  });

  afterEach(function () {
    // Closing and removing the dummy file
    fs.closeSync(fd);
    fs.unlinkSync(path.join(__dirname, 'dummy.txt'));
  });

  it('should write to the file using callback', function (done) {
    const callback = sinon.spy((err, bytesWritten, buf) => {
      assert.strictEqual(err, null);
      assert.strictEqual(bytesWritten, buffer.length);
      assert.strictEqual(buf, buffer);
      done();
    });

    write(fd, buffer, 0, buffer.length, 0, callback);
  });

  it('should write to the file using a promise', async function () {
    const result = await write(fd, buffer, 0, buffer.length, 0);
    assert.deepStrictEqual(result, { bytesWritten: buffer.length, buffer });
  });

  it('should reject the promise on error', async function () {
    const invalidFd = -1;
    await assert.rejects(
      () => write(invalidFd, buffer, 0, buffer.length, 0),
      {
        name: 'Error'
      }
    );
  });

  it('should handle incorrect data types', async function () {
    // Testing invalid buffer
    await assert.rejects(
      () => write(fd, 'invalid buffer', 0, 11, 0),
      {
        name: 'TypeError'
      }
    );
  });

  it('should handle null, undefined, and other edge cases', async function () {
    // Null case
    await assert.rejects(
      () => write(null, buffer, 0, buffer.length, 0),
      {
        name: 'TypeError'
      }
    );

    // Undefined case
    await assert.rejects(
      () => write(fd, undefined, 0, buffer.length, 0),
      {
        name: 'TypeError'
      }
    );

    // Negative offset
    await assert.rejects(
      () => write(fd, buffer, 0, buffer.length, -1),
      {
        name: 'Error'
      }
    );
  });

  it('should correctly handle buffer boundary conditions', async function () {
    const largeBuffer = Buffer.alloc(1e6, 'a');
    const { bytesWritten, buffer: writtenBuffer } = await write(fd, largeBuffer, 0, largeBuffer.length, 0);
    assert.strictEqual(bytesWritten, largeBuffer.length);
    assert.strictEqual(writtenBuffer.toString(), largeBuffer.toString());
  });

  it('should handle invalid file descriptor edge case', async function () {
    const invalidFd = -1;
    await assert.rejects(
      () => write(invalidFd, buffer, 0, buffer.length, 0),
      {
        name: 'Error'
      }
    );
  });

  it('should handle NaN and Infinity as positions', async function () {
    await assert.rejects(
      () => write(fd, buffer, NaN, buffer.length, 0),
      {
        name: 'Error'
      }
    );

    await assert.rejects(
      () => write(fd, buffer, Infinity, buffer.length, 0),
      {
        name: 'Error'
      }
    );
  });
});