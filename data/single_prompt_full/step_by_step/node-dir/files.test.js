const assert = require('assert');
const fs = require('fs');
const path = require('path');
const node_dir = require('node-dir');

describe('node_dir.files', function() {
  const TEST_DIR = path.join(__dirname, 'test_dir');
  const SUB_DIR = path.join(TEST_DIR, 'subdir');
  
  before(function() {
    // Setup test directory structure
    fs.mkdirSync(TEST_DIR);
    fs.mkdirSync(SUB_DIR);
    fs.writeFileSync(path.join(TEST_DIR, 'file1.txt'), 'test');
    fs.writeFileSync(path.join(TEST_DIR, 'file2.txt'), 'test');
    fs.writeFileSync(path.join(SUB_DIR, 'subfile.txt'), 'test');
  });

  after(function() {
    // Cleanup test directory
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  });

  it('should return files when type is "file" (async)', function(done) {
    node_dir.files(TEST_DIR, 'file', function(err, files) {
      assert.ifError(err);
      assert(Array.isArray(files));
      assert(files.length >= 2);
      files.forEach(f => assert(f.includes('file')));
      done();
    });
  });

  it('should return directories when type is "dir" (async)', function(done) {
    node_dir.files(TEST_DIR, 'dir', function(err, dirs) {
      assert.ifError(err);
      assert(Array.isArray(dirs));
      assert(dirs.some(d => d.includes('subdir')));
      done();
    });
  });

  it('should return both files and dirs when type is "all" (async)', function(done) {
    node_dir.files(TEST_DIR, 'all', function(err, result) {
      assert.ifError(err);
      assert(result.files.length >= 2);
      assert(result.dirs.length >= 1);
      done();
    });
  });

  it('should combine files and dirs when type is "combine" (async)', function(done) {
    node_dir.files(TEST_DIR, 'combine', function(err, result) {
      assert.ifError(err);
      assert(Array.isArray(result));
      assert(result.length >= 3);
      done();
    });
  });

  it('should return files by default when type omitted (async)', function(done) {
    node_dir.files(TEST_DIR, function(err, files) {
      assert.ifError(err);
      assert(Array.isArray(files));
      assert(files.length >= 2);
      done();
    });
  });

  it('should respect recursive:false option (async)', function(done) {
    node_dir.files(TEST_DIR, {recursive: false}, function(err, files) {
      assert.ifError(err);
      assert(files.length === 2); // Only top-level files
      done();
    });
  });

  it('should return short names when shortName:true (async)', function(done) {
    node_dir.files(TEST_DIR, {shortName: true}, function(err, files) {
      assert.ifError(err);
      assert(files.includes('file1.txt'));
      assert(!files.some(f => f.includes(TEST_DIR)));
      done();
    });
  });

  it('should work in sync mode', function() {
    const files = node_dir.files(TEST_DIR, {sync: true});
    assert(Array.isArray(files));
    assert(files.length >= 2);
  });

  it('should handle empty directories', function(done) {
    const emptyDir = path.join(TEST_DIR, 'empty');
    fs.mkdirSync(emptyDir);
    
    node_dir.files(emptyDir, function(err, files) {
      assert.ifError(err);
      assert.deepStrictEqual(files, []);
      done();
    });
  });

  it('should handle non-existent paths (async)', function(done) {
    node_dir.files('/nonexistent/path', function(err) {
      assert(err);
      assert(err.code === 'ENOENT');
      done();
    });
  });

  it('should handle non-existent paths (sync)', function() {
    assert.throws(() => {
      node_dir.files('/nonexistent/path', {sync: true});
    }, {code: 'ENOENT'});
  });
});
