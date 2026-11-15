// Import necessary modules
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const sinon = require('sinon');

// Path to the module being tested
const utimesMillisSyncPath = path.resolve('/UT/dataset/node-fs-extra/lib/util/utimes.js');

// Import the function to be tested
const { utimesMillisSync } = require(utimesMillisSyncPath);

describe('utimesMillisSync', function () {
  let openSyncStub, futimesSyncStub, closeSyncStub;

  beforeEach(function () {
    // Stub fs methods
    openSyncStub = sinon.stub(fs, 'openSync');
    futimesSyncStub = sinon.stub(fs, 'futimesSync');
    closeSyncStub = sinon.stub(fs, 'closeSync');
  });

  afterEach(function () {
    // Restore fs methods
    sinon.restore();
  });

  it('should open the file, set times, and close the file', function () {
    const fakeFd = 42;
    openSyncStub.returns(fakeFd);
    closeSyncStub.returns(undefined);

    const result = utimesMillisSync('test.txt', new Date(), new Date());

    assert.strictEqual(openSyncStub.calledOnce, true);
    assert.strictEqual(openSyncStub.calledWith('test.txt', 'r+'), true);

    assert.strictEqual(futimesSyncStub.calledOnce, true);
    assert.strictEqual(futimesSyncStub.calledWith(fakeFd), true);

    assert.strictEqual(closeSyncStub.calledOnce, true);
    assert.strictEqual(closeSyncStub.calledWith(fakeFd), true);

    assert.strictEqual(result, undefined);
  });

  it('should throw an error if path is invalid', function () {
    openSyncStub.throws(new Error('Invalid path'));

    assert.throws(() => {
      utimesMillisSync(null, new Date(), new Date());
    }, /Invalid path/);
  });

  it('should throw an error if atime or mtime are invalid', function () {
    const fakeFd = 42;
    openSyncStub.returns(fakeFd);
    futimesSyncStub.throws(new Error('Invalid time'));

    assert.throws(() => {
      utimesMillisSync('test.txt', 'invalid-time', new Date());
    }, /Invalid time/);

    assert.throws(() => {
      utimesMillisSync('test.txt', new Date(), 'invalid-time');
    }, /Invalid time/);
  });

  it('should handle errors during file open', function () {
    openSyncStub.throws(new Error('File open error'));

    assert.throws(() => {
      utimesMillisSync('non-existent-file.txt', new Date(), new Date());
    }, /File open error/);
  });

  it('should handle errors during setting times', function () {
    const fakeFd = 42;
    openSyncStub.returns(fakeFd);
    futimesSyncStub.throws(new Error('futimes error'));

    assert.throws(() => {
      utimesMillisSync('test.txt', new Date(), new Date());
    }, /futimes error/);
  });

  it('should handle errors during file close', function () {
    const fakeFd = 42;
    openSyncStub.returns(fakeFd);
    closeSyncStub.throws(new Error('File close error'));

    assert.throws(() => {
      utimesMillisSync('test.txt', new Date(), new Date());
    }, /File close error/);
  });

  it('should handle edge cases with large dates', function () {
    const fakeFd = 42;
    openSyncStub.returns(fakeFd);

    const largeDate = new Date('2525-01-01T00:00:00Z');
    utimesMillisSync('test.txt', largeDate, largeDate);

    assert.strictEqual(futimesSyncStub.calledOnce, true);
    assert.strictEqual(futimesSyncStub.calledWith(fakeFd, largeDate, largeDate), true);
  });

  it('should use file descriptors correctly', function () {
    const fakeFd = 42;
    openSyncStub.returns(fakeFd);
    closeSyncStub.returns(undefined);

    utimesMillisSync('test.txt', new Date(), new Date());

    assert.strictEqual(openSyncStub.callCount, 1);
    assert.strictEqual(futimesSyncStub.callCount, 1);
    assert.strictEqual(closeSyncStub.callCount, 1);
  });

  // Additional error handling test for path traversal
  it('should throw an error on path traversal attempt', function () {
    openSyncStub.throws(new Error('Path traversal error'));

    assert.throws(() => {
      utimesMillisSync('../../../etc/passwd', new Date(), new Date());
    }, /Path traversal error/);
  });
});