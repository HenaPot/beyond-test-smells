const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fs_extra = require('fs-extra');
const { tmpdir } = require('os');
const { promisify } = require('util');

const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const rmdir = promisify(fs.rmdir);

describe('fs_extra.moveSync', () => {
  let tempDir;
  let srcPath;
  let destPath;

  beforeEach(async () => {
    tempDir = path.join(tmpdir(), `fs_extra_test_${Date.now()}`);
    await mkdir(tempDir);
    srcPath = path.join(tempDir, 'source.txt');
    destPath = path.join(tempDir, 'destination.txt');
    await writeFile(srcPath, 'test content');
  });

  afterEach(async () => {
    try {
      await unlink(srcPath);
    } catch (err) {}
    try {
      await unlink(destPath);
    } catch (err) {}
    try {
      await rmdir(tempDir);
    } catch (err) {}
  });

  it('should move a file to destination', () => {
    fs_extra.moveSync(srcPath, destPath);
    
    assert.strictEqual(fs.existsSync(srcPath), false);
    assert.strictEqual(fs.existsSync(destPath), true);
    assert.strictEqual(fs.readFileSync(destPath, 'utf8'), 'test content');
  });

  it('should overwrite destination when overwrite option is true', async () => {
    await writeFile(destPath, 'old content');
    fs_extra.moveSync(srcPath, destPath, { overwrite: true });
    
    assert.strictEqual(fs.existsSync(srcPath), false);
    assert.strictEqual(fs.readFileSync(destPath, 'utf8'), 'test content');
  });

  it('should throw when destination exists and overwrite is false', async () => {
    await writeFile(destPath, 'old content');
    
    assert.throws(() => {
      fs_extra.moveSync(srcPath, destPath);
    }, /dest already exists/);
    
    assert.strictEqual(fs.existsSync(srcPath), true);
    assert.strictEqual(fs.readFileSync(destPath, 'utf8'), 'old content');
  });

  it('should move between directories when parent directories need to be created', () => {
    const nestedDestPath = path.join(tempDir, 'nested', 'dir', 'destination.txt');
    fs_extra.moveSync(srcPath, nestedDestPath);
    
    assert.strictEqual(fs.existsSync(srcPath), false);
    assert.strictEqual(fs.existsSync(nestedDestPath), true);
    assert.strictEqual(fs.readFileSync(nestedDestPath, 'utf8'), 'test content');
  });

  it('should handle case-changing moves on case-insensitive systems', () => {
    if (process.platform === 'win32' || process.platform === 'darwin') {
      const upperPath = path.join(tempDir, 'SOURCE.TXT');
      fs_extra.moveSync(srcPath, upperPath);
      
      assert.strictEqual(fs.existsSync(srcPath), false);
      assert.strictEqual(fs.existsSync(upperPath), true);
      assert.strictEqual(fs.readFileSync(upperPath, 'utf8'), 'test content');
    } else {
      this.skip();
    }
  });
});
