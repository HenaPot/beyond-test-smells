const assert = require('assert');
const fs = require('fs').promises;
const path = require('path');
const sinon = require('sinon');
const { createLink } = require('/UT/dataset/node-fs-extra/lib/ensure/link');
const { pathExists } = require('/UT/dataset/node-fs-extra/lib/path-exists');
const mkdir = require('/UT/dataset/node-fs-extra/lib/mkdirs');

describe('createLink', function() {
  let sandbox;

  beforeEach(function() {
    sandbox = sinon.createSandbox();
  });

  afterEach(function() {
    sandbox.restore();
  });

  it('should create a hard link when destination does not exist', async function() {
    const srcpath = 'src/file.txt';
    const dstpath = 'dest/file.txt';

    sandbox.stub(fs, 'lstat').rejects(new Error('File does not exist'));
    sandbox.stub(fs, 'link').resolves();
    sandbox.stub(pathExists, 'pathExists').resolves(false);
    sandbox.stub(mkdir, 'mkdirs').resolves();

    await createLink(srcpath, dstpath);

    assert(fs.link.calledWith(srcpath, dstpath));
    assert(mkdir.mkdirs.calledOnce);
  });

  it('should not create a link if src and dst are identical', async function() {
    const srcpath = 'src/file.txt';
    const dstpath = 'dest/file.txt';

    const identicalStats = { dev: 1, ino: 1 };
    sandbox.stub(fs, 'lstat').onFirstCall().resolves(identicalStats).onSecondCall().resolves(identicalStats);
    sandbox.stub(fs, 'link');
    sandbox.stub(pathExists, 'pathExists').resolves(true);

    await createLink(srcpath, dstpath);

    assert(fs.link.notCalled);
  });

  it('should throw an error if srcpath lstat fails', async function() {
    const srcpath = 'src/nonexistent.txt';
    const dstpath = 'dest/file.txt';

    const error = new Error('lstat src error');
    sandbox.stub(fs, 'lstat').onFirstCall().rejects(error);

    try {
      await createLink(srcpath, dstpath);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.message, 'ensureLink src error');
    }
  });

  it('should create destination directory if it does not exist', async function() {
    const srcpath = 'src/file.txt';
    const dstpath = 'dest/dir/file.txt';

    sandbox.stub(fs, 'lstat').resolves({});
    sandbox.stub(fs, 'link').resolves();
    sandbox.stub(pathExists, 'pathExists').resolves(false);
    sandbox.stub(mkdir, 'mkdirs').resolves();

    await createLink(srcpath, dstpath);

    assert(mkdir.mkdirs.calledOnce);
  });

  it('should handle errors when creating the link', async function() {
    const srcpath = 'src/file.txt';
    const dstpath = 'dest/file.txt';

    const linkError = new Error('link error');
    sandbox.stub(fs, 'lstat').resolves({});
    sandbox.stub(fs, 'link').rejects(linkError);
    sandbox.stub(pathExists, 'pathExists').resolves(true);

    try {
      await createLink(srcpath, dstpath);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err, linkError);
    }
  });

  it('should handle errors in pathExists gracefully', async function() {
    const srcpath = 'src/file.txt';
    const dstpath = 'dest/file.txt';

    const pathExistsError = new Error('pathExists error');
    sandbox.stub(fs, 'lstat').resolves({});
    sandbox.stub(fs, 'link').resolves();
    sandbox.stub(pathExists, 'pathExists').rejects(pathExistsError);

    try {
      await createLink(srcpath, dstpath);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err, pathExistsError);
    }
  });
});