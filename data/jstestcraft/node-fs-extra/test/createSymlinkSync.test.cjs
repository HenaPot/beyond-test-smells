const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');
const { createSymlinkSync } = require('/UT/dataset/node-fs-extra/lib/ensure/symlink.js');

describe('createSymlinkSync', function() {
  let lstatSyncStub, statSyncStub, existsSyncStub, symlinkSyncStub, mkdirsSyncStub, symlinkPathsSyncStub, symlinkTypeSyncStub;

  beforeEach(function() {
    lstatSyncStub = sinon.stub(fs, 'lstatSync');
    statSyncStub = sinon.stub(fs, 'statSync');
    existsSyncStub = sinon.stub(fs, 'existsSync');
    symlinkSyncStub = sinon.stub(fs, 'symlinkSync');
    mkdirsSyncStub = sinon.stub(require('fs-extra'), 'mkdirsSync');
    symlinkPathsSyncStub = sinon.stub(require('fs-extra/lib/ensure/symlink'), 'symlinkPathsSync');
    symlinkTypeSyncStub = sinon.stub(require('fs-extra/lib/ensure/symlink'), 'symlinkTypeSync');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should not create a symlink if dstpath is already a symlink to the srcpath', function() {
    const srcpath = '/path/to/src';
    const dstpath = '/path/to/dst';

    lstatSyncStub.withArgs(dstpath).returns({ isSymbolicLink: () => true });
    statSyncStub.withArgs(srcpath).returns({ ino: 1, dev: 1 });
    statSyncStub.withArgs(dstpath).returns({ ino: 1, dev: 1 });
    symlinkPathsSyncStub.returns({ toDst: srcpath, toCwd: dstpath });

    createSymlinkSync(srcpath, dstpath);

    assert.strictEqual(symlinkSyncStub.called, false);
  });

  it('should create a symlink if dstpath is not a symlink', function() {
    const srcpath = '/path/to/src';
    const dstpath = '/path/to/dst';

    lstatSyncStub.throws(new Error('ENOENT'));
    symlinkPathsSyncStub.returns({ toDst: srcpath, toCwd: dstpath });
    symlinkTypeSyncStub.returns('file');
    mkdirsSyncStub.returns();
    existsSyncStub.withArgs(path.dirname(dstpath)).returns(true);

    createSymlinkSync(srcpath, dstpath, 'file');

    assert.strictEqual(symlinkSyncStub.called, true);
  });

  it('should create a directory if dst directory does not exist', function() {
    const srcpath = '/path/to/src';
    const dstpath = '/path/to/dst';

    lstatSyncStub.throws(new Error('ENOENT'));
    symlinkPathsSyncStub.returns({ toDst: srcpath, toCwd: dstpath });
    symlinkTypeSyncStub.returns('file');
    existsSyncStub.withArgs(path.dirname(dstpath)).returns(false);

    createSymlinkSync(srcpath, dstpath, 'file');

    assert.strictEqual(mkdirsSyncStub.calledOnce, true);
    assert.strictEqual(symlinkSyncStub.called, true);
  });

  it('should handle invalid srcpath gracefully', function() {
    const srcpath = null;
    const dstpath = '/path/to/dst';

    assert.throws(() => createSymlinkSync(srcpath, dstpath), {
      name: 'TypeError'
    });
  });

  it('should handle invalid dstpath gracefully', function() {
    const srcpath = '/path/to/src';
    const dstpath = null;

    assert.throws(() => createSymlinkSync(srcpath, dstpath), {
      name: 'TypeError'
    });
  });

  it('should handle non-existent srcpath', function() {
    const srcpath = '/non/existent/src';
    const dstpath = '/path/to/dst';

    statSyncStub.withArgs(srcpath).throws(new Error('ENOENT'));

    assert.throws(() => createSymlinkSync(srcpath, dstpath), {
      name: 'Error',
      message: 'ENOENT'
    });
  });

  it('should handle different types', function() {
    const srcpath = '/path/to/src';
    const dstpath = '/path/to/dst';

    lstatSyncStub.throws(new Error('ENOENT'));
    symlinkPathsSyncStub.returns({ toDst: srcpath, toCwd: dstpath });
    symlinkTypeSyncStub.returns('dir');
    existsSyncStub.withArgs(path.dirname(dstpath)).returns(true);

    createSymlinkSync(srcpath, dstpath, 'dir');

    assert.strictEqual(symlinkSyncStub.calledWith(srcpath, dstpath, 'dir'), true);
  });

  it('should handle file system permission errors', function() {
    const srcpath = '/path/to/src';
    const dstpath = '/path/to/dst';

    lstatSyncStub.throws(new Error('EACCES'));

    assert.throws(() => createSymlinkSync(srcpath, dstpath), {
      name: 'Error',
      message: 'EACCES'
    });
  });
});