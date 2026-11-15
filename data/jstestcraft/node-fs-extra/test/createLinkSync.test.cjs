const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');
const { createLinkSync } = require('/UT/dataset/node-fs-extra/lib/ensure/link.js');

describe('createLinkSync', function() {
  let fsLstatSyncStub, fsExistsSyncStub, fsLinkSyncStub, mkdirsSyncStub;

  beforeEach(function() {
    fsLstatSyncStub = sinon.stub(fs, 'lstatSync');
    fsExistsSyncStub = sinon.stub(fs, 'existsSync');
    fsLinkSyncStub = sinon.stub(fs, 'linkSync');
    mkdirsSyncStub = sinon.stub(require('fs-extra'), 'mkdirsSync');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should create a link when destination directory exists and is not identical', function() {
    fsLstatSyncStub.withArgs('srcpath').returns({ ino: 1 });
    fsLstatSyncStub.withArgs('dstpath').throws(new Error('ENOENT'));
    fsExistsSyncStub.returns(true);

    createLinkSync('srcpath', 'dstpath');

    assert(fsLinkSyncStub.calledOnceWith('srcpath', 'dstpath'));
  });

  it('should not create a link when destination is identical', function() {
    const identicalStat = { ino: 1 };
    fsLstatSyncStub.withArgs('srcpath').returns(identicalStat);
    fsLstatSyncStub.withArgs('dstpath').returns(identicalStat);
    fsExistsSyncStub.returns(true);

    createLinkSync('srcpath', 'dstpath');

    assert(fsLinkSyncStub.notCalled);
  });

  it('should create a link when destination directory does not exist', function() {
    fsLstatSyncStub.withArgs('srcpath').returns({ ino: 1 });
    fsLstatSyncStub.withArgs('dstpath').throws(new Error('ENOENT'));
    fsExistsSyncStub.returns(false);

    createLinkSync('srcpath', 'dstpath');

    assert(mkdirsSyncStub.calledOnceWith(path.dirname('dstpath')));
    assert(fsLinkSyncStub.calledOnceWith('srcpath', 'dstpath'));
  });

  it('should throw error if source path lstat fails', function() {
    const error = new Error('lstat failed');
    fsLstatSyncStub.withArgs('srcpath').throws(error);

    assert.throws(() => createLinkSync('srcpath', 'dstpath'), (err) => {
      return err.message.includes('ensureLink failed');
    });
  });

  it('should handle error if destination lstat fails without affecting flow', function() {
    const srcStat = { ino: 1 };
    fsLstatSyncStub.withArgs('srcpath').returns(srcStat);
    fsLstatSyncStub.withArgs('dstpath').throws(new Error('ENOENT'));
    fsExistsSyncStub.returns(true);

    createLinkSync('srcpath', 'dstpath');

    assert(fsLinkSyncStub.calledOnceWith('srcpath', 'dstpath'));
  });

  it('should not attempt to create a link if destination path lstat succeeds and paths are identical', function() {
    const stat = { ino: 1 };
    fsLstatSyncStub.withArgs('srcpath').returns(stat);
    fsLstatSyncStub.withArgs('dstpath').returns(stat);
    fsExistsSyncStub.returns(true);

    createLinkSync('srcpath', 'dstpath');

    assert(fsLinkSyncStub.notCalled);
  });

  it('should throw error if `fs.existsSync` throws an unexpected error', function() {
    const error = new Error('Unexpected error');
    fsLstatSyncStub.withArgs('srcpath').returns({ ino: 1 });
    fsLstatSyncStub.withArgs('dstpath').throws(new Error('ENOENT'));
    fsExistsSyncStub.throws(error);

    assert.throws(() => createLinkSync('srcpath', 'dstpath'), error);
  });

  it('should handle destination directory creation failure', function() {
    const dirCreationError = new Error('mkdir failed');
    fsLstatSyncStub.withArgs('srcpath').returns({ ino: 1 });
    fsLstatSyncStub.withArgs('dstpath').throws(new Error('ENOENT'));
    fsExistsSyncStub.returns(false);
    mkdirsSyncStub.throws(dirCreationError);

    assert.throws(() => createLinkSync('srcpath', 'dstpath'), dirCreationError);
  });

  it('should propagate errors from `fs.linkSync`', function() {
    const linkError = new Error('link failed');
    fsLstatSyncStub.withArgs('srcpath').returns({ ino: 1 });
    fsLstatSyncStub.withArgs('dstpath').throws(new Error('ENOENT'));
    fsExistsSyncStub.returns(true);
    fsLinkSyncStub.throws(linkError);

    assert.throws(() => createLinkSync('srcpath', 'dstpath'), linkError);
  });

  it('should handle unexpected error types gracefully', function() {
    const unexpectedError = new Error('Unexpected error');
    fsLstatSyncStub.throws(unexpectedError);

    assert.throws(() => createLinkSync('srcpath', 'dstpath'), unexpectedError);
  });
});