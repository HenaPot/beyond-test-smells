const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { beforeEach, afterEach, describe, it } = require('mocha');
const node_dir = require('node-dir');

// Temporary test directory structure
const TEST_DIR = path.join(__dirname, 'test_dir');
const SUB_DIR = path.join(TEST_DIR, 'subdir');
const FILE1 = path.join(TEST_DIR, 'file1.txt');
const FILE2 = path.join(TEST_DIR, 'file2.txt');
const FILE3 = path.join(SUB_DIR, 'file3.txt');

describe('node_dir.readFilesStream', function() {
  // Setup test directory before tests
  beforeEach(function(done) {
    fs.mkdirSync(TEST_DIR, { recursive: true });
    fs.mkdirSync(SUB_DIR, { recursive: true });
    fs.writeFileSync(FILE1, 'content1');
    fs.writeFileSync(FILE2, 'content2');
    fs.writeFileSync(FILE3, 'content3');
    done();
  });

  // Cleanup test directory after tests
  afterEach(function(done) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
    done();
  });

  it('should read files with default options', function(done) {
    const files = [];
    const streams = [];
    
    node_dir.readFilesStream(
      TEST_DIR,
      (err, stream, file, next) => {
        if (err) return done(err);
        streams.push(stream);
        files.push(file);
        
        let content = '';
        stream.on('data', chunk => content += chunk);
        stream.on('end', () => {
          assert(content.startsWith('content'));
          next();
        });
      },
      (err, result) => {
        if (err) return done(err);
        
        assert.strictEqual(files.length, 3);
        assert(result.includes(FILE1));
        assert(result.includes(FILE2));
        assert(result.includes(FILE3));
        assert.strictEqual(streams.length, 3);
        done();
      }
    );
  });

  it('should handle non-recursive option', function(done) {
    node_dir.readFilesStream(
      TEST_DIR,
      { recursive: false },
      (err, stream, file, next) => next(),
      (err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.length, 2);
        assert(result.includes(FILE1));
        assert(result.includes(FILE2));
        assert(!result.includes(FILE3));
        done();
      }
    );
  });

  it('should filter files with match option', function(done) {
    node_dir.readFilesStream(
      TEST_DIR,
      { match: /file1/ },
      (err, stream, file, next) => next(),
      (err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.length, 1);
        assert(result.includes(FILE1));
        done();
      }
    );
  });

  it('should exclude files with exclude option', function(done) {
    node_dir.readFilesStream(
      TEST_DIR,
      { exclude: /file[12]/ },
      (err, stream, file, next) => next(),
      (err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.length, 1);
        assert(result.includes(FILE3));
        done();
      }
    );
  });

  it('should use shortName option', function(done) {
    node_dir.readFilesStream(
      TEST_DIR,
      { shortName: true },
      (err, stream, file, next) => next(),
      (err, result) => {
        if (err) return done(err);
        assert.strictEqual(result.length, 3);
        assert(result.includes('file1.txt'));
        assert(!result.includes(FILE1));
        done();
      }
    );
  });

  it('should handle errors with doneOnErr option', function(done) {
    node_dir.readFilesStream(
      'non-existent-dir',
      { doneOnErr: true },
      () => {},
      (err) => {
        assert(err);
        done();
      }
    );
  });

  it('should continue on error when doneOnErr is false', function(done) {
    node_dir.readFilesStream(
      'non-existent-dir',
      { doneOnErr: false },
      () => {},
      (err, result) => {
        assert(!err);
        assert.strictEqual(result.length, 0);
        done();
      }
    );
  });

  it('should handle directory permission errors gracefully', function(done) {
    // Create a directory we don't have access to
    const restrictedDir = path.join(TEST_DIR, 'restricted');
    fs.mkdirSync(restrictedDir, { mode: 0o000 });
    
    node_dir.readFilesStream(
      TEST_DIR,
      { doneOnErr: true },
      () => {},
      (err, result) => {
        // Restore permissions for cleanup
        fs.chmodSync(restrictedDir, 0o755);
        
        if (err) return done(err);
        assert.strictEqual(result.length, 3);
        done();
      }
    );
  });
});
