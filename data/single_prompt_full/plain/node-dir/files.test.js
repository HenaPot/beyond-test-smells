const assert = require('assert');
const fs = require('fs');
const path = require('path');
const node_dir = require('node-dir');
const { describe, it, before, after } = require('mocha');

// Helper function to create test directory structure
function createTestDir(root) {
  fs.mkdirSync(root);
  fs.mkdirSync(path.join(root, 'subdir'));
  fs.writeFileSync(path.join(root, 'file1.txt'), 'test');
  fs.writeFileSync(path.join(root, 'file2.js'), 'test');
  fs.writeFileSync(path.join(root, 'subdir', 'file3.txt'), 'test');
}

describe('node_dir.files', function() {
  const testDir = path.join(__dirname, 'test_dir');
  const expectedFiles = [
    path.join(testDir, 'file1.txt'),
    path.join(testDir, 'file2.js'),
    path.join(testDir, 'subdir', 'file3.txt')
  ];
  const expectedDirs = [
    path.join(testDir, 'subdir')
  ];

  before(function() {
    // Create test directory structure
    createTestDir(testDir);
  });

  after(function() {
    // Clean up test directory
    function removeDir(dir) {
      if (fs.existsSync(dir)) {
        fs.readdirSync(dir).forEach(file => {
          const curPath = path.join(dir, file);
          if (fs.lstatSync(curPath).isDirectory()) {
            removeDir(curPath);
          } else {
            fs.unlinkSync(curPath);
          }
        });
        fs.rmdirSync(dir);
      }
    }
    removeDir(testDir);
  });

  it('should return all files with default parameters (async)', function(done) {
    node_dir.files(testDir, function(err, files) {
      assert.ifError(err);
      assert.deepStrictEqual(files.sort(), expectedFiles.sort());
      done();
    });
  });

  it('should return all files with default parameters (sync)', function() {
    const files = node_dir.files(testDir, { sync: true });
    assert.deepStrictEqual(files.sort(), expectedFiles.sort());
  });

  it('should return only files when type="file" (async)', function(done) {
    node_dir.files(testDir, 'file', function(err, files) {
      assert.ifError(err);
      assert.deepStrictEqual(files.sort(), expectedFiles.sort());
      done();
    });
  });

  it('should return only dirs when type="dir" (async)', function(done) {
    node_dir.files(testDir, 'dir', function(err, dirs) {
      assert.ifError(err);
      assert.deepStrictEqual(dirs.sort(), expectedDirs.sort());
      done();
    });
  });

  it('should return both files and dirs when type="all" (async)', function(done) {
    node_dir.files(testDir, 'all', function(err, results) {
      assert.ifError(err);
      assert.deepStrictEqual(results.files.sort(), expectedFiles.sort());
      assert.deepStrictEqual(results.dirs.sort(), expectedDirs.sort());
      done();
    });
  });

  it('should combine files and dirs when type="combine" (async)', function(done) {
    node_dir.files(testDir, 'combine', function(err, combined) {
      assert.ifError(err);
      const expected = [...expectedFiles, ...expectedDirs].sort();
      assert.deepStrictEqual(combined.sort(), expected);
      done();
    });
  });

  it('should return short names when shortName=true', function(done) {
    node_dir.files(testDir, { shortName: true }, function(err, files) {
      assert.ifError(err);
      const expected = ['file1.txt', 'file2.js', path.join('subdir', 'file3.txt')].sort();
      assert.deepStrictEqual(files.sort(), expected);
      done();
    });
  });

  it('should handle non-recursive option', function(done) {
    node_dir.files(testDir, { recursive: false }, function(err, files) {
      assert.ifError(err);
      const expected = [
        path.join(testDir, 'file1.txt'),
        path.join(testDir, 'file2.js')
      ].sort();
      assert.deepStrictEqual(files.sort(), expected);
      done();
    });
  });

  it('should handle non-existent directory', function(done) {
    node_dir.files(path.join(testDir, 'nonexistent'), function(err) {
      assert(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });

  it('should handle invalid directory parameter', function() {
    assert.throws(() => {
      node_dir.files(null, { sync: true });
    }, /ERR_INVALID_ARG_TYPE/);
  });
});
