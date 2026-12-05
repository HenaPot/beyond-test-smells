const fs_extra = require('fs-extra');
const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('fs_extra.copySync', () => {
  const testDir = path.join(__dirname, 'test-temp');
  const srcDir = path.join(testDir, 'src');
  const destDir = path.join(testDir, 'dest');

  beforeEach(() => {
    // Create test directories
    fs.mkdirSync(testDir, { recursive: true });
    fs.mkdirSync(srcDir, { recursive: true });

    // Create test files
    fs.writeFileSync(path.join(srcDir, 'file1.txt'), 'Test content');
    fs.mkdirSync(path.join(srcDir, 'subdir'));
    fs.writeFileSync(path.join(srcDir, 'subdir', 'file2.txt'), 'Nested content');
  });

  afterEach(() => {
    // Clean up test directories
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('should copy a file to destination', () => {
    const srcFile = path.join(srcDir, 'file1.txt');
    const destFile = path.join(destDir, 'file1-copy.txt');

    fs_extra.copySync(srcFile, destFile);

    assert.strictEqual(fs.existsSync(destFile), true);
    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'Test content');
  });

  it('should copy a directory recursively', () => {
    fs_extra.copySync(srcDir, destDir);

    assert.strictEqual(fs.existsSync(destDir), true);
    assert.strictEqual(fs.existsSync(path.join(destDir, 'file1.txt')), true);
    assert.strictEqual(fs.existsSync(path.join(destDir, 'subdir')), true);
    assert.strictEqual(fs.existsSync(path.join(destDir, 'subdir', 'file2.txt')), true);
  });

  it('should not overwrite existing files when overwrite=false', () => {
    const srcFile = path.join(srcDir, 'file1.txt');
    const destFile = path.join(destDir, 'file1.txt');

    // Create destination file first with different content
    fs.mkdirSync(destDir, { recursive: true });
    fs.writeFileSync(destFile, 'Original content');

    fs_extra.copySync(srcFile, destFile, { overwrite: false });

    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'Original content');
  });

  it('should overwrite existing files when overwrite=true', () => {
    const srcFile = path.join(srcDir, 'file1.txt');
    const destFile = path.join(destDir, 'file1.txt');

    // Create destination file first with different content
    fs.mkdirSync(destDir, { recursive: true });
    fs.writeFileSync(destFile, 'Original content');

    fs_extra.copySync(srcFile, destFile, { overwrite: true });

    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'Test content');
  });

  it('should respect filter function', () => {
    const filter = (src) => !src.includes('subdir');

    fs_extra.copySync(srcDir, destDir, { filter });

    assert.strictEqual(fs.existsSync(path.join(destDir, 'file1.txt')), true);
    assert.strictEqual(fs.existsSync(path.join(destDir, 'subdir')), false);
  });

  it('should create parent directories if they don\'t exist', () => {
    const srcFile = path.join(srcDir, 'file1.txt');
    const destFile = path.join(destDir, 'nested', 'path', 'file1.txt');

    fs_extra.copySync(srcFile, destFile);

    assert.strictEqual(fs.existsSync(destFile), true);
  });

  it('should handle filter function passed directly as option', () => {
    const filter = (src) => !src.includes('file1.txt');

    fs_extra.copySync(srcDir, destDir, filter);

    assert.strictEqual(fs.existsSync(path.join(destDir, 'file1.txt')), false);
    assert.strictEqual(fs.existsSync(path.join(destDir, 'subdir')), true);
  });
});
