const assert = require('assert');
const fs = require('fs');
const path = require('path');
const node_dir = require('node-dir');
const { describe, it, before, after } = require('mocha');

describe('node_dir.readFiles', function() {
  const testDir = path.join(__dirname, 'test_dir');
  const subDir = path.join(testDir, 'subdir');
  const testFiles = [
    { name: 'file1.txt', content: 'File 1 content' },
    { name: 'file2.txt', content: 'File 2 content' },
    { name: 'ignore.txt', content: 'Should be ignored' },
    { name: path.join('subdir', 'file3.txt'), content: 'File 3 content' }
  ];

  before(function(done) {
    // Create test directory structure
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir);
      fs.mkdirSync(subDir);
    }

    // Create test files
    testFiles.forEach(file => {
      const filePath = path.join(testDir, file.name);
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir);
      }
      fs.writeFileSync(filePath, file.content);
    });
    done();
  });

  after(function(done) {
    // Cleanup test files
    testFiles.forEach(file => {
      const filePath = path.join(testDir, file.name);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    // Cleanup directories
    if (fs.existsSync(subDir)) {
      fs.rmdirSync(subDir);
    }
    if (fs.existsSync(testDir)) {
      fs.rmdirSync(testDir);
    }
    done();
  });

  it('should read all files recursively by default', function(done) {
    node_dir.readFiles(testDir, function(err, content, next) {
      if (err) return done(err);
      assert.ok(content);
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert.strictEqual(files.length, 4);
      done();
    });
  });

  it('should read files with short names when option is set', function(done) {
    node_dir.readFiles(testDir, { shortName: true }, function(err, content, filename, next) {
      if (err) return done(err);
      assert.ok(filename);
      assert.ok(!filename.includes(testDir));
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert(files.some(f => f === 'file1.txt'));
      done();
    });
  });

  it('should exclude files matching exclude pattern', function(done) {
    node_dir.readFiles(testDir, { exclude: /ignore\.txt$/ }, function(err, content, next) {
      if (err) return done(err);
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert.strictEqual(files.length, 3);
      assert(!files.some(f => f.endsWith('ignore.txt')));
      done();
    });
  });

  it('should exclude directories matching excludeDir pattern', function(done) {
    node_dir.readFiles(testDir, { excludeDir: /subdir/ }, function(err, content, next) {
      if (err) return done(err);
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert.strictEqual(files.length, 3); // Should not include subdir files
      done();
    });
  });

  it('should handle non-recursive option', function(done) {
    node_dir.readFiles(testDir, { recursive: false }, function(err, content, next) {
      if (err) return done(err);
      next();
    }, function(err, files) {
      if (err) return done(err);
      assert.strictEqual(files.length, 3); // Only files in root directory
      done();
    });
  });

  it('should handle encoding option', function(done) {
    node_dir.readFiles(testDir, { encoding: 'utf8' }, function(err, content, next) {
      if (err) return done(err);
      assert.strictEqual(typeof content, 'string');
      next();
    }, done);
  });

  it('should handle errors when doneOnErr is true', function(done) {
    const nonExistentDir = path.join(__dirname, 'nonexistent');
    node_dir.readFiles(nonExistentDir, function(err, content, next) {
      next();
    }, function(err) {
      assert(err);
      done();
    });
  });

  it('should handle callback with file path parameter', function(done) {
    node_dir.readFiles(testDir, function(err, content, filePath, next) {
      if (err) return done(err);
      assert(filePath.includes(testDir));
      next();
    }, done);
  });
});
