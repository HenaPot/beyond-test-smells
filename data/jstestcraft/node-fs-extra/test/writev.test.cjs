// Import necessary modules
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const sinon = require('sinon');

// Import the module under test
const { writev } = require('/UT/dataset/node-fs-extra/lib/fs/index.js');

describe('writev', function () {
  let fd;
  let buffers;

  beforeEach(function () {
    // Setup mock file descriptor and buffers
    fd = 42;
    buffers = [Buffer.from('Hello'), Buffer.from('World')];
  });

  afterEach(function () {
    // Restore any stubbed methods
    sinon.restore();
  });

  it('should call fs.writev with a callback when the last argument is a function', function (done) {
    const callback = sinon.fake();
    sinon.stub(fs, 'writev').callsFake((fd, buffers, ...args) => {
      const cb = args.pop();
      cb(null, 11, buffers);
    });

    writev(fd, buffers, callback);

    assert(fs.writev.calledOnce, 'fs.writev should be called once');
    assert(fs.writev.calledWith(fd, buffers), 'fs.writev should be called with fd and buffers');
    process.nextTick(() => {
      assert(callback.calledOnce, 'callback should be called once');
      assert(callback.calledWith(null, 11, buffers), 'callback should be called with null error, bytes written and buffers');
      done();
    });
  });

  it('should return a promise that resolves correctly when no callback is provided', async function () {
    sinon.stub(fs, 'writev').callsFake((fd, buffers, ...args) => {
      const cb = args.pop();
      cb(null, 11, buffers);
    });

    const result = await writev(fd, buffers);

    assert.deepStrictEqual(result, { bytesWritten: 11, buffers }, 'Promise should resolve with expected result');
  });

  it('should return a promise that rejects with an error when fs.writev fails', async function () {
    const error = new Error('Mocked error');
    sinon.stub(fs, 'writev').callsFake((fd, buffers, ...args) => {
      const cb = args.pop();
      cb(error);
    });

    try {
      await writev(fd, buffers);
      assert.fail('Promise should have been rejected');
    } catch (err) {
      assert.strictEqual(err, error, 'Promise should be rejected with the correct error');
    }
  });

  it('should handle additional arguments correctly', async function () {
    const offset = 0;
    const length = 10;
    sinon.stub(fs, 'writev').callsFake((fd, buffers, offset, length, cb) => {
      assert.strictEqual(offset, 0, 'Offset should be passed correctly');
      assert.strictEqual(length, 10, 'Length should be passed correctly');
      cb(null, 11, buffers);
    });

    const result = await writev(fd, buffers, offset, length);

    assert.deepStrictEqual(result, { bytesWritten: 11, buffers }, 'Promise should resolve with expected result');
  });

  it('should throw a TypeError when fd is not a number', async function () {
    try {
      await writev('not-a-number', buffers);
      assert.fail('Expected TypeError');
    } catch (err) {
      assert.ok(err instanceof TypeError, 'Expected a TypeError to be thrown');
    }
  });

  it('should throw a TypeError when buffers is not an array', async function () {
    try {
      await writev(fd, 'not-an-array');
      assert.fail('Expected TypeError');
    } catch (err) {
      assert.ok(err instanceof TypeError, 'Expected a TypeError to be thrown');
    }
  });

  it('should handle null buffers gracefully', async function () {
    try {
      await writev(fd, null);
      assert.fail('Expected TypeError');
    } catch (err) {
      assert.ok(err instanceof TypeError, 'Expected a TypeError to be thrown');
    }
  });

  it('should handle undefined buffers gracefully', async function () {
    try {
      await writev(fd, undefined);
      assert.fail('Expected TypeError');
    } catch (err) {
      assert.ok(err instanceof TypeError, 'Expected a TypeError to be thrown');
    }
  });

  it('should handle empty buffers array gracefully', async function () {
    sinon.stub(fs, 'writev').callsFake((fd, buffers, cb) => {
      cb(null, 0, buffers);
    });

    const result = await writev(fd, []);

    assert.deepStrictEqual(result, { bytesWritten: 0, buffers: [] }, 'Promise should resolve with expected result');
  });

  it('should handle empty string buffers gracefully', async function () {
    const emptyBuffers = [Buffer.from(''), Buffer.from('')];
    sinon.stub(fs, 'writev').callsFake((fd, buffers, cb) => {
      cb(null, 0, buffers);
    });

    const result = await writev(fd, emptyBuffers);

    assert.deepStrictEqual(result, { bytesWritten: 0, buffers: emptyBuffers }, 'Promise should resolve with expected result');
  });
});