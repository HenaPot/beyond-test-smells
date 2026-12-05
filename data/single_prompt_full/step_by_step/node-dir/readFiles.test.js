const assert = require('assert');
const node_dir = require('node-dir');
const fs = require('fs');
const path = require('path');
const { describe, it, before, after } = require('mocha');

describe('node-dir readFiles', function() {
  const testDir = path.join(__dirname, 'test_dir');
  const subDir = path.join(testDir, 'subdir');
  
  before(function() {
    // Create test directory structure
    if (!fs.existsSync(testDir)) fs.mkdirSync(testDir);
    if (!fs.existsSync(subDir)) fs.mkdirSync(subDir);
    
    fs.writeFileSync(path.join(testDir, 'file1.txt'), 'file1 content');
    fs.writeFileSync(path.join(testDir, 'file2.js'), 'file2 content');
    fs.writeFileSync(path.join(subDir, 'file3.txt'), 'file3 content');
    fs.writeFileSync(path.join(testDir, '.hidden'), 'hidden content');
  });
  
  after(function() {
    // Clean up
    fs.rmSync(testDir, { recursive: true, force: true });
  });
  
  it('should read files recursively by default', function(done) {
    node_dir.readFiles(testDir, function(err, content, next) {
      if (err) return done(err);
      assert(content, 'Should have file content');
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert.strictEqual(files.length, 4, 'Should find all files');
      done();
    });
  });
  
  it('should handle non-recursive reading', function(done) {
    const options = { recursive: false };
    node_dir.readFiles(testDir, options, function(err, content, next) {
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert.strictEqual(files.length, 3, 'Should skip subdir files');
      done();
    });
  });
  
  it('should filter files with match pattern', function(done) {
    const options = { match: /\.txt$/ };
    node_dir.readFiles(testDir, options, function(err, content, next) {
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert.strictEqual(files.length, 2, 'Should find only .txt files');
      done();
    });
  });
  
  it('should exclude files with exclude pattern', function(done) {
    const options = { exclude: /\.js$/ };
    node_dir.readFiles(testDir, options, function(err, content, next) {
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert(files.every(f => !f.endsWith('.js')), 'Should exclude .js files');
      done();
    });
  });
  
  it('should handle directory filtering', function(done) {
    const options = { excludeDir: /subdir/ };
    node_dir.readFiles(testDir, options, function(err, content, next) {
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert.strictEqual(files.length, 3, 'Should skip files in excluded dir');
      done();
    });
  });
  
  it('should return short names when requested', function(done) {
    const options = { shortName: true };
    node_dir.readFiles(testDir, options, function(err, content, next) {
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert(files.some(f => f === 'file1.txt'), 'Should have short names');
      done();
    });
  });
  
  it('should handle reverse sorting', function(done) {
    const options = { sort: 'reverse' };
    node_dir.readFiles(testDir, options, function(err, content, next) {
      next();
    }, function(err, files) {
      if (err) return done(err);
      const lastFile = path.basename(files[files.length - 1]);
      assert.strictEqual(lastFile, 'file1.txt', 'Should be reversed');
      done();
    });
  });
  
  it('should handle different encoding', function(done) {
    const options = { encoding: 'base64' };
    node_dir.readFiles(testDir, options, function(err, content, next) {
      assert(content, 'Should read file content');
      assert.doesNotMatch(content, /[^\w\d\+\/=]/, 'Should be base64');
      next();
    }, done);
  });
  
  it('should handle non-existent directory with doneOnErr', function(done) {
    node_dir.readFiles('/nonexistent', function(err) {
      assert(err, 'Should return error');
      done();
    });
  });
  
  it('should provide filename in callback when requested', function(done) {
    let gotFilename = false;
    node_dir.readFiles(testDir, function(err, content, filename, next) {
      if (filename) {
        gotFilename = true;
        assert(filename, 'Should have filename');
      }
      next();
    }, function(err) {
      if (err) return done(err);
      assert(gotFilename, 'Should have received filename');
      done();
    });
  });
});
