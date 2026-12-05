const assert = require('assert');
const fs_extra = require('fs-extra');
const fs = require('fs');
const { describe, it, before, after } = require('mocha');
const path = require('path');
const tempy = require('tempy');

describe('fs_extra.write', function() {
  let tempFile;
  let fileDescriptor;
  const testContent = Buffer.from('test content');

  before(function(done) {
    tempFile = tempy.file();
    fs.writeFile(tempFile, '', done);
  });

  before(function(done) {
    fs.open(tempFile, 'r+', (err, fd) => {
      if (err) return done(err);
      fileDescriptor = fd;
      done();
    });
  });

  after(function(done) {
    if (fileDescriptor) {
      fs.close(fileDescriptor, done);
    } else {
      done();
    }
  });

  after(function(done) {
    fs.unlink(tempFile, done);
  });

  describe('callback version', function() {
    it('should write buffer to file and call callback', function(done) {
      fs_extra.write(fileDescriptor, testContent, (err, bytesWritten, buffer) => {
        assert.ifError(err);
        assert.strictEqual(bytesWritten, testContent.length);
        assert.ok(Buffer.isBuffer(buffer));
        done();
      });
    });

    it('should return error for invalid file descriptor', function(done) {
      const invalidFd = -1;
      fs_extra.write(invalidFd, testContent, (err) => {
        assert(err);
        assert.strictEqual(err.code, 'EBADF');
        done();
      });
    });
  });

  describe('promise version', function() {
    it('should write buffer to file and return promise', function() {
      return fs_extra.write(fileDescriptor, testContent)
        .then(({ bytesWritten, buffer }) => {
          assert.strictEqual(bytesWritten, testContent.length);
          assert.ok(Buffer.isBuffer(buffer));
        });
    });

    it('should reject for invalid file descriptor', function() {
      const invalidFd = -1;
      return fs_extra.write(invalidFd, testContent)
        .then(() => {
          assert.fail('Promise should have rejected');
        })
        .catch((err) => {
          assert.strictEqual(err.code, 'EBADF');
        });
    });

    it('should handle optional position and encoding parameters', function() {
      const position = 0;
      const encoding = 'utf8';
      return fs_extra.write(fileDescriptor, testContent, position, encoding)
        .then(({ bytesWritten }) => {
          assert.strictEqual(bytesWritten, testContent.length);
        });
    });
  });
});
