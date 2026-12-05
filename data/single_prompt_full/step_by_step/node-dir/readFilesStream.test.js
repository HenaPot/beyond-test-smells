const assert = require('assert');
const fs = require('fs');
const path = require('path');
const node_dir = require('node-dir');
const { describe, it, before, after } = require('mocha');

describe('readFilesStream', function() {
  const testDir = path.join(__dirname, 'testDir');
  const subDir = path.join(testDir, 'subdir');
  
  before(function() {
    // Create test directory structure
    if (!fs.existsSync(testDir)) fs.mkdirSync(testDir);
    if (!fs.existsSync(subDir)) fs.mkdirSync(subDir);
    
    // Create test files
    fs.writeFileSync(path.join(testDir, 'file1.txt'), 'test1');
    fs.writeFileSync(path.join(testDir, 'file2.txt'), 'test2');
    fs.writeFileSync(path.join(testDir, 'ignore.txt'), 'ignore');
    fs.writeFileSync(path.join(subDir, 'file3.txt'), 'test3');
    fs.writeFileSync(path.join(subDir, 'file4.md'), 'test4');
  });
  
  after(function() {
    // Clean up test directory
    fs.rmSync(testDir, { recursive: true, force: true });
  });
  
  it('should read files recursively by default', function(done) {
    const files = [];
    node_dir.readFilesStream(
      testDir,
      function(err, stream, file, next) {
        if (err) return done(err);
        files.push(file);
        stream.on('data', () => {}); // consume stream
        stream.on('end', next);
      },
      function(err, fileList) {
        if (err) return done(err);
        assert.equal(fileList.length, 5);
        assert(fileList.includes(path.join(testDir, 'file1.txt')));
        assert(fileList.includes(path.join(subDir, 'file3.txt')));
        done();
      }
    );
  });
  
  it('should respect non-recursive option', function(done) {
    node_dir.readFilesStream(
      testDir,
      { recursive: false },
      function(err, stream, next) {
        if (err) return done(err);
        stream.on('data', () => {});
        stream.on('end', next);
      },
      function(err, fileList) {
        if (err) return done(err);
        assert.equal(fileList.length, 3); // Only top-level files
        done();
      }
    );
  });
  
  it('should filter files with match/exclude patterns', function(done) {
    node_dir.readFilesStream(
      testDir,
      {
        match: /.txt$/,
        exclude: /ignore/
      },
      function(err, stream, next) {
        if (err) return done(err);
        stream.on('data', () => {});
        stream.on('end', next);
      },
      function(err, fileList) {
        if (err) return done(err);
        assert.equal(fileList.length, 3); // file1, file2, file3
        assert(!fileList.includes(path.join(testDir, 'ignore.txt')));
        assert(!fileList.includes(path.join(subDir, 'file4.md')));
        done();
      }
    );
  });
  
  it('should handle directory patterns', function(done) {
    node_dir.readFilesStream(
      testDir,
      {
        matchDir: /subdir/,
        exclude: /file3/
      },
      function(err, stream, next) {
        if (err) return done(err);
        stream.on('data', () => {});
        stream.on('end', next);
      },
      function(err, fileList) {
        if (err) return done(err);
        assert.equal(fileList.length, 1); // Only file4.md in subdir
        assert(fileList.includes(path.join(subDir, 'file4.md')));
        done();
      }
    );
  });
  
  it('should return short names when requested', function(done) {
    node_dir.readFilesStream(
      testDir,
      {
        shortName: true,
        recursive: false
      },
      function(err, stream, next) {
        if (err) return done(err);
        stream.on('data', () => {});
        stream.on('end', next);
      },
      function(err, fileList) {
        if (err) return done(err);
        assert(fileList.includes('file1.txt'));
        assert(!fileList.includes(path.join(testDir, 'file1.txt')));
        done();
      }
    );
  });
  
  it('should handle empty directory', function(done) {
    const emptyDir = path.join(testDir, 'empty');
    fs.mkdirSync(emptyDir);
    
    node_dir.readFilesStream(
      emptyDir,
      function(err, stream, next) {
        if (err) return done(err);
        stream.on('data', () => {});
        stream.on('end', next);
      },
      function(err, fileList) {
        if (err) return done(err);
        assert.equal(fileList.length, 0);
        fs.rmdirSync(emptyDir);
        done();
      }
    );
  });
  
  it('should handle invalid directory', function(done) {
    node_dir.readFilesStream(
      path.join(testDir, 'nonexistent'),
      function(err) {
        assert(err);
        done();
      }
    );
  });
  
  it('should handle permission errors gracefully with doneOnErr', function(done) {
    // This test might behave differently on different systems
    node_dir.readFilesStream(
      '/root', // assuming this is not accessible
      { doneOnErr: true },
      function(err) {
        if (err && err.code === 'EACCES') {
          return done(); // expected permission error
        }
        done(err || new Error('Expected permission error'));
      }
    );
  });
});
