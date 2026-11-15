const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');
const stat = require('/UT/dataset/node-fs-extra/lib/util/stat');
const { copySync } = require('/UT/dataset/node-fs-extra/lib/copy/copy-sync');
const mkdirsSync = require('/UT/dataset/node-fs-extra/lib/mkdirs/mkdirs-sync');
const getStats = require('/UT/dataset/node-fs-extra/lib/copy/get-stats');

describe('copySync', function() {
  let statCheckPathsSyncStub, statCheckParentPathsSyncStub, mkdirsSyncStub, getStatsStub, existsSyncStub, emitWarningStub;

  beforeEach(function() {
    statCheckPathsSyncStub = sinon.stub(stat, 'checkPathsSync');
    statCheckParentPathsSyncStub = sinon.stub(stat, 'checkParentPathsSync');
    mkdirsSyncStub = sinon.stub(mkdirsSync);
    getStatsStub = sinon.stub(getStats);
    existsSyncStub = sinon.stub(fs, 'existsSync');
    emitWarningStub = sinon.stub(process, 'emitWarning');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should handle opts as a function and convert it to an object', function() {
    const optsFunc = () => true;
    copySync('src', 'dest', optsFunc);
    assert.deepStrictEqual(statCheckPathsSyncStub.firstCall.args[3], { filter: optsFunc, clobber: true, overwrite: true });
  });

  it('should set proper default options for clobber and overwrite', function() {
    copySync('src', 'dest');
    assert.deepStrictEqual(statCheckPathsSyncStub.firstCall.args[3], { clobber: true, overwrite: true });
  });

  it('should overwrite opts.clobber and opts.overwrite when specified', function() {
    const opts = { clobber: false, overwrite: false };
    copySync('src', 'dest', opts);
    assert.strictEqual(statCheckPathsSyncStub.firstCall.args[3].clobber, false);
    assert.strictEqual(statCheckPathsSyncStub.firstCall.args[3].overwrite, false);
  });

  it('should emit warning on 32-bit node when preserveTimestamps is true', function() {
    process.arch = 'ia32';
    const opts = { preserveTimestamps: true };
    copySync('src', 'dest', opts);
    assert(emitWarningStub.calledOnce);
    assert.match(emitWarningStub.firstCall.args[0], /Using the preserveTimestamps option/);
  });

  it('should call stat.checkPathsSync with correct parameters', function() {
    copySync('src', 'dest');
    assert(statCheckPathsSyncStub.calledOnceWith('src', 'dest', 'copy'));
  });

  it('should call stat.checkParentPathsSync with correct parameters', function() {
    const srcStat = {}, destStat = {};
    statCheckPathsSyncStub.returns({ srcStat, destStat });
    copySync('src', 'dest');
    assert(statCheckParentPathsSyncStub.calledOnceWith('src', srcStat, 'dest', 'copy'));
  });

  it('should skip operation if filter returns false', function() {
    const opts = { filter: () => false };
    const result = copySync('src', 'dest', opts);
    assert.strictEqual(result, undefined);
    assert(mkdirsSyncStub.notCalled);
    assert(getStatsStub.notCalled);
  });

  it('should call mkdirsSync when destination directory does not exist', function() {
    existsSyncStub.returns(false);
    copySync('src', 'dest');
    assert(mkdirsSyncStub.calledOnce);
  });

  it('should not call mkdirsSync when destination directory exists', function() {
    existsSyncStub.returns(true);
    copySync('src', 'dest');
    assert(mkdirsSyncStub.notCalled);
  });

  it('should call getStats with correct parameters', function() {
    const srcStat = {}, destStat = {};
    statCheckPathsSyncStub.returns({ srcStat, destStat });
    copySync('src', 'dest');
    assert(getStatsStub.calledOnceWith(destStat, 'src', 'dest', { clobber: true, overwrite: true }));
  });
});