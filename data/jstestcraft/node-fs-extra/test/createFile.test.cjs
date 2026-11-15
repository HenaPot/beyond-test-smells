const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');
const sinon = require('sinon');
const mkdir = require('fs-extra'); // Assuming fs-extra is used for mkdir.mkdirs
const createFile = require('/UT/dataset/node-fs-extra/lib/ensure/file.js');

describe('createFile', function() {
  let statStub, writeFileStub, mkdirStub, readdirStub;

  beforeEach(function() {
    statStub = sinon.stub(fs, 'stat');
    writeFileStub = sinon.stub(fs, 'writeFile');
    mkdirStub = sinon.stub(mkdir, 'mkdirs');
    readdirStub = sinon.stub(fs, 'readdir');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('should not recreate a file if it already exists', async function() {
    statStub.resolves({ isFile: () => true });
    
    await createFile('/some/existing/file');

    assert.strictEqual(writeFileStub.called, false);
  });

  it('should create a file in an existing directory', async function() {
    statStub.onFirstCall().rejects({ code: 'ENOENT' });
    statStub.onSecondCall().resolves({ isDirectory: () => true });

    await createFile('/existing/dir/newfile');

    assert.strictEqual(writeFileStub.calledOnceWith('/existing/dir/newfile', ''), true);
  });

  it('should create a directory and then a file if the directory does not exist', async function() {
    statStub.onFirstCall().rejects({ code: 'ENOENT' });
    statStub.onSecondCall().rejects({ code: 'ENOENT' });

    await createFile('/nonexistent/dir/newfile');

    assert.strictEqual(mkdirStub.calledOnceWith('/nonexistent/dir'), true);
    assert.strictEqual(writeFileStub.calledOnceWith('/nonexistent/dir/newfile', ''), true);
  });

  it('should throw an error if parent is not a directory', async function() {
    statStub.onFirstCall().rejects({ code: 'ENOENT' });
    statStub.onSecondCall().resolves({ isDirectory: () => false });
    readdirStub.rejects(new Error('ENOTDIR'));

    await assert.rejects(
      async () => {
        await createFile('/some/parent/file/newfile');
      },
      {
        message: 'ENOTDIR'
      }
    );

    assert.strictEqual(writeFileStub.called, false);
  });

  it('should throw an error for unexpected errors during file stats', async function() {
    const unexpectedError = new Error('Unexpected error');
    statStub.rejects(unexpectedError);

    await assert.rejects(
      async () => {
        await createFile('/path/to/file');
      },
      unexpectedError
    );

    assert.strictEqual(writeFileStub.called, false);
  });

  it('should handle unexpected errors during directory stats', async function() {
    statStub.onFirstCall().rejects({ code: 'ENOENT' });
    const unexpectedError = new Error('Unexpected error');
    statStub.onSecondCall().rejects(unexpectedError);

    await assert.rejects(
      async () => {
        await createFile('/path/to/file');
      },
      unexpectedError
    );

    assert.strictEqual(writeFileStub.called, false);
  });
});