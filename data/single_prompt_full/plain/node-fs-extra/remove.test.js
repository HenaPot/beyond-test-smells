const assert = require('assert');
const fs = require('fs');
const fs_extra = require('fs-extra');
const path = require('path');

describe('fs_extra.remove', function() {
  const testDir = path.join(__dirname, 'test-remove');
  const testFile = path.join(testDir, 'file.txt');

  beforeEach(function() {
    // Create test directory and file before each test
    fs.mkdirSync(testDir, { recursive: true });
    fs.writeFileSync(testFile, 'test content');
  });

  afterEach(function() {
    // Clean up after tests (in case any fail)
    try {
      fs.rmSync(testDir, { recursive: true, force: true });
    } catch (err) {
      // Ignore errors
    }
  });

  it('should remove a file (callback)', function(done) {
    assert.ok(fs.existsSync(testFile), 'File should exist before removal');
    
    fs_extra.remove(testFile, function(err) {
      assert.ifError(err);
      assert.ok(!fs.existsSync(testFile), 'File should not exist after removal');
      done();
    });
  });

  it('should remove a directory (callback)', function(done) {
    assert.ok(fs.existsSync(testDir), 'Directory should exist before removal');
    
    fs_extra.remove(testDir, function(err) {
      assert.ifError(err);
      assert.ok(!fs.existsSync(testDir), 'Directory should not exist after removal');
      done();
    });
  });

  it('should remove a file (Promise)', function() {
    assert.ok(fs.existsSync(testFile), 'File should exist before removal');
    
    return fs_extra.remove(testFile)
      .then(() => {
        assert.ok(!fs.existsSync(testFile), 'File should not exist after removal');
      });
  });

  it('should remove a directory (Promise)', function() {
    assert.ok(fs.existsSync(testDir), 'Directory should exist before removal');
    
    return fs_extra.remove(testDir)
      .then(() => {
        assert.ok(!fs.existsSync(testDir), 'Directory should not exist after removal');
      });
  });

  it('should reject when trying to remove non-existent file (Promise)', function() {
    const nonExistentFile = path.join(testDir, 'nonexistent.txt');
    assert.ok(!fs.existsSync(nonExistentFile), 'File should not exist before test');
    
    return fs_extra.remove(nonExistentFile)
      .then(() => {
        assert.fail('Promise should have rejected');
      })
      .catch(err => {
        assert.ok(err instanceof Error, 'Should reject with an error');
      });
  });

  it('should callback with error when trying to remove non-existent file (callback)', function(done) {
    const nonExistentFile = path.join(testDir, 'nonexistent.txt');
    assert.ok(!fs.existsSync(nonExistentFile), 'File should not exist before test');
    
    fs_extra.remove(nonExistentFile, function(err) {
      assert.ok(err instanceof Error, 'Should callback with an error');
      done();
    });
  });
});
