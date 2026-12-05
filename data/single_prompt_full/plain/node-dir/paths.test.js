const assert = require('assert');
const node_dir = require('node-dir');
const fs = require('fs');
const path = require('path');

describe('node_dir.paths', function() {
  // Create a temporary directory structure for testing
  before(function(done) {
    this.tempDir = path.join(__dirname, 'temp_test_dir');
    
    // Create test directory structure
    fs.mkdir(this.tempDir, { recursive: true }, (err) => {
      if (err) return done(err);
      
      fs.writeFile(path.join(this.tempDir, 'file1.txt'), 'test', done);
    });
  });

  after(function(done) {
    // Clean up - remove test directory
    fs.rm(this.tempDir, { recursive: true }, done);
  });

  it('should return error for non-existent directory', function(done) {
    node_dir.paths('/nonexistent/directory', function(err) {
      assert(err instanceof Error);
      done();
    });
  });

  it('should return files and dirs separately when combine=false (default)', function(done) {
    node_dir.paths(this.tempDir, function(err, results) {
      if (err) return done(err);
      
      assert.strictEqual(typeof results, 'object');
      assert(Array.isArray(results.files));
      assert(Array.isArray(results.dirs));
      assert.strictEqual(results.files.length, 1);
      assert.strictEqual(results.files[0], path.join(this.tempDir, 'file1.txt'));
      assert.strictEqual(results.dirs.length, 0);
      done();
    }.bind(this));
  });

  it('should combine files and dirs when combine=true', function(done) {
    node_dir.paths(this.tempDir, true, function(err, combined) {
      if (err) return done(err);
      
      assert(Array.isArray(combined));
      assert.strictEqual(combined.length, 1);
      assert.strictEqual(combined[0], path.join(this.tempDir, 'file1.txt'));
      done();
    }.bind(this));
  });

  it('should handle callback as second parameter when combine is omitted', function(done) {
    // This tests the function's ability to handle the case where combine is skipped
    node_dir.paths(this.tempDir, function(err, results) {
      if (err) return done(err);
      
      assert.strictEqual(typeof results, 'object');
      assert(Array.isArray(results.files));
      assert(Array.isArray(results.dirs));
      done();
    });
  });
});
