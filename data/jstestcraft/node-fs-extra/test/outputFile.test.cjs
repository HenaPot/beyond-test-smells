// Import necessary modules and functions
const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');
const sinon = require('sinon');
const { outputFile } = require('/UT/dataset/node-fs-extra/lib/output-file/index.js');
const mkdir = require('fs-extra').mkdirs;
const pathExists = require('fs-extra').pathExists;

describe('outputFile', function() {

  let writeFileStub, mkdirStub, pathExistsStub;

  beforeEach(function() {
    // Stub fs.writeFile to prevent actual file system operations
    writeFileStub = sinon.stub(fs, 'writeFile').resolves();
    // Stub mkdir.mkdirs to prevent actual directory creation
    mkdirStub = sinon.stub(mkdir, 'mkdirs').resolves();
    // Stub pathExists to control its return value
    pathExistsStub = sinon.stub(pathExists, 'pathExists');
  });

  afterEach(function() {
    // Restore original functions
    sinon.restore();
  });

  it('should write to file when directory exists', async function() {
    const file = '/some/existing/dir/file.txt';
    const data = 'Hello, World!';
    
    pathExistsStub.resolves(true);

    await outputFile(file, data);

    assert.strictEqual(pathExistsStub.calledOnceWith(path.dirname(file)), true);
    assert.strictEqual(writeFileStub.calledOnceWith(file, data, 'utf-8'), true);
    assert.strictEqual(mkdirStub.notCalled, true);
  });

  it('should create directory and write to file when directory does not exist', async function() {
    const file = '/some/non-existing/dir/file.txt';
    const data = 'Hello, World!';

    pathExistsStub.resolves(false);

    await outputFile(file, data);

    assert.strictEqual(pathExistsStub.calledOnceWith(path.dirname(file)), true);
    assert.strictEqual(mkdirStub.calledOnceWith(path.dirname(file)), true);
    assert.strictEqual(writeFileStub.calledOnceWith(file, data, 'utf-8'), true);
  });

  it('should use default utf-8 encoding if none specified', async function() {
    const file = '/some/existing/dir/file.txt';
    const data = 'Hello, World!';

    pathExistsStub.resolves(true);

    await outputFile(file, data);

    assert.strictEqual(writeFileStub.calledOnceWith(file, data, 'utf-8'), true);
  });

  it('should throw an error if writeFile fails', async function() {
    const file = '/some/existing/dir/file.txt';
    const data = 'Hello, World!';
    const error = new Error('Write failed');

    pathExistsStub.resolves(true);
    writeFileStub.rejects(error);

    await assert.rejects(async () => {
      await outputFile(file, data);
    }, error);
  });

  it('should throw an error if mkdir fails', async function() {
    const file = '/some/non-existing/dir/file.txt';
    const data = 'Hello, World!';
    const error = new Error('Mkdir failed');

    pathExistsStub.resolves(false);
    mkdirStub.rejects(error);

    await assert.rejects(async () => {
      await outputFile(file, data);
    }, error);
  });

  it('should handle null and undefined inputs gracefully', async function() {
    await assert.rejects(async () => {
      await outputFile(null, null);
    }, /TypeError/);

    await assert.rejects(async () => {
      await outputFile(undefined, undefined);
    }, /TypeError/);
  });

  it('should handle empty string input for file path', async function() {
    const data = 'Hello, World!';

    await assert.rejects(async () => {
      await outputFile('', data);
    }, /Error: ENOENT/);
  });

  it('should handle large data inputs', async function() {
    const file = '/some/existing/dir/file.txt';
    const largeData = 'A'.repeat(10 ** 6); // 1MB of 'A'

    pathExistsStub.resolves(true);

    await outputFile(file, largeData);

    assert.strictEqual(writeFileStub.calledOnceWith(file, largeData, 'utf-8'), true);
  });

  it('should handle path traversal in file path', async function() {
    const file = '/some/existing/dir/../../etc/passwd';
    const data = 'Hello, World!';

    pathExistsStub.resolves(true);

    await assert.rejects(async () => {
      await outputFile(file, data);
    }, /Error: ENOENT/);
  });
});