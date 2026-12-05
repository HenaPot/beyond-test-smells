const assert = require('assert');
const node_dir = require('node-dir');
const fs = require('fs');
const path = require('path');

describe('node_dir.promiseFiles', function() {
  // Setup test directory structure
  const testDir = path.join(__dirname, 'test_dir');
  const file1 = path.join(testDir, 'file1.txt');
  const file2 = path.join(testDir, 'file2.txt');
  const subDir = path.join(testDir, 'subdir');

  before(function() {
    // Create test directory structure
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir);
      fs.writeFileSync(file1, 'test');
      fs.writeFileSync(file2, 'test');
      fs.mkdirSync(subDir);
    }
  });

  after(function() {
    // Cleanup
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it('should resolve with files for existing directory', async function() {
    const files = await node_dir.promiseFiles(testDir);
    assert(Array.isArray(files));
    assert(files.includes('file1.txt'));
    assert(files.includes('file2.txt'));
  });

  it('should use default "file" type when not specified', async function() {
    const files = await node_dir.promiseFiles(testDir);
    assert(!files.includes('subdir')); // directories should be excluded
  });

  it('should include directories when type is "all"', async function() {
    const files = await node_dir.promiseFiles(testDir, 'all');
    assert(files.includes('subdir'));
  });

  it('should reject for non-existent directory', async function() {
    try {
      await node_dir.promiseFiles('/nonexistent/path');
      assert.fail('Should have rejected');
    } catch (err) {
      assert(err instanceof Error);
    }
  });

  it('should return empty array for empty directory', async function() {
    const emptyDir = path.join(testDir, 'empty_dir');
    fs.mkdirSync(emptyDir);
    try {
      const files = await node_dir.promiseFiles(emptyDir);
      assert(Array.isArray(files));
      assert.strictEqual(files.length, 0);
    } finally {
      fs.rmdirSync(emptyDir);
    }
  });

  it('should respect options parameter', async function() {
    const files = await node_dir.promiseFiles(testDir, 'file', {
      exclude: ['file2.txt']
    });
    assert(files.includes('file1.txt'));
    assert(!files.includes('file2.txt'));
  });
});
