const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const sinon = require('sinon');

describe('createLinkSync', () => {
  const tempDir = path.join(__dirname, 'temp-test-dir');
  const srcFile = path.join(tempDir, 'source.txt');
  const dstFile = path.join(tempDir, 'destination.txt');
  const nonExistentDir = path.join(tempDir, 'nonexistent', 'dir');
  const dstInNonExistentDir = path.join(nonExistentDir, 'linked.txt');

  beforeEach(() => {
    // Create a clean test directory
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }
    fs.writeFileSync(srcFile, 'test content');
  });

  afterEach(() => {
    // Clean up test directory
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('should create a hard link when destination does not exist', () => {
    fs_extra.createLinkSync(srcFile, dstFile);
    assert.strictEqual(fs.existsSync(dstFile), true);
    assert.strictEqual(fs.statSync(srcFile).ino, fs.statSync(dstFile).ino);
  });

  it('should not create a link when source and destination are identical', () => {
    // First create the link
    fs_extra.createLinkSync(srcFile, dstFile);
    
    // Spy on fs.linkSync to ensure it's not called again
    const linkSyncSpy = sinon.spy(fs, 'linkSync');
    
    // Try to create the same link again
    fs_extra.createLinkSync(srcFile, dstFile);
    
    assert.strictEqual(linkSyncSpy.callCount, 0);
    linkSyncSpy.restore();
  });

  it('should create parent directories if they do not exist', () => {
    fs_extra.createLinkSync(srcFile, dstInNonExistentDir);
    assert.strictEqual(fs.existsSync(dstInNonExistentDir), true);
    assert.strictEqual(fs.statSync(srcFile).ino, fs.statSync(dstInNonExistentDir).ino);
  });

  it('should throw an error when source file does not exist', () => {
    const nonExistentSrc = path.join(tempDir, 'nonexistent.txt');
    assert.throws(
      () => fs_extra.createLinkSync(nonExistentSrc, dstFile),
      {
        name: 'Error',
        message: expect.stringContaining('ensureLink')
      }
    );
  });

  it('should throw an error when source path is invalid', () => {
    assert.throws(
      () => fs_extra.createLinkSync(null, dstFile),
      {
        name: 'TypeError'
      }
    );
  });

  it('should throw an error when destination path is invalid', () => {
    assert.throws(
      () => fs_extra.createLinkSync(srcFile, null),
      {
        name: 'TypeError'
      }
    );
  });
});
