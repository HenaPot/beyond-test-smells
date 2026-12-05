const assert = require('assert');
const fs_extra = require('fs-extra');
const path = require('path');
const { promises: fs } = require('fs');

describe('fs_extra.move', function() {
  const testDir = path.join(__dirname, 'test_temp');
  const sourceDir = path.join(testDir, 'source');
  const destDir = path.join(testDir, 'destination');

  // Setup and teardown
  beforeEach(async function() {
    await fs_extra.ensureDir(sourceDir);
    await fs_extra.outputFile(path.join(sourceDir, 'test.txt'), 'hello world');
  });

  afterEach(async function() {
    await fs_extra.remove(testDir);
  });

  it('should move a file (callback style)', function(done) {
    const sourceFile = path.join(sourceDir, 'test.txt');
    const destFile = path.join(destDir, 'test.txt');

    fs_extra.move(sourceFile, destFile, (err) => {
      assert.ifError(err);
      
      // Verify source doesn't exist anymore
      fs_extra.pathExists(sourceFile, (err, exists) => {
        assert.ifError(err);
        assert.strictEqual(exists, false);

        // Verify destination exists
        fs_extra.pathExists(destFile, (err, exists) => {
          assert.ifError(err);
          assert.strictEqual(exists, true);
          done();
        });
      });
    });
  });

  it('should move a file (Promise style)', async function() {
    const sourceFile = path.join(sourceDir, 'test.txt');
    const destFile = path.join(destDir, 'test.txt');

    await fs_extra.move(sourceFile, destFile);

    // Verify source doesn't exist anymore
    const sourceExists = await fs_extra.pathExists(sourceFile);
    assert.strictEqual(sourceExists, false);

    // Verify destination exists
    const destExists = await fs_extra.pathExists(destFile);
    assert.strictEqual(destExists, true);
  });

  it('should reject when source file doesn\'t exist (Promise style)', async function() {
    const nonExistentFile = path.join(sourceDir, 'nonexistent.txt');
    const destFile = path.join(destDir, 'test.txt');

    try {
      await fs_extra.move(nonExistentFile, destFile);
      assert.fail('Should have thrown an error');
    } catch (err) {
      assert(err instanceof Error);
    }
  });

  it('should call callback with error when source file doesn\'t exist (callback style)', function(done) {
    const nonExistentFile = path.join(sourceDir, 'nonexistent.txt');
    const destFile = path.join(destDir, 'test.txt');

    fs_extra.move(nonExistentFile, destFile, (err) => {
      assert(err instanceof Error);
      done();
    });
  });

  it('should overwrite existing destination when overwrite=true', async function() {
    const sourceFile = path.join(sourceDir, 'test.txt');
    const destFile = path.join(destDir, 'test.txt');

    // Create destination first
    await fs_extra.ensureDir(destDir);
    await fs_extra.outputFile(destFile, 'old content');

    await fs_extra.move(sourceFile, destFile, { overwrite: true });

    const content = await fs.readFile(destFile, 'utf8');
    assert.strictEqual(content, 'hello world');
  });
});
