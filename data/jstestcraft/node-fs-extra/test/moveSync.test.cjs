// File path: /UT/dataset/node-fs-extra/test/move-sync.test.js

const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');
const { describe, it, beforeEach, afterEach } = require('mocha');
const moveSync = require('/UT/dataset/node-fs-extra/lib/move/move-sync');

// Mock dependencies
const stat = require('/UT/dataset/node-fs-extra/lib/stat');
const { mkdirpSync } = require('/UT/dataset/node-fs-extra/lib/mkdirs');
const doRename = require('/UT/dataset/node-fs-extra/lib/rename');

describe('moveSync', function() {
  let checkPathsSyncStub, checkParentPathsSyncStub, mkdirpSyncStub, doRenameStub;

  beforeEach(function() {
    checkPathsSyncStub = sinon.stub(stat, 'checkPathsSync');
    checkParentPathsSyncStub = sinon.stub(stat, 'checkParentPathsSync');
    mkdirpSyncStub = sinon.stub(mkdirpSync);
    doRenameStub = sinon.stub(doRename);
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should move file when paths are valid and overwrite is false', function() {
    checkPathsSyncStub.returns({ srcStat: {}, isChangingCase: false });
    doRenameStub.returns(true);

    const result = moveSync('/path/to/src', '/path/to/dest', { overwrite: false });

    assert.strictEqual(result, true);
    assert.strictEqual(checkPathsSyncStub.calledOnce, true);
    assert.strictEqual(checkParentPathsSyncStub.calledOnce, true);
    assert.strictEqual(mkdirpSyncStub.calledOnce, true);
    assert.strictEqual(doRenameStub.calledOnce, true);
    assert.strictEqual(doRenameStub.calledWith('/path/to/src', '/path/to/dest', false, false), true);
  });

  it('should overwrite file when overwrite option is true', function() {
    checkPathsSyncStub.returns({ srcStat: {}, isChangingCase: false });
    doRenameStub.returns(true);

    const result = moveSync('/path/to/src', '/path/to/dest', { overwrite: true });

    assert.strictEqual(result, true);
    assert.strictEqual(doRenameStub.calledWith('/path/to/src', '/path/to/dest', true, false), true);
  });

  it('should handle changing case in path', function() {
    checkPathsSyncStub.returns({ srcStat: {}, isChangingCase: true });
    doRenameStub.returns(true);

    const result = moveSync('/path/to/SRC', '/path/to/src', { overwrite: false });

    assert.strictEqual(result, true);
    assert.strictEqual(doRenameStub.calledWith('/path/to/SRC', '/path/to/src', false, true), true);
  });

  it('should handle missing options parameter gracefully', function() {
    checkPathsSyncStub.returns({ srcStat: {}, isChangingCase: false });
    doRenameStub.returns(true);

    const result = moveSync('/path/to/src', '/path/to/dest');

    assert.strictEqual(result, true);
    assert.strictEqual(doRenameStub.calledWith('/path/to/src', '/path/to/dest', false, false), true);
  });

  it('should throw an error for invalid source path', function() {
    checkPathsSyncStub.throws(new Error('Invalid source path'));

    assert.throws(() => {
      moveSync('/invalid/src', '/path/to/dest');
    }, /Invalid source path/);
  });

  it('should throw an error for invalid destination path', function() {
    checkPathsSyncStub.returns({ srcStat: {}, isChangingCase: false });
    checkParentPathsSyncStub.throws(new Error('Invalid destination path'));

    assert.throws(() => {
      moveSync('/path/to/src', '/invalid/dest');
    }, /Invalid destination path/);
  });

  it('should create parent directories if they do not exist', function() {
    checkPathsSyncStub.returns({ srcStat: {}, isChangingCase: false });
    doRenameStub.returns(true);

    moveSync('/path/to/src', '/new/path/to/dest');

    assert.strictEqual(mkdirpSyncStub.calledOnce, true);
    assert.strictEqual(mkdirpSyncStub.calledWith(path.dirname('/new/path/to/dest')), true);
  });

  it('should not create parent directories if destination is parent root', function() {
    checkPathsSyncStub.returns({ srcStat: {}, isChangingCase: false });
    sinon.stub(stat, 'isParentRoot').returns(true);
    doRenameStub.returns(true);

    const result = moveSync('/path/to/src', '/path/to/dest');
    
    assert.strictEqual(result, true);
    assert.strictEqual(mkdirpSyncStub.notCalled, true);
  });
});