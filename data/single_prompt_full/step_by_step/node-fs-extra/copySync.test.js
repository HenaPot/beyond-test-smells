const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const os = require('os');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('fs_extra.copySync', () => {
  let testDir;
  let srcFile;
  let destFile;
  let srcDir;
  let destDir;

  beforeEach(() => {
    // Create test directory structure
    testDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-extra-test-'));
    srcFile = path.join(testDir, 'srcFile.txt');
    destFile = path.join(testDir, 'destFile.txt');
    srcDir = path.join(testDir, 'srcDir');
    destDir = path.join(testDir, 'destDir');

    fs.writeFileSync(srcFile, 'test content');
    fs.mkdirSync(srcDir);
    fs.writeFileSync(path.join(srcDir, 'nested.txt'), 'nested content');
  });

  afterEach(() => {
    // Clean up
    fs_extra.removeSync(testDir);
  });

  it('should copy a file', () => {
    fs_extra.copySync(srcFile, destFile);
    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'test content');
  });

  it('should copy a directory recursively', () => {
    fs_extra.copySync(srcDir, destDir);
    assert(fs.existsSync(path.join(destDir, 'nested.txt')));
  });

  it('should not overwrite when overwrite=false', () => {
    fs.writeFileSync(destFile, 'original content');
    fs_extra.copySync(srcFile, destFile, { overwrite: false });
    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'original content');
  });

  it('should overwrite when overwrite=true', () => {
    fs.writeFileSync(destFile, 'original content');
    fs_extra.copySync(srcFile, destFile, { overwrite: true });
    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'test content');
  });

  it('should respect filter function', () => {
    const filter = (src) => !src.includes('nested');
    fs_extra.copySync(srcDir, destDir, { filter });
    assert(!fs.existsSync(path.join(destDir, 'nested.txt')));
    assert(fs.existsSync(destDir));
  });

  it('should create parent directory if needed', () => {
    const nestedDest = path.join(destDir, 'subdir', 'file.txt');
    fs_extra.copySync(srcFile, nestedDest);
    assert(fs.existsSync(nestedDest));
  });

  it('should throw when source does not exist', () => {
    assert.throws(() => {
      fs_extra.copySync(path.join(testDir, 'nonexistent'), destFile);
    }, /ENOENT/);
  });

  it('should accept filter as direct option (backwards compat)', () => {
    const filter = (src) => !src.includes('nested');
    fs_extra.copySync(srcDir, destDir, filter);
    assert(!fs.existsSync(path.join(destDir, 'nested.txt')));
  });

  it('should warn about preserveTimestamps on 32-bit', function() {
    if (process.arch !== 'ia32') {
      const originalArch = process.arch;
      Object.defineProperty(process, 'arch', { value: 'ia32' });

      let warningEmitted = false;
      process.on('warning', (warning) => {
        if (warning.code === 'fs-extra-WARN0002') {
          warningEmitted = true;
        }
      });

      fs_extra.copySync(srcFile, destFile, { preserveTimestamps: true });
      assert(warningEmitted, 'Warning should be emitted');

      // Restore original arch
      Object.defineProperty(process, 'arch', { value: originalArch });
      this.skip(); // Skip on non-32-bit systems
    }
  });
});
