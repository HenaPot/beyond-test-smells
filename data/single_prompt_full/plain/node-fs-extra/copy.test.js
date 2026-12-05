const fs_extra = require('fs-extra');
const assert = require('assert');
const path = require('path');
const { promises: fs } = require('fs');

describe('fs_extra.copy', function() {
  const testDir = path.join(__dirname, 'test-temp');
  const sourceFile = path.join(testDir, 'source.txt');
  const destFile = path.join(testDir, 'dest.txt');
  const sourceDir = path.join(testDir, 'source-dir');
  const destDir = path.join(testDir, 'dest-dir');

  beforeEach(async function() {
    // Create test directory and files
    await fs.mkdir(testDir, { recursive: true });
    await fs.writeFile(sourceFile, 'test content');
    await fs.mkdir(sourceDir, { recursive: true });
    await fs.writeFile(path.join(sourceDir, 'file.txt'), 'dir content');
  });

  afterEach(async function() {
    // Clean up test directory
    await fs_extra.remove(testDir);
  });

  it('should copy a file successfully with callback', function(done) {
    fs_extra.copy(sourceFile, destFile, (err) => {
      assert.ifError(err);
      fs.readFile(destFile, 'utf8').then(content => {
        assert.strictEqual(content, 'test content');
        done();
      }).catch(done);
    });
  });

  it('should copy a file successfully with promise', async function() {
    await fs_extra.copy(sourceFile, destFile);
    const content = await fs.readFile(destFile, 'utf8');
    assert.strictEqual(content, 'test content');
  });

  it('should copy a directory recursively', async function() {
    await fs_extra.copy(sourceDir, destDir);
    const content = await fs.readFile(path.join(destDir, 'file.txt'), 'utf8');
    assert.strictEqual(content, 'dir content');
  });

  it('should fail when source doesn\'t exist', function(done) {
    const badSource = path.join(testDir, 'nonexistent.txt');
    fs_extra.copy(badSource, destFile, (err) => {
      assert(err);
      assert.strictEqual(err.code, 'ENOENT');
      done();
    });
  });

  it('should fail with promise when source doesn\'t exist', async function() {
    const badSource = path.join(testDir, 'nonexistent.txt');
    try {
      await fs_extra.copy(badSource, destFile);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert(err);
      assert.strictEqual(err.code, 'ENOENT');
    }
  });

  it('should overwrite existing files by default', async function() {
    await fs.writeFile(destFile, 'old content');
    await fs_extra.copy(sourceFile, destFile);
    const content = await fs.readFile(destFile, 'utf8');
    assert.strictEqual(content, 'test content');
  });
});
