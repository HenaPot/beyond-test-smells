const assert = require('assert');
const fs = require('fs');
const path = require('path');
const node_dir = require('node-dir');

describe('node_dir.subdirs', function() {
  const testDir = path.join(__dirname, 'test_dir');
  const nestedDir = path.join(testDir, 'nested');
  
  // Setup test directory structure before all tests
  before(function() {
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir);
      fs.mkdirSync(nestedDir);
      fs.writeFileSync(path.join(testDir, 'file1.txt'), 'test');
      fs.writeFileSync(path.join(nestedDir, 'file2.txt'), 'test');
    }
  });

  // Clean up after all tests
  after(function() {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true });
    }
  });

  it('should return subdirectories asynchronously', function(done) {
    node_dir.subdirs(testDir, function(err, dirs) {
      assert.ifError(err);
      assert(Array.isArray(dirs));
      assert.strictEqual(dirs.length, 1);
      assert.strictEqual(path.basename(dirs[0]), 'nested');
      done();
    });
  });

  it('should return combined files and dirs when type="combine"', function(done) {
    node_dir.subdirs(testDir, function(err, results) {
      assert.ifError(err);
      assert(Array.isArray(results));
      assert(results.length >= 2); // at least file1 and nested dir
      assert(results.some(item => path.basename(item) === 'file1.txt'));
      assert(results.some(item => path.basename(item) === 'nested'));
      done();
    }, 'combine');
  });

  it('should return subdirectories synchronously', function() {
    const dirs = node_dir.subdirs(testDir, null, null, { sync: true });
    assert(Array.isArray(dirs));
    assert.strictEqual(dirs.length, 1);
    assert.strictEqual(path.basename(dirs[0]), 'nested');
  });

  it('should return empty array for directory with no subdirs', function(done) {
    node_dir.subdirs(nestedDir, function(err, dirs) {
      assert.ifError(err);
      assert(Array.isArray(dirs));
      assert.strictEqual(dirs.length, 0);
      done();
    });
  });

  it('should error for non-existent directory', function(done) {
    node_dir.subdirs('/nonexistent/path', function(err) {
      assert(err);
      assert(err.code === 'ENOENT');
      done();
    });
  });

  it('should throw when missing callback in async mode', function() {
    assert.throws(() => {
      node_dir.subdirs(testDir);
    }, /callback.*required/);
  });

  it('should ignore invalid type parameter', function(done) {
    node_dir.subdirs(testDir, function(err, dirs) {
      assert.ifError(err);
      assert(Array.isArray(dirs));
      assert.strictEqual(dirs.length, 1); // still returns just dirs
      done();
    }, 'invalid-type');
  });
});
