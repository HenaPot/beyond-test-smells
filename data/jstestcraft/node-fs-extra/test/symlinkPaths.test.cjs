// Import necessary modules
const assert = require('assert');
const path = require('path');
const fs = require('fs').promises;
const sinon = require('sinon');

// Import the function to be tested
const symlinkPaths = require('/UT/dataset/node-fs-extra/lib/ensure/symlink-paths.js');

// Mock function for pathExists
async function pathExists(filePath) {
  return false; // Default mock implementation
}

describe('symlinkPaths', function () {
  let pathExistsStub;

  beforeEach(() => {
    // Stub pathExists function
    pathExistsStub = sinon.stub(global, 'pathExists').callsFake(pathExists);
  });

  afterEach(() => {
    // Restore the stubbed functions
    sinon.restore();
  });

  it('should return paths when srcpath is absolute and exists', async function () {
    const srcpath = '/absolute/path/to/file';
    const dstpath = '/another/absolute/path';

    sinon.stub(fs, 'lstat').resolves();

    const result = await symlinkPaths(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: srcpath
    });
  });

  it('should throw error with modified message if srcpath is absolute and does not exist', async function () {
    const srcpath = '/absolute/path/to/nonexistent/file';
    const dstpath = '/another/absolute/path';

    sinon.stub(fs, 'lstat').rejects(new Error('ENOENT: no such file or directory, lstat'));

    try {
      await symlinkPaths(srcpath, dstpath);
      assert.fail('Expected error was not thrown');
    } catch (err) {
      assert.ok(err.message.includes('ensureSymlink'));
    }
  });

  it('should return paths when srcpath is relative and exists relative to dstpath', async function () {
    const srcpath = 'relative/path/to/file';
    const dstpath = '/absolute/destination/path';

    pathExistsStub.withArgs(path.join(path.dirname(dstpath), srcpath)).resolves(true);

    const result = await symlinkPaths(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: path.join(path.dirname(dstpath), srcpath),
      toDst: srcpath
    });
  });

  it('should throw error with modified message if srcpath is relative and does not exist', async function () {
    const srcpath = 'relative/path/to/nonexistent/file';
    const dstpath = '/absolute/destination/path';

    pathExistsStub.withArgs(path.join(path.dirname(dstpath), srcpath)).resolves(false);
    sinon.stub(fs, 'lstat').rejects(new Error('ENOENT: no such file or directory, lstat'));

    try {
      await symlinkPaths(srcpath, dstpath);
      assert.fail('Expected error was not thrown');
    } catch (err) {
      assert.ok(err.message.includes('ensureSymlink'));
    }
  });

  it('should return paths with relative path when srcpath is relative and does not exist relative to dstpath', async function () {
    const srcpath = 'relative/path/to/file';
    const dstpath = '/absolute/destination/path';

    pathExistsStub.withArgs(path.join(path.dirname(dstpath), srcpath)).resolves(false);
    sinon.stub(fs, 'lstat').resolves();

    const result = await symlinkPaths(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: path.relative(path.dirname(dstpath), srcpath)
    });
  });

  it('should handle edge cases of empty srcpath and dstpath', async function () {
    const srcpath = '';
    const dstpath = '';

    pathExistsStub.withArgs(srcpath).resolves(false);
    sinon.stub(fs, 'lstat').resolves();

    const result = await symlinkPaths(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: path.relative(path.dirname(dstpath), srcpath)
    });
  });

  it('should handle null srcpath and dstpath gracefully', async function () {
    const srcpath = null;
    const dstpath = null;

    try {
      await symlinkPaths(srcpath, dstpath);
      assert.fail('Expected error was not thrown');
    } catch (err) {
      assert.ok(err instanceof TypeError);
    }
  });

  it('should handle undefined srcpath and dstpath gracefully', async function () {
    const srcpath = undefined;
    const dstpath = undefined;

    try {
      await symlinkPaths(srcpath, dstpath);
      assert.fail('Expected error was not thrown');
    } catch (err) {
      assert.ok(err instanceof TypeError);
    }
  });

  it('should handle large path inputs without throwing unexpected errors', async function () {
    const srcpath = '/'.repeat(10000);
    const dstpath = '/'.repeat(10000);

    pathExistsStub.withArgs(srcpath).resolves(false);
    sinon.stub(fs, 'lstat').resolves();

    const result = await symlinkPaths(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: path.relative(path.dirname(dstpath), srcpath)
    });
  });
});