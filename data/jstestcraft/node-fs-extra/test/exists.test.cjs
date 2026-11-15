const assert = require('assert');
const fs = require('fs');
const sinon = require('sinon');
const { exists } = require('/UT/dataset/node-fs-extra/lib/fs/index.js');

describe('exists function', function() {

  let fsExistsStub;

  beforeEach(function() {
    fsExistsStub = sinon.stub(fs, 'exists');
  });

  afterEach(function() {
    fsExistsStub.restore();
  });

  describe('Callback API', function() {

    it('should call fs.exists with filename and callback', function(done) {
      const filename = 'test.txt';
      const callback = sinon.spy();
      
      fsExistsStub.callsFake((file, cb) => cb(true));

      exists(filename, callback);

      assert(fsExistsStub.calledOnceWith(filename, callback));
      assert(callback.calledOnceWith(true));
      done();
    });

    it('should throw an error if callback is not a function', function() {
      assert.throws(() => exists('test.txt', 'not a function'), {
        name: 'TypeError',
        message: 'callback must be a function'
      });
    });

    it('should handle fs.exists error correctly', function(done) {
      const filename = 'nonexistent.txt';
      const callback = sinon.spy();

      fsExistsStub.callsFake((file, cb) => cb(false));

      exists(filename, callback);

      assert(fsExistsStub.calledOnceWith(filename, callback));
      assert(callback.calledOnceWith(false));
      done();
    });
  });

  describe('Promise API', function() {

    it('should resolve with true if file exists', async function() {
      const filename = 'test.txt';

      fsExistsStub.callsFake((file, cb) => cb(true));

      const result = await exists(filename);
      assert.strictEqual(result, true);
    });

    it('should resolve with false if file does not exist', async function() {
      const filename = 'nonexistent.txt';

      fsExistsStub.callsFake((file, cb) => cb(false));

      const result = await exists(filename);
      assert.strictEqual(result, false);
    });

    it('should handle edge cases like empty filename', async function() {
      const filename = '';

      fsExistsStub.callsFake((file, cb) => cb(false));

      const result = await exists(filename);
      assert.strictEqual(result, false);
    });

    it('should handle null as filename', async function() {
      fsExistsStub.callsFake((file, cb) => cb(false));

      const result = await exists(null);
      assert.strictEqual(result, false);
    });

    it('should handle undefined as filename', async function() {
      fsExistsStub.callsFake((file, cb) => cb(false));

      const result = await exists(undefined);
      assert.strictEqual(result, false);
    });

    it('should handle very long filename', async function() {
      const filename = 'a'.repeat(10000);

      fsExistsStub.callsFake((file, cb) => cb(false));

      const result = await exists(filename);
      assert.strictEqual(result, false);
    });
  });
});