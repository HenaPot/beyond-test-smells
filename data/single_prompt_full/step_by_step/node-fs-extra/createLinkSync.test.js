const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const os = require('os');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('createLinkSync', () => {
  let tempDir;
  let srcFile;
  let dstFile;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-extra-test-'));
    srcFile = path.join(tempDir, 'source.txt');
    dstFile = path.join(tempDir, 'destination.txt');
    fs.writeFileSync(srcFile, 'test content');
  });

  afterEach(() => {
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (err) {
      // Ignore cleanup errors
    }
  });

  it('should create a hard link when destination does not exist', () => {
    fs_extra.createLinkSync(srcFile, dstFile);
    assert.strictEqual(fs.existsSync(dstFile), true);
    assert.strictEqual(fs.readFileSync(dstFile, 'utf8'), 'test content');
    assert.strictEqual(fs.lstatSync(srcFile).ino, fs.lstatSync(dstFile).ino);
  });

  it('should throw error when source does not exist', () => {
    const badSrc = path.join(tempDir, 'nonexistent.txt');
    assert.throws(
      () => fs_extra.createLinkSync(badSrc, dstFile),
      /ensureLink/
    );
  });

  it('should do nothing when destination already exists and is identical', () => {
    // First create the link
    fs_extra.createLinkSync(srcFile, dstFile);
    const originalIno = fs.lstatSync(dstFile).ino;
    
    // Try to create again
    fs_extra.createLinkSync(srcFile, dstFile);
    
    // Should be unchanged
    assert.strictEqual(fs.lstatSync(dstFile).ino, originalIno);
  });

  it('should create parent directories if needed', () => {
    const nestedDst = path.join(tempDir, 'nested', 'dir', 'destination.txt');
    fs_extra.createLinkSync(srcFile, nestedDst);
    assert.strictEqual(fs.existsSync(nestedDst), true);
    assert.strictEqual(fs.readFileSync(nestedDst, 'utf8'), 'test content');
  });

  it('should overwrite existing destination if different', () => {
    // Create a different file at destination
    fs.writeFileSync(dstFile, 'different content');
    
    fs_extra.createLinkSync(srcFile, dstFile);
    
    // Should now be linked to source
    assert.strictEqual(fs.readFileSync(dstFile, 'utf8'), 'test content');
    assert.strictEqual(fs.lstatSync(srcFile).ino, fs.lstatSync(dstFile).ino);
  });

  it('should handle paths with special characters', () => {
    const specialSrc = path.join(tempDir, 'source #$%^&.txt');
    const specialDst = path.join(tempDir, 'dest #$%^&.txt');
    fs.writeFileSync(specialSrc, 'special chars');
    
    fs_extra.createLinkSync(specialSrc, specialDst);
    
    assert.strictEqual(fs.existsSync(specialDst), true);
    assert.strictEqual(fs.readFileSync(specialDst, 'utf8'), 'special chars');
  });
});
