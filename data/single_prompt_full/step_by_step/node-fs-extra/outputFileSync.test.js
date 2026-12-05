const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { describe, it, beforeEach, afterEach } = require('mocha');

// Helper function to clean up test files
function cleanUp(filePath) {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    // Remove empty directories
    const dir = path.dirname(filePath);
    if (fs.readdirSync(dir).length === 0) {
      fs.rmdirSync(dir);
    }
  }
}

describe('fs_extra.outputFileSync', () => {
  const testDir = path.join(__dirname, 'test_output');
  const existingFile = path.join(testDir, 'existing.txt');
  const newFile = path.join(testDir, 'subdir', 'newfile.txt');
  const specialCharsFile = path.join(testDir, 'special@chars#.txt');
  const longPathFile = path.join(testDir, 'a'.repeat(200), 'file.txt');

  beforeEach(() => {
    // Create test directory and one existing file
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir);
    }
    fs.writeFileSync(existingFile, 'original content');
  });

  afterEach(() => {
    // Clean up all test files
    cleanUp(existingFile);
    cleanUp(newFile);
    cleanUp(specialCharsFile);
    try { cleanUp(longPathFile); } catch (e) {}
  });

  it('should write to existing directory', () => {
    const content = 'test content';
    fs_extra.outputFileSync(existingFile, content);
    assert.strictEqual(fs.readFileSync(existingFile, 'utf8'), content);
  });

  it('should create directories and write file', () => {
    const content = 'new file content';
    fs_extra.outputFileSync(newFile, content);
    assert.strictEqual(fs.existsSync(newFile), true);
    assert.strictEqual(fs.readFileSync(newFile, 'utf8'), content);
  });

  it('should handle special characters in path', () => {
    const content = 'special chars';
    fs_extra.outputFileSync(specialCharsFile, content);
    assert.strictEqual(fs.readFileSync(specialCharsFile, 'utf8'), content);
  });

  it('should overwrite existing file', () => {
    const newContent = 'new content';
    fs_extra.outputFileSync(existingFile, newContent);
    assert.strictEqual(fs.readFileSync(existingFile, 'utf8'), newContent);
  });

  it('should handle empty content', () => {
    fs_extra.outputFileSync(existingFile, '');
    assert.strictEqual(fs.readFileSync(existingFile, 'utf8'), '');
  });

  it('should throw for invalid file path', () => {
    assert.throws(() => {
      fs_extra.outputFileSync(null, 'content');
    }, /TypeError/);
  });

  it('should handle very long paths', function() {
    // This test might be slow, so increasing timeout
    this.timeout(5000);
    const content = 'long path content';
    fs_extra.outputFileSync(longPathFile, content);
    assert.strictEqual(fs.readFileSync(longPathFile, 'utf8'), content);
  });

  it('should throw when parent directory is a file', () => {
    const invalidPath = path.join(existingFile, 'invalid.txt');
    assert.throws(() => {
      fs_extra.outputFileSync(invalidPath, 'content');
    }, /EEXIST/);
  });
});
