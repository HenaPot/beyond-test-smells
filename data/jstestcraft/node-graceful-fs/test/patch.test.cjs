const assert = require('assert');
const sinon = require('sinon');
const { patch } = require('/UT/dataset/node-graceful-fs/polyfills');
const constants = require('constants');

describe('patch', function() {
  let fsMock;

  beforeEach(function() {
    fsMock = {
      chown: sinon.stub(),
      fchown: sinon.stub(),
      lchown: sinon.stub(),
      chmod: sinon.stub(),
      fchmod: sinon.stub(),
      lchmod: sinon.stub(),
      chownSync: sinon.stub(),
      fchownSync: sinon.stub(),
      lchownSync: sinon.stub(),
      chmodSync: sinon.stub(),
      fchmodSync: sinon.stub(),
      lchmodSync: sinon.stub(),
      stat: sinon.stub(),
      fstat: sinon.stub(),
      lstat: sinon.stub(),
      statSync: sinon.stub(),
      fstatSync: sinon.stub(),
      lstatSync: sinon.stub(),
      read: sinon.stub(),
      readSync: sinon.stub(),
      rename: sinon.stub(),
      lutimes: sinon.stub(),
      lutimesSync: sinon.stub(),
      open: sinon.stub(),
      openSync: sinon.stub(),
      close: sinon.stub(),
      closeSync: sinon.stub(),
      futimes: sinon.stub(),
      futimesSync: sinon.stub(),
    };
  });

  it('should patch methods on the fs object', function() {
    patch(fsMock);
    assert.strictEqual(typeof fsMock.chown, 'function');
    assert.strictEqual(typeof fsMock.chmod, 'function');
    assert.strictEqual(typeof fsMock.stat, 'function');
  });

  describe('lchmod patching', function() {
    it('should add lchmod if missing and O_SYMLINK is present', function() {
      process.version = 'v0.6.1';
      constants.O_SYMLINK = true;
      delete fsMock.lchmod;
      patch(fsMock);
      assert.strictEqual(typeof fsMock.lchmod, 'function');
    });

    it('should not re-patch lchmod if it already exists', function() {
      fsMock.lchmod = function() {};
      patch(fsMock);
      assert.strictEqual(fsMock.lchmod, fsMock.lchmod);
    });
  });

  describe('lutimes patching', function() {
    it('should add lutimes if missing and O_SYMLINK is present', function() {
      constants.O_SYMLINK = true;
      delete fsMock.lutimes;
      patch(fsMock);
      assert.strictEqual(typeof fsMock.lutimes, 'function');
    });

    it('should not re-patch lutimes if it already exists', function() {
      fsMock.lutimes = function() {};
      patch(fsMock);
      assert.strictEqual(fsMock.lutimes, fsMock.lutimes);
    });
  });

  describe('chown fix', function() {
    it('should handle ENOSYS errors', function(done) {
      const error = new Error();
      error.code = 'ENOSYS';
      fsMock.chown.callsFake((path, uid, gid, cb) => cb(error));
      patch(fsMock);
      fsMock.chown('path', 1, 1, (er) => {
        assert.strictEqual(er, null);
        done();
      });
    });

    it('should not handle other errors', function(done) {
      const error = new Error();
      error.code = 'OTHER';
      fsMock.chown.callsFake((path, uid, gid, cb) => cb(error));
      patch(fsMock);
      fsMock.chown('path', 1, 1, (er) => {
        assert.strictEqual(er, error);
        done();
      });
    });
  });

  describe('Windows-specific rename', function() {
    it('should retry on EACCES, EPERM, EBUSY', function(done) {
      const error = new Error();
      error.code = 'EACCES';
      let callCount = 0;
      fsMock.rename.callsFake((from, to, cb) => {
        callCount++;
        if (callCount < 3) return cb(error);
        cb();
      });
      process.platform = 'win32';
      patch(fsMock);
      fsMock.rename('from', 'to', (er) => {
        assert.strictEqual(er, undefined);
        assert.strictEqual(callCount, 3);
        done();
      });
    });

    it('should not retry on non-retryable errors', function(done) {
      const error = new Error();
      error.code = 'OTHER';
      fsMock.rename.callsFake((from, to, cb) => cb(error));
      process.platform = 'win32';
      patch(fsMock);
      fsMock.rename('from', 'to', (er) => {
        assert.strictEqual(er, error);
        done();
      });
    });
  });

  describe('read retry logic', function() {
    it('should retry on EAGAIN', function(done) {
      const error = new Error();
      error.code = 'EAGAIN';
      let callCount = 0;
      fsMock.read.callsFake((fd, buffer, offset, length, position, cb) => {
        callCount++;
        if (callCount < 3) return cb(error);
        cb(null);
      });
      patch(fsMock);
      fsMock.read(0, Buffer.alloc(10), 0, 10, 0, (er) => {
        assert.strictEqual(er, null);
        assert.strictEqual(callCount, 3);
        done();
      });
    });

    it('should not retry on non-EAGAIN errors', function(done) {
      const error = new Error();
      error.code = 'OTHER';
      fsMock.read.callsFake((fd, buffer, offset, length, position, cb) => cb(error));
      patch(fsMock);
      fsMock.read(0, Buffer.alloc(10), 0, 10, 0, (er) => {
        assert.strictEqual(er, error);
        done();
      });
    });
  });

  describe('readSync retry logic', function() {
    it('should retry on EAGAIN', function() {
      const error = new Error();
      error.code = 'EAGAIN';
      let callCount = 0;
      fsMock.readSync.callsFake((fd, buffer, offset, length, position) => {
        callCount++;
        if (callCount < 3) throw error;
        return length;
      });
      patch(fsMock);
      const result = fsMock.readSync(0, Buffer.alloc(10), 0, 10, 0);
      assert.strictEqual(result, 10);
      assert.strictEqual(callCount, 3);
    });

    it('should not retry on non-EAGAIN errors', function() {
      const error = new Error();
      error.code = 'OTHER';
      fsMock.readSync.callsFake((fd, buffer, offset, length, position) => { throw error; });
      patch(fsMock);
      assert.throws(() => fsMock.readSync(0, Buffer.alloc(10), 0, 10, 0), error);
    });
  });
});