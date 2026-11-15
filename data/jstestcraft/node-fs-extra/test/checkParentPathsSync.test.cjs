const assert = require('assert');
const path = require('path');
const fs = require('fs');
const sinon = require('sinon');

// Import the function to be tested
const { checkParentPathsSync } = require('/UT/dataset/node-fs-extra/lib/util/stat.js');

// Mocks and helpers
function areIdenticalMock(srcStat, destStat) {
  return srcStat.ino === destStat.ino && srcStat.dev === destStat.dev;
}

function errMsg(src, dest, funcName) {
  return `Error in ${funcName}: '${src}' and '${dest}' cannot be identical.`;
}

describe('checkParentPathsSync', function () {
  let statSyncStub, areIdenticalStub;

  beforeEach(function () {
    statSyncStub = sinon.stub(fs, 'statSync');
    areIdenticalStub = sinon.stub().callsFake(areIdenticalMock);
  });

  afterEach(function () {
    sinon.restore();
  });

  it('should return immediately if the destination is the same as the source', function () {
    const src = '/some/path/file.txt';
    const dest = '/some/path/file.txt';
    const srcStat = { ino: 123, dev: 456 }; // mock values

    assert.doesNotThrow(() => checkParentPathsSync(src, srcStat, dest, 'functionName'));
  });

  it('should return if the destination parent is the root', function () {
    const src = '/src/file.txt';
    const dest = '/file.txt';
    const srcStat = { ino: 123, dev: 456 }; // mock values

    assert.doesNotThrow(() => checkParentPathsSync(src, srcStat, dest, 'functionName'));
  });

  it('should throw error if source and destination are identical', function () {
    const src = '/src/file.txt';
    const dest = '/src/identical.txt';
    const srcStat = { ino: 123, dev: 456 }; // mock values

    statSyncStub.returns({ ino: 123, dev: 456 });

    assert.throws(() => {
      checkParentPathsSync(src, srcStat, dest, 'functionName');
    }, new Error(errMsg(src, dest, 'functionName')));
  });

  it('should not throw if destination does not exist', function () {
    const src = '/src/file.txt';
    const dest = '/non-existent/dest.txt';
    const srcStat = { ino: 123, dev: 456 }; // mock values

    statSyncStub.throws({ code: 'ENOENT' });

    assert.doesNotThrow(() => checkParentPathsSync(src, srcStat, dest, 'functionName'));
  });

  it('should propagate non-ENOENT errors', function () {
    const src = '/src/file.txt';
    const dest = '/errorPath/dest.txt';
    const srcStat = { ino: 123, dev: 456 }; // mock values

    statSyncStub.throws(new Error('Some random error'));

    assert.throws(() => checkParentPathsSync(src, srcStat, dest, 'functionName'), /Some random error/);
  });

  it('should recursively check parent paths', function () {
    const src = '/src/file.txt';
    const dest = '/dest/parent/child.txt';
    const srcStat = { ino: 123, dev: 456 }; // mock values

    statSyncStub.onFirstCall().returns({ ino: 789, dev: 1011 });
    statSyncStub.onSecondCall().returns({ ino: 112, dev: 1314 });

    assert.doesNotThrow(() => checkParentPathsSync(src, srcStat, dest, 'functionName'));
    assert.strictEqual(statSyncStub.callCount, 2);
  });
});