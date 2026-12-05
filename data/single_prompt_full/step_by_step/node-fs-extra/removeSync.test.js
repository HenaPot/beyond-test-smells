const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');

describe('fs_extra.removeSync', () => {
  const testDir = path.join(__dirname, 'test-temp');

  beforeEach(() => {
    // Create test directory structure before each test
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(path.join(testDir, 'file1.txt'), 'test');
    fs.mkdirSync(path.join(testDir, 'subdir'));
    fs.writeFileSync(path.join(testDir, 'subdir', 'file2.txt'), 'test');
  });

  afterEach(() => {
    // Cleanup any remaining files (in case tests fail)
    try {
      fs.rmSync(testDir, { recursive: true, force: true });
    } catch (err) {
      // Ignore cleanup errors
    }
  });

  it('should remove a file', () => {
    const filePath = path.join(testDir, 'file1.txt');
    fs_extra.removeSync(filePath);
    assert.strictEqual(fs.existsSync(filePath), false);
  });

  it('should remove a directory recursively', () => {
    const dirPath = path.join(testDir, 'subdir');
    fs_extra.removeSync(dirPath);
    assert.strictEqual(fs.existsSync(dirPath), false);
    assert.strictEqual(fs.existsSync(path.join(dirPath, 'file2.txt')), false);
  });

  it('should not throw when path does not exist', () => {
    const nonExistentPath = path.join(testDir, 'nonexistent');
    assert.doesNotThrow(() => fs_extra.removeSync(nonExistentPath));
  });

  it('should handle empty string path', () => {
    assert.throws(() => fs_extra.removeSync(''), { code: 'ENOENT' });
  });

  it('should throw when path is not a string', () => {
    assert.throws(() => fs_extra.removeSync(null), { name: 'TypeError' });
    assert.throws(() => fs_extra.removeSync(123), { name: 'TypeError' });
    assert.throws(() => fs_extra.removeSync({}), { name: 'TypeError' });
  });

  it('should remove symlink without following it', () => {
    const targetFile = path.join(testDir, 'target.txt');
    const linkFile = path.join(testDir, 'link.txt');
    fs.writeFileSync(targetFile, 'test');
    fs.symlinkSync(targetFile, linkFile);

    fs_extra.removeSync(linkFile);
    assert.strictEqual(fs.existsSync(linkFile), false);
    assert.strictEqual(fs.existsSync(targetFile), true); // Target should still exist
  });

  it('should handle special characters in path', () => {
    const specialPath = path.join(testDir, 'test@#$%^&()[]{}');
    fs.writeFileSync(specialPath, 'test');
    fs_extra.removeSync(specialPath);
    assert.strictEqual(fs.existsSync(specialPath), false);
  });
});
