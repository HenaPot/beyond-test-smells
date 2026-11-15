const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');
const { move } = require('/UT/dataset/node-fs-extra/lib/move/move.js');
const stat = require('/UT/dataset/node-fs-extra/lib/util/stat');
const mkdirp = require('/UT/dataset/node-fs-extra/lib/util/mkdirp');
const doRename = require('/UT/dataset/node-fs-extra/lib/util/doRename');

describe('move', function() {
  
  let checkPathsStub, checkParentPathsStub, mkdirpStub, doRenameStub;

  beforeEach(() => {
    // Stubbing to control the behavior of dependencies
    checkPathsStub = sinon.stub(stat, 'checkPaths');
    checkParentPathsStub = sinon.stub(stat, 'checkParentPaths');
    mkdirpStub = sinon.stub(mkdirp);
    doRenameStub = sinon.stub(doRename);
  });

  afterEach(() => {
    sinon.restore();
  });

  it('should move the file when paths are valid and no options are provided', async () => {
    checkPathsStub.resolves({ srcStat: {}, isChangingCase: false });
    doRenameStub.resolves();

    const src = '/path/to/src/file.txt';
    const dest = '/path/to/dest/file.txt';

    await move(src, dest);

    assert(checkPathsStub.calledOnce);
    assert(checkParentPathsStub.calledOnce);
    assert(mkdirpStub.calledOnce);
    assert(doRenameStub.calledOnce);
  });

  it('should not call mkdirp if destination parent path is root', async () => {
    checkPathsStub.resolves({ srcStat: {}, isChangingCase: false });

    const src = '/path/to/src/file.txt';
    const dest = '/file.txt'; // Root path

    await move(src, dest);

    assert(checkPathsStub.calledOnce);
    assert(checkParentPathsStub.calledOnce);
    assert(mkdirpStub.notCalled);
    assert(doRenameStub.calledOnce);
  });

  it('should overwrite the destination file if overwrite option is set', async () => {
    checkPathsStub.resolves({ srcStat: {}, isChangingCase: false });
    doRenameStub.resolves();

    const src = '/path/to/src/file.txt';
    const dest = '/path/to/dest/file.txt';

    await move(src, dest, { overwrite: true });

    assert(doRenameStub.calledWith(src, dest, true, false));
  });

  it('should handle errors when stat.checkPaths throws', async () => {
    const error = new Error('Stat error');
    checkPathsStub.rejects(error);

    try {
      await move('/path/to/src/file.txt', '/path/to/dest/file.txt');
      assert.fail('Expected error not thrown');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });

  it('should handle errors when stat.checkParentPaths throws', async () => {
    const error = new Error('Parent paths error');
    checkPathsStub.resolves({ srcStat: {}, isChangingCase: false });
    checkParentPathsStub.rejects(error);

    try {
      await move('/path/to/src/file.txt', '/path/to/dest/file.txt');
      assert.fail('Expected error not thrown');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });

  it('should handle errors when mkdirp throws', async () => {
    const error = new Error('Mkdir error');
    checkPathsStub.resolves({ srcStat: {}, isChangingCase: false });
    mkdirpStub.rejects(error);

    try {
      await move('/path/to/src/file.txt', '/path/to/dest/file.txt');
      assert.fail('Expected error not thrown');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });

  it('should handle errors when doRename throws', async () => {
    const error = new Error('Rename error');
    checkPathsStub.resolves({ srcStat: {}, isChangingCase: false });
    doRenameStub.rejects(error);

    try {
      await move('/path/to/src/file.txt', '/path/to/dest/file.txt');
      assert.fail('Expected error not thrown');
    } catch (err) {
      assert.strictEqual(err, error);
    }
  });

  it('should parse options correctly when clobber is used instead of overwrite', async () => {
    checkPathsStub.resolves({ srcStat: {}, isChangingCase: false });
    doRenameStub.resolves();

    const src = '/path/to/src/file.txt';
    const dest = '/path/to/dest/file.txt';

    await move(src, dest, { clobber: true });

    assert(doRenameStub.calledWith(src, dest, true, false));
  });

  it('should not overwrite if neither overwrite nor clobber is set', async () => {
    checkPathsStub.resolves({ srcStat: {}, isChangingCase: false });
    doRenameStub.resolves();

    const src = '/path/to/src/file.txt';
    const dest = '/path/to/dest/file.txt';

    await move(src, dest);

    assert(doRenameStub.calledWith(src, dest, false, false));
  });
});