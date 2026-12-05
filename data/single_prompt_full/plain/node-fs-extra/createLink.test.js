const assert = require('assert');
const fs_extra = require('fs-extra');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

describe('fs_extra.createLink', function() {
  // Setup test directories and files
  const testDir = path.join(__dirname, 'test-temp');
  const srcFile = path.join(testDir, 'source.txt');
  const linkFile = path.join(testDir, 'link.txt');
  
  beforeEach(async function() {
    // Create test directory and source file
    await fs_extra.ensureDir(testDir);
    await fs_extra.writeFile(srcFile, 'test content');
  });
  
  afterEach(async function() {
    // Clean up test directory
    await fs_extra.remove(testDir);
  });
  
  it('should create a symlink (callback style)', function(done) {
    fs_extra.createLink(srcFile, linkFile, function(err) {
      assert.ifError(err);
      
      // Verify link exists and points to correct file
      fs.readlink(linkFile, function(err, linkPath) {
        assert.ifError(err);
        assert.strictEqual(linkPath, srcFile);
        done();
      });
    });
  });
  
  it('should create a symlink (promise style)', async function() {
    await fs_extra.createLink(srcFile, linkFile);
    
    // Verify link exists and points to correct file
    const linkPath = await promisify(fs.readlink)(linkFile);
    assert.strictEqual(linkPath, srcFile);
  });
  
  it('should reject when source file doesn\'t exist (callback)', function(done) {
    const nonExistentFile = path.join(testDir, 'nonexistent.txt');
    
    fs_extra.createLink(nonExistentFile, linkFile, function(err) {
      assert(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });
  
  it('should reject when source file doesn\'t exist (promise)', async function() {
    const nonExistentFile = path.join(testDir, 'nonexistent.txt');
    
    try {
      await fs_extra.createLink(nonExistentFile, linkFile);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.code, 'ENOENT');
    }
  });
  
  it('should reject when target directory doesn\'t exist (callback)', function(done) {
    const badPath = path.join(testDir, 'nonexistent', 'link.txt');
    
    fs_extra.createLink(srcFile, badPath, function(err) {
      assert(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });
  
  it('should reject when target directory doesn\'t exist (promise)', async function() {
    const badPath = path.join(testDir, 'nonexistent', 'link.txt');
    
    try {
      await fs_extra.createLink(srcFile, badPath);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert.strictEqual(err.code, 'ENOENT');
    }
  });
});
