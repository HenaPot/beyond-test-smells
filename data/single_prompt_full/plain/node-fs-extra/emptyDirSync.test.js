const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('fs_extra.emptyDirSync', () => {
  const testDir = path.join(__dirname, 'test-dir');
  const testFile = path.join(testDir, 'test-file.txt');
  const testSubDir = path.join(testDir, 'subdir');
  const testSubFile = path.join(testSubDir, 'subfile.txt');

  beforeEach(() => {
    // Clean up any previous test directory
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  afterEach(() => {
    // Clean up after tests
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it('should create directory if it does not exist', () => {
    assert.strictEqual(fs.existsSync(testDir), false);
    fs_extra.emptyDirSync(testDir);
    assert.strictEqual(fs.existsSync(testDir), true);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
  });

  it('should empty an existing directory', () => {
    // Setup test directory with files
    fs.mkdirSync(testDir);
    fs.writeFileSync(testFile, 'test content');
    fs.mkdirSync(testSubDir);
    fs.writeFileSync(testSubFile, 'sub content');

    assert.strictEqual(fs.readdirSync(testDir).length, 2);
    assert.strictEqual(fs.existsSync(testFile), true);
    assert.strictEqual(fs.existsSync(testSubFile), true);

    // Test the function
    fs_extra.emptyDirSync(testDir);

    // Verify directory is empty but still exists
    assert.strictEqual(fs.existsSync(testDir), true);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
    assert.strictEqual(fs.existsSync(testFile), false);
    assert.strictEqual(fs.existsSync(testSubFile), false);
  });

  it('should handle already empty directory', () => {
    fs.mkdirSync(testDir);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);

    fs_extra.emptyDirSync(testDir);

    assert.strictEqual(fs.existsSync(testDir), true);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
  });

  it('should handle directory with only files', () => {
    fs.mkdirSync(testDir);
    fs.writeFileSync(testFile, 'test content');
    fs.writeFileSync(path.join(testDir, 'file2.txt'), 'test2');

    fs_extra.emptyDirSync(testDir);

    assert.strictEqual(fs.existsSync(testDir), true);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
  });

  it('should handle directory with only subdirectories', () => {
    fs.mkdirSync(testDir);
    fs.mkdirSync(testSubDir);
    fs.mkdirSync(path.join(testDir, 'subdir2'));

    fs_extra.emptyDirSync(testDir);

    assert.strictEqual(fs.existsSync(testDir), true);
    assert.strictEqual(fs.readdirSync(testDir).length, 0);
  });
});
