const fs_extra = require('fs-extra');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('createSymlinkSync', () => {
  const testDir = path.join(__dirname, 'test-temp');
  const srcFile = path.join(testDir, 'source.txt');
  const dstFile = path.join(testDir, 'symlink.txt');
  const srcDir = path.join(testDir, 'source-dir');
  const dstDir = path.join(testDir, 'symlink-dir');

  beforeEach(() => {
    fs_extra.ensureDirSync(testDir);
    fs.writeFileSync(srcFile, 'test content');
    fs_extra.ensureDirSync(srcDir);
  });

  afterEach(() => {
    fs_extra.removeSync(testDir);
  });

  it('should create a new file symlink', () => {
    fs_extra.createSymlinkSync(srcFile, dstFile, 'file');
    assert(fs.existsSync(dstFile));
    assert(fs.lstatSync(dstFile).isSymbolicLink());
  });

  it('should create a new directory symlink', () => {
    fs_extra.createSymlinkSync(srcDir, dstDir, 'dir');
    assert(fs.existsSync(dstDir));
    assert(fs.lstatSync(dstDir).isSymbolicLink());
  });

  it('should not recreate identical symlink', () => {
    fs_extra.createSymlinkSync(srcFile, dstFile, 'file');
    const firstStats = fs.lstatSync(dstFile);
    fs_extra.createSymlinkSync(srcFile, dstFile, 'file');
    const secondStats = fs.lstatSync(dstFile);
    assert.strictEqual(firstStats.ino, secondStats.ino);
  });

  it('should create parent directories if needed', () => {
    const nestedDst = path.join(testDir, 'nested', 'symlink.txt');
    fs_extra.createSymlinkSync(srcFile, nestedDst);
    assert(fs.existsSync(nestedDst));
    assert(fs.lstatSync(nestedDst).isSymbolicLink());
  });

  it('should use relative paths when appropriate', () => {
    const relativeDst = path.join(testDir, 'relative-symlink.txt');
    fs_extra.createSymlinkSync(srcFile, relativeDst);
    const linkContent = fs.readlinkSync(relativeDst);
    assert(!path.isAbsolute(linkContent), 'Symlink should be relative');
  });

  it('should throw when source does not exist', () => {
    const badSrc = path.join(testDir, 'nonexistent.txt');
    assert.throws(() => {
      fs_extra.createSymlinkSync(badSrc, dstFile);
    }, /ENOENT/);
  });

  it('should throw when type is invalid', () => {
    assert.throws(() => {
      fs_extra.createSymlinkSync(srcFile, dstFile, 'invalid-type');
    }, /Invalid symlink type/);
  });

  it('should overwrite existing non-symlink file', () => {
    fs.writeFileSync(dstFile, 'existing content');
    fs_extra.createSymlinkSync(srcFile, dstFile);
    assert(fs.lstatSync(dstFile).isSymbolicLink());
  });
});
