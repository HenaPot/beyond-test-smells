const assert = require('assert');
const { describe, it, beforeEach, afterEach } = require('mocha');
const sinon = require('sinon');
const fs = require('fs');
const fs_extra = require('fs-extra');

describe('fs_extra.read', () => {
  let fsReadStub;
  const mockFd = 123;
  const mockBuffer = Buffer.alloc(10);
  const mockOffset = 0;
  const mockLength = 10;
  const mockPosition = 0;

  beforeEach(() => {
    fsReadStub = sinon.stub(fs, 'read');
  });

  afterEach(() => {
    fsReadStub.restore();
  });

  describe('callback mode', () => {
    it('should pass arguments to fs.read and call callback with results', (done) => {
      const expectedBytesRead = 5;
      const expectedBuffer = Buffer.from('test');
      
      fsReadStub.callsFake((fd, buffer, offset, length, position, cb) => {
        cb(null, expectedBytesRead, expectedBuffer);
      });

      fs_extra.read(mockFd, mockBuffer, mockOffset, mockLength, mockPosition, (err, bytesRead, buffer) => {
        assert.ifError(err);
        assert.strictEqual(bytesRead, expectedBytesRead);
        assert.strictEqual(buffer, expectedBuffer);
        assert(fsReadStub.calledWith(
          mockFd,
          mockBuffer,
          mockOffset,
          mockLength,
          mockPosition,
          sinon.match.func
        ));
        done();
      });
    });

    it('should pass errors to callback', (done) => {
      const expectedError = new Error('Read error');
      fsReadStub.callsFake((fd, buffer, offset, length, position, cb) => {
        cb(expectedError);
      });

      fs_extra.read(mockFd, mockBuffer, mockOffset, mockLength, mockPosition, (err) => {
        assert.strictEqual(err, expectedError);
        done();
      });
    });
  });

  describe('promise mode', () => {
    it('should return a promise when no callback provided', () => {
      const result = fs_extra.read(mockFd, mockBuffer, mockOffset, mockLength, mockPosition);
      assert(result instanceof Promise);
    });

    it('should resolve with {bytesRead, buffer} on success', async () => {
      const expectedBytesRead = 5;
      const expectedBuffer = Buffer.from('test');
      fsReadStub.callsFake((fd, buffer, offset, length, position, cb) => {
        cb(null, expectedBytesRead, expectedBuffer);
      });

      const result = await fs_extra.read(mockFd, mockBuffer, mockOffset, mockLength, mockPosition);
      assert.deepStrictEqual(result, {
        bytesRead: expectedBytesRead,
        buffer: expectedBuffer
      });
    });

    it('should reject with error on failure', async () => {
      const expectedError = new Error('Read error');
      fsReadStub.callsFake((fd, buffer, offset, length, position, cb) => {
        cb(expectedError);
      });

      await assert.rejects(
        fs_extra.read(mockFd, mockBuffer, mockOffset, mockLength, mockPosition),
        expectedError
      );
    });
  });

  describe('edge cases', () => {
    it('should handle zero bytes read case', async () => {
      fsReadStub.callsFake((fd, buffer, offset, length, position, cb) => {
        cb(null, 0, mockBuffer);
      });

      const result = await fs_extra.read(mockFd, mockBuffer, mockOffset, mockLength, mockPosition);
      assert.deepStrictEqual(result, {
        bytesRead: 0,
        buffer: mockBuffer
      });
    });

    it('should handle invalid fd gracefully', async () => {
      const expectedError = new Error('EBADF: bad file descriptor');
      expectedError.code = 'EBADF';
      fsReadStub.callsFake((fd, buffer, offset, length, position, cb) => {
        cb(expectedError);
      });

      await assert.rejects(
        fs_extra.read(null, mockBuffer, mockOffset, mockLength, mockPosition),
        expectedError
      );
    });
  });
});
