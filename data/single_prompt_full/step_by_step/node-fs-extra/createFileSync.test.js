const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { tmpdir } = require('os');

describe('createFileSync', function() {
  const tmpDir = path.join(tmpdir(), 'fs_extra_test_' + Math.random().toString(36).slice(2));
  const existingFile = path.join(tmpDir, 'exists.txt');
  const newFile = path.join(tmpDir, 'newfile.txt');
  const nestedFile = path.join(tmpDir, 'nested', 'dir', 'file.txt');
  const parentIsFile = path.join(tmpDir, 'parent_file', 'file.txt');
  const noPermissionDir = '/no_permission_dir';

  before(function() {
    // Setup test directory
    fs.mkdirSync(tmpDir, { recursive: true });
    fs.writeFileSync(existingFile, 'content');
    
    // Create a file where we'll try to put a directory
    fs.writeFileSync(parentIsFile.split(path.sep)[0], 'content');
  });

  after(function() {
    // Cleanup
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  });

  it('should do nothing if file already exists', function() {
    const beforeStats = fs.statSync(existingFile);
    fs_extra.createFileSync(existingFile);
    const afterStats = fs.statSync(existingFile);
    
    assert.strictEqual(beforeStats.mtimeMs, afterStats.mtimeMs);
    assert.strictEqual(fs.readFileSync(existingFile, 'utf8'), 'content');
  });

  it('should create new empty file and any needed parent directories', function() {
    assert.doesNotThrow(() => fs_extra.createFileSync(nestedFile));
    assert.ok(fs.statSync(nestedFile).isFile());
    assert.strictEqual(fs.readFileSync(nestedFile, 'utf8'), '');
  });

  it('should throw ENOTDIR if parent exists but is not a directory', function() {
    assert.throws(
      () => fs_extra.createFileSync(parentIsFile),
      { code: 'ENOTDIR' }
    );
  });

  it('should throw EACCES if no permission to create file', function() {
    if (process.platform === 'win32') return this.skip(); // No reliable way to test on Windows
    
    // This will fail if tests are run as root
    assert.throws(
      () => fs_extra.createFileSync(path.join(noPermissionDir, 'file.txt')),
      { code: 'EACCES' }
    );
  });

  it('should throw TypeError if path is not a string', function() {
    assert.throws(
      () => fs_extra.createFileSync(null),
      { name: 'TypeError' }
    );
    assert.throws(
      () => fs_extra.createFileSync(123),
      { name: 'TypeError' }
    );
  });

  it('should throw with empty string path', function() {
    assert.throws(
      () => fs_extra.createFileSync(''),
      { code: 'ENOENT' }
    );
  });

  it('should work with relative paths', function() {
    const relativePath = path.relative(process.cwd(), path.join(tmpDir, 'relative.txt'));
    assert.doesNotThrow(() => fs_extra.createFileSync(relativePath));
    assert.ok(fs.statSync(relativePath).isFile());
  });
});
