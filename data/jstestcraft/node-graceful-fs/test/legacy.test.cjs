const assert = require('assert');
const sinon = require('sinon');
const Stream = require('stream');
const fs = require('fs');
const { legacy } = require('/UT/dataset/node-graceful-fs/legacy-streams.js');

describe('legacy streams', function() {
  let ReadStream, WriteStream;
  beforeEach(function() {
    ({ ReadStream, WriteStream } = legacy(fs));
  });

  describe('ReadStream', function() {
    it('should create a ReadStream instance', function() {
      const rs = new ReadStream('/path/to/file');
      assert(rs instanceof ReadStream);
      assert.strictEqual(rs.path, '/path/to/file');
    });

    it('should set default properties', function() {
      const rs = new ReadStream('/path/to/file');
      assert.strictEqual(rs.flags, 'r');
      assert.strictEqual(rs.mode, 438);
      assert.strictEqual(rs.bufferSize, 64 * 1024);
      assert.strictEqual(rs.readable, true);
    });

    it('should mix in options', function() {
      const options = { bufferSize: 128 * 1024, encoding: 'utf8' };
      const rs = new ReadStream('/path/to/file', options);
      assert.strictEqual(rs.bufferSize, 128 * 1024);
      assert.strictEqual(rs.encoding, 'utf8');
    });

    it('should throw TypeError for non-number start', function() {
      assert.throws(() => {
        new ReadStream('/path/to/file', { start: 'not-a-number' });
      }, TypeError, 'start must be a Number');
    });

    it('should throw TypeError for non-number end', function() {
      assert.throws(() => {
        new ReadStream('/path/to/file', { start: 0, end: 'not-a-number' });
      }, TypeError, 'end must be a Number');
    });

    it('should throw Error if start > end', function() {
      assert.throws(() => {
        new ReadStream('/path/to/file', { start: 10, end: 5 });
      }, Error, 'start must be <= end');
    });

    it('should handle immediate read if fd is not null', function(done) {
      const rs = new ReadStream('/path/to/file', { fd: 1 });
      const readStub = sinon.stub(rs, '_read').callsFake(() => {
        assert(readStub.calledOnce);
        done();
      });
    });

    it('should open file and emit error if opening fails', function(done) {
      sinon.stub(fs, 'open').yields(new Error('open error'));
      const rs = new ReadStream('/path/to/file');
      
      rs.on('error', (err) => {
        assert.strictEqual(err.message, 'open error');
        assert.strictEqual(rs.readable, false);
        fs.open.restore();
        done();
      });
    });

    it('should open file and emit open event', function(done) {
      sinon.stub(fs, 'open').yields(null, 1);
      const rs = new ReadStream('/path/to/file');
      
      rs.on('open', (fd) => {
        assert.strictEqual(fd, 1);
        assert.strictEqual(rs.fd, 1);
        fs.open.restore();
        done();
      });
    });
  });

  describe('WriteStream', function() {
    it('should create a WriteStream instance', function() {
      const ws = new WriteStream('/path/to/file');
      assert(ws instanceof WriteStream);
      assert.strictEqual(ws.path, '/path/to/file');
    });

    it('should set default properties', function() {
      const ws = new WriteStream('/path/to/file');
      assert.strictEqual(ws.flags, 'w');
      assert.strictEqual(ws.encoding, 'binary');
      assert.strictEqual(ws.mode, 438);
      assert.strictEqual(ws.writable, true);
    });

    it('should mix in options', function() {
      const options = { encoding: 'utf8', start: 5 };
      const ws = new WriteStream('/path/to/file', options);
      assert.strictEqual(ws.encoding, 'utf8');
      assert.strictEqual(ws.start, 5);
    });

    it('should throw TypeError for non-number start', function() {
      assert.throws(() => {
        new WriteStream('/path/to/file', { start: 'not-a-number' });
      }, TypeError, 'start must be a Number');
    });

    it('should throw Error if start < 0', function() {
      assert.throws(() => {
        new WriteStream('/path/to/file', { start: -1 });
      }, Error, 'start must be >= zero');
    });

    it('should handle queue and call flush if fd is null', function() {
      const ws = new WriteStream('/path/to/file');
      assert(ws.fd === null);
      assert(ws._queue.length > 0);
    });
  });
});