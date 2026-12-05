const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('fs_extra.emptyDirSync', () => {
  const testDir = path.join(__dirname, 'test-temp');

  beforeEach(() => {
    // Ensure clean state before each test
    if (fs.existsSync(testDir)) {
      fs_extra.removeSync(testDir);
    }
  });

  afterEach(() => {
    // Clean up after each test
    if (fs.existsSync(testDir)) {
      fs_extra.removeSync(testDir);
    }
  });

  it('should create directory if it does not exist', () => {
    assert.strictEqual(fs.existsSync(testDir), false);
    fs_extra.emptyDirSync(testDir);
    assert.strictEqual(fs.existsSync(testDir), true);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
  });

  it('should leave existing empty directory empty', () => {
    fs.mkdirSync(testDir, { recursive: true });
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
    fs_extra.emptyDirSync(testDir);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
  });

  it('should remove all contents from non-empty directory', () => {
    // Setup directory with files and subdirectories
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(path.join(testDir, 'file1.txt'), 'test');
    fs.mkdirSync(path.join(testDir, 'subdir'));
    fs.writeFileSync(path.join(testDir, 'subdir', 'file2.txt'), 'test');

    fs_extra.emptyDirSync(testDir);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
  });

  it('should handle directory with symbolic links', () => {
    fs.mkdirSync(testDir, { recursive: true });
    const targetFile = path.join(testDir, 'target.txt');
    fs.writeFileSync(targetFile, 'test');
    fs.symlinkSync(targetFile, path.join(testDir, 'link.txt'));

    fs_extra.emptyDirSync(testDir);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
  });

  it('should throw when no permissions to create directory', () => {
    if (process.platform === 'win32') return this.skip(); // Permissions work differently on Windows
    
    const noAccessDir = '/no-access-dir';
    assert.throws(
      () => fs_extra.emptyDirSync(noAccessDir),
      { code: 'EACCES' }
    );
  });

  it('should throw when path is not a string', () => {
    assert.throws(
      () => fs_extra.emptyDirSync(null),
      { message: /path must be a string/ }
    );
    assert.throws(
      () => fs_extra.emptyDirSync(123),
      { message: /path must be a string/ }
    );
  });
});
