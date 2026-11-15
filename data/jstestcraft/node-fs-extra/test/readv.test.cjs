const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { readv } = require('/UT/dataset/node-fs-extra/lib/fs/index.js');
const sinon = require('sinon');

describe('readv', function() {
  let fd, buffers, callbackStub;

  beforeEach(() => {
    fd = 1; // Mock file descriptor
    buffers = [Buffer.alloc(10), Buffer.alloc(20)];
    callbackStub = sinon.stub();
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should call fs.readv with a callback if the last argument is a function', function() {
    sinon.stub(fs, 'readv').callsFake((fd, buffers, ...args) => {
      const callback = args.pop();
      callback(null, 30, buffers);
    });

    readv(fd, buffers, callbackStub);
    sinon.assert.calledOnce(callbackStub);
    sinon.assert.calledWith(callbackStub, null, 30, buffers);
  });

  it('should return a Promise that resolves with bytesRead and buffers', async function() {
    sinon.stub(fs, 'readv').callsFake((fd, buffers, ...args) => {
      const callback = args.pop();
      callback(null, 30, buffers);
    });

    const result = await readv(fd, buffers);
    assert.deepStrictEqual(result, { bytesRead: 30, buffers });
  });

  it('should return a Promise that rejects if an error occurs', async function() {
    const error = new Error('Read error');
    sinon.stub(fs, 'readv').callsFake((fd, buffers, ...args) => {
      const callback = args.pop();
      callback(error);
    });

    await assert.rejects(readv(fd, buffers), {
      name: 'Error',
      message: 'Read error'
    });
  });

  it('should handle additional arguments', async function() {
    sinon.stub(fs, 'readv').callsFake((fd, buffers, position, callback) => {
      assert.strictEqual(position, 0);
      callback(null, 30, buffers);
    });

    const result = await readv(fd, buffers, 0);
    assert.deepStrictEqual(result, { bytesRead: 30, buffers });
  });

  it('should handle invalid file descriptor', async function() {
    await assert.rejects(readv(null, buffers), {
      name: 'TypeError'
    });
  });

  it('should handle empty buffers array', async function() {
    sinon.stub(fs, 'readv').callsFake((fd, buffers, ...args) => {
      const callback = args.pop();
      callback(null, 0, []);
    });

    const result = await readv(fd, []);
    assert.deepStrictEqual(result, { bytesRead: 0, buffers: [] });
  });

  it('should handle invalid buffer input', async function() {
    await assert.rejects(readv(fd, 'invalid buffer'), {
      name: 'TypeError'
    });
  });

  it('should handle large number of buffers', async function() {
    const largeBuffers = Array(1000).fill(Buffer.alloc(10));
    sinon.stub(fs, 'readv').callsFake((fd, buffers, ...args) => {
      const callback = args.pop();
      callback(null, 10000, buffers);
    });

    const result = await readv(fd, largeBuffers);
    assert.deepStrictEqual(result, { bytesRead: 10000, buffers: largeBuffers });
  });

  it('should handle fs.readv throwing an error', async function() {
    sinon.stub(fs, 'readv').throws(new Error('Unexpected error'));
    await assert.rejects(readv(fd, buffers), {
      name: 'Error',
      message: 'Unexpected error'
    });
  });
});