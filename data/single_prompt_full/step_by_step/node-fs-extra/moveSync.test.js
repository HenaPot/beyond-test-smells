const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { tmpdir } = require('os');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('fs_extra.moveSync', () => {
  let testDir;
  let srcFile, destFile;
  let srcDir, destDir;

  beforeEach(() => {
    testDir = path.join(tmpdir(), `fs_extra_test_${Date.now()}`);
    fs.mkdirSync(testDir);

    srcFile = path.join(testDir, 'source.txt');
    destFile = path.join(testDir, 'dest.txt');
    fs.writeFileSync(srcFile, 'hello');

    srcDir = path.join(testDir, 'source_dir');
    destDir = path.join(testDir, 'dest_dir');
    fs.mkdirSync(srcDir);
    fs.writeFileSync(path.join(srcDir, 'file.txt'), 'content');
  });

  afterEach(() => {
    try {
      fs.rmSync(testDir, { recursive: true, force: true });
    } catch {}
  });

  it('should move a file successfully', () => {
    fs_extra.moveSync(srcFile, destFile);
    assert.strictEqual(fs.existsSync(srcFile), false);
    assert.strictEqual(fs.existsSync(destFile), true);
    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'hello');
  });

  it('should move a directory successfully', () => {
    fs_extra.moveSync(srcDir, destDir);
    assert.strictEqual(fs.existsSync(srcDir), false);
    assert.strictEqual(fs.existsSync(destDir), true);
    assert.strictEqual(fs.existsSync(path.join(destDir, 'file.txt')), true);
  });

  it('should throw when source does not exist', () => {
    assert.throws(() => {
      fs_extra.moveSync(path.join(testDir, 'nonexistent'), destFile);
    }, /no such file or directory/);
  });

  it('should create parent directories if needed', () => {
    const nestedDest = path.join(testDir, 'nested', 'dir', 'dest.txt');
    fs_extra.moveSync(srcFile, nestedDest);
    assert.strictEqual(fs.existsSync(nestedDest), true);
  });

  it('should throw when destination exists without overwrite', () => {
    fs.writeFileSync(destFile, 'existing');
    assert.throws(() => {
      fs_extra.moveSync(srcFile, destFile);
    }, /dest already exists/);
  });

  it('should overwrite when enabled via overwrite option', () => {
    fs.writeFileSync(destFile, 'existing');
    fs_extra.moveSync(srcFile, destFile, { overwrite: true });
    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'hello');
  });

  it('should overwrite when enabled via clobber option', () => {
    fs.writeFileSync(destFile, 'existing');
    fs_extra.moveSync(srcFile, destFile, { clobber: true });
    assert.strictEqual(fs.readFileSync(destFile, 'utf8'), 'hello');
  });

  it('should handle case-changing rename on case-insensitive systems', () => {
    if (process.platform === 'win32' || process.platform === 'darwin') {
      const upperFile = path.join(testDir, 'SOURCE.txt');
      fs_extra.moveSync(srcFile, upperFile);
      assert.strictEqual(fs.existsSync(srcFile), false);
      assert.strictEqual(fs.existsSync(upperFile), true);
    } else {
      this.skip(); // Only relevant for case-insensitive filesystems
    }
  });

  it('should throw when trying to move across devices', () => {
    // This is tricky to test reliably, so we'll mock it
    const originalStatSync = fs.statSync;
    fs.statSync = (path) => {
      const stat = originalStatSync(path);
      if (path === srcFile) stat.dev = 1;
      else stat.dev = 2;
      return stat;
    };

    assert.throws(() => {
      fs_extra.moveSync(srcFile, destFile);
    }, /can't move across devices/);

    fs.statSync = originalStatSync;
  });

  it('should throw with invalid options', () => {
    assert.throws(() => {
      fs_extra.moveSync(srcFile, destFile, { overwrite: 'invalid' });
    }, /Expected "overwrite" to be a boolean/);
  });
});
