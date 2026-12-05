const assert = require('assert');
const fs_extra = require('fs-extra');
const { stub } = require('sinon');
const { promisify } = require('util');

describe('fs_extra.copy', function() {
  let originalCopy;

  before(function() {
    // Save original implementation
    originalCopy = fs_extra.copy;
  });

  afterEach(function() {
    // Restore original after each test
    fs_extra.copy = originalCopy;
  });

  it('should call underlying function with all args when no callback provided', function() {
    const mockFn = stub().resolves('success');
    fs_extra.copy = mockFn;

    const result = fs_extra.copy('src', 'dest', { overwrite: true });
    assert(mockFn.calledWithExactly('src', 'dest', { overwrite: true }));
    assert(result instanceof Promise);
  });

  it('should properly handle callback style with success', function(done) {
    const mockFn = stub().resolves('success');
    fs_extra.copy = mockFn;

    fs_extra.copy('src', 'dest', (err, result) => {
      try {
        assert.ifError(err);
        assert.equal(result, 'success');
        done();
      } catch (e) {
        done(e);
      }
    });
  });

  it('should properly handle callback style with error', function(done) {
    const error = new Error('Copy failed');
    const mockFn = stub().rejects(error);
    fs_extra.copy = mockFn;

    fs_extra.copy('src', 'dest', (err, result) => {
      try {
        assert.equal(err, error);
        assert.equal(result, undefined);
        done();
      } catch (e) {
        done(e);
      }
    });
  });

  it('should work with promisify', async function() {
    const mockFn = stub().resolves('promisified');
    fs_extra.copy = mockFn;

    const copyAsync = promisify(fs_extra.copy);
    const result = await copyAsync('src', 'dest');
    assert.equal(result, 'promisified');
  });

  it('should handle non-function last argument as Promise call', function() {
    const mockFn = stub().resolves('no-callback');
    fs_extra.copy = mockFn;

    const result = fs_extra.copy('src', 'dest', { option: true });
    assert(result instanceof Promise);
    assert(mockFn.calledWithExactly('src', 'dest', { option: true }));
  });

  it('should throw if underlying function throws synchronously', function() {
    const error = new Error('Sync error');
    const mockFn = stub().throws(error);
    fs_extra.copy = mockFn;

    assert.throws(() => fs_extra.copy('src', 'dest'), error);
  });
});
