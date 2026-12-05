const assert = require('assert');
const node_dir = require('node-dir');
const mock = require('mock-fs');
const { describe, it, beforeEach, afterEach } = require('mocha');

describe('node_dir.paths', () => {
  beforeEach(() => {
    // Mock filesystem with sample structure
    mock({
      '/test': {
        'file1.txt': 'content',
        'file2.js': 'content',
        'subdir1': {
          'file3.md': 'content'
        },
        'emptyDir': {}
      }
    });
  });

  afterEach(() => {
    mock.restore();
  });

  it('should return separated files and dirs when combine is false', (done) => {
    node_dir.paths('/test', false, (err, results) => {
      assert.ifError(err);
      assert.strictEqual(typeof results, 'object');
      assert(Array.isArray(results.files));
      assert(Array.isArray(results.dirs));
      assert.strictEqual(results.files.length, 2);
      assert.strictEqual(results.dirs.length, 2);
      done();
    });
  });

  it('should return combined array when combine is true', (done) => {
    node_dir.paths('/test', true, (err, results) => {
      assert.ifError(err);
      assert(Array.isArray(results));
      assert.strictEqual(results.length, 4);
      done();
    });
  });

  it('should default to separated when combine is omitted', (done) => {
    node_dir.paths('/test', (err, results) => {
      assert.ifError(err);
      assert.strictEqual(typeof results, 'object');
      assert(Array.isArray(results.files));
      assert(Array.isArray(results.dirs));
      done();
    });
  });

  it('should return empty arrays for empty directory', (done) => {
    node_dir.paths('/test/emptyDir', false, (err, results) => {
      assert.ifError(err);
      assert.strictEqual(results.files.length, 0);
      assert.strictEqual(results.dirs.length, 0);
      done();
    });
  });

  it('should return error for non-existent directory', (done) => {
    node_dir.paths('/nonexistent', false, (err) => {
      assert(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });

  it('should throw when callback is not provided', () => {
    assert.throws(() => {
      node_dir.paths('/test');
    }, /Missing callback/);
  });

  it('should throw when dir is not a string', () => {
    assert.throws(() => {
      node_dir.paths(123, () => {});
    }, /Directory path must be a string/);
  });
});
