const assert = require('assert');
const path = require('path');
const fs = require('fs');
const symlinkPathsSync = require('/UT/dataset/node-fs-extra/lib/ensure/symlink-paths.js');

// Mocking fs.existsSync for controlled tests
const originalExistsSync = fs.existsSync;

describe('symlinkPathsSync', function() {
  afterEach(function() {
    fs.existsSync = originalExistsSync; // Restore the original function after each test
  });

  it('should return correct paths when srcpath is an absolute path and exists', function() {
    const srcpath = '/absolute/path/to/src';
    const dstpath = '/any/destination/path';

    fs.existsSync = (path) => path === srcpath; // Mock that only srcpath exists

    const result = symlinkPathsSync(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: srcpath
    });
  });

  it('should throw an error when absolute srcpath does not exist', function() {
    const srcpath = '/absolute/path/to/nonexistent/src';
    const dstpath = '/any/destination/path';

    fs.existsSync = () => false; // Mock all paths do not exist

    assert.throws(() => symlinkPathsSync(srcpath, dstpath), /absolute srcpath does not exist/);
  });

  it('should return correct paths when relative srcpath exists from destination directory', function() {
    const srcpath = 'relative/src/path';
    const dstpath = '/destination/path';
    const dstdir = path.dirname(dstpath);
    const relativeToDst = path.join(dstdir, srcpath);

    fs.existsSync = (path) => path === relativeToDst; // Mock that only relativeToDst exists

    const result = symlinkPathsSync(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: relativeToDst,
      toDst: srcpath
    });
  });

  it('should throw an error when relative srcpath does not exist', function() {
    const srcpath = 'nonexistent/relative/src';
    const dstpath = '/destination/path';

    fs.existsSync = () => false; // Mock all paths do not exist

    assert.throws(() => symlinkPathsSync(srcpath, dstpath), /relative srcpath does not exist/);
  });

  it('should return correct paths when relative srcpath exists directly', function() {
    const srcpath = 'relative/src/path';
    const dstpath = '/destination/path';
    const dstdir = path.dirname(dstpath);

    fs.existsSync = (path) => path === srcpath; // Mock that only srcpath exists

    const result = symlinkPathsSync(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: path.relative(dstdir, srcpath)
    });
  });

  it('should handle edge case of empty srcpath', function() {
    const srcpath = '';
    const dstpath = '/destination/path';

    fs.existsSync = (path) => path === srcpath; // Mock that only srcpath exists

    const result = symlinkPathsSync(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: path.relative(path.dirname(dstpath), srcpath)
    });
  });

  it('should handle edge case of empty dstpath', function() {
    const srcpath = 'relative/src/path';
    const dstpath = '';

    fs.existsSync = (path) => path === srcpath; // Mock that only srcpath exists

    const result = symlinkPathsSync(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: path.relative(path.dirname(dstpath), srcpath)
    });
  });

  it('should handle special characters in paths', function() {
    const srcpath = 'special/.././characters/./../path';
    const dstpath = '/destination/path';

    fs.existsSync = (path) => path === srcpath; // Mock that only srcpath exists

    const result = symlinkPathsSync(srcpath, dstpath);

    assert.deepStrictEqual(result, {
      toCwd: srcpath,
      toDst: path.relative(path.dirname(dstpath), srcpath)
    });
  });

  it('should handle non-existent path checking', function() {
    const srcpath = 'nonexistent/path';
    const dstpath = '/destination/path';

    fs.existsSync = (path) => false; // Mock all paths do not exist

    assert.throws(() => symlinkPathsSync(srcpath, dstpath), /relative srcpath does not exist/);
  });

  it('should handle existing path checking from both absolute and relative', function() {
    const absoluteSrcpath = '/absolute/existing/path';
    const relativeSrcpath = 'relative/existing/path';
    const dstpath = '/destination/path';
    const dstdir = path.dirname(dstpath);

    fs.existsSync = (path) => path === absoluteSrcpath || path === path.join(dstdir, relativeSrcpath);

    const resultAbsolute = symlinkPathsSync(absoluteSrcpath, dstpath);
    const resultRelative = symlinkPathsSync(relativeSrcpath, dstpath);

    assert.deepStrictEqual(resultAbsolute, {
      toCwd: absoluteSrcpath,
      toDst: absoluteSrcpath
    });

    assert.deepStrictEqual(resultRelative, {
      toCwd: path.join(dstdir, relativeSrcpath),
      toDst: relativeSrcpath
    });
  });
});