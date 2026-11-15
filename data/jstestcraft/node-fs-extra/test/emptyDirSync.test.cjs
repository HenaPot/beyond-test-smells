const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');
const mkdir = require('fs-extra/lib/mkdirs');
const remove = require('fs-extra/lib/remove');
const emptyDirSync = require('/UT/dataset/node-fs-extra/lib/empty/index.js').emptyDirSync;

describe('emptyDirSync', function () {
  let readdirSyncStub;
  let mkdirsSyncStub;
  let removeSyncStub;
  const testDir = path.join(process.cwd(), 'testDir');

  beforeEach(function () {
    // Stubbing fs methods
    readdirSyncStub = sinon.stub(fs, 'readdirSync');
    mkdirsSyncStub = sinon.stub(mkdir, 'mkdirsSync');
    removeSyncStub = sinon.stub(remove, 'removeSync');
  });

  afterEach(function () {
    // Restore original methods
    sinon.restore();
  });

  it('should create directory if it does not exist', function () {
    readdirSyncStub.throws(new Error('Directory not found'));
    mkdirsSyncStub.returns();

    emptyDirSync(testDir);

    assert(mkdirsSyncStub.calledOnceWithExactly(testDir));
  });

  it('should remove all items in the directory if it exists', function () {
    const items = ['file1.txt', 'file2.txt'];
    readdirSyncStub.returns(items);

    emptyDirSync(testDir);

    assert.strictEqual(removeSyncStub.callCount, items.length);
    items.forEach(item => {
      assert(removeSyncStub.calledWithExactly(path.join(testDir, item)));
    });
  });

  it('should handle empty directory gracefully', function () {
    readdirSyncStub.returns([]);

    emptyDirSync(testDir);

    assert(removeSyncStub.notCalled);
  });

  it('should throw an error if readdirSync fails due to non-directory path', function () {
    readdirSyncStub.throws(new Error('Not a directory'));

    assert.throws(() => {
      emptyDirSync(testDir);
    }, /Not a directory/);
  });

  it('should handle invalid directory path input', function () {
    assert.throws(() => {
      emptyDirSync(null);
    }, /Path must be a string/);
  });

  it('should handle unexpected item types in directory', function () {
    const items = [null, undefined, 123, {}, []];
    readdirSyncStub.returns(items);

    emptyDirSync(testDir);

    assert.strictEqual(removeSyncStub.callCount, items.length);
    items.forEach(item => {
      assert(removeSyncStub.calledWithExactly(path.join(testDir, String(item))));
    });
  });

  it('should handle path traversal attempts', function () {
    const items = ['../../etc/passwd'];
    readdirSyncStub.returns(items);

    emptyDirSync(testDir);

    assert.strictEqual(removeSyncStub.callCount, items.length);
    assert(removeSyncStub.calledWithExactly(path.join(testDir, items[0])));
  });

  // Additional tests for edge cases and security vulnerabilities can be added here
});