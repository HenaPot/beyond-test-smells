const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const tmp = require('tmp'); // Using tmp for temporary test directories

describe('fs_extra.createSymlinkSync', function() {
  let testDir;
  let srcFile;
  let dstLink;

  beforeEach(function() {
    // Create a temporary directory for each test
    testDir = tmp.dirSync({ unsafeCleanup: true });
    srcFile = path.join(testDir.name, 'source.txt');
    dstLink = path.join(testDir.name, 'link.txt');
    
    // Create a source file for testing
    fs.writeFileSync(srcFile, 'test content');
  });

  afterEach(function() {
    // Clean up the temporary directory
    testDir.removeCallback();
  });

  it('should create a symlink when destination does not exist', function() {
    fs_extra.createSymlinkSync(srcFile, dstLink);
    
    assert.strictEqual(fs.existsSync(dstLink), true);
    assert.strictEqual(fs.lstatSync(dstLink).isSymbolicLink(), true);
    assert.strictEqual(fs.readFileSync(dstLink, 'utf8'), 'test content');
  });

  it('should not recreate symlink if identical link already exists', function() {
    // Create initial symlink
    fs_extra.createSymlinkSync(srcFile, dstLink);
    const initialStats = fs.lstatSync(dstLink);
    
    // Try to create again
    fs_extra.createSymlinkSync(srcFile, dstLink);
    const newStats = fs.lstatSync(dstLink);
    
    // Verify stats (especially inode) didn't change
    assert.strictEqual(initialStats.ino, newStats.ino);
  });

  it('should create parent directories if they don\'t exist', function() {
    const nestedLink = path.join(testDir.name, 'nested', 'dir', 'link.txt');
    fs_extra.createSymlinkSync(srcFile, nestedLink);
    
    assert.strictEqual(fs.existsSync(nestedLink), true);
    assert.strictEqual(fs.lstatSync(nestedLink).isSymbolicLink(), true);
  });

  it('should work with relative paths', function() {
    const relativeSrc = path.relative(testDir.name, srcFile);
    fs_extra.createSymlinkSync(relativeSrc, dstLink);
    
    assert.strictEqual(fs.existsSync(dstLink), true);
    assert.strictEqual(fs.readFileSync(dstLink, 'utf8'), 'test content');
  });

  it('should handle different symlink types (file)', function() {
    fs_extra.createSymlinkSync(srcFile, dstLink, 'file');
    
    assert.strictEqual(fs.lstatSync(dstLink).isSymbolicLink(), true);
    assert.strictEqual(fs.readFileSync(dstLink, 'utf8'), 'test content');
  });

  it('should throw when source file does not exist', function() {
    const nonExistingFile = path.join(testDir.name, 'nonexistent.txt');
    
    assert.throws(() => {
      fs_extra.createSymlinkSync(nonExistingFile, dstLink);
    }, { code: 'ENOENT' });
  });

  it('should overwrite existing symlink to different target', function() {
    // Create first symlink
    const otherFile = path.join(testDir.name, 'other.txt');
    fs.writeFileSync(otherFile, 'other content');
    fs_extra.createSymlinkSync(otherFile, dstLink);
    
    // Overwrite with new symlink
    fs_extra.createSymlinkSync(srcFile, dstLink);
    
    assert.strictEqual(fs.readFileSync(dstLink, 'utf8'), 'test content');
  });
});
