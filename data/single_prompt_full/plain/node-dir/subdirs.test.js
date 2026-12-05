const assert = require('assert');
const fs = require('fs');
const path = require('path');
const node_dir = require('node-dir');

describe('node_dir.subdirs', function() {
  // Setup test directories
  before(function() {
    // Create test directory structure
    if (!fs.existsSync('test_dir')) {
      fs.mkdirSync('test_dir');
      fs.mkdirSync(path.join('test_dir', 'subdir1'));
      fs.mkdirSync(path.join('test_dir', 'subdir2'));
      fs.writeFileSync(path.join('test_dir', 'file1.txt'), 'test');
      fs.writeFileSync(path.join('test_dir', 'subdir1', 'file2.txt'), 'test');
    }
  });

  // Cleanup test directories
  after(function() {
    if (fs.existsSync('test_dir')) {
      fs.rmSync('test_dir', { recursive: true });
    }
  });

  it('should return subdirectories asynchronously', function(done) {
    node_dir.subdirs('test_dir', function(err, result) {
      assert.ifError(err);
      assert.ok(Array.isArray(result.dirs));
      assert.ok(Array.isArray(result.files));
      assert.strictEqual(result.dirs.length, 2);
      assert.strictEqual(result.files.length, 1);
      assert.ok(result.dirs.includes('subdir1'));
      assert.ok(result.dirs.includes('subdir2'));
      assert.ok(result.files.includes('file1.txt'));
      done();
    });
  });

  it('should return combined files and dirs when type=combine', function(done) {
    node_dir.subdirs('test_dir', function(err, result) {
      assert.ifError(err);
      assert.ok(Array.isArray(result));
      assert.strictEqual(result.length, 3);
      assert.ok(result.includes('subdir1'));
      assert.ok(result.includes('subdir2'));
      assert.ok(result.includes('file1.txt'));
      done();
    }, 'combine');
  });

  it('should return subdirectories synchronously when options.sync=true', function() {
    const result = node_dir.subdirs('test_dir', function() {}, null, { sync: true });
    assert.ok(Array.isArray(result.dirs));
    assert.ok(Array.isArray(result.files));
    assert.strictEqual(result.dirs.length, 2);
    assert.strictEqual(result.files.length, 1);
    assert.ok(result.dirs.includes('subdir1'));
    assert.ok(result.dirs.includes('subdir2'));
    assert.ok(result.files.includes('file1.txt'));
  });

  it('should return combined files and dirs synchronously when type=combine and options.sync=true', function() {
    const result = node_dir.subdirs('test_dir', function() {}, 'combine', { sync: true });
    assert.ok(Array.isArray(result));
    assert.strictEqual(result.length, 3);
    assert.ok(result.includes('subdir1'));
    assert.ok(result.includes('subdir2'));
    assert.ok(result.includes('file1.txt'));
  });

  it('should return error for non-existent directory', function(done) {
    node_dir.subdirs('non_existent_dir', function(err) {
      assert.ok(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });
});
