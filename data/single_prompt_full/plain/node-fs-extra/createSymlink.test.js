const assert = require('assert');
const fs_extra = require('fs-extra');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

describe('fs_extra.createSymlink', function() {
  const testDir = path.join(__dirname, 'test-temp');
  const srcFile = path.join(testDir, 'source.txt');
  const symlinkPath = path.join(testDir, 'symlink.txt');

  beforeEach(function() {
    // Setup test directory and files
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(srcFile, 'test content');
  });

  afterEach(function() {
    // Cleanup test directory
    fs.rmSync(testDir, { recursive: true, force: true });
  });

  it('should create a symlink with callback', function(done) {
    fs_extra.createSymlink(srcFile, symlinkPath, 'file', (err) => {
      assert.ifError(err);
      
      // Verify symlink was created
      const stats = fs.lstatSync(symlinkPath);
      assert.ok(stats.isSymbolicLink());
      
      // Verify symlink points to correct file
      const realPath = fs.realpathSync(symlinkPath);
      assert.strictEqual(realPath, srcFile);
      
      done();
    });
  });

  it('should create a symlink with promise', async function() {
    await fs_extra.createSymlink(srcFile, symlinkPath, 'file');
    
    // Verify symlink was created
    const stats = fs.lstatSync(symlinkPath);
    assert.ok(stats.isSymbolicLink());
    
    // Verify symlink points to correct file
    const realPath = fs.realpathSync(symlinkPath);
    assert.strictEqual(realPath, srcFile);
  });

  it('should reject if source file does not exist (callback)', function(done) {
    const badSrc = path.join(testDir, 'nonexistent.txt');
    fs_extra.createSymlink(badSrc, symlinkPath, 'file', (err) => {
      assert.ok(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });

  it('should reject if source file does not exist (promise)', async function() {
    const badSrc = path.join(testDir, 'nonexistent.txt');
    try {
      await fs_extra.createSymlink(badSrc, symlinkPath, 'file');
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.ok(err);
      assert.strictEqual(err.code, 'ENOENT');
    }
  });

  it('should handle invalid link type', function(done) {
    fs_extra.createSymlink(srcFile, symlinkPath, 'invalid-type', (err) => {
      assert.ok(err);
      assert.strictEqual(err.message, 'Invalid symlink type: invalid-type');
      done();
    });
  });

  it('should throw if no callback provided and not using promises', function() {
    assert.throws(() => {
      fs_extra.createSymlink(srcFile, symlinkPath, 'file');
    }, /TypeError: callback must be a function/);
  });
});
